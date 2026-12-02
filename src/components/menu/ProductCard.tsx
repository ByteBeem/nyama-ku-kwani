
"use client";

import { Plus, Flame, ShoppingBag } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { Product } from "@/types";
import { useCart } from "@/context/CartContext";

export default function ProductCard({
  product,
}: {
  product: Product;
}) {
  const { addToCart } = useCart();
  const reduceMotion = useReducedMotion();

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45 }}
      className="food-card overflow-hidden rounded-xl border border-white/10 bg-[#151515]"
    >
      <div className="relative h-56 overflow-hidden">
        <img
            src={`${process.env.NEXT_PUBLIC_API_URL}${product.image}`}
            alt={product.name}
            className="food-image h-full w-full object-cover"
          />

        {product.popular && (
          <span className="absolute left-4 top-4 flex items-center gap-1 rounded-full bg-[#E32932] px-3 py-2 text-xs font-bold">
            <Flame size={13} />
            Popular
          </span>
        )}

        {product.available === false && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/70">
            <span className="font-bold">Currently unavailable</span>
          </div>
        )}
      </div>

      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-extrabold">
            {product.name}
          </h3>

          <span className="shrink-0 text-lg font-black text-[#E32932]">
            R{product.price.toFixed(2)}
          </span>
        </div>

        <p className="mt-3 min-h-12 text-sm leading-6 text-gray-400">
          {product.description}
        </p>

        <button
          onClick={() => addToCart(product)}
          disabled={product.available === false}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-[#E32932] px-4 py-3 font-bold transition hover:bg-[#B91924] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ShoppingBag size={17} />
          Add to order
          <Plus size={17} />
        </button>
      </div>
    </motion.article>
  );
}
