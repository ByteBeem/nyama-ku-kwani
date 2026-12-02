import Link from "next/link";
import { ArrowRight, ClipboardList, ChefHat, CreditCard, Truck, AlertTriangle, TrendingUp, Clock3 } from "lucide-react";

const quick = [
  {title:"Manage orders",desc:"Accept, prepare and complete customer orders.",href:"/admin/orders",icon:ClipboardList,count:"8 new",color:"text-red-400"},
  {title:"Update menu",desc:"Edit products, prices, categories and availability.",href:"/admin/products",icon:ChefHat,count:"32 items",color:"text-orange-300"},
  {title:"Verify payments",desc:"Review EFT references and payment status.",href:"/admin/payments",icon:CreditCard,count:"4 pending",color:"text-amber-300"},
  {title:"Fulfil orders",desc:"Coordinate delivery and collection handovers.",href:"/admin/delivery",icon:Truck,count:"3 to dispatch",color:"text-sky-300"},
];

export default function AdminDashboard() {
 return <div className="space-y-7">
  <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
   <div><p className="mb-2 text-[10px] font-black uppercase tracking-[.24em] text-[var(--brand)]">NYAMA KU KWANI / OVERVIEW</p><h1 className="text-2xl font-black tracking-tight sm:text-3xl">Good day, Administrator</h1><p className="mt-2 text-sm text-neutral-400">Here is your store operations overview.</p></div>
   <span className="w-fit rounded-full border border-emerald-900/70 bg-emerald-950/40 px-3 py-2 text-[10px] font-bold text-emerald-400">DEMO DATA · NOT LIVE</span>
  </div>
  <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
   {[["Today's revenue","R2,840","+12.4% vs previous day"],["Orders today","26","8 need attention"],["Average order value","R109.23","Demo calculation"],["Estimated gross profit","R940","After sample costs"]].map((s,i)=><div key={s[0]} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5"><p className="text-[11px] font-semibold text-neutral-500">{s[0]}</p><p className="mt-2 text-xl font-black sm:text-2xl">{s[1]}</p><p className={`mt-1 text-[10px] ${i===0?"text-emerald-400":"text-neutral-600"}`}>{s[2]}</p></div>)}
  </section>
  <section className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
   <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
    <div className="mb-5 flex items-center justify-between"><div><h2 className="text-sm font-extrabold">Sales overview</h2><p className="mt-1 text-[11px] text-neutral-500">Illustrative weekly performance</p></div><Link href="/admin/analytics" className="text-[11px] font-bold text-[var(--brand)] hover:text-white">View analytics <ArrowRight className="ml-1 inline" size={13}/></Link></div>
    <div className="flex h-48 items-end gap-2 border-b border-l border-[var(--border)] px-2 pb-2 sm:gap-4 sm:px-4">
     {[38,58,47,78,64,91,72].map((v,i)=><div key={i} className="flex h-full flex-1 flex-col justify-end gap-2"><div className="w-full rounded-t-md bg-gradient-to-t from-[var(--brand-dark)] to-[var(--brand)] opacity-90" style={{height:`${v}%`}}/><span className="text-center text-[9px] text-neutral-600">{["M","T","W","T","F","S","S"][i]}</span></div>)}
    </div><div className="mt-3 flex items-center justify-between text-[10px] text-neutral-500"><span><span className="mr-1 inline-block h-2 w-2 rounded-sm bg-[var(--brand)]"/> Gross sales</span><span>Connect analytics API for actual figures</span></div>
   </div>
   <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5"><h2 className="text-sm font-extrabold">Needs attention</h2><p className="mt-1 text-[11px] text-neutral-500">Items that may need action</p>
    <div className="mt-4 space-y-3">
     {[["8 new orders","Review and accept incoming orders","/admin/orders"],["4 payments pending","Verify customer payment references","/admin/payments"],["6 low-stock ingredients","Check inventory and reorder","/admin/inventory"]].map((x,i)=><Link key={x[0]} href={x[2]} className="flex items-start gap-3 rounded-xl border border-[var(--border)] p-3 transition hover:border-[var(--brand)]"><div className="rounded-lg bg-red-950/50 p-2 text-[var(--brand)]"><AlertTriangle size={15}/></div><div className="min-w-0 flex-1"><p className="text-xs font-bold">{x[0]}</p><p className="mt-1 text-[10px] leading-4 text-neutral-500">{x[1]}</p></div><ArrowRight size={15} className="mt-1 text-neutral-600"/></Link>)}
    </div>
   </div>
  </section>
  <section><div className="mb-4 flex items-end justify-between"><div><h2 className="text-sm font-extrabold">Quick access</h2><p className="mt-1 text-[11px] text-neutral-500">Common daily tasks</p></div></div>
   <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{quick.map(item=>{const Icon=item.icon;return <Link href={item.href} key={item.title} className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 transition hover:-translate-y-0.5 hover:border-[var(--brand)] sm:p-5"><div className="flex items-center justify-between"><Icon size={20} className={item.color}/><span className="rounded-full bg-white/[.05] px-2 py-1 text-[9px] font-bold text-neutral-400">{item.count}</span></div><h3 className="mt-4 text-sm font-extrabold">{item.title}</h3><p className="mt-1 min-h-10 text-[11px] leading-5 text-neutral-500">{item.desc}</p><span className="mt-3 inline-flex items-center gap-1 text-[10px] font-bold text-[var(--brand)]">Open section <ArrowRight size={12} className="transition group-hover:translate-x-1"/></span></Link>})}</div>
  </section>
  <div className="flex gap-3 rounded-2xl border border-amber-900/50 bg-amber-950/20 p-4"><Clock3 size={17} className="mt-0.5 shrink-0 text-amber-300"/><div><p className="text-xs font-bold text-amber-200">Frontend preview</p><p className="mt-1 text-[11px] leading-5 text-amber-100/60">All figures are sample data for layout preview. Authentication, role permissions, order updates, payment verification and persistence must be implemented by your backend before using this admin area in production.</p></div></div>
 </div>;
}
