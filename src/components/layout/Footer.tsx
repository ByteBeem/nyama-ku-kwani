import Link from "next/link";
import Image from "next/image";
import { Star } from "lucide-react";

export default function Footer() {
  

  return (
    <footer className="border-t border-white/10 bg-[#080808]">
      <div className="container-main grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-4">
        {/* Brand */}
        <div>
          <div className="flex items-center gap-3">
            <div className="relative h-11 w-11 overflow-hidden rounded-lg">
              <Image
                src="/logo.jpg"
                alt="Nyama Kokwani logo"
                fill
                className="object-contain"
                sizes="44px"
              />
            </div>

            <div>
              <p className="font-black">
                NYAMA <span className="text-[#E32932]">KOKWANI</span>
              </p>
              <p className="text-[9px] tracking-[3px] text-gray-500">
                REAL FOOD. REAL FLAVOUR.
              </p>
            </div>
          </div>

          <p className="mt-6 max-w-xs text-sm leading-7 text-gray-400">
            Bringing people together through good food and great flavour.
           
          </p>
        </div>

        {/* Quick links */}
        <div>
          <h3 className="mb-5 font-black">Quick links</h3>
          <div className="space-y-4 text-sm text-gray-400">
            <Link className="block hover:text-[#E32932]" href="/">Home</Link>
            <Link className="block hover:text-[#E32932]" href="/menu">Our menu</Link>
            <Link className="block hover:text-[#E32932]" href="/about">About us</Link>
            <Link className="block hover:text-[#E32932]" href="/contact">Contact</Link>
          </div>
        </div>

        {/* Customer service */}
        <div>
          <h3 className="mb-5 font-black">Customer service</h3>
          <div className="space-y-4 text-sm text-gray-400">
            <Link className="block hover:text-[#E32932]" href="/cart">Shopping cart</Link>
            <Link className="block hover:text-[#E32932]" href="/checkout">Checkout</Link>
            <Link className="block hover:text-[#E32932]" href="/orders">Track orders</Link>
            <Link className="block hover:text-[#E32932]" href="/shipping-policy">Shipping &amp; delivery</Link>
            <Link className="block hover:text-[#E32932]" href="/refund-policy">Refund policy</Link>
            <Link className="block hover:text-[#E32932]" href="/return-policy">Returns policy</Link>
          </div>
        </div>

        {/* Location */}
        <div>
          <h3 className="mb-5 font-black">Our location</h3>
          <p className="text-sm leading-7 text-gray-400">
            150 Dane Road, Austin View,<br />
            Glen Austin, Midrand 1685
          </p>
          <a
            href="mailto:info@nyamakokwani.co.za"
            className="mt-4 block text-sm text-gray-400 transition hover:text-[#E32932]"
          >
            info@nyamakokwani.co.za
          </a>

          <div className="mt-6 flex gap-4">
            <a
              href="#"
              aria-label="Instagram"
              className="rounded-lg border border-white/10 p-3 transition hover:border-[#E32932] hover:text-[#E32932]"
            >
              <Star size={19} />
            </a>

            <a
              href="#"
              aria-label="Facebook"
              className="rounded-lg border border-white/10 p-3 transition hover:border-[#E32932] hover:text-[#E32932]"
            >
              <Star size={19} />
            </a>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-white/10">
        <div className="container-main flex flex-wrap justify-between gap-4 py-6 text-xs text-gray-500">
          <p>
            © 2026 NYAMA KOKWANI. All rights reserved.
          </p>
          <p>Made with passion in South Africa.</p>
        </div>
      </div>
    </footer>
  );
}