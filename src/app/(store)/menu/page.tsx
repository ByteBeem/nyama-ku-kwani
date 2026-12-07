import { Suspense } from "react";
import MenuPageContent from "@/components/menu/MenuPageContent";

function MenuFallback() {
  return (
    <section className="flex min-h-screen items-center justify-center bg-[#0A0A0A]">
      <div className="flex flex-col items-center gap-4">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/10 border-t-[#E32932]" />
        <p className="text-sm text-gray-400">Loading our menu...</p>
      </div>
    </section>
  );
}

export default function MenuPage() {
  return (
    <Suspense fallback={<MenuFallback />}>
      <MenuPageContent />
    </Suspense>
  );
}
