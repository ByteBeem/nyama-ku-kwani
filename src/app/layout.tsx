
import type { Metadata } from "next";
import "./globals.css";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { CartProvider } from "@/context/CartContext";

export const metadata: Metadata = {
  title: {
    default: "NYAMA KU KWANI | Real Food. Real Flavour.",
    template: "%s | NYAMA KU KWANI",
  },
  description:
    "Order delicious food from NYAMA KU KWANI in Polokwane, Limpopo. Choose delivery or collection.",
  keywords: [
    "NYAMA KU KWANI",
    "restaurant",
    "food delivery",
    "Polokwane",
    "South African food",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <CartProvider>
          <Navbar />
          <main>{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
