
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
  const addedDialogRef = useRef<HTMLDialogElement | null>(null);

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

  useEffect(() => {
    if (!addedProduct) return;

    const dialog = addedDialogRef.current;
    if (!dialog) return;

    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, [addedProduct]);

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
  };

  const dismissAddedProduct = () => setAddedProduct(null);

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

  const clearCart = () => {
    // Remove the saved copy right away: we may navigate away (e.g. to the
    // payment page) before the persistence effect gets a chance to run.
    try {
      localStorage.removeItem("nyama-cart");
    } catch {}
    setItems([]);
  };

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
        <dialog
          ref={addedDialogRef}
          onCancel={(event) => {
            event.preventDefault();
            dismissAddedProduct();
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              dismissAddedProduct();
            }
          }}
          aria-labelledby="cart-added-title"
          aria-describedby="cart-added-product"
          className="fixed inset-0 m-0 flex h-dvh w-screen max-h-none max-w-none items-center justify-center overflow-y-auto bg-transparent p-4 text-white backdrop:bg-black/80 backdrop:backdrop-blur-sm"
        >
          <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[#171717] p-6 text-center shadow-2xl shadow-black/60 sm:p-8">
            <button
              type="button"
              onClick={dismissAddedProduct}
              aria-label="Close added to cart dialog"
              className="absolute right-4 top-4 rounded-lg p-2 text-gray-400 transition hover:bg-white/10 hover:text-white"
            >
              <X size={19} />
            </button>
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
              <Check size={32} strokeWidth={2.5} />
            </span>
            <h2
              id="cart-added-title"
              className="mt-5 text-2xl font-black sm:text-3xl"
            >
              Added to your order
            </h2>
            <p id="cart-added-product" className="mt-2 text-gray-300">
              {addedProduct}
            </p>
            <div className="mt-7 flex flex-col gap-3">
              <Link
                href="/cart"
                onClick={dismissAddedProduct}
                className="rounded-lg bg-[#E32932] px-5 py-3 font-bold text-white transition hover:bg-[#B91924]"
              >
                View cart
              </Link>
              <button
                type="button"
                onClick={dismissAddedProduct}
                className="rounded-lg border border-white/10 px-5 py-3 text-sm font-bold text-gray-300 transition hover:border-white/25 hover:text-white"
              >
                Continue shopping
              </button>
            </div>
          </div>
        </dialog>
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
