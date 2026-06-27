import { prisma } from "../../database/prisma.js";

type CreateSaleData = {
  userId?: string;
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

type SaleStatus = "PENDING" | "CONFIRMED" | "DELIVERED" | "CANCELED";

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
        userId: data.userId,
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
  },

  findById(id: string) {
    return prisma.sale.findUnique({
      where: { id },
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
  },

  updateStatus(id: string, status: SaleStatus) {
    return prisma.sale.update({
      where: { id },
      data: { status },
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
  },

  listByUser(userId: string) {
    return prisma.sale.findMany({
      where: { userId },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, name: true, slug: true, imageUrl: true }
            }
          }
        }
      },
      orderBy: { soldAt: "desc" }
    });
  }
};
