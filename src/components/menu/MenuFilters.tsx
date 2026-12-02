
import { ApiCategory } from "@/lib/api";

interface MenuFiltersProps {
  categories: ApiCategory[];
  activeCategory: string;
  onChange: (category: string) => void;
}

export default function MenuFilters({
  categories,
  activeCategory,
  onChange,
}: MenuFiltersProps) {
  return (
    <div className="flex flex-wrap gap-3">
      <button
        onClick={() => onChange("all")}
        className={`rounded-lg px-5 py-3 text-sm font-bold ${
          activeCategory === "all"
            ? "bg-[#E32932] text-white"
            : "bg-[#151515] text-gray-400"
        }`}
      >
        All
      </button>

      {categories.map((category) => (
        <button
          key={category.id}
          onClick={() => onChange(category.slug)}
          className={`rounded-lg px-5 py-3 text-sm font-bold ${
            activeCategory === category.slug
              ? "bg-[#E32932] text-white"
              : "bg-[#151515] text-gray-400"
          }`}
        >
          {category.name}
        </button>
      ))}
    </div>
  );
}
