import type { CartItem, MenuAddon } from "@/types";

export const DEFAULT_SIDES: MenuAddon[] = [
  { id: "beetroot", name: "Beetroot", price: 0 },
  { id: "salsa", name: "Salsa", price: 0 },
  { id: "cabbage", name: "Cabbage", price: 0 },
];

export function getCartItemKey(item: CartItem): string {
  const sides = item.selectedSides
    .map((side) => side.id)
    .sort()
    .join(",");

  return `${item.product.id}:${sides}:${item.coldDrink?.id ?? "no-drink"}`;
}
