
"use client";

import Link from "next/link";
import { X, ShoppingBag } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { useCart } from "@/context/CartContext";
import CartItem from "./CartItem";
import { getCartItemKey } from "@/lib/cart";

export default function CartDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { items, totalPrice } = useCart();

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-label="Close cart"
            className="fixed inset-0 z-[60] bg-black/70"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.3 }}
            className="fixed right-0 top-0 z-[61] flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#111111] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-5">
              <h2 className="text-2xl font-black">Your order</h2>

              <button onClick={onClose} aria-label="Close cart">
                <X />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <ShoppingBag size={50} className="text-gray-600" />
                  <h3 className="mt-5 text-xl font-bold">
                    Your cart is empty
                  </h3>
                  <p className="mt-2 text-sm text-gray-400">
                    Add something delicious to get started.
                  </p>
                </div>
              ) : (
                items.map((item) => (
                  <CartItem key={getCartItemKey(item)} item={item} />
                ))
              )}
            </div>

            <div className="border-t border-white/10 pt-5">
              <div className="mb-5 flex justify-between">
                <span className="text-gray-400">Subtotal</span>
                <span className="text-xl font-black text-[#E32932]">
                  R{totalPrice.toFixed(2)}
                </span>
              </div>

              <Link
                href="/checkout"
                onClick={onClose}
                className={`block rounded-lg bg-[#E32932] p-4 text-center font-bold transition hover:bg-[#B91924] ${
                  items.length === 0
                    ? "pointer-events-none opacity-40"
                    : ""
                }`}
              >
                Proceed to checkout
              </Link>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
