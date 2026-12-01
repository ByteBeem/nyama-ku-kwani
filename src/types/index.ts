
export type Category = {
  id: string;
  name: string;
  description: string;
};

export type Product = {
  id: string;
  sn: number;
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
};

export type OrderType = "delivery" | "collection";
