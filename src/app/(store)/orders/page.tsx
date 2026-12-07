
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  LoaderCircle,
  LogIn,
  MapPin,
  Package,
  RefreshCw,
  ShoppingBag,
  Truck,
  Utensils,
  XCircle,
} from "lucide-react";

import { API_URL } from "@/lib/config";
import { PaymentInstructions, startPayment } from "@/lib/payment";

const ME_ENDPOINT = `${API_URL}/api/v1/me`;
const MY_ORDERS_ENDPOINT = `${API_URL}/api/v1/orders/my`;

type AuthStatus = "checking" | "authenticated" | "unauthenticated";

interface OrderItem {
  id?: number;
  product_id?: string;
  product_name: string;
  quantity: number;
  unit_price: number;
  line_total: number;
}

interface CustomerOrder {
  id: string;
  order_number: string;
  customer_name: string;
  order_type: string;
  payment_method: string;
  payment_status: string;
  status: string;
  subtotal: number;
  delivery_fee: number;
  total: number;
  created_at: string;
  paid_at?: string | null;
  redeemed_at?: string | null;
  table_number?: string | null;
  can_pay?: boolean;
  items: OrderItem[];
}

interface TrackingResult {
  order_number: string;
  status: string;
  payment_status: string;
  order_type: string;
  created_at: string;
}

const progressSteps = [
  { key: "PENDING", label: "Order received", description: "We've received your order.", icon: Package },
  { key: "CONFIRMED", label: "Order confirmed", description: "Your order has been accepted.", icon: CheckCircle2 },
  { key: "PREPARING", label: "Being prepared", description: "Our kitchen is preparing your food.", icon: Utensils },
  { key: "READY", label: "Ready", description: "Your order is ready.", icon: ShoppingBag },
  { key: "OUT_FOR_DELIVERY", label: "On its way", description: "Your order is on its way to you.", icon: Truck },
  { key: "COMPLETED", label: "Completed", description: "Enjoy your meal!", icon: Check },
];

const statusAliases: Record<string, string> = {
  RECEIVED: "PENDING",
  ACCEPTED: "CONFIRMED",
  PROCESSING: "PREPARING",
  COOKING: "PREPARING",
  READY_FOR_COLLECTION: "READY",
  READY_FOR_PICKUP: "READY",
  DISPATCHED: "OUT_FOR_DELIVERY",
  DELIVERING: "OUT_FOR_DELIVERY",
  DELIVERED: "COMPLETED",
  COLLECTED: "COMPLETED",
  CANCELLED: "CANCELLED",
  CANCELED: "CANCELLED",
};

function normalizeStatus(status: string) {
  const normalized = (status || "PENDING")
    .toUpperCase()
    .trim()
    .replace(/[\s-]+/g, "_");

  return statusAliases[normalized] || normalized;
}

function formatStatus(status: string) {
  return normalizeStatus(status)
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function isPickupType(orderType: string) {
  const normalized = normalizeStatus(orderType);
  return normalized === "EAT_IN" || normalized === "COLLECTION";
}

function formatMoney(value: number) {
  return new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
  }).format(Number(value || 0));
}

function formatDate(value: string) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return new Intl.DateTimeFormat("en-ZA", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function stepsFor(orderType: string) {
  // Only deliveries have an "on its way" stage.
  return orderType === "delivery"
    ? progressSteps
    : progressSteps.filter((step) => step.key !== "OUT_FOR_DELIVERY");
}

function getProgressIndex(status: string, steps = progressSteps) {
  const normalized = normalizeStatus(status);
  return steps.findIndex((step) => step.key === normalized);
}

function StatusBadge({ status }: { status: string }) {
  const normalized = normalizeStatus(status);
  const completed = normalized === "COMPLETED";
  const cancelled = normalized === "CANCELLED";

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold ${
        completed
          ? "border-green-500/20 bg-green-500/10 text-green-400"
          : cancelled
            ? "border-red-500/20 bg-red-500/10 text-red-400"
            : "border-[#E32932]/20 bg-[#E32932]/10 text-[#ff777d]"
      }`}
    >
      {completed ? (
        <CheckCircle2 size={13} />
      ) : cancelled ? (
        <XCircle size={13} />
      ) : (
        <Clock3 size={13} />
      )}
      {formatStatus(status)}
    </span>
  );
}

function TrackingTimeline({ tracking }: { tracking: TrackingResult }) {
  const reducedMotion = useReducedMotion();
  const status = normalizeStatus(tracking.status);
  const cancelled = status === "CANCELLED";
  const steps = stepsFor(tracking.order_type);
  const activeIndex = getProgressIndex(status, steps);

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.3 }}
      className="overflow-hidden"
    >
      <div className="mt-6 rounded-xl border border-white/10 bg-[#101010] p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gray-500">
              Live order progress
            </p>
            <h3 className="mt-2 text-lg font-black text-white">
              {cancelled ? "This order was cancelled" : "Your order journey"}
            </h3>
          </div>
          <StatusBadge status={tracking.status} />
        </div>

        {cancelled ? (
          <div className="mt-6 flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/5 p-4">
            <XCircle className="mt-0.5 shrink-0 text-red-400" size={21} />
            <div>
              <p className="font-bold text-red-300">Order cancelled</p>
              <p className="mt-1 text-sm leading-6 text-gray-400">
                This order is no longer being processed. Please contact us if
                you need assistance.
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-7">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isComplete = activeIndex >= 0 && index <= activeIndex;
              const isCurrent = activeIndex === index;

              return (
                <div key={step.key} className="relative flex gap-4 pb-7 last:pb-0">
                  {index !== steps.length - 1 && (
                    <div className="absolute left-[17px] top-9 h-[calc(100%-20px)] w-px bg-white/10">
                      <motion.div
                        className="w-full bg-[#E32932]"
                        initial={{ height: 0 }}
                        animate={{
                          height: isComplete && index < activeIndex ? "100%" : 0,
                        }}
                        transition={{ duration: reducedMotion ? 0 : 0.5 }}
                      />
                    </div>
                  )}

                  <motion.div
                    initial={false}
                    animate={{
                      scale: isCurrent && !reducedMotion ? [1, 1.08, 1] : 1,
                    }}
                    transition={{ duration: 0.5 }}
                    className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${
                      isComplete
                        ? "border-[#E32932] bg-[#E32932] text-white"
                        : "border-white/10 bg-[#1b1b1b] text-gray-600"
                    }`}
                  >
                    {isComplete && index < activeIndex ? (
                      <Check size={17} />
                    ) : (
                      <Icon size={16} />
                    )}
                  </motion.div>

                  <div className="min-w-0 flex-1 pt-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <p
                        className={`text-sm font-bold ${
                          isComplete ? "text-white" : "text-gray-500"
                        }`}
                      >
                        {step.label}
                      </p>
                      {isCurrent && (
                        <span className="rounded-full bg-[#E32932]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#ff777d]">
                          Current stage
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs leading-5 text-gray-500">
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-4 border-t border-white/10 pt-5 text-xs text-gray-500">
          <span>
            Payment:{" "}
            <strong className="text-gray-300">
              {formatStatus(tracking.payment_status)}
            </strong>
          </span>
          <span>
            Type:{" "}
            <strong className="text-gray-300">
              {formatStatus(tracking.order_type)}
            </strong>
          </span>
        </div>
      </div>
    </motion.div>
  );
}

export default function OrdersPage() {
  const [authStatus, setAuthStatus] = useState<AuthStatus>("checking");
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [pageError, setPageError] = useState("");
  const [tracking, setTracking] = useState<Record<string, TrackingResult>>({});
  const [payingOrder, setPayingOrder] = useState<string | null>(null);

  const payNow = async (orderNumber: string) => {
    setPayingOrder(orderNumber);
    try {
      const response = await fetch(
        `${API_URL}/api/v1/orders/${encodeURIComponent(orderNumber)}/pay`,
        { method: "POST", credentials: "include" }
      );
      if (!response.ok) throw new Error();
      startPayment((await response.json()) as PaymentInstructions);
    } catch {
      setPayingOrder(null);
      window.alert("We couldn't open the payment page. Please try again.");
    }
  };
  const [trackingOrder, setTrackingOrder] = useState<string | null>(null);
  const [trackingErrors, setTrackingErrors] = useState<Record<string, string>>({});
  const [refreshing, setRefreshing] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoadingOrders(true);
    setPageError("");

    try {
      const response = await fetch(MY_ORDERS_ENDPOINT, {
        method: "GET",
        credentials: "include",
        headers: { Accept: "application/json" },
        cache: "no-store",
      });

      if (response.status === 401 || response.status === 403) {
        setAuthStatus("unauthenticated");
        return;
      }

      if (!response.ok) {
        throw new Error("We couldn't load your orders. Please try again.");
      }

      const data = await response.json();
      setOrders(Array.isArray(data) ? data : []);
      setAuthStatus("authenticated");
    } catch (error) {
      setPageError(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setLoadingOrders(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function checkAuthentication() {
      try {
        const response = await fetch(ME_ENDPOINT, {
          method: "GET",
          credentials: "include",
          headers: { Accept: "application/json" },
          cache: "no-store",
        });

        if (!active) return;

        if (response.status === 401 || response.status === 403) {
          setAuthStatus("unauthenticated");
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to verify your account. Please try again.");
        }

        setAuthStatus("authenticated");
        await loadOrders();
      } catch (error) {
        if (!active) return;

        setPageError(
          error instanceof Error
            ? error.message
            : "Unable to connect to the server.",
        );
        setAuthStatus("authenticated");
      }
    }

    checkAuthentication();

    return () => {
      active = false;
    };
  }, [loadOrders]);

  const trackOrder = async (orderNumber: string) => {
    setTrackingOrder(orderNumber);
    setTrackingErrors((previous) => ({
      ...previous,
      [orderNumber]: "",
    }));

    try {
      const response = await fetch(
        `${API_URL}/api/v1/orders/track/${encodeURIComponent(orderNumber)}`,
        {
          method: "GET",
          credentials: "include",
          headers: { Accept: "application/json" },
          cache: "no-store",
        },
      );

      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(
          body?.detail || "We couldn't retrieve this order's latest status.",
        );
      }

      const result: TrackingResult = await response.json();

      setTracking((previous) => ({
        ...previous,
        [orderNumber]: result,
      }));
    } catch (error) {
      setTrackingErrors((previous) => ({
        ...previous,
        [orderNumber]:
          error instanceof Error ? error.message : "Tracking failed.",
      }));
    } finally {
      setTrackingOrder(null);
    }
  };

  const refreshOrders = async () => {
    setRefreshing(true);
    await loadOrders();
  };

  const continueWithGoogle = () => {
    window.location.assign(`${API_URL}/api/v1/google`);
  };

  if (authStatus === "checking") {
    return (
      <section className="flex min-h-[75vh] items-center justify-center bg-[#0A0A0A] px-5">
        <div className="text-center">
          <LoaderCircle className="mx-auto animate-spin text-[#E32932]" size={42} />
          <p className="mt-5 font-bold text-white">Checking your account</p>
          <p className="mt-2 text-sm text-gray-500">
            Just a moment while we get things ready.
          </p>
        </div>
      </section>
    );
  }

  if (authStatus === "unauthenticated") {
    return (
      <section className="flex min-h-screen items-center justify-center bg-[#0A0A0A] px-5 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md rounded-2xl border border-white/10 bg-[#151515] p-7 text-center sm:p-9"
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E32932]/10 text-[#E32932]">
            <Package size={31} />
          </div>

          <p className="mt-7 text-sm font-bold uppercase tracking-widest text-[#E32932]">
            NYAMA KU KWANI
          </p>

          <h1 className="mt-5 text-3xl font-black text-white">
            Your orders, <span className="text-[#E32932]">all in one place.</span>
          </h1>

          <p className="mt-4 text-sm leading-7 text-gray-400">
            Sign in securely with your Google account to view your orders,
            follow their progress and stay up to date.
          </p>

          <button
            onClick={continueWithGoogle}
            className="mt-8 flex w-full items-center justify-center gap-3 rounded-lg bg-white p-4 font-bold text-black transition hover:bg-gray-200"
          >
            <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 37.85 46.98 31.7 46.98 24.55z" />
              <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19z" />
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.9 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.97 6.19C6.51 42.62 14.62 48 24 48z" />
            </svg>
            Continue with Google
          </button>

          <Link
            href="/menu"
            className="mt-6 inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-white"
          >
            Return to menu <ArrowRight size={15} />
          </Link>
        </motion.div>
      </section>
    );
  }

  return (
    <main className="min-h-screen bg-[#0A0A0A] pb-20 text-white">
      <section className="relative overflow-hidden border-b border-white/10 bg-[#101010]">
        <div className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full bg-[#E32932]/10 blur-3xl" />

        <div className="container-main relative py-16 sm:py-20">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#E32932]">
            NYAMA KU KWANI · CUSTOMER ORDERS
          </p>

          <div className="mt-5 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
                YOUR <span className="text-[#E32932]">ORDERS.</span>
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-7 text-gray-400 sm:text-base">
                Every order, every update, all in one place. Follow your food
                from our kitchen to your table.
              </p>
            </div>

            <button
              onClick={refreshOrders}
              disabled={loadingOrders}
              className="inline-flex w-fit items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 px-5 py-3 text-sm font-bold transition hover:border-[#E32932]/50 hover:bg-white/10 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh orders
            </button>
          </div>
        </div>
      </section>

      <section className="container-main pt-10">
        {loadingOrders ? (
          <div className="flex min-h-[35vh] flex-col items-center justify-center text-center">
            <LoaderCircle className="animate-spin text-[#E32932]" size={38} />
            <p className="mt-5 font-bold">Loading your orders</p>
            <p className="mt-2 text-sm text-gray-500">
              Fetching your latest order history.
            </p>
          </div>
        ) : pageError ? (
          <div className="mx-auto max-w-xl rounded-2xl border border-red-500/20 bg-red-500/5 p-7 text-center">
            <XCircle className="mx-auto text-red-400" size={34} />
            <h2 className="mt-4 text-xl font-black">We couldn&apos;t load your orders</h2>
            <p className="mt-3 text-sm leading-6 text-gray-400">{pageError}</p>
            <button
              onClick={refreshOrders}
              className="mt-6 rounded-lg bg-[#E32932] px-6 py-3 text-sm font-bold hover:bg-red-600"
            >
              Try again
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="mx-auto flex min-h-[45vh] max-w-lg flex-col items-center justify-center text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-white/10 bg-[#151515] text-[#E32932]">
              <ShoppingBag size={35} />
            </div>
            <h2 className="mt-7 text-2xl font-black">Your table is waiting.</h2>
            <p className="mt-3 text-sm leading-7 text-gray-400">
              You haven&apos;t placed an order yet. Explore our menu and find
              something delicious.
            </p>
            <Link
              href="/menu"
              className="mt-7 inline-flex items-center gap-2 rounded-lg bg-[#E32932] px-7 py-4 text-sm font-black transition hover:bg-red-600"
            >
              Explore our menu <ArrowRight size={17} />
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-black">Your order history</h2>
                <p className="mt-1 text-sm text-gray-500">
                  {orders.length} {orders.length === 1 ? "order" : "orders"} found
                </p>
              </div>
              
                
            </div>

            <div className="space-y-5">
              {orders.map((order, index) => {
                const isTracking = trackingOrder === order.order_number;
                const currentTracking = tracking[order.order_number];
                const isExpanded = Boolean(currentTracking);

                return (
                  <motion.article
                    key={order.id}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.06, duration: 0.35 }}
                    className="overflow-hidden rounded-2xl border border-white/10 bg-[#131313] transition hover:border-white/20"
                  >
                    <div className="p-5 sm:p-7">
                      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="rounded-lg bg-[#E32932]/10 p-2.5 text-[#E32932]">
                              <Package size={20} />
                            </span>
                            <div>
                              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gray-500">
                                Order reference
                              </p>
                              <h3 className="mt-1 break-all text-lg font-black sm:text-xl">
                                {order.order_number}
                              </h3>
                            </div>
                          </div>

                          <p className="mt-4 text-xs text-gray-500">
                            Placed {formatDate(order.created_at)}
                          </p>
                        </div>

                        <div className="flex flex-col items-start gap-3 sm:items-end">
                          <StatusBadge status={order.status} />
                          <p className="text-xl font-black text-white">
                            {formatMoney(order.total)}
                          </p>
                        </div>
                      </div>

                      <div className="my-6 grid grid-cols-2 gap-3 border-y border-white/10 py-5 sm:grid-cols-3">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                            Order type
                          </p>
                          <p className="mt-2 text-sm font-bold">
                            {formatStatus(order.order_type)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                            Payment
                          </p>
                          <p className="mt-2 text-sm font-bold">
                            {formatStatus(order.payment_status)}
                          </p>
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                            Items
                          </p>
                          <p className="mt-2 text-sm font-bold">
                            {order.items?.reduce(
                              (total, item) => total + item.quantity,
                              0,
                            ) || 0}{" "}
                            items
                          </p>
                        </div>
                      </div>

                      {isPickupType(order.order_type) &&
                        order.payment_status === "paid" &&
                        !order.redeemed_at &&
                        normalizeStatus(order.status) !== "CANCELLED" && (
                          <div className="mb-6 rounded-xl border border-[#E32932]/40 bg-[#E32932]/10 p-5 text-center">
                            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff7a82]">
                              Show this at the counter
                            </p>
                            <p className="mt-2 break-all font-mono text-3xl font-black tracking-widest">
                              {order.order_number}
                            </p>
                            <p className="mt-2 text-xs text-gray-400">
                              Staff enter this number to start preparing your
                              meal. It can only be used once.
                            </p>
                          </div>
                        )}

                      {order.redeemed_at && (
                        <p className="mb-6 rounded-lg border border-green-500/20 bg-green-500/5 p-3 text-sm text-green-300">
                          Order accepted at the counter
                          {order.table_number ? ` · table ${order.table_number}` : ""}.
                        </p>
                      )}

                      {order.can_pay && (
                        <div className="mb-6 flex flex-col gap-3 rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-4 sm:flex-row sm:items-center sm:justify-between">
                          <p className="text-sm text-yellow-200">
                            Payment not completed. Your order number only works
                            once it&apos;s paid.
                          </p>
                          <button
                            onClick={() => payNow(order.order_number)}
                            disabled={payingOrder === order.order_number}
                            className="shrink-0 rounded-lg bg-[#E32932] px-5 py-3 text-sm font-black transition hover:bg-red-600 disabled:opacity-60"
                          >
                            {payingOrder === order.order_number ? "Opening..." : "Pay now"}
                          </button>
                        </div>
                      )}

                      <div>
                        <p className="mb-3 text-[10px] font-bold uppercase tracking-wider text-gray-500">
                          Order summary
                        </p>
                        <div className="space-y-2">
                          {order.items?.map((item, itemIndex) => (
                            <div
                              key={item.id ?? `${item.product_name}-${itemIndex}`}
                              className="flex items-center justify-between gap-4 text-sm"
                            >
                              <span className="min-w-0 text-gray-300">
                                <span className="mr-2 text-[#E32932]">
                                  {item.quantity}×
                                </span>
                                {item.product_name}
                              </span>
                              <span className="shrink-0 font-semibold text-gray-300">
                                {formatMoney(item.line_total)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="mt-6 flex flex-col gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <MapPin size={14} className="text-[#E32932]" />
                          {normalizeStatus(order.order_type) === "DELIVERY"
                            ? "Delivery order"
                            : normalizeStatus(order.order_type) === "EAT_IN"
                              ? "Eat-in order"
                              : "Collection order"}
                        </div>

                        <button
                          onClick={() =>
                            currentTracking
                              ? setTracking((previous) => {
                                  const next = { ...previous };
                                  delete next[order.order_number];
                                  return next;
                                })
                              : trackOrder(order.order_number)
                          }
                          disabled={isTracking}
                          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#E32932] px-5 py-3 text-sm font-black transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {isTracking ? (
                            <>
                              <LoaderCircle size={16} className="animate-spin" />
                              Tracking order...
                            </>
                          ) : isExpanded ? (
                            <>
                              Hide tracking <ChevronDown size={16} className="rotate-180" />
                            </>
                          ) : (
                            <>
                              Track this order <ArrowRight size={16} />
                            </>
                          )}
                        </button>
                      </div>

                      {trackingErrors[order.order_number] && (
                        <div className="mt-4 rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-300">
                          {trackingErrors[order.order_number]}
                          <button
                            onClick={() => trackOrder(order.order_number)}
                            className="ml-2 font-bold underline"
                          >
                            Retry
                          </button>
                        </div>
                      )}
                    </div>

                    <AnimatePresence>
                      {currentTracking && (
                        <TrackingTimeline tracking={currentTracking} />
                      )}
                    </AnimatePresence>
                  </motion.article>
                );
              })}
            </div>

            <div className="mt-10 rounded-2xl border border-white/10 bg-[#121212] p-6 text-center sm:p-8">
              <h3 className="text-lg font-black">Craving something delicious?</h3>
              <p className="mt-2 text-sm text-gray-500">
                Browse the menu and make your next meal memorable.
              </p>
              <Link
                href="/menu"
                className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#E32932] transition hover:text-white"
              >
                Order again <ArrowRight size={16} />
              </Link>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
