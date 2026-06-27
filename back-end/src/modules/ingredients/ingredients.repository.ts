import { prisma } from "../../database/prisma.js";
import type { CreateIngredientInput, CreateStockMovementInput, UpdateIngredientInput } from "./ingredients.schema.js";

export const ingredientsRepository = {
  list() {
    return prisma.ingredient.findMany({
      include: {
        movements: {
          orderBy: { occurredAt: "desc" },
          take: 10
        }
      },
      orderBy: { name: "asc" }
    });
  },

  findById(id: string) {
    return prisma.ingredient.findUnique({ where: { id } });
  },

  create(input: CreateIngredientInput) {
    return prisma.ingredient.create({ data: input });
  },

  update(id: string, input: UpdateIngredientInput) {
    return prisma.ingredient.update({ where: { id }, data: input });
  },

  createMovement(id: string, input: CreateStockMovementInput, nextQuantity: number) {
    return prisma.$transaction(async (transaction) => {
      await transaction.stockMovement.create({
        data: {
          ingredientId: id,
          type: input.type,
          quantity: input.quantity,
          note: input.note,
          occurredAt: input.occurredAt
        }
      });

      return transaction.ingredient.update({
        where: { id },
        data: { availableQuantity: nextQuantity },
        include: {
          movements: {
            orderBy: { occurredAt: "desc" },
            take: 10
          }
        }
      });
    });
  },

  remove(id: string) {
    return prisma.ingredient.delete({ where: { id } });
  }
};
