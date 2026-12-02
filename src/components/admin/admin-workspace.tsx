"use client";

import { useMemo, useState } from "react";
import { Search, Plus, Download, MoreHorizontal, ArrowUpRight, X, SlidersHorizontal, FileDown, CheckCircle2, Clock3, AlertTriangle } from "lucide-react";
import type { AdminPageConfig } from "@/lib/admin-pages";

function statusClass(value: string) {
  const v = value.toLowerCase();
  if (["active","available","verified","completed","paid","ready","success","closed","visible"].some(x => v.includes(x))) return "border-emerald-900/70 bg-emerald-950/40 text-emerald-400";
  if (["pending","preparing","low stock","unpaid","awaiting","new","unassigned"].some(x => v.includes(x))) return "border-amber-900/70 bg-amber-950/40 text-amber-300";
  if (["cancelled","rejected","expired","out of stock","flagged","unavailable"].some(x => v.includes(x))) return "border-red-900/70 bg-red-950/40 text-red-400";
  return "border-white/10 bg-white/[.04] text-neutral-300";
}

export function AdminWorkspace({ config }: { config: AdminPageConfig }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState(config.filters?.[0] ?? "All");
  const [rows, setRows] = useState(config.rows);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState<Record<string,string>>({});
  const [notice, setNotice] = useState("");
  const visibleRows = useMemo(() => rows.filter(row => row.join(" ").toLowerCase().includes(query.toLowerCase()) && (filter === "All" || filter === "All orders" || row.some(cell => cell.toLowerCase().includes(filter.toLowerCase())))), [rows, query, filter]);

  function submitDemo() {
    const primary = Object.values(form).find(Boolean) || "New record";
    setRows(old => [[primary, ...config.columns.slice(1).map((_, i) => i === 0 ? "New" : "—")], ...old]);
    setForm({});
    setModal(false);
    setNotice("Demo record added locally. Connect your API to save this permanently.");
    window.setTimeout(() => setNotice(""), 4500);
  }

  return <div className="space-y-6">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="mb-2 text-[10px] font-black uppercase tracking-[.24em] text-[var(--brand)]">NYAMA KU KWANI / ADMIN</p>
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">{config.title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-400">{config.description}</p>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        <button onClick={() => setNotice("Export is a demo action. Connect a report/export endpoint.")} className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-3.5 py-2.5 text-xs font-bold text-neutral-300 transition hover:bg-white/5"><Download size={15}/> Export</button>
        {config.action && <button onClick={() => setModal(true)} className="brand-button inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold"><Plus size={16}/>{config.action}</button>}
      </div>
    </div>

    {notice && <div className="flex items-start gap-2 rounded-xl border border-emerald-900/60 bg-emerald-950/30 px-4 py-3 text-xs text-emerald-300"><CheckCircle2 size={16} className="mt-0.5 shrink-0"/>{notice}</div>}

    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {config.stats.map((stat,i) => <div key={stat.label} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
        <p className="text-[11px] font-semibold text-neutral-500">{stat.label}</p>
        <p className="mt-2 text-xl font-black tracking-tight sm:text-2xl">{stat.value}</p>
        <p className="mt-1 text-[10px] text-neutral-600">{stat.note}</p>
      </div>)}
    </div>

    <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
      <div className="flex flex-col gap-3 border-b border-[var(--border)] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div><h2 className="text-sm font-extrabold">Records</h2><p className="mt-1 text-[11px] text-neutral-500">{visibleRows.length} records shown · demo data</p></div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative min-w-0 sm:w-64"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search records..." className="w-full rounded-xl border border-[var(--border)] bg-[#0d0d0d] py-2.5 pl-9 pr-3 text-xs outline-none placeholder:text-neutral-600 focus:border-[var(--brand)]"/></div>
          {config.filters && <div className="relative"><SlidersHorizontal size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500"/><select value={filter} onChange={e=>setFilter(e.target.value)} className="w-full appearance-none rounded-xl border border-[var(--border)] bg-[#0d0d0d] py-2.5 pl-9 pr-8 text-xs text-neutral-300 outline-none focus:border-[var(--brand)] sm:w-auto">{config.filters.map(f=><option key={f}>{f}</option>)}</select></div>}
        </div>
      </div>
      <div className="admin-scrollbar overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-xs">
          <thead className="bg-white/[.025] text-[10px] font-extrabold uppercase tracking-wider text-neutral-500"><tr>{config.columns.map(col=><th key={col} className="whitespace-nowrap px-5 py-4">{col}</th>)}<th className="px-5 py-4 text-right">Actions</th></tr></thead>
          <tbody className="divide-y divide-[var(--border)]">
            {visibleRows.map((row,i)=><tr key={i} className="transition hover:bg-white/[.025]">
              {config.columns.map((col,j)=><td key={col} className="whitespace-nowrap px-5 py-4 text-neutral-300">
                {j === 0 ? <span className="font-bold text-white">{row[j] ?? "—"}</span> : (row[j] && /(status|availability|visibility|payment status|result)/i.test(col)) ? <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold ${statusClass(row[j])}`}>{row[j]}</span> : row[j] ?? "—"}
              </td>)}
              <td className="px-5 py-4 text-right"><button onClick={()=>setNotice(`Demo action selected for ${row[0]}. Connect an edit/detail route here.`)} className="rounded-lg p-2 text-neutral-500 hover:bg-white/10 hover:text-white" aria-label={`Actions for ${row[0]}`}><MoreHorizontal size={17}/></button></td>
            </tr>)}
            {visibleRows.length===0 && <tr><td colSpan={config.columns.length+1} className="px-5 py-12 text-center text-neutral-500">No matching records. Try another search.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="flex flex-col gap-2 border-t border-[var(--border)] px-4 py-3 text-[10px] text-neutral-600 sm:flex-row sm:items-center sm:justify-between sm:px-5"><span>Showing {visibleRows.length} of {rows.length} demo records</span><span>Live data will appear after API integration</span></div>
    </section>

    <div className="grid gap-3 md:grid-cols-2">
      <div className="flex gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"><div className="rounded-xl bg-red-950/50 p-2.5 text-[var(--brand)]"><AlertTriangle size={17}/></div><div><p className="text-xs font-bold">Demo environment</p><p className="mt-1 text-[11px] leading-5 text-neutral-500">The figures and records on this screen are sample content. No customer or payment data is being changed.</p></div></div>
      <div className="flex gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"><div className="rounded-xl bg-white/5 p-2.5 text-neutral-300"><Clock3 size={17}/></div><div><p className="text-xs font-bold">Ready for backend integration</p><p className="mt-1 text-[11px] leading-5 text-neutral-500">Connect authenticated endpoints and replace local demo handlers with API requests.</p></div></div>
    </div>

    {modal && <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-5" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(false)}}>
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-t-2xl border border-[var(--border)] bg-[#151515] p-5 shadow-2xl sm:rounded-2xl sm:p-6">
        <div className="mb-5 flex items-start justify-between"><div><p className="text-[10px] font-black uppercase tracking-[.2em] text-[var(--brand)]">NEW RECORD</p><h3 className="mt-1 text-xl font-black">{config.action}</h3><p className="mt-1 text-xs text-neutral-500">Demo form · connect to your API later</p></div><button onClick={()=>setModal(false)} className="rounded-lg p-2 text-neutral-400 hover:bg-white/5" aria-label="Close"><X size={18}/></button></div>
        <div className="grid gap-4 sm:grid-cols-2">{config.fields.map((field,i)=><label key={field} className={`block ${i===0 && config.fields.length%2===1 ? "sm:col-span-2" : ""}`}><span className="mb-1.5 block text-[11px] font-bold text-neutral-400">{field}</span><input value={form[field]??""} onChange={e=>setForm(old=>({...old,[field]:e.target.value}))} placeholder={`Enter ${field.toLowerCase()}`} className="w-full rounded-xl border border-[var(--border)] bg-[#0c0c0c] px-3.5 py-3 text-sm outline-none placeholder:text-neutral-700 focus:border-[var(--brand)]"/></label>)}</div>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><button onClick={()=>setModal(false)} className="rounded-xl border border-[var(--border)] px-4 py-3 text-xs font-bold text-neutral-300 hover:bg-white/5">Cancel</button><button onClick={submitDemo} className="brand-button rounded-xl px-5 py-3 text-xs font-extrabold">Save demo record</button></div>
      </div>
    </div>}
  </div>;
}
