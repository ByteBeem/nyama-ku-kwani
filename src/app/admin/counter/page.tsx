"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LoaderCircle, RefreshCw, TriangleAlert } from "lucide-react";
import { adminApi, type CounterOrder, type CounterQueue } from "@/lib/admin-api";
import { RedeemPanel, TYPE_LABEL, money } from "@/components/admin/redeem-panel";

const REFRESH_MS = 15_000;

const columns: { key: keyof Pick<CounterQueue, "awaiting" | "preparing" | "ready" | "out_for_delivery">; title: string; hint: string }[] = [
  { key: "awaiting", title: "Awaiting", hint: "Paid, not started" },
  { key: "preparing", title: "Preparing", hint: "In the kitchen" },
  { key: "ready", title: "Ready", hint: "Waiting to be served / collected" },
  { key: "out_for_delivery", title: "Out for delivery", hint: "On the road" },
];

function minutesAgo(iso: string | null) {
  if (!iso) return "";
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  return mins < 1 ? "just now" : mins < 60 ? `${mins} min ago` : `${Math.floor(mins / 60)}h ${mins % 60}m ago`;
}

function QueueCard({ order, busy, onAct }: { order: CounterOrder; busy: boolean; onAct: (order: CounterOrder) => void }) {
  const action = order.primary_action;
  return <li className="rounded-xl border border-[var(--border)] bg-black/20 p-3">
    <div className="flex items-start justify-between gap-2">
      <p className="font-mono text-sm font-black tracking-wider">{order.order_number}</p>
      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider">{TYPE_LABEL[order.order_type]}{order.table_number ? ` · T${order.table_number}` : ""}</span>
    </div>
    <p className="mt-1 text-[11px] text-neutral-400">{order.customer_name} · {minutesAgo(order.created_at)}</p>
    <ul className="mt-2 space-y-0.5 text-xs">
      {order.items.map((item, i) => <li key={i}><span className="font-bold">{item.quantity}×</span> {item.name}</li>)}
    </ul>
    {order.instructions && <p className="mt-2 text-[11px] text-amber-300">Note: {order.instructions}</p>}
    {order.order_type === "delivery" && order.delivery_address && <p className="mt-2 text-[11px] text-neutral-400">📍 {order.delivery_address}</p>}
    <div className="mt-3 flex items-center justify-between gap-2">
      <span className="text-xs font-bold">{money(order.total)}{order.cash_due ? " · cash due" : ""}</span>
      {action && (action.kind === "status"
        ? <button onClick={() => onAct(order)} disabled={busy} className="brand-button rounded-lg px-3 py-1.5 text-[11px] font-bold disabled:opacity-50">{action.label}</button>
        : <span className="text-[10px] text-neutral-500">Enter number above</span>)}
    </div>
  </li>;
}

export default function CounterPage() {
  const [queue, setQueue] = useState<CounterQueue | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const mounted = useRef(true);

  const load = useCallback(async (quiet = false) => {
    if (!quiet) setLoading(true);
    try {
      const data = await adminApi.counterQueue();
      if (!mounted.current) return;
      setQueue(data);
      setError("");
    } catch (e) {
      if (mounted.current) setError(e instanceof Error ? e.message : "Could not load the queue.");
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    void load();
    const timer = setInterval(() => { if (!document.hidden) void load(true); }, REFRESH_MS);
    return () => { mounted.current = false; clearInterval(timer); };
  }, [load]);

  async function act(order: CounterOrder) {
    const action = order.primary_action;
    if (!action || action.kind !== "status") return;
    setBusyId(order.id);
    try {
      await adminApi.counterStatus(order.order_number, action.status);
      await load(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update the order.");
    } finally {
      setBusyId("");
    }
  }

  return <div className="space-y-6">
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="mb-2 text-[10px] font-black uppercase tracking-[.24em] text-[var(--brand)]">NYAMA KU KWANI / COUNTER</p>
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">Counter &amp; kitchen</h1>
        <p className="mt-2 text-sm text-neutral-400">Accept customers&apos; order numbers and move orders through the kitchen. Refreshes every 15 seconds.</p>
      </div>
      <button onClick={() => void load()} disabled={loading} className="inline-flex w-fit items-center gap-2 rounded-xl border border-[var(--border)] px-3.5 py-2.5 text-xs font-bold text-neutral-300 transition hover:bg-white/5 disabled:opacity-50">
        <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh
      </button>
    </div>

    <RedeemPanel onChanged={() => void load(true)} />

    {error && <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-900/70 bg-red-950/40 px-4 py-3 text-xs text-red-200"><TriangleAlert size={16} className="mt-0.5 shrink-0" />{error}</div>}
    {queue && queue.awaiting_payment > 0 && <p className="text-xs text-neutral-500">{queue.awaiting_payment} order{queue.awaiting_payment === 1 ? "" : "s"} still waiting for the customer to pay — they appear here once payment is confirmed.</p>}

    {loading && !queue ? <div className="flex min-h-32 items-center justify-center gap-2 text-sm text-neutral-400"><LoaderCircle size={17} className="animate-spin" />Loading queue…</div> :
      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
        {columns.map((col) => {
          const orders = queue?.[col.key] ?? [];
          return <section key={col.key} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 sm:p-4">
            <div className="mb-3 flex items-baseline justify-between">
              <div><h2 className="text-sm font-extrabold">{col.title}</h2><p className="text-[10px] text-neutral-500">{col.hint}</p></div>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-black">{orders.length}</span>
            </div>
            {orders.length === 0 ? <p className="py-6 text-center text-[11px] text-neutral-600">Nothing here</p> :
              <ul className="space-y-2.5">{orders.map((order) => <QueueCard key={order.id} order={order} busy={busyId === order.id} onAct={act} />)}</ul>}
          </section>;
        })}
      </div>}
  </div>;
}
