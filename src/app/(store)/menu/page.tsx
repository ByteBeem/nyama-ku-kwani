
"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, RefreshCw } from "lucide-react";

import { api, ApiProduct, ApiCategory } from "@/lib/api";
import { Product } from "@/types";

import ProductCard from "@/components/menu/ProductCard";
import MenuFilters from "@/components/menu/MenuFilters";

import {
  useSearchParams,
  useRouter,
  usePathname,
} from "next/navigation";

function mapApiProduct(item: ApiProduct): Product {
  const category =
    typeof item.category === "object" && item.category !== null
      ? item.category.slug ||
        item.category.name?.toLowerCase().replace(/\s+/g, "-") ||
        ""
      : item.category || item.category_slug || "";

  return {
    id: String(item.id),
    name: item.name,
    description: item.description,
    price: Number(item.price),
    image:
      item.image_url ||
      item.image ||
      "https://images.unsplash.com/photo-1544025162-d76694265947?w=900",
    category,
    popular: item.popular ?? false,
    available: item.available,
  };
}

export default function MenuPage() {
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [categories, setCategories] = useState<ApiCategory[]>([]);



  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    setCategory(searchParams.get("category") || "all");
  }, [searchParams]);

  function handleCategoryChange(value: string) {
    setCategory(value);

    const params = new URLSearchParams(searchParams.toString());

    if (value === "all") {
      params.delete("category");
    } else {
      params.set("category", value);
    }

    const query = params.toString();

    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }

  async function loadProducts() {
    try {
      setLoading(true);
      setError(null);

      const response = await api.products();

      setProducts(response.map(mapApiProduct));
    } catch (err) {
      console.error("Failed to load products:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load menu products."
      );
    } finally {
      setLoading(false);
    }
  }

  async function loadCategories() {
  try {
    const response = await api.categories();
    setCategories(response.filter((category) => category.is_active));
  } catch (err) {
    console.error("Failed to load categories:", err);
  }
}

  useEffect(() => {
    loadProducts();
     loadCategories();
  }, []);

  

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        category === "all" || product.category === category;

      const searchTerm = search.toLowerCase().trim();

      const matchesSearch =
        product.name.toLowerCase().includes(searchTerm) ||
        product.description.toLowerCase().includes(searchTerm);

      return matchesCategory && matchesSearch;
    });
  }, [products, category, search]);

  const productGroups = useMemo(
    () =>
      categories
        .map((menuCategory) => ({
          category: menuCategory,
          products: filteredProducts.filter(
            (product) => product.category === menuCategory.slug
          ),
        }))
        .filter((group) => group.products.length > 0),
    [categories, filteredProducts]
  );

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
          categories={categories}
          activeCategory={category}
          onChange={handleCategoryChange}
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

        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-4">
            <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/10 border-t-[#E32932]" />
            <p className="text-sm text-gray-400">
              Loading our menu...
            </p>
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-500/20 bg-[#151515] py-16 text-center">
            <h3 className="text-xl font-bold">
              Unable to load menu
            </h3>

            <p className="mx-auto mt-3 max-w-lg text-sm text-gray-400">
              {error}
            </p>

            <button
              onClick={loadProducts}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#E32932] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#c51f28]"
            >
              <RefreshCw size={16} />
              Try again
            </button>
          </div>
        ) : (
          <>
            <div className="mb-8 flex items-center justify-between">
              <h2 className="text-xl font-black">
                Explore our dishes
              </h2>

              <span className="text-sm text-gray-500">
                {filteredProducts.length} items
              </span>
            </div>

            {filteredProducts.length > 0 ? (
              category === "all" && productGroups.length > 0 ? (
                <div className="space-y-12">
                  {productGroups.map((group) => (
                    <section key={group.category.id}>
                      <h3 className="mb-5 text-2xl font-black">
                        {group.category.name}
                      </h3>
                      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {group.products.map((product) => (
                          <ProductCard key={product.id} product={product} />
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {filteredProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )
            ) : (
              <div className="rounded-xl border border-white/10 bg-[#151515] py-20 text-center">
                <h3 className="text-xl font-bold">
                  No dishes found
                </h3>

                <p className="mt-3 text-gray-400">
                  Try another category or search term.
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
