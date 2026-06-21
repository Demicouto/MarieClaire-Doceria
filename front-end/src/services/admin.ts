import { apiRequest, authHeaders, type ApiCategory } from "@/lib/api";

export type AdminSummary = {
  totalSales: number;
  totalRevenue: string | number;
  totalCost: string | number;
  totalProfit: string | number;
  productsCount: number;
  ingredientsCount: number;
  customersCount: number;
};

export type AdminSale = {
  id: string;
  customerName?: string | null;
  customerPhone?: string | null;
  soldAt: string;
  totalAmount: string | number;
  totalCost: string | number;
  profit: string | number;
  status: "PENDING" | "CONFIRMED" | "DELIVERED" | "CANCELED";
  notes?: string | null;
  items: Array<{
    id: string;
    quantity: number;
    subtotal: string | number;
    product: {
      id: string;
      name: string;
    };
  }>;
};

export type AdminIngredient = {
  id: string;
  name: string;
  unit: string;
  availableQuantity: string | number;
  unitCost: string | number;
};

export type AdminProduct = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  price: string | number;
  imageUrl?: string | null;
  active: boolean;
  stockStatus: "AVAILABLE" | "LIMITED" | "UNAVAILABLE";
  category?: ApiCategory | null;
};

export type AdminProductInput = {
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  categoryId: string;
  active: boolean;
  stockStatus: "AVAILABLE" | "UNAVAILABLE";
};

export function getAdminSummary() {
  return apiRequest<AdminSummary>("/admin/dashboard/summary", {
    headers: authHeaders(),
  });
}

export function listAdminSales() {
  return apiRequest<AdminSale[]>("/admin/sales", {
    headers: authHeaders(),
  });
}

export function updateAdminSaleStatus(id: string, status: AdminSale["status"]) {
  return apiRequest<AdminSale>(`/admin/sales/${id}/status`, {
    method: "PATCH",
    headers: authHeaders(),
    body: JSON.stringify({ status }),
  });
}

export function listAdminIngredients() {
  return apiRequest<AdminIngredient[]>("/admin/ingredients", {
    headers: authHeaders(),
  });
}

export function listAdminProducts() {
  return apiRequest<AdminProduct[]>("/admin/products", {
    headers: authHeaders(),
  });
}

export function createAdminProduct(input: AdminProductInput) {
  return apiRequest<AdminProduct>("/admin/products", {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(input),
  });
}

export function updateAdminProduct(id: string, input: AdminProductInput) {
  return apiRequest<AdminProduct>(`/admin/products/${id}`, {
    method: "PATCH",
    headers: authHeaders(),
    body: JSON.stringify(input),
  });
}

export function removeAdminProduct(id: string) {
  return apiRequest<void>(`/admin/products/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
}
