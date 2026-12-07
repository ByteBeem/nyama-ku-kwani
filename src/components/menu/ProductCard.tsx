
"use client";

import { Plus, Flame, ShoppingBag, ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";

import { Product } from "@/types";
import { useCart } from "@/context/CartContext";
import { getProductImageUrl } from "@/lib/api";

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
      className="food-card relative overflow-hidden rounded-xl border border-white/10 bg-[#151515]"
    >
      <Link
        href={`/menu/${product.id}`}
        aria-label={`View ${product.name} details and ratings`}
        className="absolute inset-0 z-10 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E32932]"
      />

      <div className="pointer-events-none relative z-0 h-56 overflow-hidden bg-[#101010]">
        <img
          src={getProductImageUrl(product.image)}
          alt={product.name}
          className="h-full w-full object-contain"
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

      <div className="pointer-events-none relative z-20 p-5">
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

        <p className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-gray-300">
          View details &amp; ratings
          <ArrowRight size={16} />
        </p>

        <button
          onClick={() => addToCart(product)}
          disabled={product.available === false}
          className="pointer-events-auto mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-[#E32932] px-4 py-3 font-bold transition hover:bg-[#B91924] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ShoppingBag size={17} />
          Add to order
          <Plus size={17} />
        </button>
      </div>
    </motion.article>
  );
}
