export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3333/api/v1";

export type ApiCategory = {
  id: string;
  name: string;
  slug: string;
};

export type ApiProduct = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  price: string | number;
  promotionalPrice?: string | number | null;
  stockStatus?: "AVAILABLE" | "LIMITED" | "UNAVAILABLE";
  imageUrl?: string | null;
  category?: ApiCategory | null;
};

export type ApiReview = {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  imageUrl?: string | null;
  createdAt: string;
  product?: {
    id: string;
    name: string;
    imageUrl?: string | null;
  };
};

export async function apiFetch<T>(path: string, fallback: T): Promise<T> {
  try {
    const response = await fetch(`${API_URL}${path}`, {
      cache: "no-store"
    });

    if (!response.ok) {
      return fallback;
    }

    return (await response.json()) as T;
  } catch {
    return fallback;
  }
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
  });
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message ?? "Nao foi possivel concluir a operacao.");
  }

  return data as T;
}

export function authHeaders(): Record<string, string> {
  if (typeof window === "undefined") {
    return {};
  }

  const token = localStorage.getItem("marieclaire.token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function formatCurrency(value: string | number | null | undefined) {
  if (value === null || value === undefined) {
    return "";
  }

  if (typeof value === "string" && value.includes("R$")) {
    return value;
  }

  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
  }).format(Number(value));
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).format(new Date(value));
}
