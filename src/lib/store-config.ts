import { API_URL } from "@/lib/config";

export type StoreConfig = {
  store_name: string;
  open: boolean;
  delivery_fee: number;
  min_order: number;
  phone: string;
  email: string;
  address: string;
  opening_hours: string;
  online_payments: boolean;
  payment_provider: string;
  google_login: boolean;
  dev_login: boolean;
  environment: string;
};

export const DEFAULT_STORE_CONFIG: StoreConfig = {
  store_name: "NYAMA KOKWANI",
  open: true,
  delivery_fee: 0,
  min_order: 0,
  phone: "",
  email: "",
  address: "",
  opening_hours: "",
  online_payments: true,
  payment_provider: "payfast",
  google_login: true,
  dev_login: false,
  environment: "production",
};

export async function fetchStoreConfig(): Promise<StoreConfig> {
  try {
    const response = await fetch(`${API_URL}/api/v1/store/config`, {
      cache: "no-store",
    });
    if (!response.ok) return DEFAULT_STORE_CONFIG;
    return {
      ...DEFAULT_STORE_CONFIG,
      ...(await response.json()),
      store_name: "NYAMA KOKWANI",
    };
  } catch {
    return DEFAULT_STORE_CONFIG;
  }
}

export function formatRand(value: number): string {
  return `R${value.toFixed(2)}`;
}
