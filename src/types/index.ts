
export type Category = {
  id: string;
  name: string;
  description: string;
};

export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  popular?: boolean;
  available?: boolean;
};

export type CartItem = {
  product: Product;
  quantity: number;
  selectedSides: MenuAddon[];
  coldDrink: MenuAddon | null;
};

export type MenuAddon = {
  id: string;
  name: string;
  price: number;
};

export type OrderType = "delivery" | "collection" | "eat_in";
