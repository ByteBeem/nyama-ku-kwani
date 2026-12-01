
import Link from "next/link";
import {
  Beef,
  Utensils,
  Salad,
  Coffee,
  ArrowUpRight,
} from "lucide-react";

import SectionHeading from "@/components/ui/SectionHeading";

const categoryItems = [
  {
    name: "Grills",
    description: "Flame-grilled favourites",
    icon: Beef,
    image: "https://images.unsplash.com/photo-1558030006-450675393462?w=700",
    slug: "grills",
  },
  {
    name: "Full Meals",
    description: "Complete delicious meals",
    icon: Utensils,
    image: "https://images.unsplash.com/photo-1532550907401-a500c9a57435?w=700",
    slug: "meals",
  },
  {
    name: "Sides",
    description: "Perfect meal companions",
    icon: Salad,
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=700",
    slug: "sides",
  },
  {
    name: "Drinks",
    description: "Refresh and enjoy",
    icon: Coffee,
    image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=700",
    slug: "drinks",
  },
];

export default function Categories() {
  return (
    <section className="section-padding bg-[#101010]">
      <div className="container-main">
        <SectionHeading
          eyebrow="Explore our selection"
          title="Something delicious for everyone."
          description="Discover our selection of meals, grills, sides and refreshments."
        />

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categoryItems.map((category) => {
            const Icon = category.icon;

            return (
              <Link
                key={category.slug}
                href={`/menu?category=${category.slug}`}
                className="group relative h-[300px] overflow-hidden rounded-xl border border-white/10"
              >
                <img
                  src={category.image}
                  alt={category.name}
                  className="food-image h-full w-full object-cover opacity-60"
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
                    {category.description}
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
      </div>
    </section>
  );
}
