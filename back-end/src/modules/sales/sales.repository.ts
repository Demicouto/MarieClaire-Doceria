import { prisma } from "../../database/prisma.js";

type CreateSaleData = {
  customerName?: string;
  customerPhone?: string;
  soldAt?: Date;
  totalAmount: number;
  totalCost: number;
  profit: number;
  status?: "PENDING" | "CONFIRMED" | "DELIVERED" | "CANCELED";
  notes?: string;
  items: Array<{
    productId: string;
    quantity: number;
    unitPrice: number;
    unitCost: number;
    subtotal: number;
  }>;
};

export const salesRepository = {
  list() {
    return prisma.sale.findMany({
      include: {
        items: {
          include: {
            product: {
              select: { id: true, name: true }
            }
          }
        }
      },
      orderBy: { soldAt: "desc" }
    });
  },

  create(data: CreateSaleData) {
    return prisma.sale.create({
      data: {
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        soldAt: data.soldAt,
        totalAmount: data.totalAmount,
        totalCost: data.totalCost,
        profit: data.profit,
        status: data.status,
        notes: data.notes,
        items: {
          create: data.items
        }
      },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, name: true }
            }
          }
        }
      }
    });
  }
};
