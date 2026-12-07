
import Link from "next/link";
import { ArrowRight, Flame, Heart, Utensils } from "lucide-react";
import { mediaUrl } from "@/lib/config";

export default function AboutSection() {
  return (
    <section className="section-padding bg-[#151515]">
      <div className="container-main grid items-center gap-14 lg:grid-cols-2">
        <div className="relative">
          <img
            src={mediaUrl("/uploads/products/plate2.jpg")}
            alt="Freshly prepared grilled meat"
            className="h-[450px] w-full rounded-2xl object-cover"
          />

          <div className="absolute -bottom-6 -right-4 rounded-xl bg-[#E32932] p-6 shadow-xl sm:-right-6">
            <Flame size={30} />
            <p className="mt-2 text-lg font-black">Bold flavour.</p>
            <p className="text-xs font-semibold text-white/80">
              Made to be enjoyed.
            </p>
          </div>
        </div>

        <div className="pt-6 lg:pt-0">
          <p className="section-label mb-4">More than just food</p>

          <h2 className="text-4xl font-black leading-tight sm:text-5xl">
            Food that brings
            <span className="text-[#E32932]"> people together.</span>
          </h2>

          <p className="mt-6 leading-8 text-gray-400">
            Welcome to NYAMA KU KWANI. We are building a food experience
            centred around great taste, satisfying meals and the joy of
            sharing good food.
          </p>

          <div className="mt-8 space-y-6">
            <div className="flex gap-4">
              <Heart className="shrink-0 text-[#E32932]" size={25} />
              <div>
                <h3 className="font-bold">Made with passion</h3>
                <p className="mt-1 text-sm text-gray-400">
                  Every meal deserves care and attention.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <Utensils className="shrink-0 text-[#E32932]" size={25} />
              <div>
                <h3 className="font-bold">A love for good food</h3>
                <p className="mt-1 text-sm text-gray-400">
                  Delicious meals for every occasion.
                </p>
              </div>
            </div>
          </div>

          <Link
            href="/about"
            className="mt-9 inline-flex items-center gap-3 font-bold text-[#E32932] hover:text-white"
          >
            Learn more about us
            <ArrowRight size={19} />
          </Link>
        </div>
      </div>
    </section>
  );
}
