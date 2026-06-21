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
  minimumQuantity: string | number;
  unitCost: string | number;
  expiresAt?: string | null;
  movements?: AdminStockMovement[];
};

export type AdminStockMovement = {
  id: string;
  type: "ENTRY" | "EXIT";
  quantity: string | number;
  note?: string | null;
  occurredAt: string;
};

export type AdminIngredientInput = {
  name: string;
  unit: string;
  availableQuantity: number;
  minimumQuantity: number;
  unitCost: number;
  expiresAt?: string | null;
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

export function createAdminIngredient(input: AdminIngredientInput) {
  return apiRequest<AdminIngredient>("/admin/ingredients", {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(input),
  });
}

export function updateAdminIngredient(id: string, input: AdminIngredientInput) {
  return apiRequest<AdminIngredient>(`/admin/ingredients/${id}`, {
    method: "PATCH",
    headers: authHeaders(),
    body: JSON.stringify(input),
  });
}

export function removeAdminIngredient(id: string) {
  return apiRequest<void>(`/admin/ingredients/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
}

export function createAdminStockMovement(
  id: string,
  input: {
    type: "ENTRY" | "EXIT";
    quantity: number;
    note?: string;
    occurredAt?: string;
  }
) {
  return apiRequest<AdminIngredient>(`/admin/ingredients/${id}/movements`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(input),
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
