
const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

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
  health: () => apiRequest<{ status: string }>("/health"),

  products: () =>
    apiRequest("/api/v1/products"),

  categories: () =>
    apiRequest("/api/v1/categories"),

  createOrder: (data: unknown) =>
    apiRequest("/api/v1/orders", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};
