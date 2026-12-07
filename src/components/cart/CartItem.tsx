
"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import { CartItem as Item } from "@/types";
import { useCart } from "@/context/CartContext";
import { getCartItemKey } from "@/lib/cart";
import { mediaUrl } from "@/lib/config";

export default function CartItem({ item }: { item: Item }) {
  const { updateQuantity, removeFromCart } = useCart();
  const cartItemKey = getCartItemKey(item);
  const itemPrice = item.product.price + (item.coldDrink?.price ?? 0);

  return (
    <div className="flex gap-4 border-b border-white/10 py-5">
      <img
        
        src={mediaUrl(item.product.image)}
        alt={item.product.name}
        className="h-24 w-24 rounded-lg object-cover"
      />

      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div className="flex justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-bold">{item.product.name}</h3>
            <p className="mt-1 text-xs leading-5 text-gray-400">
              Sides: {item.selectedSides.map((side) => side.name).join(", ")}
            </p>
            {item.coldDrink && (
              <p className="mt-1 text-xs leading-5 text-gray-400">
                Cold drink: {item.coldDrink.name}
              </p>
            )}
          </div>

          <button
            onClick={() => removeFromCart(cartItemKey)}
            className="text-gray-500 transition hover:text-[#E32932]"
            aria-label="Remove item"
          >
            <Trash2 size={18} />
          </button>
        </div>

        <div className="flex items-center justify-between">
          <span className="font-black text-[#E32932]">
            R{(itemPrice * item.quantity).toFixed(2)}
          </span>

          <div className="flex items-center gap-3">
            <button
              onClick={() =>
                updateQuantity(cartItemKey, item.quantity - 1)
              }
              className="rounded-md border border-white/10 p-2 hover:border-[#E32932]"
              aria-label="Decrease quantity"
            >
              <Minus size={14} />
            </button>

            <span className="min-w-4 text-center font-bold">
              {item.quantity}
            </span>

            <button
              onClick={() =>
                updateQuantity(cartItemKey, item.quantity + 1)
              }
              className="rounded-md border border-white/10 p-2 hover:border-[#E32932]"
              aria-label="Increase quantity"
            >
              <Plus size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
