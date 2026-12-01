
"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";

import { products } from "@/data/products";
import ProductCard from "@/components/menu/ProductCard";
import MenuFilters from "@/components/menu/MenuFilters";

export default function MenuPage() {
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        category === "all" || product.category === category;

      const matchesSearch =
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.description.toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [category, search]);

  return (
    <section className="min-h-screen bg-[#0A0A0A]">
      <div className="border-b border-white/10 bg-[#111111] py-20">
        <div className="container-main">
          <p className="section-label">Discover our food</p>

          <h1 className="mt-5 text-5xl font-black sm:text-7xl">
            OUR <span className="text-[#E32932]">MENU.</span>
          </h1>

          <p className="mt-5 max-w-xl text-gray-400">
            Explore our selection of delicious meals and add your
            favourites to your order.
          </p>
        </div>
      </div>

      <div className="container-main py-16">
        <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <MenuFilters
            activeCategory={category}
            onChange={setCategory}
          />

          <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-[#151515] px-4 py-3 lg:w-72">
            <Search size={19} className="text-gray-500" />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search our menu..."
              className="w-full bg-transparent text-sm outline-none placeholder:text-gray-500"
            />
          </div>
        </div>

        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-xl font-black">Explore our dishes</h2>
          <span className="text-sm text-gray-500">
            {filteredProducts.length} items
          </span>
        </div>

        {filteredProducts.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-white/10 bg-[#151515] py-20 text-center">
            <h3 className="text-xl font-bold">No dishes found</h3>
            <p className="mt-3 text-gray-400">
              Try another category or search term.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
