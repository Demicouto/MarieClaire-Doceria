import { prisma } from "../../database/prisma.js";

export const dashboardRepository = {
  async summary() {
    const [sales, productsCount, ingredientsCount, customersCount] = await Promise.all([
      prisma.sale.aggregate({
        where: {
          status: { not: "CANCELED" }
        },
        _sum: {
          totalAmount: true,
          totalCost: true,
          profit: true
        },
        _count: true
      }),
      prisma.product.count({ where: { active: true } }),
      prisma.ingredient.count(),
      prisma.user.count({ where: { role: "CUSTOMER" } })
    ]);

    return {
      totalSales: sales._count,
      totalRevenue: sales._sum.totalAmount ?? 0,
      totalCost: sales._sum.totalCost ?? 0,
      totalProfit: sales._sum.profit ?? 0,
      productsCount,
      ingredientsCount,
      customersCount
    };
  }
};
