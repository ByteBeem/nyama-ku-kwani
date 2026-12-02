
"use client";

import Link from "next/link";
import { useEffect, useState, type ElementType } from "react";
import {
  Beef,
  Utensils,
  Salad,
  Coffee,
  ArrowUpRight,
  RefreshCw,
} from "lucide-react";

import SectionHeading from "@/components/ui/SectionHeading";
import { api, ApiCategory } from "@/lib/api";


const categoryIcons: Record<string, ElementType> = {
  grills: Beef,
  meals: Utensils,
  sides: Salad,
  drinks: Coffee,
};

const categoryImages: Record<string, string> = {
  grills:
    "https://images.unsplash.com/photo-1558030006-450675393462?w=700",
  meals:
    "https://images.unsplash.com/photo-1532550907401-a500c9a57435?w=700",
  sides:
    "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=700",
  drinks:
    "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=700",
};

export default function Categories() {
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadCategories() {
    try {
      setLoading(true);
      setError(null);

      const response = await api.categories();

      setCategories(
        response.filter((category) => category.is_active)
      );
    } catch (err) {
      console.error("Failed to load categories:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load categories."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  return (
    <section className="section-padding bg-[#101010]">
      <div className="container-main">
        <SectionHeading
          eyebrow="Explore our selection"
          title="Something delicious for everyone."
          description="Discover our selection of meals, grills, sides and refreshments."
        />

        {loading ? (
          <div className="flex min-h-48 items-center justify-center">
            <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/10 border-t-[#E32932]" />
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-500/20 bg-[#151515] py-12 text-center">
            <p className="text-gray-400">{error}</p>

            <button
              onClick={loadCategories}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#E32932] px-5 py-3 text-sm font-bold text-white"
            >
              <RefreshCw size={16} />
              Try again
            </button>
          </div>
        ) : categories.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#151515] py-12 text-center">
            <p className="text-gray-400">
              No categories are currently available.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category) => {
              const slug = category.slug.toLowerCase();
              const Icon = categoryIcons[slug] || Utensils;

              const image =
                category.image_url ||
                categoryImages[slug] ||
                categoryImages.meals;

              return (
                <Link
                  key={category.id}
                  href={`/menu?category=${encodeURIComponent(category.slug)}`}
                  className="group relative h-[300px] overflow-hidden rounded-xl border border-white/10"
                >
                  <img
                    src={image}
                    alt={category.name}
                    loading="lazy"
                    className="food-image h-full w-full object-cover opacity-60 transition duration-500 group-hover:scale-110"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />

                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-[#E32932]">
                      <Icon size={22} />
                    </div>

                    <h3 className="text-2xl font-black">
                      {category.name}
                    </h3>

                    <p className="mt-1 text-sm text-gray-300">
                      {category.description || "Explore our selection"}
                    </p>

                    <div className="mt-5 flex items-center justify-between text-sm font-bold text-[#FF555D]">
                      Explore category
                      <ArrowUpRight size={20} />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
