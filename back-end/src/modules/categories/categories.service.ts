import { AppError } from "../../shared/errors/AppError.js";
import { slugify } from "../../shared/utils/slugify.js";
import { categoriesRepository } from "./categories.repository.js";
import type { CreateCategoryInput, UpdateCategoryInput } from "./categories.schema.js";

export const categoriesService = {
  list() {
    return categoriesRepository.list();
  },

  async create(input: CreateCategoryInput) {
    const slug = input.slug ?? slugify(input.name);
    const existingCategory = await categoriesRepository.findBySlug(slug);

    if (existingCategory) {
      throw new AppError("Categoria ja cadastrada.", 409);
    }

    return categoriesRepository.create({ name: input.name, slug });
  },

  async update(id: string, input: UpdateCategoryInput) {
    const category = await categoriesRepository.findById(id);

    if (!category) {
      throw new AppError("Categoria nao encontrada.", 404);
    }

    const slug = input.slug ?? (input.name ? slugify(input.name) : undefined);
    return categoriesRepository.update(id, { ...input, slug });
  },

  async remove(id: string) {
    const category = await categoriesRepository.findById(id);

    if (!category) {
      throw new AppError("Categoria nao encontrada.", 404);
    }

    await categoriesRepository.remove(id);
  }
};
