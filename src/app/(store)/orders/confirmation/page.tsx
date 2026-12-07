
"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  Copy,
  FileDown,
  Home,
  LoaderCircle,
  PackageCheck,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import { API_URL } from "@/lib/config";
import { PaymentInstructions, startPayment } from "@/lib/payment";

type Track = {
  order_number: string;
  status: string;
  payment_status: "pending" | "paid" | "failed" | "refunded";
  payment_method: "online" | "cash" | "eft";
  order_type: "eat_in" | "collection" | "delivery";
  redeemed: boolean;
};

const POLL_EVERY_MS = 3000;
const POLL_FOR_MS = 120_000;

/** Poll the order while an online payment is still being confirmed by the gateway. */
function useOrderTracking(orderNumber: string) {
  const [track, setTrack] = useState<Track | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    if (!orderNumber) return;
    let active = true;
    let timer: number | undefined;
    const startedAt = Date.now();

    async function load() {
      try {
        const response = await fetch(
          `${API_URL}/api/v1/orders/track/${encodeURIComponent(orderNumber)}`,
          { cache: "no-store" }
        );
        if (!active) return;
        if (response.status === 404) {
          setNotFound(true);
          return;
        }
        if (response.ok) {
          const data: Track = await response.json();
          setTrack(data);
          const waiting =
            data.payment_method === "online" &&
            data.payment_status === "pending" &&
            data.status !== "cancelled";
          if (!waiting) return;
        }
      } catch {
        // network blip: keep trying below
      }
      if (Date.now() - startedAt > POLL_FOR_MS) {
        if (active) setTimedOut(true);
        return;
      }
      timer = window.setTimeout(load, POLL_EVERY_MS);
    }

    load();
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [orderNumber]);

  return { track, notFound, timedOut };
}

function ConfirmationContent() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get("order")?.trim() ?? "";
  const cancelledAtGateway = searchParams.get("cancelled") === "1";
  const shouldReduceMotion = useReducedMotion();
  const { track, notFound, timedOut } = useOrderTracking(orderNumber);
  const [retrying, setRetrying] = useState(false);
  const [retryError, setRetryError] = useState("");

  const isPickup = track?.order_type === "eat_in" || track?.order_type === "collection";
  const waitingForPayment =
    !!track &&
    track.payment_method === "online" &&
    track.payment_status === "pending" &&
    track.status !== "cancelled" &&
    !cancelledAtGateway;
  const paymentProblem =
    !!track &&
    track.payment_method === "online" &&
    track.payment_status !== "paid" &&
    !waitingForPayment;
  const paid = track?.payment_status === "paid";

  let headline: [string, string] = ["Thank you for", "your order."];
  let message =
    "Your order is safely with us. Our team will take care of the preparation so you can look forward to something delicious.";
  let chip = { label: "Received", ok: true };
  let note =
    "Keep this reference number safe. It helps us identify your order whenever you contact our team.";

  if (waitingForPayment) {
    headline = ["Confirming", "your payment."];
    message = timedOut
      ? "We haven't received confirmation yet. If you completed the payment, your order number will arrive by email shortly, and you can also find it under My orders."
      : "Hang tight while your bank confirms the payment. This usually takes a few seconds.";
    chip = { label: "Awaiting payment", ok: false };
    note = "This order number only becomes valid once payment is confirmed.";
  } else if (paymentProblem) {
    headline = ["Payment", "not completed."];
    message =
      "No money has been taken for this order. You can try paying again below.";
    chip = { label: "Not paid", ok: false };
    note = "This order number is not valid until payment is complete.";
  } else if (paid && isPickup) {
    headline = ["Payment received.", "Show us this number."];
    message =
      "Give this order number to our staff at the counter. They will enter it and start preparing your meal straight away.";
    chip = { label: "Paid", ok: true };
    note =
      "Keep this number handy. It can only be used once, and we've emailed a copy to you.";
  } else if (paid) {
    headline = ["Payment received.", "Thank you!"];
    chip = { label: "Paid", ok: true };
  }

  const retryPayment = useCallback(async () => {
    setRetrying(true);
    setRetryError("");
    try {
      const response = await fetch(
        `${API_URL}/api/v1/orders/${encodeURIComponent(orderNumber)}/pay`,
        { method: "POST", credentials: "include" }
      );
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(
          response.status === 401
            ? "Please sign in again to retry the payment."
            : typeof data?.detail === "string"
              ? data.detail
              : "Could not restart the payment."
        );
      }
      startPayment(data as PaymentInstructions);
    } catch (error) {
      setRetryError(
        error instanceof Error ? error.message : "Could not restart the payment."
      );
      setRetrying(false);
    }
  }, [orderNumber]);

  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [receiptError, setReceiptError] = useState("");

  const fadeUp = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 22 },
    visible: { opacity: 1, y: 0 },
  };

  async function copyOrderNumber() {
    if (!orderNumber) return;

    try {
      await navigator.clipboard.writeText(orderNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  async function downloadReceipt() {
    if (!orderNumber || downloading) return;

    setDownloading(true);
    setReceiptError("");

    try {
      const response = await fetch(
        `${API_URL}/api/v1/orders/${encodeURIComponent(orderNumber)}/receipt`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            Accept: "application/pdf",
          },
        }
      );

      if (!response.ok) {
        let message = "Unable to generate your receipt.";

        try {
          const data = await response.json();
          message = data.detail || message;
        } catch {
          // Keep the default error message.
        }

        throw new Error(
          response.status === 401
            ? "Please sign in again to download your receipt."
            : response.status === 404
              ? "We couldn't find this order or you don't have permission to access it."
              : message
        );
      }

      const blob = await response.blob();

      if (
        blob.type !== "application/pdf" &&
        blob.size < 5
      ) {
        throw new Error("The server did not return a valid PDF receipt.");
      }

      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = downloadUrl;
      link.download = `NYAMA-KU-KWANI-${orderNumber}-Receipt.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      // Allow the browser time to begin downloading before revoking.
      window.setTimeout(() => {
        window.URL.revokeObjectURL(downloadUrl);
      }, 1500);
    } catch (error) {
      console.error("Receipt download failed:", error);

      setReceiptError(
        error instanceof Error
          ? error.message
          : "Something went wrong while downloading your receipt."
      );
    } finally {
      setDownloading(false);
    }
  }

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#080808] px-4 py-8 text-white sm:px-6 sm:py-12">
      {/* Background atmosphere */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <motion.div
          animate={
            shouldReduceMotion
              ? {}
              : {
                  x: [0, 35, 0],
                  y: [0, -25, 0],
                  scale: [1, 1.12, 1],
                }
          }
          transition={{
            duration: 13,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -left-48 top-0 h-[420px] w-[420px] rounded-full bg-[#E32932]/15 blur-[130px]"
        />

        <motion.div
          animate={
            shouldReduceMotion
              ? {}
              : {
                  x: [0, -30, 0],
                  y: [0, 30, 0],
                }
          }
          transition={{
            duration: 16,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -right-48 bottom-0 h-[450px] w-[450px] rounded-full bg-red-950/30 blur-[140px]"
        />

        <div className="absolute inset-0 bg-[radial-gradient(#ffffff0b_1px,transparent_1px)] [background-size:30px_30px]" />

        <div className="absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-white/[0.025] to-transparent" />
      </div>

      <div className="relative mx-auto flex min-h-[85vh] w-full max-w-3xl flex-col items-center justify-center">
        

        {/* Main card */}
        <motion.section
          initial={{
            opacity: 0,
            y: shouldReduceMotion ? 0 : 35,
            scale: shouldReduceMotion ? 1 : 0.97,
          }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            duration: 0.85,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="w-full overflow-hidden rounded-[28px] border border-white/[0.09] bg-[#111111]/95 shadow-[0_30px_100px_-35px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:rounded-[34px]"
        >
          {/* Accent line */}
          <div className="h-[3px] w-full bg-gradient-to-r from-transparent via-[#E32932] to-transparent" />

          <div className="px-5 py-9 sm:px-12 sm:py-14">
            {/* Success artwork */}
            <motion.div
              initial={{
                scale: shouldReduceMotion ? 1 : 0.65,
                opacity: 0,
                rotate: shouldReduceMotion ? 0 : -15,
              }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{
                delay: 0.2,
                type: "spring",
                stiffness: 170,
                damping: 15,
              }}
              className="relative mx-auto mb-8 flex h-28 w-28 items-center justify-center"
            >
              {/* Outer rotating ring */}
              <motion.div
                animate={shouldReduceMotion ? {} : { rotate: 360 }}
                transition={{
                  duration: 22,
                  repeat: Infinity,
                  ease: "linear",
                }}
                className="absolute inset-0 rounded-full border border-dashed border-[#E32932]/40"
              />

              {/* Glow */}
              <motion.div
                animate={
                  shouldReduceMotion
                    ? {}
                    : {
                        scale: [1, 1.18, 1],
                        opacity: [0.2, 0.38, 0.2],
                      }
                }
                transition={{
                  duration: 3.2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="absolute inset-2 rounded-full bg-[#E32932] blur-2xl"
              />

              {/* Success circle */}
              <div className="relative flex h-[82px] w-[82px] items-center justify-center rounded-full border border-red-300/30 bg-gradient-to-br from-[#F0444D] via-[#D92B35] to-[#9F101B] shadow-[0_12px_45px_rgba(227,41,50,0.3)]">
                <motion.div
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ delay: 0.55, duration: 0.55 }}
                >
                  <Check size={43} strokeWidth={3} />
                </motion.div>
              </div>

              <motion.div
                animate={
                  shouldReduceMotion
                    ? {}
                    : { y: [-4, 4, -4], rotate: [0, 12, 0] }
                }
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute -right-2 top-1 text-[#FF6870]"
              >
                <Sparkles size={25} />
              </motion.div>

              <div className="absolute -bottom-1 -left-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#1B1B1B] text-green-400 shadow-lg">
                <CheckCircle2 size={19} />
              </div>
            </motion.div>

            {/* Main message */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: {
                  transition: {
                    staggerChildren: shouldReduceMotion ? 0 : 0.12,
                    delayChildren: 0.35,
                  },
                },
              }}
              className="text-center"
            >
              

              <motion.h1
                variants={fadeUp}
                transition={{ duration: 0.65 }}
                className="mt-6 text-[34px] font-black leading-[1.08] tracking-tight sm:text-5xl md:text-[56px]"
              >
                {headline[0]}
                <span className="mt-1 block bg-gradient-to-r from-[#F0444D] via-[#E32932] to-[#A9121D] bg-clip-text text-transparent">
                  {headline[1]}
                </span>
              </motion.h1>

              <motion.p
                variants={fadeUp}
                transition={{ duration: 0.65 }}
                className="mx-auto mt-5 max-w-lg text-sm leading-7 text-white/55 sm:text-base"
              >
                {message}
              </motion.p>
            </motion.div>

            {/* Order reference */}
            {orderNumber ? (
              <motion.div
                initial="hidden"
                animate="visible"
                variants={fadeUp}
                transition={{ delay: 0.75, duration: 0.65 }}
                className="mx-auto mt-9 max-w-md rounded-2xl border border-white/[0.09] bg-[#090909] p-5 text-left sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/40 sm:text-xs">
                    Your order reference
                  </span>

                  <span
                    className={`inline-flex items-center gap-1.5 text-[10px] font-bold sm:text-xs ${
                      chip.ok ? "text-green-400" : "text-yellow-400"
                    }`}
                  >
                    {chip.ok ? (
                      <CheckCircle2 size={14} />
                    ) : (
                      <LoaderCircle
                        size={14}
                        className={waitingForPayment ? "animate-spin" : ""}
                      />
                    )}
                    {chip.label}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <p
                    className={`break-all font-mono font-bold tracking-wide text-white ${
                      paid && isPickup ? "text-3xl sm:text-4xl" : "text-xl sm:text-2xl"
                    }`}
                  >
                    {orderNumber}
                  </p>

                  <motion.button
                    type="button"
                    onClick={copyOrderNumber}
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.95 }}
                    className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2.5 text-xs font-bold text-white/75 transition hover:border-[#E32932]/50 hover:bg-[#E32932]/10 hover:text-white"
                  >
                    {copied ? <Check size={15} /> : <Copy size={15} />}
                    {copied ? "Copied" : "Copy"}
                  </motion.button>
                </div>

                <div className="mt-5 border-t border-white/[0.07] pt-4">
                  <p className="text-xs leading-6 text-white/40">{note}</p>
                </div>
              </motion.div>
            ) : notFound ? (
              <div className="mx-auto mt-8 max-w-md rounded-2xl border border-yellow-500/20 bg-yellow-500/[0.06] p-5 text-sm leading-6 text-yellow-300">
                We couldn&apos;t find that order. Please check the link or
                contact our team.
              </div>
            ) : (
              <div className="mx-auto mt-8 max-w-md rounded-2xl border border-yellow-500/20 bg-yellow-500/[0.06] p-5 text-sm leading-6 text-yellow-300">
                We could not find an order reference in this link. Please
                check your order details or contact our team.
              </div>
            )}

            
            {/* Action buttons */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: {
                  transition: {
                    delayChildren: 1.15,
                    staggerChildren: 0.1,
                  },
                },
              }}
              className="mt-10 flex flex-col gap-3 sm:flex-row sm:justify-center"
            >
              {paymentProblem && (
                <motion.button
                  variants={fadeUp}
                  transition={{ duration: 0.5 }}
                  type="button"
                  onClick={retryPayment}
                  disabled={retrying}
                  className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-xl bg-[#E32932] px-7 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#c91e27] disabled:opacity-50"
                >
                  {retrying ? "Opening payment..." : "Try payment again"}
                </motion.button>
              )}
              {/* PDF receipt */}
              <motion.button
                variants={fadeUp}
                transition={{ duration: 0.5 }}
                type="button"
                onClick={downloadReceipt}
                disabled={!orderNumber || downloading}
                whileHover={
                  shouldReduceMotion ? {} : { y: -3, scale: 1.015 }
                }
                whileTap={{ scale: 0.97 }}
                className="group inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-xl border border-[#E32932]/40 bg-[#E32932]/10 px-6 py-3.5 text-sm font-extrabold text-white transition hover:border-[#E32932] hover:bg-[#E32932]/20 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {downloading ? (
                  <>
                    <LoaderCircle size={18} className="animate-spin" />
                    Preparing receipt...
                  </>
                ) : (
                  <>
                    <FileDown
                      size={19}
                      className="transition-transform group-hover:translate-y-0.5"
                    />
                    Download receipt PDF
                  </>
                )}
              </motion.button>

              {/* Menu */}
              <motion.div variants={fadeUp} transition={{ duration: 0.5 }}>
                <Link
                  href="/menu"
                  className="group inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#E32932] px-7 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-red-950/30 transition duration-300 hover:-translate-y-0.5 hover:bg-[#c91e27] sm:w-auto"
                >
                  Explore our menu
                  <ArrowRight
                    size={17}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </Link>
              </motion.div>

              {/* Home */}
              <motion.div variants={fadeUp} transition={{ duration: 0.5 }}>
                <Link
                  href="/"
                  className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-6 py-3.5 text-sm font-bold text-white/75 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white sm:w-auto"
                >
                  <Home size={16} />
                  Home
                </Link>
              </motion.div>
            </motion.div>

            {retryError && (
              <p
                role="alert"
                className="mx-auto mt-5 max-w-md rounded-xl border border-red-500/20 bg-red-500/[0.07] p-3 text-center text-xs leading-5 text-red-300"
              >
                {retryError}
              </p>
            )}
            {/* Download error */}
            {receiptError && (
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                role="alert"
                className="mx-auto mt-5 max-w-md rounded-xl border border-red-500/20 bg-red-500/[0.07] p-3 text-center text-xs leading-5 text-red-300"
              >
                {receiptError}
              </motion.p>
            )}
          </div>

          {/* Card footer */}
          <div className="border-t border-white/[0.07] bg-white/[0.02] px-5 py-5 text-center">
            <p className="text-[10px] font-semibold tracking-[0.17em] text-white/35 sm:text-xs">
              REAL FOOD. REAL FLAVOUR.
            </p>
            <p className="mt-2 text-[11px] text-white/30">
              Thank you for choosing NYAMA KU KWANI.
            </p>
          </div>
        </motion.section>

        {/* Page footer */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4, duration: 0.8 }}
          className="mt-8 text-center text-[10px] tracking-[0.15em] text-white/25"
        >
          NYAMA KU KWANI
          <span className="mx-2 text-[#E32932]">•</span>
          REAL FOOD. REAL FLAVOUR.
        </motion.p>
      </div>
    </main>
  );
}

export default function OrderConfirmationPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#080808] text-white">
          <div className="flex flex-col items-center gap-4">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-[#E32932]" />
            <p className="text-xs tracking-widest text-white/40">
              LOADING YOUR ORDER...
            </p>
          </div>
        </main>
      }
    >
      <ConfirmationContent />
    </Suspense>
  );
}
