
import Link from "next/link";
import {
  LayoutDashboard,
  ShoppingBag,
  Utensils,
  Users,
  Settings,
} from "lucide-react";

export const metadata = {
  title: "Administration",
};

const stats = [
  { label: "Total orders", value: "—", icon: ShoppingBag },
  { label: "Menu products", value: "—", icon: Utensils },
  { label: "Customers", value: "—", icon: Users },
];

export default function AdminPage() {
  return (
    <section className="min-h-screen bg-[#0A0A0A]">
      <div className="container-main py-12">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="section-label">Management</p>
            <h1 className="mt-3 text-4xl font-black">
              ADMIN <span className="text-[#E32932]">PANEL.</span>
            </h1>
          </div>

          <Settings className="text-[#E32932]" size={28} />
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-3">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-xl border border-white/10 bg-[#151515] p-7"
              >
                <Icon className="text-[#E32932]" size={28} />
                <p className="mt-5 text-sm text-gray-400">{stat.label}</p>
                <p className="mt-2 text-3xl font-black">{stat.value}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-10 rounded-xl border border-white/10 bg-[#151515] p-8">
          <LayoutDashboard className="text-[#E32932]" size={30} />

          <h2 className="mt-5 text-2xl font-black">
            Restaurant management
          </h2>

          <p className="mt-3 text-sm leading-7 text-gray-400">
            Product management, customer orders, payment verification
            and restaurant settings will be implemented here.
          </p>

          <Link
            href="/menu"
            className="mt-7 inline-block rounded-lg bg-[#E32932] px-6 py-3 font-bold"
          >
            View customer menu
          </Link>
        </div>
      </div>
    </section>
  );
}
