import { apiRequest, authHeaders } from "@/lib/api";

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
