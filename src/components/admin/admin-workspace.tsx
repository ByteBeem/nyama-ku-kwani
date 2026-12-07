"use client";

import { type FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle, CheckCircle2, LoaderCircle, Pencil, Plus, RefreshCw,
  Search, SlidersHorizontal, Trash2, Upload, X,
} from "lucide-react";
import type { AdminPageConfig } from "@/lib/admin-pages";
import { API_URL } from "@/lib/config";
import {
  adminApi,
  adminApiRequest,
  type AdminRecordRow,
  type AdminSectionResponse,
} from "@/lib/admin-api";

function statusClass(value: string) {
  const v = value.toLowerCase();
  if (["active", "available", "verified", "completed", "paid", "ready", "success", "closed", "visible"].some(x => v.includes(x))) {
    return "border-emerald-900/70 bg-emerald-950/40 text-emerald-400";
  }
  if (["pending", "preparing", "low stock", "unpaid", "awaiting", "new", "unassigned"].some(x => v.includes(x))) {
    return "border-amber-900/70 bg-amber-950/40 text-amber-300";
  }
  if (["cancelled", "rejected", "expired", "out of stock", "flagged", "unavailable", "failed"].some(x => v.includes(x))) {
    return "border-red-900/70 bg-red-950/40 text-red-400";
  }
  return "border-white/10 bg-white/[.04] text-neutral-300";
}

const ORDER_STATUSES = [
  ["pending", "Pending"],
  ["confirmed", "Confirmed"],
  ["preparing", "Preparing"],
  ["ready", "Ready"],
  ["out_for_delivery", "Out for delivery"],
  ["completed", "Completed"],
  ["cancelled", "Cancelled"],
];
const ORDER_STATUS_LABEL: Record<string, string> = Object.fromEntries(ORDER_STATUSES);
const PAYMENT_STATUSES = [
  ["pending", "Pending"],
  ["paid", "Paid"],
  ["failed", "Failed"],
  ["refunded", "Refunded"],
];

export function AdminWorkspace({
  section,
  config,
}: {
  section: string;
  config: AdminPageConfig;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState(config.filters?.[0] ?? "All");
  const [rows, setRows] = useState<AdminRecordRow[]>([]);
  const [categoryRows, setCategoryRows] = useState<AdminRecordRow[]>([]);
  const [stats, setStats] = useState<AdminSectionResponse["stats"]>([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<AdminRecordRow | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [uploading, setUploading] = useState(false);

  async function uploadImage(file: File) {
    setUploading(true);
    setError("");
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch(`${API_URL}/api/v1/uploads/product-image`, {
        method: "POST",
        body,
        credentials: "include",
      });
      if (!response.ok) {
        let message = `Upload failed (${response.status})`;
        try {
          const parsed: { detail?: unknown } = await response.json();
          if (typeof parsed.detail === "string") message = parsed.detail;
        } catch { /* keep default message */ }
        throw new Error(message);
      }
      const result: { image: string } = await response.json();
      setForm(old => ({ ...old, "Image URL or file": result.image }));
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Could not upload the image.");
    } finally {
      setUploading(false);
    }
  }

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await adminApi.section(section);
      setRows(result.rows);
      setStats(result.stats);
      if (section === "products") {
        const categories = await adminApi.section("categories");
        setCategoryRows(categories.rows);
      }
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not load this section.");
    } finally {
      setLoading(false);
    }
  }, [section]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setFilter(config.filters?.[0] ?? "All");
  }, [config.filters]);

  const visibleRows = useMemo(() => rows.filter((row) => {
    const text = row.cells.join(" ").toLowerCase();
    const matchesSearch = text.includes(query.toLowerCase());
    const matchesFilter = filter.startsWith("All")
      || row.cells.some(cell => cell.toLowerCase().includes(filter.toLowerCase()));
    return matchesSearch && matchesFilter;
  }), [filter, query, rows]);

  const canEdit = ["products", "categories", "delivery"].includes(section)
    || ["inventory", "expenses", "cash", "promotions", "suppliers", "purchases", "staff", "settings"].includes(section);

  function openCreate() {
    setEditing(null);
    const initial: Record<string, string> = {};
    for (const field of config.fields) initial[field] = "";
    if (section === "products") initial.Availability = "Available";
    if (section === "categories") initial.Visibility = "Visible";
    if (section === "settings") initial["Store status"] = "Open";
    setForm(initial);
    setModal(true);
    setError("");
  }

  function openEdit(row: AdminRecordRow) {
    setEditing(row);
    const initial: Record<string, string> = {};
    for (const field of config.fields) {
      const value = row.data[field];
      initial[field] = value == null ? "" : String(value);
    }
    if (section === "products" && row.data.available != null) {
      initial.Availability = row.data.available ? "Available" : "Unavailable";
    }
    setForm(initial);
    setModal(true);
    setError("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (section === "products") {
        const selectedCategory = categoryRows.find(
          row => row.data["Category name"] === form.Category,
        );
        if (!selectedCategory) throw new Error("Choose an existing category.");
        if (!editing && selectedCategory.cells[2] !== "Visible") {
          throw new Error("Choose a visible category.");
        }
        const payload = {
          name: form["Product name"].trim(),
          description: form.Description.trim(),
          price: Number(form["Price (ZAR)"]),
          image: form["Image URL or file"].trim() || null,
          available: form.Availability === "Available",
          ...(editing ? { popular: Boolean(editing.data.popular) } : {}),
          ...(!editing || Number(editing.data.category_id) !== Number(selectedCategory.id)
            ? { category_id: Number(selectedCategory.id) }
            : {}),
        };
        if (!editing) Object.assign(payload, { category_id: Number(selectedCategory.id) });
        if (!payload.name || !Number.isFinite(payload.price) || payload.price <= 0) {
          throw new Error("Enter a product name and a valid price.");
        }
        await adminApiRequest(
          editing ? `/api/v1/products/${encodeURIComponent(editing.id)}` : "/api/v1/products/",
          {
            method: editing ? "PATCH" : "POST",
            body: JSON.stringify(payload),
          },
        );
      } else if (section === "categories") {
        const name = form["Category name"].trim();
        if (!name) throw new Error("Enter a category name.");
        const slug = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        if (!slug) throw new Error("Category name must contain letters or numbers.");
        const payload = {
          name,
          slug,
          description: form.Description.trim() || null,
          ...(editing ? { is_active: form.Visibility === "Visible" } : {}),
        };
        await adminApiRequest(
          editing
            ? `/api/v1/categories/${encodeURIComponent(editing.id)}`
            : "/api/v1/categories/",
          {
            method: editing ? "PATCH" : "POST",
            body: JSON.stringify(payload),
          },
        );
      } else if (editing) {
        await adminApi.updateRecord(section, editing.id, form);
      } else {
        await adminApi.createRecord(section, form);
      }
      setModal(false);
      setNotice(editing ? "Changes saved." : "Record saved.");
      await load();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save this record.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(row: AdminRecordRow) {
    if (!window.confirm(`Remove ${row.cells[0] || "this record"}?`)) return;
    setError("");
    try {
      if (section === "products") {
        await adminApiRequest(`/api/v1/products/${encodeURIComponent(row.id)}`, { method: "DELETE" });
      } else if (section === "categories") {
        await adminApiRequest(`/api/v1/categories/${encodeURIComponent(row.id)}`, { method: "DELETE" });
      } else {
        await adminApi.deleteRecord(section, row.id);
      }
      setNotice("Record removed or hidden.");
      await load();
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : "Could not remove this record.");
    }
  }

  async function updateStatus(row: AdminRecordRow, key: "status" | "payment_status", value: string) {
    setError("");
    try {
      await adminApi.updateRecord(section, row.id, { [key]: value });
      await load();
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Could not update status.");
    }
  }

  function fieldControl(field: string) {
    const commonClass = "w-full rounded-xl border border-[var(--border)] bg-[#0c0c0c] px-3.5 py-3 text-sm outline-none placeholder:text-neutral-700 focus:border-[var(--brand)]";
    if (section === "products" && field === "Category") {
      return <select value={form[field] ?? ""} onChange={event => setForm(old => ({ ...old, [field]: event.target.value }))} required className={commonClass}>
        <option value="">Choose category</option>
        {categoryRows.filter(row => row.cells[2] === "Visible" || row.id === String(editing?.data.category_id ?? "")).map(row => <option key={row.id} value={String(row.data["Category name"] ?? "")}>{String(row.data["Category name"] ?? "")}</option>)}
      </select>;
    }
    const options = section === "products" && field === "Availability"
      ? ["Available", "Unavailable"]
      : section === "categories" && field === "Visibility"
        ? ["Visible", "Hidden"]
        : section === "delivery" && field === "Fulfilment type"
          ? ["delivery", "collection"]
          : section === "settings" && field === "Store status"
            ? ["Open", "Closed"]
            : [];
    if (options.length) {
      return <select value={form[field] ?? options[0]} onChange={event => setForm(old => ({ ...old, [field]: event.target.value }))} className={commonClass}>
        {options.map(option => <option key={option} value={option}>{option}</option>)}
      </select>;
    }
    if (section === "products" && field === "Image URL or file") {
      return <div className="space-y-2">
        <input type="text" value={form[field] ?? ""} onChange={event => setForm(old => ({ ...old, [field]: event.target.value }))} placeholder="Paste an image URL, or upload below" className={commonClass}/>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-[11px] font-bold text-neutral-300 hover:bg-white/5">
          {uploading ? <LoaderCircle size={13} className="animate-spin"/> : <Upload size={13}/>}{uploading ? "Uploading…" : "Upload image (JPG, PNG, WebP)"}
          <input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} className="sr-only" onChange={event => { const file = event.target.files?.[0]; event.target.value = ""; if (file) void uploadImage(file); }}/>
        </label>
        {form[field] && /^https?:|^\//.test(form[field]) && <div className="text-[10px] text-neutral-500 break-all">{form[field]}</div>}
      </div>;
    }
    const numeric = /price|amount|quantity|level|fee|subtotal|tax|total|items|limit|min order/i.test(field);
    const email = field.toLowerCase().includes("email");
    return <input
      type={numeric ? "number" : email ? "email" : field.toLowerCase().includes("date") ? "date" : "text"}
      min={numeric ? "0" : undefined}
      step={numeric ? "0.01" : undefined}
      required={field === config.fields[0] || (section === "products" && ["Price (ZAR)", "Category"].includes(field))}
      value={form[field] ?? ""}
      onChange={event => setForm(old => ({ ...old, [field]: event.target.value }))}
      placeholder={`Enter ${field.toLowerCase()}`}
      className={commonClass}
    />;
  }

  return <div className="space-y-6">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="mb-2 text-[10px] font-black uppercase tracking-[.24em] text-[var(--brand)]">NYAMA KU KWANI / ADMIN</p>
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">{config.title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-400">{config.description}</p>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        <button onClick={() => void load()} disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-3.5 py-2.5 text-xs font-bold text-neutral-300 transition hover:bg-white/5 disabled:opacity-50">
          <RefreshCw size={14} className={loading ? "animate-spin" : ""}/> Refresh
        </button>
        {config.action && <button onClick={openCreate} className="brand-button inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold"><Plus size={16}/>{config.action}</button>}
      </div>
    </div>

    {notice && <div className="flex items-start gap-2 rounded-xl border border-emerald-900/60 bg-emerald-950/30 px-4 py-3 text-xs text-emerald-300"><CheckCircle2 size={16} className="mt-0.5 shrink-0"/>{notice}<button className="ml-auto" onClick={() => setNotice("")} aria-label="Dismiss notification"><X size={14}/></button></div>}
    {error && <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-900/70 bg-red-950/40 px-4 py-3 text-xs text-red-200"><AlertTriangle size={16} className="mt-0.5 shrink-0"/><span>{error}</span><button className="ml-auto" onClick={() => setError("")} aria-label="Dismiss error"><X size={14}/></button></div>}

    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {stats.map(stat => <div key={stat.label} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
        <p className="text-[11px] font-semibold text-neutral-500">{stat.label}</p>
        <p className="mt-2 text-xl font-black tracking-tight sm:text-2xl">{stat.value}</p>
        <p className="mt-1 text-[10px] text-neutral-600">{stat.note}</p>
      </div>)}
    </div>

    <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
      <div className="flex flex-col gap-3 border-b border-[var(--border)] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div><h2 className="text-sm font-extrabold">Records</h2><p className="mt-1 text-[11px] text-neutral-500">{loading ? "Loading saved records…" : `${visibleRows.length} records shown`}</p></div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative min-w-0 sm:w-64"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500"/><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search records..." className="w-full rounded-xl border border-[var(--border)] bg-[#0d0d0d] py-2.5 pl-9 pr-3 text-xs outline-none placeholder:text-neutral-600 focus:border-[var(--brand)]"/></div>
          {config.filters && <div className="relative"><SlidersHorizontal size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500"/><select value={filter} onChange={event => setFilter(event.target.value)} className="w-full appearance-none rounded-xl border border-[var(--border)] bg-[#0d0d0d] py-2.5 pl-9 pr-8 text-xs text-neutral-300 outline-none focus:border-[var(--brand)] sm:w-auto">{config.filters.map(item => <option key={item}>{item}</option>)}</select></div>}
        </div>
      </div>
      <div className="admin-scrollbar overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-xs">
          <thead className="bg-white/[.025] text-[10px] font-extrabold uppercase tracking-wider text-neutral-500"><tr>{config.columns.map(column => <th key={column} className="whitespace-nowrap px-5 py-4">{column}</th>)}<th className="px-5 py-4 text-right">Actions</th></tr></thead>
          <tbody className="divide-y divide-[var(--border)]">
            {visibleRows.map(row => <tr key={row.id} className="transition hover:bg-white/[.025]">
              {config.columns.map((column, index) => {
                const value = row.cells[index] ?? "—";
                return <td key={column} className="whitespace-nowrap px-5 py-4 text-neutral-300">
                  {index === 0 ? <span className="font-bold text-white">{value}</span> : /(status|availability|visibility|payment status|result)/i.test(column) ? <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold ${statusClass(value)}`}>{value}</span> : value}
                </td>;
              })}
              <td className="whitespace-nowrap px-5 py-4 text-right">
                <div className="flex items-center justify-end gap-1">
                  {section === "orders" && (() => {
                    const current = String(row.data.status ?? "pending");
                    const next = Array.isArray(row.data.next_statuses) ? (row.data.next_statuses as string[]) : [];
                    const options = [current, ...next.filter(value => value !== current)];
                    return <select aria-label={`Update status for ${row.cells[0]}`} value={current} disabled={options.length === 1} onChange={event => void updateStatus(row, "status", event.target.value)} className="max-w-40 rounded-lg border border-[var(--border)] bg-[#0d0d0d] px-2 py-2 text-[10px] text-neutral-300 disabled:opacity-50">
                      {options.map(value => <option key={value} value={value}>{ORDER_STATUS_LABEL[value] ?? value}</option>)}
                    </select>;
                  })()}
                  {section === "payments" && <select aria-label={`Update payment for ${row.cells[0]}`} value={String(row.data.payment_status ?? "pending")} onChange={event => void updateStatus(row, "payment_status", event.target.value)} className="max-w-32 rounded-lg border border-[var(--border)] bg-[#0d0d0d] px-2 py-2 text-[10px] text-neutral-300">
                    {PAYMENT_STATUSES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>}
                  {canEdit && row.data.system_account !== true && <button onClick={() => openEdit(row)} className="rounded-lg p-2 text-neutral-500 hover:bg-white/10 hover:text-white" aria-label={`Edit ${row.cells[0]}`}><Pencil size={15}/></button>}
                  {canEdit && row.data.system_account !== true && section !== "delivery" && <button onClick={() => void remove(row)} className="rounded-lg p-2 text-neutral-500 hover:bg-red-950/60 hover:text-red-300" aria-label={`Remove ${row.cells[0]}`}><Trash2 size={15}/></button>}
                </div>
              </td>
            </tr>)}
            {!loading && visibleRows.length === 0 && <tr><td colSpan={config.columns.length + 1} className="px-5 py-12 text-center text-neutral-500">{error ? "Records could not be loaded." : "No saved records match this search."}</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="flex flex-col gap-2 border-t border-[var(--border)] px-4 py-3 text-[10px] text-neutral-600 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <span>{loading ? "Loading…" : `Showing ${visibleRows.length} of ${rows.length} saved records`}</span>
        <span>Changes are saved to the store database.</span>
      </div>
    </section>

    {modal && <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-5" onMouseDown={event => { if (event.target === event.currentTarget && !saving) setModal(false); }}>
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-t-2xl border border-[var(--border)] bg-[#151515] p-5 shadow-2xl sm:rounded-2xl sm:p-6">
        <div className="mb-5 flex items-start justify-between"><div><p className="text-[10px] font-black uppercase tracking-[.2em] text-[var(--brand)]">{editing ? "EDIT RECORD" : "NEW RECORD"}</p><h3 className="mt-1 text-xl font-black">{editing ? "Update record" : config.action}</h3></div><button onClick={() => setModal(false)} disabled={saving} className="rounded-lg p-2 text-neutral-400 hover:bg-white/5" aria-label="Close"><X size={18}/></button></div>
        <form onSubmit={submit}>
          <div className="grid gap-4 sm:grid-cols-2">{config.fields.map((field, index) => <label key={field} className={`block ${index === 0 && config.fields.length % 2 === 1 ? "sm:col-span-2" : ""}`}><span className="mb-1.5 block text-[11px] font-bold text-neutral-400">{field}</span>{fieldControl(field)}</label>)}</div>
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><button type="button" onClick={() => setModal(false)} disabled={saving} className="rounded-xl border border-[var(--border)] px-4 py-3 text-xs font-bold text-neutral-300 hover:bg-white/5">Cancel</button><button type="submit" disabled={saving} className="brand-button inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-extrabold disabled:opacity-60">{saving && <LoaderCircle size={14} className="animate-spin"/>}{saving ? "Saving…" : "Save changes"}</button></div>
        </form>
      </div>
    </div>}
  </div>;
}
