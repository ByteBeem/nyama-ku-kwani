
"use client";

import { useState } from "react";
import { Search, Package } from "lucide-react";

export default function OrdersPage() {
  const [orderNumber, setOrderNumber] = useState("");

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();

    alert("Order tracking will be connected to the FastAPI backend.");
  };

  return (
    <section className="flex min-h-[70vh] items-center bg-[#0A0A0A] py-20">
      <div className="container-main max-w-2xl text-center">
        <Package size={55} className="mx-auto text-[#E32932]" />

        <p className="section-label mt-7">Stay updated</p>

        <h1 className="mt-4 text-4xl font-black sm:text-5xl">
          TRACK YOUR <span className="text-[#E32932]">ORDER.</span>
        </h1>

        <p className="mt-5 leading-7 text-gray-400">
          Enter your order reference to check its progress.
        </p>

        <form onSubmit={handleSearch} className="mt-10 flex flex-col gap-3 sm:flex-row">
          <input
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="Enter order number"
            className="flex-1 rounded-lg border border-white/10 bg-[#151515] p-4 outline-none focus:border-[#E32932]"
          />

          <button
            type="submit"
            className="flex items-center justify-center gap-2 rounded-lg bg-[#E32932] px-7 py-4 font-bold"
          >
            <Search size={18} />
            Track order
          </button>
        </form>
      </div>
    </section>
  );
}
