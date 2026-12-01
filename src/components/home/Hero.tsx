
"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { ArrowRight, Flame, MapPin } from "lucide-react";

export default function Hero() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative flex min-h-[680px] items-center overflow-hidden border-b border-white/5 bg-[#0A0A0A]">
      <div className="absolute inset-0">
        <img
          src="https://images.unsplash.com/photo-1544025162-d76694265947?w=1800&q=85"
          alt="Grilled meat prepared over an open flame"
          className="h-full w-full object-cover object-center opacity-35"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#080808] via-[#080808]/90 to-[#080808]/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-[#0A0A0A]/30" />
      </div>

      <div className="container-main relative z-10 grid items-center gap-12 py-24 lg:grid-cols-2">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: "easeOut" }}
        >
          

          <h1 className="text-5xl font-black uppercase leading-[1.05] tracking-tight sm:text-7xl lg:text-[82px]">
            Real Food.
            <br />
            <span className="text-[#E32932]">
              Real Flavour.
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-base leading-8 text-gray-300 sm:text-lg">
            Good food brings people together. Enjoy delicious meals
            prepared with passion at NYAMA KU KWANI.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              href="/menu"
              className="brand-button inline-flex items-center gap-3 rounded-lg px-7 py-4 font-bold"
            >
              Explore Our Menu
              <ArrowRight size={19} />
            </Link>

            <Link
              href="/about"
              className="inline-flex items-center rounded-lg border border-white/20 px-7 py-4 font-bold transition hover:border-[#E32932]"
            >
              Discover Us
            </Link>
          </div>

          <div className="mt-12 flex items-center gap-2 text-sm text-gray-400">
            <MapPin size={17} className="text-[#E32932]" />
            Proudly serving Polokwane, Limpopo
          </div>
        </motion.div>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="hidden lg:block"
        >
          <div className="relative ml-auto max-w-[480px]">
            <div className="absolute -inset-5 rounded-3xl border border-[#E32932]/30" />

            <img
              src="https://images.unsplash.com/photo-1544025162-d76694265947?w=1000&q=90"
              alt="Delicious grilled food platter"
              className="relative h-[450px] w-full rounded-2xl object-cover shadow-2xl"
            />

            <div className="absolute -bottom-7 -left-8 rounded-xl border border-white/10 bg-[#171717] p-5 shadow-xl">
              <p className="text-xs font-bold uppercase tracking-widest text-gray-400">
                Made with passion
              </p>
              <p className="mt-1 text-xl font-black text-[#E32932]">
                Every single meal.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
