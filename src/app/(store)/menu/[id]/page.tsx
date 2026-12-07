import { Suspense } from "react";
import type { Metadata } from "next";

import ProductDetails from "@/components/menu/ProductDetails";

export const metadata: Metadata = {
  title: "Dish details",
};

export default function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <section className="min-h-[65vh] bg-[#0A0A0A]">
          <div className="container-main flex min-h-[65vh] flex-col items-center justify-center gap-4">
            <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/10 border-t-[#E32932]" />
            <p className="text-sm text-gray-400">Loading dish details...</p>
          </div>
        </section>
      }
    >
      <ProductContent params={params} />
    </Suspense>
  );
}

async function ProductContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <ProductDetails key={id} productId={id} />;
}
