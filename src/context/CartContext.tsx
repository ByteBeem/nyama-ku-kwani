
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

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
