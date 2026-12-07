"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle, ArrowRight, ChefHat, ClipboardList,
  CreditCard, LoaderCircle, RefreshCw, ScanLine, Truck,
} from "lucide-react";
import { adminApi, type AdminDashboardResponse } from "@/lib/admin-api";
import { RedeemPanel } from "@/components/admin/redeem-panel";

const quickLinks = [
  { title: "Counter & kitchen", description: "Accept order numbers and run the kitchen queue.", href: "/admin/counter", icon: ScanLine, color: "text-emerald-300" },
  { title: "Manage orders", description: "Review and update customer orders.", href: "/admin/orders", icon: ClipboardList, color: "text-red-400" },
  { title: "Update menu", description: "Manage products, prices and availability.", href: "/admin/products", icon: ChefHat, color: "text-orange-300" },
  { title: "Verify payments", description: "Review and update order payment status.", href: "/admin/payments", icon: CreditCard, color: "text-amber-300" },
  { title: "Fulfil orders", description: "Coordinate delivery and collection.", href: "/admin/delivery", icon: Truck, color: "text-sky-300" },
];

const money = (amount: number) => new Intl.NumberFormat("en-ZA", {
  style: "currency",
  currency: "ZAR",
  maximumFractionDigits: 2,
}).format(amount);

export default function AdminDashboard() {
  const [data, setData] = useState<AdminDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(await adminApi.dashboard());
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not load store metrics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const metrics = data ? [
    { label: "Revenue today", value: money(data.revenue_today), note: "From saved non-cancelled orders" },
    { label: "Orders today", value: String(data.orders_today), note: `${data.pending_orders} currently pending` },
    { label: "Average order value", value: money(data.average_order_value), note: "Today's active orders" },
    { label: "Registered customers", value: String(data.customers), note: `${data.total_orders} total orders` },
  ] : [];
  const maxSales = Math.max(1, ...(data?.sales_by_day.map(day => day.sales) ?? []));

  return <div className="space-y-7">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="mb-2 text-[10px] font-black uppercase tracking-[.24em] text-[var(--brand)]">NYAMA KU KWANI / OVERVIEW</p>
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">Store operations</h1>
        <p className="mt-2 text-sm text-neutral-400">Live figures from saved orders and customer accounts.</p>
      </div>
      <button onClick={() => void load()} disabled={loading} className="inline-flex w-fit items-center gap-2 rounded-xl border border-[var(--border)] px-3.5 py-2.5 text-xs font-bold text-neutral-300 transition hover:bg-white/5 disabled:opacity-50">
        <RefreshCw size={14} className={loading ? "animate-spin" : ""}/> Refresh data
      </button>
    </div>

    {error && <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-900/70 bg-red-950/40 px-4 py-3 text-xs text-red-200"><AlertTriangle size={16} className="mt-0.5 shrink-0"/>{error}</div>}

    <RedeemPanel onChanged={() => void load()} />

    {loading && !data ? <div className="flex min-h-44 items-center justify-center gap-2 text-sm text-neutral-400"><LoaderCircle size={17} className="animate-spin"/>Loading store metrics…</div> : <>
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Awaiting counter", value: data?.awaiting_pickup ?? 0, note: "Paid · customer yet to show number", href: "/admin/counter" },
          { label: "In the kitchen", value: data?.in_kitchen ?? 0, note: "Being prepared", href: "/admin/counter" },
          { label: "Ready to serve", value: data?.ready_to_serve ?? 0, note: "Waiting for collection", href: "/admin/counter" },
          { label: "Refunds due", value: data?.refunds_due ?? 0, note: "Cancelled after payment", href: "/admin/orders" },
        ].map((card) => <Link key={card.label} href={card.href} className={`rounded-2xl border bg-[var(--surface)] p-4 transition hover:border-[var(--brand)] sm:p-5 ${card.label === "Refunds due" && card.value > 0 ? "border-amber-700" : "border-[var(--border)]"}`}>
          <p className="text-[11px] font-semibold text-neutral-500">{card.label}</p>
          <p className="mt-2 text-2xl font-black">{card.value}</p>
          <p className="mt-1 text-[10px] text-neutral-600">{card.note}</p>
        </Link>)}
      </section>

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {metrics.map((metric) => <div key={metric.label} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
          <p className="text-[11px] font-semibold text-neutral-500">{metric.label}</p>
          <p className="mt-2 text-xl font-black sm:text-2xl">{metric.value}</p>
          <p className="mt-1 text-[10px] text-neutral-600">{metric.note}</p>
        </div>)}
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
          <div className="mb-5 flex items-center justify-between">
            <div><h2 className="text-sm font-extrabold">Sales overview</h2><p className="mt-1 text-[11px] text-neutral-500">Last seven days · saved orders</p></div>
            <Link href="/admin/analytics" className="text-[11px] font-bold text-[var(--brand)] hover:text-white">View analytics <ArrowRight className="ml-1 inline" size={13}/></Link>
          </div>
          <div className="flex h-48 items-end gap-2 border-b border-l border-[var(--border)] px-2 pb-2 sm:gap-4 sm:px-4">
            {data?.sales_by_day.map((day) => {
              const label = new Intl.DateTimeFormat("en", { weekday: "short" }).format(new Date(`${day.date}T12:00:00`));
              const height = day.sales ? Math.max(4, day.sales / maxSales * 88) : 0;
              return <div key={day.date} className="group relative flex h-full flex-1 flex-col justify-end gap-2">
                <div title={`${label}: ${money(day.sales)} · ${day.orders} orders`} className="w-full rounded-t-md bg-gradient-to-t from-[var(--brand-dark)] to-[var(--brand)] opacity-90" style={{ height: `${height}%` }}/>
                <span className="text-center text-[9px] text-neutral-600">{label}</span>
              </div>;
            })}
          </div>
          <div className="mt-3 flex items-center justify-between text-[10px] text-neutral-500"><span><span className="mr-1 inline-block h-2 w-2 rounded-sm bg-[var(--brand)]"/> Gross sales</span><span>Revenue: {money(data?.revenue_today ?? 0)} today</span></div>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
          <h2 className="text-sm font-extrabold">Needs attention</h2><p className="mt-1 text-[11px] text-neutral-500">Current order queue</p>
          <div className="mt-4 space-y-3">
            <Link href="/admin/orders" className="flex items-start gap-3 rounded-xl border border-[var(--border)] p-3 transition hover:border-[var(--brand)]">
              <div className="rounded-lg bg-red-950/50 p-2 text-[var(--brand)]"><AlertTriangle size={15}/></div>
              <div className="min-w-0 flex-1"><p className="text-xs font-bold">{data?.pending_orders ?? 0} pending orders</p><p className="mt-1 text-[10px] leading-4 text-neutral-500">Review orders waiting for confirmation.</p></div><ArrowRight size={15} className="mt-1 text-neutral-600"/>
            </Link>
            <Link href="/admin/payments" className="flex items-start gap-3 rounded-xl border border-[var(--border)] p-3 transition hover:border-[var(--brand)]">
              <div className="rounded-lg bg-amber-950/50 p-2 text-amber-300"><CreditCard size={15}/></div>
              <div className="min-w-0 flex-1"><p className="text-xs font-bold">{data?.pending_payments ?? 0} payments pending</p><p className="mt-1 text-[10px] leading-4 text-neutral-500">Check and update order payment status.</p></div><ArrowRight size={15} className="mt-1 text-neutral-600"/>
            </Link>
          </div>
        </div>
      </section>
    </>}

    <section>
      <div className="mb-4"><h2 className="text-sm font-extrabold">Quick access</h2><p className="mt-1 text-[11px] text-neutral-500">Common store tasks</p></div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {quickLinks.map(item => { const Icon = item.icon; return <Link href={item.href} key={item.title} className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 transition hover:-translate-y-0.5 hover:border-[var(--brand)] sm:p-5">
          <Icon size={20} className={item.color}/><h3 className="mt-4 text-sm font-extrabold">{item.title}</h3><p className="mt-1 min-h-10 text-[11px] leading-5 text-neutral-500">{item.description}</p><span className="mt-3 inline-flex items-center gap-1 text-[10px] font-bold text-[var(--brand)]">Open section <ArrowRight size={12} className="transition group-hover:translate-x-1"/></span>
        </Link>; })}
      </div>
    </section>
  </div>;
}
