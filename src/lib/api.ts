
import { Product } from "@/types";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface ApiProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string | null;
  category_id: number;
  available: boolean;
  popular: boolean;
  category?: {
    id: number;
    name: string;
    slug: string;
  };
}

export interface ApiCategory {
  id: number;
  name: string;
  description?: string | null;
  slug: string;
  image_url?: string | null;
  is_active: boolean;
}


export function mapApiProduct(item: ApiProduct): Product {
  return {
    id: item.id,
    name: item.name,
    description: item.description,
    price: Number(item.price),

    image: item.image || "/logo.jpg",

    category: item.category?.slug ?? String(item.category_id),
    popular: item.popular,
    available: item.available,
  };
}


export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || `API error: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export const api = {
  health: () =>
    apiRequest<{ status: string }>("/health"),

  products: () =>
    apiRequest<ApiProduct[]>("/api/v1/products/"),

  categories: () =>
    apiRequest<ApiCategory[]>("/api/v1/categories/"),

  createOrder: (data: unknown) =>
    apiRequest("/api/v1/orders", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};
