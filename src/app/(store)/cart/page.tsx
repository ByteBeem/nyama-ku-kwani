
"use client";

import Link from "next/link";
import { ShoppingBag, ArrowRight } from "lucide-react";

import { useCart } from "@/context/CartContext";
import CartItem from "@/components/cart/CartItem";
import { getCartItemKey } from "@/lib/cart";

export default function CartPage() {
  const { items, totalPrice } = useCart();

  return (
    <section className="min-h-screen bg-[#0A0A0A] py-16">
      <div className="container-main">
        <p className="section-label">Your selections</p>

        <h1 className="mb-10 mt-3 text-4xl font-black sm:text-5xl">
          YOUR <span className="text-[#E32932]">CART.</span>
        </h1>

        {items.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#151515] py-20 text-center">
            <ShoppingBag size={50} className="mx-auto text-gray-500" />

            <h2 className="mt-5 text-2xl font-black">
              Nothing in your cart yet
            </h2>

            <p className="mt-3 text-gray-400">
              Discover our menu and find something delicious.
            </p>

            <Link
              href="/menu"
              className="mt-7 inline-block rounded-lg bg-[#E32932] px-7 py-4 font-bold"
            >
              Explore menu
            </Link>
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-[1fr_350px]">
            <div className="rounded-xl border border-white/10 bg-[#151515] p-6">
              {items.map((item) => (
                <CartItem key={getCartItemKey(item)} item={item} />
              ))}
            </div>

            <div className="h-fit rounded-xl border border-white/10 bg-[#151515] p-6">
              <h2 className="text-xl font-black">Order summary</h2>

              <div className="mt-7 flex justify-between text-gray-400">
                <span>Subtotal</span>
                <span>R{totalPrice.toFixed(2)}</span>
              </div>

              <p className="mt-4 text-xs text-gray-500">
                Delivery charges, if applicable, will be confirmed at checkout.
              </p>

              <div className="my-6 border-t border-white/10" />

              <div className="flex justify-between text-xl font-black">
                <span>Total</span>
                <span className="text-[#E32932]">
                  R{totalPrice.toFixed(2)}
                </span>
              </div>

              <Link
                href="/checkout"
                className="mt-8 flex items-center justify-center gap-3 rounded-lg bg-[#E32932] p-4 font-bold hover:bg-[#B91924]"
              >
                Checkout
                <ArrowRight size={18} />
              </Link>

              <Link
                href="/menu"
                className="mt-5 block text-center text-sm text-gray-400 hover:text-white"
              >
                Continue shopping
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
