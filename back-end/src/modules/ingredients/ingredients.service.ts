import { AppError } from "../../shared/errors/AppError.js";
import { ingredientsRepository } from "./ingredients.repository.js";
import type { CreateIngredientInput, UpdateIngredientInput } from "./ingredients.schema.js";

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

  async remove(id: string) {
    const ingredient = await ingredientsRepository.findById(id);

    if (!ingredient) {
      throw new AppError("Ingrediente nao encontrado.", 404);
    }

    await ingredientsRepository.remove(id);
  }
};
