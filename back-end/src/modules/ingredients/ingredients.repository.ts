import { prisma } from "../../database/prisma.js";
import type { CreateIngredientInput, UpdateIngredientInput } from "./ingredients.schema.js";

export const ingredientsRepository = {
  list() {
    return prisma.ingredient.findMany({ orderBy: { name: "asc" } });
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

  remove(id: string) {
    return prisma.ingredient.delete({ where: { id } });
  }
};
