
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Menu,
  X,
  Flame,
} from "lucide-react";

import { useCart } from "@/context/CartContext";
import Image from "next/image";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { totalItems } = useCart();

  const links = [
    { label: "Home", href: "/" },
    { label: "Track Order", href:"/orders"},
    { label: "Our Menu", href: "/menu" },
    { label: "About Us", href: "/about" },
    { label: "Contact", href: "/contact" },
    
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0A0A0A]/95 backdrop-blur-xl">
      <div className="container-main flex h-20 items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <div className="relative h-11 w-11 overflow-hidden rounded-lg">
          <Image
            src="/logo.jpg"
            alt="Nyama Ku Kwani logo"
            fill
            priority
            className="object-contain"
          />
        </div>

          <div>
            <p className="text-lg font-black tracking-tight">
              NYAMA <span className="text-[#E32932]">KU KWANI</span>
            </p>
            <p className="text-[9px] font-bold tracking-[3px] text-gray-500">
              REAL FOOD. REAL FLAVOUR.
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-semibold text-gray-300 transition-colors hover:text-[#E32932]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/cart"
            className="relative rounded-lg border border-white/10 p-3 transition hover:border-[#E32932]"
            aria-label="Shopping cart"
          >
            <ShoppingBag size={20} />

            {totalItems > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#E32932] px-1 text-xs font-bold">
                {totalItems}
              </span>
            )}
          </Link>

          <Link
            href="/menu"
            className="hidden rounded-lg bg-[#E32932] px-5 py-3 text-sm font-bold transition hover:bg-[#B91924] sm:block"
          >
            Order Now
          </Link>

          <button
            onClick={() => setOpen(!open)}
            className="rounded-lg border border-white/10 p-3 md:hidden"
            aria-label="Toggle navigation"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-white/10 bg-[#111111] p-5 md:hidden">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="block border-b border-white/5 py-4 font-semibold hover:text-[#E32932]"
            >
              {link.label}
            </Link>
          ))}

          <Link
            href="/menu"
            onClick={() => setOpen(false)}
            className="mt-5 block rounded-lg bg-[#E32932] p-4 text-center font-bold"
          >
            Order Food
          </Link>
        </nav>
      )}
    </header>
  );
}
