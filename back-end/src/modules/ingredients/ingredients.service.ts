import { AppError } from "../../shared/errors/AppError.js";
import { ingredientsRepository } from "./ingredients.repository.js";
import type { CreateIngredientInput, CreateStockMovementInput, UpdateIngredientInput } from "./ingredients.schema.js";

export const ingredientsService = {
  list() {
    return ingredientsRepository.list();
  },

  create(input: CreateIngredientInput) {
    return ingredientsRepository.create(input);
  },

  async update(id: string, input: UpdateIngredientInput) {
    const ingredient = await ingredientsRepository.findById(id);

    if (!ingredient) {
      throw new AppError("Ingrediente nao encontrado.", 404);
    }

    return ingredientsRepository.update(id, input);
  },

  async createMovement(id: string, input: CreateStockMovementInput) {
    const ingredient = await ingredientsRepository.findById(id);

    if (!ingredient) {
      throw new AppError("Ingrediente nao encontrado.", 404);
    }

    const currentQuantity = Number(ingredient.availableQuantity);
    const nextQuantity =
      input.type === "ENTRY"
        ? currentQuantity + input.quantity
        : currentQuantity - input.quantity;

    if (nextQuantity < 0) {
      throw new AppError("A saida nao pode ser maior que a quantidade disponivel.", 422);
    }

    return ingredientsRepository.createMovement(id, input, nextQuantity);
  },

  async remove(id: string) {
    const ingredient = await ingredientsRepository.findById(id);

    if (!ingredient) {
      throw new AppError("Ingrediente nao encontrado.", 404);
    }

    await ingredientsRepository.remove(id);
  }
};
