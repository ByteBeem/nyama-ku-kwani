"use client";

import { useRef, useState } from "react";
import { CheckCircle2, LoaderCircle, Search, TriangleAlert, X } from "lucide-react";
import { adminApi, type CounterOrder } from "@/lib/admin-api";

export const money = (amount: number) =>
  new Intl.NumberFormat("en-ZA", { style: "currency", currency: "ZAR" }).format(amount);

export const TYPE_LABEL: Record<string, string> = {
  eat_in: "Eat in",
  collection: "Collection",
  delivery: "Delivery",
};

const STATUS_LABEL: Record<string, string> = {
  pending: "Pending",
  confirmed: "Paid · waiting",
  preparing: "Preparing",
  ready: "Ready",
  out_for_delivery: "Out for delivery",
  completed: "Completed",
  cancelled: "Cancelled",
};

export function statusLabel(status: string) {
  return STATUS_LABEL[status] ?? status;
}

/** Counter order-number box: staff type or scan the number a customer shows them. */
export function RedeemPanel({ onChanged }: { onChanged?: () => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [code, setCode] = useState("");
  const [order, setOrder] = useState<CounterOrder | null>(null);
  const [table, setTable] = useState("");
  const [cashReceived, setCashReceived] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  function reset() {
    setCode("");
    setOrder(null);
    setTable("");
    setCashReceived(false);
    setError("");
    inputRef.current?.focus();
  }

  async function lookup(event: React.FormEvent) {
    event.preventDefault();
    if (!code.trim() || busy) return;
    setBusy(true);
    setError("");
    setDone("");
    try {
      const found = await adminApi.counterLookup(code.trim());
      setOrder(found);
      setTable(found.table_number ?? "");
      setCashReceived(false);
    } catch (e) {
      setOrder(null);
      setError(e instanceof Error ? e.message : "Lookup failed.");
    } finally {
      setBusy(false);
    }
  }

  async function redeem() {
    if (!order || busy) return;
    setBusy(true);
    setError("");
    try {
      const updated = await adminApi.counterRedeem(order.order_number, {
        table_number: table.trim() || undefined,
        cash_received: cashReceived,
      });
      setDone(`${updated.order_number} accepted — now preparing.`);
      setOrder(null);
      setCode("");
      onChanged?.();
      inputRef.current?.focus();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not redeem this order.");
    } finally {
      setBusy(false);
    }
  }

  async function advance(status: string) {
    if (!order || busy) return;
    setBusy(true);
    setError("");
    try {
      setOrder(await adminApi.counterStatus(order.order_number, status));
      onChanged?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update this order.");
    } finally {
      setBusy(false);
    }
  }

  const action = order?.primary_action;

  return <section className="rounded-2xl border border-[var(--brand)]/40 bg-[var(--surface)] p-4 sm:p-5">
    <h2 className="text-sm font-extrabold">Customer order number</h2>
    <p className="mt-1 text-[11px] text-neutral-500">Type the number the customer shows you (e.g. NKK-7H3K9QWA) and press Enter.</p>

    <form onSubmit={lookup} className="mt-4 flex gap-2">
      <input
        ref={inputRef}
        autoFocus
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase())}
        placeholder="NKK-XXXXXXXX"
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        aria-label="Order number"
        className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-black/30 px-4 py-3 font-mono text-lg font-bold tracking-widest outline-none placeholder:text-neutral-700 focus:border-[var(--brand)]"
      />
      <button type="submit" disabled={busy || !code.trim()} className="brand-button inline-flex items-center gap-2 rounded-xl px-5 text-sm font-bold disabled:opacity-50">
        {busy && !order ? <LoaderCircle size={16} className="animate-spin" /> : <Search size={16} />} Find
      </button>
    </form>

    {error && <p role="alert" className="mt-3 flex items-start gap-2 rounded-xl border border-red-900/70 bg-red-950/40 px-3 py-2.5 text-xs text-red-200"><TriangleAlert size={15} className="mt-0.5 shrink-0" />{error}</p>}
    {done && !order && <p role="status" className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-900/70 bg-emerald-950/40 px-3 py-2.5 text-xs text-emerald-200"><CheckCircle2 size={15} />{done}</p>}

    {order && <div className="mt-4 rounded-xl border border-[var(--border)] bg-black/20 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-base font-black tracking-widest">{order.order_number}</p>
          <p className="mt-1 text-xs text-neutral-400">{order.customer_name} · {order.customer_phone}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider">{TYPE_LABEL[order.order_type] ?? order.order_type}</span>
          <button onClick={reset} aria-label="Clear" className="rounded-lg p-1.5 text-neutral-500 hover:bg-white/5 hover:text-white"><X size={16} /></button>
        </div>
      </div>

      <ul className="mt-3 divide-y divide-[var(--border)] text-sm">
        {order.items.map((item, i) => <li key={i} className="flex justify-between py-1.5"><span>{item.name}</span><span className="font-bold">× {item.quantity}</span></li>)}
      </ul>
      {order.instructions && <p className="mt-2 text-xs text-amber-300">Note: {order.instructions}</p>}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-neutral-400">{statusLabel(order.status)} · {order.payment_status}{order.payment_method === "cash" && order.payment_status !== "paid" ? " · cash on collection" : ""}</span>
        <span className="text-base font-black">{money(order.total)}</span>
      </div>

      {order.cash_due && <label className="mt-3 flex items-center gap-2 rounded-lg border border-amber-900/70 bg-amber-950/30 px-3 py-2.5 text-xs font-bold text-amber-200">
        <input type="checkbox" checked={cashReceived} onChange={(e) => setCashReceived(e.target.checked)} className="h-4 w-4 accent-[var(--brand)]" />
        I have received {money(order.total)} in cash
      </label>}

      {order.can_redeem || order.cash_due ? <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        {order.order_type === "eat_in" && <input value={table} onChange={(e) => setTable(e.target.value)} maxLength={20} placeholder="Table (optional)" aria-label="Table number" className="rounded-xl border border-[var(--border)] bg-black/30 px-3 py-2.5 text-sm outline-none focus:border-[var(--brand)] sm:w-44" />}
        <button onClick={redeem} disabled={busy || (order.cash_due && !cashReceived)} className="brand-button inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold disabled:opacity-50">
          {busy && <LoaderCircle size={16} className="animate-spin" />} Accept & start preparing
        </button>
      </div> : <>
        {order.block_message && <p className="mt-3 rounded-lg border border-[var(--border)] px-3 py-2.5 text-xs text-neutral-300">{order.block_message}</p>}
        {action && action.kind === "status" && <button onClick={() => advance(action.status)} disabled={busy} className="brand-button mt-3 w-full rounded-xl px-4 py-3 text-sm font-bold disabled:opacity-50">{action.label}</button>}
      </>}
    </div>}
  </section>;
}
