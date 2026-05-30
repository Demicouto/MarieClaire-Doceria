import { prisma } from "../../database/prisma.js";
import { AppError } from "../../shared/errors/AppError.js";
import { salesRepository } from "./sales.repository.js";
import type { CreateSaleInput, SaleItemInput } from "./sales.schema.js";
import { calculateSaleTotals } from "./sales.utils.js";

export const salesService = {
  list() {
    return salesRepository.list();
  },

  async create(input: CreateSaleInput) {
    const productIds = input.items.map((item) => item.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, active: true },
      select: { id: true, price: true, costPrice: true }
    });

    if (products.length !== new Set(productIds).size) {
      throw new AppError("Um ou mais produtos nao foram encontrados.", 404);
    }

    const productById = new Map(products.map((product) => [product.id, product]));
    const items = input.items.map((item) => {
      const product = productById.get(item.productId);

      if (!product) {
        throw new AppError("Produto nao encontrado.", 404);
      }

      const unitPrice = item.unitPrice ?? Number(product.price);
      const unitCost = item.unitCost ?? Number(product.costPrice);

      return {
        productId: item.productId,
        quantity: item.quantity,
        unitPrice,
        unitCost,
        subtotal: unitPrice * item.quantity
      };
    });

    const totals = calculateSaleTotals(items);

    return salesRepository.create({
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      status: input.status,
      notes: input.notes,
      soldAt: input.soldAt,
      ...totals,
      items
    });
  }
};
