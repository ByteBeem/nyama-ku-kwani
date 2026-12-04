
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { OrderType } from "@/types";
import { getCartItemKey } from "@/lib/cart";

export default function CheckoutPage() {
  const { items, totalPrice } = useCart();

  const [orderType, setOrderType] = useState<OrderType>("delivery");
  const [payment, setPayment] = useState("eft");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");


  const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

type Customer = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  authenticated: boolean;
};

const [customer, setCustomer] = useState<Customer | null>(null);

const [authStatus, setAuthStatus] = useState<
  "loading" | "authenticated" | "unauthenticated"
>("loading");

useEffect(() => {
  let active = true;

  async function checkAuthentication() {
    try {
      const response = await fetch(
        `${API_URL}/api/v1/me`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      if (!response.ok) {
        if (active) {
          setCustomer(null);
          setAuthStatus("unauthenticated");
        }
        return;
      }

      const user: Customer = await response.json();

      if (active) {
        setCustomer(user);
        setAuthStatus("authenticated");

        setForm((previous) => ({
          ...previous,
          name: user.name,
          email: user.email,
          phone: user.phone || previous.phone,
        }));
      }
    } catch {
      if (active) {
        setAuthStatus("unauthenticated");
      }
    }
  }

  checkAuthentication();

  return () => {
    active = false;
  };
}, []);

const continueWithGoogle = () => {
  window.location.assign(
    `${API_URL}/api/v1/google`
  );
};

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    instructions: "",
  });

 


const handleSubmit = async (event: React.FormEvent) => {
  event.preventDefault();

  if (!customer) {
    setSubmitError("Please sign in with Google before placing your order.");
    return;
  }

  if (!form.phone.trim()) {
    setSubmitError("Please enter your phone number.");
    return;
  }

  if (orderType === "delivery" && !form.address.trim()) {
    setSubmitError("Please enter your delivery address.");
    return;
  }

  if (items.length === 0) {
    setSubmitError("Your cart is empty.");
    return;
  }

  setSubmitting(true);
  setSubmitError("");

  try {
    const orderPayload = {
      order_type: orderType,
      payment_method: payment,

      customer_name: customer.name,
      customer_email: customer.email,
      customer_phone: form.phone.trim(),

      delivery_address:
        orderType === "delivery" ? form.address.trim() : null,

      instructions: form.instructions.trim() || null,

      items: items.map((item) => ({
        product_id: item.product.id,
        quantity: item.quantity,
        selected_sides: item.selectedSides.map((side) => side.id),
        cold_drink_id: item.coldDrink?.id ?? null,
      })),
    };

    const response = await fetch(`${API_URL}/api/v1/orders/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(orderPayload),
    });

    const result = await response.json().catch(() => null);

    if (!response.ok) {
      if (response.status === 401) {
        setCustomer(null);
        setAuthStatus("unauthenticated");
        throw new Error("Your session has expired. Please sign in again.");
      }

      throw new Error(
        result?.detail || "Unable to submit your order. Please try again."
      );
    }

    // Keep the cart until the order has been successfully confirmed.
    // Adapt this to your CartContext's actual clear-cart function.
    window.location.assign(
      `/orders/confirmation?order=${encodeURIComponent(
        result.order_number
      )}`
    );

  } catch (error) {
    setSubmitError(
      error instanceof Error
        ? error.message
        : "Something went wrong while placing your order."
    );
  } finally {
    setSubmitting(false);
  }
};

  if (authStatus === "loading") {
  return (
    <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
      <div className="text-center">
        <div className="mx-auto mb-5 h-10 w-10 animate-spin rounded-full border-4 border-white/10 border-t-[#E32932]" />
        <p className="font-bold text-white">
          Checking your account...
        </p>
      </div>
    </div>
  );
}

if (authStatus === "unauthenticated") {
  return (
    <section className="min-h-screen bg-[#0A0A0A] flex items-center justify-center px-5 py-20">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#151515] p-8 text-center">
        <p className="text-sm font-bold uppercase tracking-widest text-[#E32932]">
          NYAMA KU KWANI
        </p>

        <h1 className="mt-5 text-3xl font-black text-white">
          One step before checkout.
        </h1>

        <p className="mt-4 text-sm leading-7 text-gray-400">
          Sign in securely with your Google account to continue
          with your order. If you are new, we will automatically
          create your customer account.
        </p>

        <button
          onClick={continueWithGoogle}
          className="mt-8 flex w-full items-center justify-center gap-3 rounded-lg bg-white p-4 font-bold text-black transition hover:bg-gray-200"
        >
          <svg
            viewBox="0 0 48 48"
            className="h-5 w-5"
            aria-hidden="true"
          >
            <path
              fill="#EA4335"
              d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
            />
            <path
              fill="#4285F4"
              d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 37.85 46.98 31.7 46.98 24.55z"
            />
            <path
              fill="#FBBC05"
              d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19z"
            />
            <path
              fill="#34A853"
              d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.9 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.97 6.19C6.51 42.62 14.62 48 24 48z"
            />
          </svg>

          Continue with Google
        </button>

        <Link
          href="/menu"
          className="mt-6 inline-block text-sm text-gray-400 hover:text-white"
        >
          Return to menu
        </Link>
      </div>
    </section>
  );
}

  if (items.length === 0) {
    return (
      <div className="container-main min-h-screen py-32 text-center">
        <h1 className="text-3xl font-black">Your cart is empty</h1>
        <Link
          href="/menu"
          className="mt-7 inline-block rounded-lg bg-[#E32932] px-7 py-4 font-bold"
        >
          Browse menu
        </Link>
      </div>
    );
  }

  return (
    <section className="min-h-screen bg-[#0A0A0A] py-16">
      <div className="container-main">
        <p className="section-label">Almost there</p>

        <h1 className="mt-3 text-4xl font-black">
          CHECK <span className="text-[#E32932]">OUT.</span>
        </h1>

        <form onSubmit={handleSubmit} className="mt-12 grid gap-10 lg:grid-cols-[1fr_380px]">
          <div className="space-y-8">
            <div className="rounded-xl border border-white/10 bg-[#151515] p-6">
              <h2 className="mb-6 text-xl font-black">Customer details</h2>

              <div className="grid gap-5 sm:grid-cols-2">
  <input
    value={form.name}
    readOnly
    className="rounded-lg border border-white/10 bg-[#0A0A0A] p-4 text-gray-400 outline-none"
  />

  <input
    required
    type="tel"
    placeholder="Phone number"
    value={form.phone}
    onChange={(e) =>
      setForm({ ...form, phone: e.target.value })
    }
    className="rounded-lg border border-white/10 bg-[#0A0A0A] p-4 outline-none focus:border-[#E32932]"
  />

  <input
    value={form.email}
    readOnly
    type="email"
    className="rounded-lg border border-white/10 bg-[#0A0A0A] p-4 text-gray-400 outline-none sm:col-span-2"
  />
</div>
</div>

            <div className="rounded-xl border border-white/10 bg-[#151515] p-6">
              <h2 className="mb-6 text-xl font-black">Order method</h2>

              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  { value: "delivery", label: "Home delivery" },
                  { value: "collection", label: "Collection" },
                  { value: "eatin", label: "Eat-In" },
                ].map((option) => (
                  <button
                    type="button"
                    key={option.value}
                    onClick={() => setOrderType(option.value as OrderType)}
                    className={`rounded-lg border p-5 text-left font-bold transition ${
                      orderType === option.value
                        ? "border-[#E32932] bg-[#E32932]/10"
                        : "border-white/10 bg-[#0A0A0A]"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              {orderType === "delivery" && (
                <textarea
                  required
                  rows={3}
                  placeholder="Delivery address"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="mt-5 w-full rounded-lg border border-white/10 bg-[#0A0A0A] p-4 outline-none focus:border-[#E32932]"
                />
              )}

              <textarea
                rows={3}
                placeholder="Special instructions (optional)"
                value={form.instructions}
                onChange={(e) => setForm({ ...form, instructions: e.target.value })}
                className="mt-5 w-full rounded-lg border border-white/10 bg-[#0A0A0A] p-4 outline-none focus:border-[#E32932]"
              />
            </div>

            <div className="rounded-xl border border-white/10 bg-[#151515] p-6">
              <h2 className="mb-6 text-xl font-black">Payment method</h2>

              {(orderType === "eatin"
                ? [
                    { value: "cash", label: "Cash" },
                    { value: "online", label: "Online payment" },
                  ]
                : [
                    { value: "eft", label: "EFT / Bank transfer" },
                    { value: "online", label: "Online payment" },
                  ]
              ).map((option) => (
                <label
                  key={option.value}
                  className="mb-3 flex cursor-pointer items-center gap-4 rounded-lg border border-white/10 p-4"
                >
                  <input
                    type="radio"
                    name="payment"
                    value={option.value}
                    checked={payment === option.value}
                    onChange={() => setPayment(option.value)}
                    className="accent-[#E32932]"
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </div>

          <aside className="h-fit rounded-xl border border-white/10 bg-[#151515] p-6">
            <h2 className="text-xl font-black">Your order</h2>

            <div className="mt-6 space-y-4">
              {items.map((item) => (
                <div key={getCartItemKey(item)} className="text-sm">
                  <div className="flex justify-between gap-3">
                    <span className="text-gray-400">
                      {item.quantity} × {item.product.name}
                    </span>
                    <span className="font-bold">
                      R{(
                        item.quantity *
                        (item.product.price + (item.coldDrink?.price ?? 0))
                      ).toFixed(2)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-5 text-gray-500">
                    Sides: {item.selectedSides.map((side) => side.name).join(", ")}
                  </p>
                  {item.coldDrink && (
                    <p className="text-xs leading-5 text-gray-500">
                      Cold drink: {item.coldDrink.name}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="my-6 border-t border-white/10" />

            <div className="flex justify-between text-xl font-black">
              <span>Subtotal</span>
              <span className="text-[#E32932]">
                R{totalPrice.toFixed(2)}
              </span>
            </div>

            <p className="mt-4 text-xs text-gray-500">
              Delivery fees, where applicable, will be confirmed by the restaurant.
            </p>


            {submitError && (
              <div className="mt-5 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
                {submitError}
              </div>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="mt-8 w-full rounded-lg bg-[#E32932] p-4 font-bold transition hover:bg-[#B91924] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Submitting order..." : "Place my order"}
            </button>

            <p className="mt-4 text-center text-xs text-gray-500">
              Your order is not submitted until backend integration is completed.
            </p>
          </aside>
        </form>
      </div>
    </section>
  );
}
