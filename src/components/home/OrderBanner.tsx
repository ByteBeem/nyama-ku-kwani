
import Link from "next/link";
import { ArrowRight, Truck, ShoppingBag } from "lucide-react";

export default function OrderBanner() {
  return (
    <section className="bg-[#0A0A0A] py-20">
      <div className="container-main">
        <div className="relative overflow-hidden rounded-2xl bg-[#E32932] p-8 sm:p-14">
          <div className="absolute -right-20 -top-28 h-96 w-96 rounded-full border-[45px] border-white/10" />
          <div className="absolute -bottom-36 right-48 h-80 w-80 rounded-full border-[35px] border-black/10" />

          <div className="relative z-10 max-w-2xl">
            <p className="text-xs font-black uppercase tracking-[4px] text-white/70">
              Your next favourite meal
            </p>

            <h2 className="mt-5 text-4xl font-black leading-tight sm:text-6xl">
              GOOD FOOD IS JUST A FEW CLICKS AWAY.
            </h2>

            <p className="mt-5 max-w-lg leading-7 text-white/85">
              Order your favourites online and choose delivery or
              collection in Polokwane.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/menu"
                className="inline-flex items-center gap-2 rounded-lg bg-black px-6 py-4 font-bold transition hover:bg-[#222]"
              >
                <ShoppingBag size={19} />
                Order now
                <ArrowRight size={18} />
              </Link>

              <div className="flex items-center gap-2 px-3 text-sm font-semibold">
                <Truck size={20} />
                Delivery & collection
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
