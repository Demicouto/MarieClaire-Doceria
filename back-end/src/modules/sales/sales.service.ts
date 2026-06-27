import { prisma } from "../../database/prisma.js";
import { AppError } from "../../shared/errors/AppError.js";
import { usersRepository } from "../users/users.repository.js";
import { salesRepository } from "./sales.repository.js";
import type { CheckoutSaleInput, CreateSaleInput, SaleItemInput, UpdateSaleStatusInput } from "./sales.schema.js";
import { calculateSaleTotals } from "./sales.utils.js";

export const salesService = {
  list() {
    return salesRepository.list();
  },

  listByUser(userId: string) {
    return salesRepository.listByUser(userId);
  },

  async updateStatus(id: string, input: UpdateSaleStatusInput) {
    const sale = await salesRepository.findById(id);

    if (!sale) {
      throw new AppError("Pedido nao encontrado.", 404);
    }

    return salesRepository.updateStatus(id, input.status);
  },

  async create(input: CreateSaleInput) {
    return this.createWithUser(input);
  },

  async checkout(userId: string, input: CheckoutSaleInput) {
    const user = await usersRepository.findById(userId);

    if (!user) {
      throw new AppError("Cliente nao encontrado.", 404);
    }

    const customerName = user.name?.trim();
    const customerPhone = user.phone?.trim();
    const phoneDigits = customerPhone?.replace(/\D/g, "") ?? "";

    if (!customerName || customerName.length < 2 || phoneDigits.length < 8) {
      throw new AppError("Cadastre seu nome e telefone no perfil antes de realizar um pedido.", 422);
    }

    return this.createWithUser({
      customerName,
      customerPhone,
      notes: input.notes ?? undefined,
      status: "PENDING",
      items: input.items
    }, userId);
  },

  async createWithUser(input: CreateSaleInput, userId?: string) {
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
      userId,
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
