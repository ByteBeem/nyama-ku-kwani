
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { api, mapApiProduct } from "@/lib/api";
import ProductCard from "@/components/menu/ProductCard";
import SectionHeading from "@/components/ui/SectionHeading";

export default function FeaturedProducts() {
  const [featured, setFeatured] = useState<ReturnType<typeof mapApiProduct>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadFeaturedProducts() {
      try {
        const response = await api.products();

        if (!active) return;

        const mappedProducts = response.map(mapApiProduct);

        const popularProducts = mappedProducts
          .filter((product) => product.available && product.popular)
          .slice(0, 4);

        // If fewer than four popular products exist, fill with other
        // available products without duplicating them.
        const remainingProducts = mappedProducts
          .filter(
            (product) =>
              product.available &&
              !popularProducts.some((item) => item.id === product.id)
          )
          .slice(0, 4 - popularProducts.length);

        setFeatured([...popularProducts, ...remainingProducts]);
      } catch (error) {
        console.error("Failed to load featured products:", error);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadFeaturedProducts();

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="section-padding bg-[#0A0A0A]">
      <div className="container-main">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow="Customer favourites"
            title="Our popular dishes."
            description="Discover freshly prepared favourites from our menu."
          />

          <Link
            href="/menu"
            className="mb-12 inline-flex items-center gap-2 font-bold text-[#E32932] hover:text-white"
          >
            View full menu
            <ArrowRight size={18} />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {loading ? (
            Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-80 animate-pulse rounded-xl bg-white/5"
              />
            ))
          ) : featured.length > 0 ? (
            featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))
          ) : (
            <p className="col-span-full py-10 text-center text-white/60">
              No products are currently available.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
