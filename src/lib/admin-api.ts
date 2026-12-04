const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export type AdminRecordRow = {
  id: string;
  cells: string[];
  data: Record<string, unknown>;
};

export type AdminSectionResponse = {
  section: string;
  rows: AdminRecordRow[];
  stats: { label: string; value: number; note: string }[];
};

export type AdminDashboardResponse = {
  total_orders: number;
  orders_today: number;
  pending_orders: number;
  pending_payments: number;
  customers: number;
  revenue_today: number;
  average_order_value: number;
  sales_by_day: { date: string; orders: number; sales: number }[];
};

export type AdminUser = {
  id: number;
  name: string;
  email: string;
  role: string;
};

export async function adminApiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    const body = await response.text();
    try {
      const parsed: { detail?: unknown } = JSON.parse(body);
      if (typeof parsed.detail === "string") {
        message = parsed.detail;
      } else if (Array.isArray(parsed.detail)) {
        message = parsed.detail.map((item: { msg?: string }) => item.msg).filter(Boolean).join(" ");
      } else if (body) {
        message = body;
      }
    } catch {
      if (body) message = body;
    }
    throw new Error(message);
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export const adminApi = {
  login: (email: string, password: string) =>
    adminApiRequest<AdminUser>("/api/v1/admin/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  me: () => adminApiRequest<AdminUser & { authenticated: boolean }>("/api/v1/me"),
  logout: () => adminApiRequest<{ message: string }>("/api/v1/logout", { method: "POST" }),
  dashboard: () => adminApiRequest<AdminDashboardResponse>("/api/v1/admin/dashboard"),
  section: (section: string) =>
    adminApiRequest<AdminSectionResponse>(`/api/v1/admin/sections/${encodeURIComponent(section)}`),
  createRecord: (section: string, data: Record<string, string>) =>
    adminApiRequest(`/api/v1/admin/sections/${encodeURIComponent(section)}`, {
      method: "POST",
      body: JSON.stringify({ data }),
    }),
  updateRecord: (section: string, id: string, data: Record<string, string>) =>
    adminApiRequest(`/api/v1/admin/sections/${encodeURIComponent(section)}/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ data }),
    }),
  deleteRecord: (section: string, id: string) =>
    adminApiRequest<void>(`/api/v1/admin/sections/${encodeURIComponent(section)}/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
};
