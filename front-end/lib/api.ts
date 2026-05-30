export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3333/api/v1";

export type ApiCategory = {
  id: string;
  name: string;
  slug: string;
};

export type ApiProduct = {
  id: string;
  name: string;
  description?: string | null;
  price: string | number;
  promotionalPrice?: string | number | null;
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
