
"use client";

import { categories } from "@/data/products";

type Props = {
  activeCategory: string;
  onChange: (category: string) => void;
};

export default function MenuFilters({
  activeCategory,
  onChange,
}: Props) {
  return (
    <div className="flex flex-wrap gap-3">
      {categories.map((category) => {
        const active = activeCategory === category.id;

        return (
          <button
            key={category.id}
            onClick={() => onChange(category.id)}
            className={`rounded-full border px-5 py-3 text-sm font-bold transition-all duration-200 ${
              active
                ? "border-[#E32932] bg-[#E32932] text-white"
                : "border-white/10 bg-[#151515] text-gray-400 hover:border-[#E32932] hover:text-white"
            }`}
          >
            {category.name}
          </button>
        );
      })}
    </div>
  );
}
