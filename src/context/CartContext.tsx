
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  ReactNode,
} from "react";
import { Check, X } from "lucide-react";
import Link from "next/link";

import { CartItem, Product } from "@/types";
import type { MenuAddon } from "@/types";
import { DEFAULT_SIDES, getCartItemKey } from "@/lib/cart";

type CartOptions = {
  selectedSides?: MenuAddon[];
  coldDrink?: MenuAddon | null;
};

type CartContextType = {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  addToCart: (product: Product, options?: CartOptions) => void;
  removeFromCart: (cartItemKey: string) => void;
  updateQuantity: (cartItemKey: string, quantity: number) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [addedProduct, setAddedProduct] = useState<string | null>(null);
  const toastTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("nyama-cart");

      if (saved) {
        const savedItems = JSON.parse(saved) as CartItem[];
        setItems(
          savedItems.map((item) => ({
            ...item,
            selectedSides: item.selectedSides ?? DEFAULT_SIDES,
            coldDrink: item.coldDrink ?? null,
          }))
        );
      }
    } catch {
      localStorage.removeItem("nyama-cart");
    }

    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem("nyama-cart", JSON.stringify(items));
    }
  }, [items, loaded]);

  useEffect(
    () => () => {
      if (toastTimeoutRef.current) {
        clearTimeout(toastTimeoutRef.current);
      }
    },
    []
  );

  const addToCart = (product: Product, options: CartOptions = {}) => {
    if (product.available === false) return;

    const newItem: CartItem = {
      product,
      quantity: 1,
      selectedSides: options.selectedSides ?? DEFAULT_SIDES,
      coldDrink: options.coldDrink ?? null,
    };
    const newItemKey = getCartItemKey(newItem);

    setItems((current) => {
      const existing = current.find(
        (item) => getCartItemKey(item) === newItemKey
      );

      if (existing) {
        return current.map((item) =>
          getCartItemKey(item) === newItemKey
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...current, newItem];
    });

    setAddedProduct(product.name);
    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current);
    }
    toastTimeoutRef.current = setTimeout(() => {
      setAddedProduct(null);
      toastTimeoutRef.current = null;
    }, 3000);
  };

  const dismissAddedProduct = () => {
    setAddedProduct(null);
    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current);
      toastTimeoutRef.current = null;
    }
  };

  const removeFromCart = (cartItemKey: string) => {
    setItems((current) =>
      current.filter((item) => getCartItemKey(item) !== cartItemKey)
    );
  };

  const updateQuantity = (cartItemKey: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cartItemKey);
      return;
    }

    setItems((current) =>
      current.map((item) =>
        getCartItemKey(item) === cartItemKey
          ? { ...item, quantity }
          : item
      )
    );
  };

  const clearCart = () => setItems([]);

  const totalItems = items.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const totalPrice = items.reduce(
    (sum, item) =>
      sum +
      (item.product.price + (item.coldDrink?.price ?? 0)) * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        totalPrice,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
      {addedProduct && (
        <div className="pointer-events-none fixed inset-x-4 bottom-4 z-[100] flex justify-center sm:inset-x-auto sm:right-6 sm:justify-end">
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-xl border border-white/10 bg-[#181818] p-4 text-white shadow-2xl shadow-black/50"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
              <Check size={18} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold">Added to your order</p>
              <p className="truncate text-xs text-gray-400">{addedProduct}</p>
            </div>
            <Link
              href="/cart"
              className="shrink-0 text-xs font-bold text-[#E32932] hover:text-white"
            >
              View cart
            </Link>
            <button
              type="button"
              onClick={dismissAddedProduct}
              aria-label="Dismiss added to cart notification"
              className="shrink-0 rounded p-1 text-gray-400 transition hover:text-white"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}
