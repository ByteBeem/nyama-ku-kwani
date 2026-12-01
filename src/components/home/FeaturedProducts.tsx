
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { products } from "@/data/products";
import ProductCard from "@/components/menu/ProductCard";
import SectionHeading from "@/components/ui/SectionHeading";

export default function FeaturedProducts() {
  const featured = products.filter(
    (product) => product.popular || product.available
  ).slice(0, 4);

  return (
    <section className="section-padding bg-[#0A0A0A]">
      <div className="container-main">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow="Customer favourites"
            title="Our popular dishes."
            description="Explore some of the delicious favourites on our sample menu."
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
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
