
import type { Metadata } from "next";
import Link from "next/link";
import { Flame, Heart, MapPin, Utensils } from "lucide-react";

export const metadata: Metadata = {
  title: "About Us",
};

export default function AboutPage() {
  return (
    <section className="min-h-screen bg-[#0A0A0A]">
      <div className="bg-[#151515] py-24">
        <div className="container-main">
          <p className="section-label">Our story</p>
          <h1 className="mt-5 text-5xl font-black sm:text-7xl">
            ABOUT <span className="text-[#E32932]">US.</span>
          </h1>
          <p className="mt-6 max-w-2xl leading-8 text-gray-400">
            Discover NYAMA KU KWANI, a restaurant brand built around
            delicious food and the experience of sharing a great meal.
          </p>
        </div>
      </div>

      <div className="container-main grid items-center gap-12 py-20 lg:grid-cols-2">
        <img
          src="https://images.unsplash.com/photo-1544025162-d76694265947?w=1000"
          alt="Grilled food"
          className="h-[420px] w-full rounded-2xl object-cover"
        />

        <div>
          <Flame className="text-[#E32932]" size={35} />
          <h2 className="mt-5 text-4xl font-black">
            Real food. <span className="text-[#E32932]">Real flavour.</span>
          </h2>

          <p className="mt-6 leading-8 text-gray-400">
            At NYAMA KU KWANI, we believe that food is more than
            something to eat. It is an opportunity to connect, share
            experiences and create memories.
          </p>

          <p className="mt-5 leading-8 text-gray-400">
            Our goal is to offer customers in Polokwane a convenient
            way to discover our menu and enjoy their favourite meals.
          </p>

          <Link
            href="/menu"
            className="mt-8 inline-block rounded-lg bg-[#E32932] px-7 py-4 font-bold"
          >
            Explore our menu
          </Link>
        </div>
      </div>

      <div className="container-main grid gap-6 pb-20 sm:grid-cols-3">
        {[
          { icon: Heart, title: "Passion", text: "Food prepared with care." },
          { icon: Utensils, title: "Quality", text: "A commitment to good food." },
          { icon: MapPin, title: "Community", text: "Proudly based in Polokwane." },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div key={item.title} className="rounded-xl border border-white/10 bg-[#151515] p-7">
              <Icon size={30} className="text-[#E32932]" />
              <h3 className="mt-5 text-xl font-black">{item.title}</h3>
              <p className="mt-2 text-sm text-gray-400">{item.text}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
