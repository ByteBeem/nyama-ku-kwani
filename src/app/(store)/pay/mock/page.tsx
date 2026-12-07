"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { API_URL } from "@/lib/config";
import { formatRand } from "@/lib/store-config";

type Summary = {
  order_number: string;
  total: number;
  items: number;
  payment_status: string;
  payable: boolean;
};

/**
 * Simulated payment gateway for LOCAL DEVELOPMENT (PAYMENT_PROVIDER=mock).
 * The backend refuses these calls in production, so this page is inert there.
 */
function MockPayContent() {
  const orderNumber = useSearchParams().get("order") ?? "";
  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!orderNumber) return;
    fetch(`${API_URL}/api/v1/payments/mock/${encodeURIComponent(orderNumber)}`, {
      cache: "no-store",
    })
      .then(async (response) => {
        if (!response.ok) throw new Error();
        setSummary(await response.json());
      })
      .catch(() =>
        setError(
          "The test payment page is not available (the server is not in mock-payment mode)."
        )
      );
  }, [orderNumber]);

  async function complete(outcome: "paid" | "failed") {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(
        `${API_URL}/api/v1/payments/mock/${encodeURIComponent(orderNumber)}/complete`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ outcome }),
        }
      );
      if (!response.ok) throw new Error();
      window.location.assign(
        `/orders/confirmation?order=${encodeURIComponent(orderNumber)}${
          outcome === "failed" ? "&cancelled=1" : ""
        }`
      );
    } catch {
      setError("Could not complete the test payment.");
      setBusy(false);
    }
  }

  return (
    <section className="flex min-h-screen items-center justify-center bg-[#0A0A0A] px-5 py-20">
      <div className="w-full max-w-md rounded-2xl border border-yellow-500/40 bg-[#151515] p-8">
        <p className="text-xs font-bold uppercase tracking-widest text-yellow-400">
          Test payment · no real money
        </p>
        <h1 className="mt-4 text-2xl font-black text-white">Simulated payment</h1>

        {summary ? (
          <div className="mt-6 space-y-1 text-sm text-gray-300">
            <p>
              Order <span className="font-mono font-bold">{summary.order_number}</span>
            </p>
            <p>{summary.items} item(s)</p>
            <p className="text-2xl font-black text-white">{formatRand(summary.total)}</p>
          </div>
        ) : !error ? (
          <p className="mt-6 text-sm text-gray-400">Loading…</p>
        ) : null}

        {error && (
          <p role="alert" className="mt-6 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
            {error}
          </p>
        )}

        {summary && !summary.payable && (
          <p className="mt-6 text-sm text-gray-400">
            This order can no longer be paid ({summary.payment_status}).
          </p>
        )}

        <div className="mt-8 grid gap-3">
          <button
            disabled={busy || !summary?.payable}
            onClick={() => complete("paid")}
            className="rounded-lg bg-green-600 p-4 font-bold text-white transition hover:bg-green-500 disabled:opacity-40"
          >
            Pay now (simulate success)
          </button>
          <button
            disabled={busy || !summary?.payable}
            onClick={() => complete("failed")}
            className="rounded-lg border border-white/15 p-4 font-bold text-gray-300 transition hover:bg-white/5 disabled:opacity-40"
          >
            Cancel / fail payment
          </button>
        </div>
      </div>
    </section>
  );
}

export default function MockPayPage() {
  return (
    <Suspense fallback={null}>
      <MockPayContent />
    </Suspense>
  );
}
