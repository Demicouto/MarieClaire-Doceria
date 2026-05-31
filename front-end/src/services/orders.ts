import { apiRequest, authHeaders, formatCurrency } from "@/lib/api";
import { type CartItem } from "@/lib/cart";

export type OrderHistoryItem = {
  id: string;
  soldAt: string;
  totalAmount: string | number;
  status: "PENDING" | "CONFIRMED" | "DELIVERED" | "CANCELED";
  items: Array<{
    id: string;
    quantity: number;
    subtotal: string | number;
    product: {
      id: string;
      name: string;
      slug?: string | null;
      imageUrl?: string | null;
    };
  }>;
};

export function listMyOrders() {
  return apiRequest<OrderHistoryItem[]>("/sales/my", {
    headers: authHeaders(),
  });
}

export function createWhatsappCheckout(input: {
  items: CartItem[];
  customerName?: string | null;
  customerPhone?: string | null;
  notes?: string | null;
}) {
  return apiRequest<OrderHistoryItem>("/sales/checkout", {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({
      customerName: input.customerName || undefined,
      customerPhone: input.customerPhone || undefined,
      notes: input.notes || undefined,
      items: input.items.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
      })),
    }),
  });
}

export function orderStatusLabel(status: OrderHistoryItem["status"]) {
  const labels = {
    PENDING: "Aguardando confirmacao",
    CONFIRMED: "Confirmado",
    DELIVERED: "Entregue",
    CANCELED: "Cancelado",
  };

  return labels[status];
}

export function orderSummary(order: OrderHistoryItem) {
  const quantity = order.items.reduce((sum, item) => sum + item.quantity, 0);
  return `${quantity} item${quantity === 1 ? "" : "s"} - ${formatCurrency(order.totalAmount)}`;
}
