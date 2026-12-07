import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";

export const metadata: Metadata = {
  title: {
    default: "NYAMA KU KWANI | Real Food. Real Flavour.",
    template: "%s | NYAMA KU KWANI",
  },
  description:
    "Order delicious food from NYAMA KU KWANI in Polokwane, Limpopo.",
  icons: {
    icon: "/logo.jpg",
    shortcut: "/logo.jpg",
    apple: "/logo.jpg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}