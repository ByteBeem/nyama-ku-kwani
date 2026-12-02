"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Activity, BarChart3, Boxes, ChefHat, ChevronLeft, ClipboardList,
  CreditCard, FileText, LayoutDashboard, Menu, Package, Percent,
  Receipt, Settings, ShoppingBasket, Truck, Users, Wallet, X,
  Tags, ShieldCheck, Store
} from "lucide-react";

const groups = [
  { label: "Overview", items: [{ label: "Dashboard", href: "/admin", icon: LayoutDashboard }] },
  { label: "Operations", items: [
    { label: "Orders", href: "/admin/orders", icon: ClipboardList },
    { label: "Menu & products", href: "/admin/products", icon: ChefHat },
    { label: "Categories", href: "/admin/categories", icon: Tags },
    { label: "Payments", href: "/admin/payments", icon: CreditCard },
    { label: "Delivery & collection", href: "/admin/delivery", icon: Truck },
  ]},
  { label: "Business", items: [
    { label: "Inventory", href: "/admin/inventory", icon: Boxes },
    { label: "Customers", href: "/admin/customers", icon: Users },
    { label: "Expenses", href: "/admin/expenses", icon: Wallet },
    { label: "Cash reconciliation", href: "/admin/cash", icon: Receipt },
    { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
    { label: "Promotions", href: "/admin/promotions", icon: Percent },
  ]},
  { label: "Advanced", items: [
    { label: "Suppliers", href: "/admin/suppliers", icon: Store },
    { label: "Purchases", href: "/admin/purchases", icon: ShoppingBasket },
    { label: "Receipts & invoices", href: "/admin/receipts", icon: FileText },
    { label: "Reports", href: "/admin/reports", icon: BarChart3 },
    { label: "Staff & roles", href: "/admin/staff", icon: ShieldCheck },
    { label: "Audit log", href: "/admin/audit", icon: Activity },
    { label: "Settings", href: "/admin/settings", icon: Settings },
  ]},
];

function SidebarContent({ close }: { close?: () => void }) {
  const pathname = usePathname();
  return <div className="flex h-full flex-col">
    <div className="flex h-[76px] items-center gap-3 border-b border-[var(--border)] px-5">
      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl bg-white/5">
        <Image src="/logo.jpg" alt="Nyama Ku Kwani" fill sizes="40px" className="object-contain p-1" />
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-black tracking-wide">NYAMA KU KWANI</p>
        <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[var(--brand)]">Admin console</p>
      </div>
      {close && <button onClick={close} className="ml-auto rounded-lg p-2 text-[var(--muted)] hover:bg-white/5 lg:hidden" aria-label="Close menu"><X size={19}/></button>}
    </div>
    <nav className="admin-scrollbar flex-1 space-y-6 overflow-y-auto px-3 py-5">
      {groups.map(group => <section key={group.label}>
        <p className="mb-2 px-3 text-[10px] font-extrabold uppercase tracking-[.2em] text-neutral-600">{group.label}</p>
        <div className="space-y-1">
          {group.items.map(item => {
            const active = item.href === "/admin" ? pathname === "/admin" : pathname === item.href || pathname.startsWith(item.href + "/");
            const Icon = item.icon;
            return <Link key={item.href} href={item.href} onClick={close}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition ${active ? "bg-[var(--brand)] text-white shadow-lg shadow-red-950/30" : "text-neutral-400 hover:bg-white/[.05] hover:text-white"}`}>
              <Icon size={17} strokeWidth={2}/><span>{item.label}</span>
            </Link>;
          })}
        </div>
      </section>)}
    </nav>
    <div className="border-t border-[var(--border)] p-4">
      <Link href="/" className="flex items-center gap-2 rounded-xl border border-[var(--border)] px-3 py-3 text-xs font-bold text-neutral-300 transition hover:border-[var(--brand)] hover:text-white">
        <ChevronLeft size={16}/> View online store
      </Link>
      <p className="mt-3 text-center text-[10px] text-neutral-600">NYAMA KU KWANI · BUSINESS MANAGEMENT</p>
    </div>
  </div>;
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  return <div className="min-h-screen bg-[var(--background)] text-white">
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] border-r border-[var(--border)] bg-[#101010] lg:block">
      <SidebarContent/>
    </aside>
    {mobileOpen && <div className="fixed inset-0 z-50 lg:hidden">
      <button aria-label="Close navigation overlay" onClick={() => setMobileOpen(false)} className="absolute inset-0 bg-black/75"/>
      <aside className="absolute inset-y-0 left-0 w-[min(300px,86vw)] border-r border-[var(--border)] bg-[#101010] shadow-2xl">
        <SidebarContent close={() => setMobileOpen(false)}/>
      </aside>
    </div>}
    <div className="min-h-screen lg:pl-[264px]">
      <header className="sticky top-0 z-20 flex h-[68px] items-center justify-between border-b border-[var(--border)] bg-[#0a0a0a]/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button onClick={() => setMobileOpen(true)} className="rounded-lg border border-[var(--border)] p-2 text-neutral-300 hover:bg-white/5 lg:hidden" aria-label="Open navigation"><Menu size={19}/></button>
          <div><p className="text-sm font-bold">Business management</p><p className="hidden text-[11px] text-neutral-500 sm:block">Manage your store operations</p></div>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <span className="hidden rounded-full border border-emerald-900/70 bg-emerald-950/40 px-3 py-1.5 text-[10px] font-bold text-emerald-400 sm:inline-flex">DEMO MODE</span>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--brand)] text-xs font-black">NK</div>
          <div className="hidden sm:block"><p className="text-xs font-bold">Store administrator</p><p className="text-[10px] text-neutral-500">Administrator</p></div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  </div>;
}
