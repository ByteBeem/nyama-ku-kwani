
import { Category, Product } from "@/types";

export const categories: Category[] = [
  {
    id: "all",
    name: "All Food",
    description: "Explore our menu",
  },
  {
    id: "grills",
    name: "Grills",
    description: "Freshly grilled favourites",
  },
  {
    id: "meals",
    name: "Full Meals",
    description: "Delicious complete meals",
  },
  {
    id: "sides",
    name: "Sides",
    description: "Perfect additions",
  },
  {
    id: "drinks",
    name: "Drinks",
    description: "Refresh yourself",
  },
];

export const products: Product[] = [
  {
    id: "nyama-platter",
    name: "Signature Nyama Platter",
    description: "A generous grilled meat platter with delicious sides.",
    price: 189,
    image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=900",
    category: "grills",
    popular: true,
    available: true,
  },
  {
    id: "grilled-ribs",
    name: "BBQ Grilled Ribs",
    description: "Tender ribs coated in a rich BBQ-style sauce.",
    price: 149,
    image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=900",
    category: "grills",
    popular: true,
    available: true,
  },
  {
    id: "chicken-meal",
    name: "Grilled Chicken Meal",
    description: "Flame-grilled chicken served with tasty sides.",
    price: 99,
    image: "https://images.unsplash.com/photo-1532550907401-a500c9a57435?w=900",
    category: "meals",
    available: true,
  },
  {
    id: "boerewors",
    name: "Traditional Boerewors",
    description: "Juicy grilled sausage prepared over the fire.",
    price: 85,
    image: "https://images.unsplash.com/photo-1558030006-450675393462?w=900",
    category: "grills",
    available: true,
  },
  {
    id: "pap-chakalaka",
    name: "Pap & Chakalaka",
    description: "Traditional South African pap with spicy chakalaka.",
    price: 45,
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=900",
    category: "sides",
    available: true,
  },
  {
    id: "chips",
    name: "Golden Chips",
    description: "Crispy golden potato chips.",
    price: 30,
    image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=900",
    category: "sides",
    available: true,
  },
  {
    id: "cold-drink",
    name: "Cold Refreshment",
    description: "A refreshing cold drink.",
    price: 20,
    image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=900",
    category: "drinks",
    available: true,
  },
];
