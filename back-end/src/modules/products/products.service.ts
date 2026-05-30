import { AppError } from "../../shared/errors/AppError.js";
import { slugify } from "../../shared/utils/slugify.js";
import { productsRepository } from "./products.repository.js";
import type { CreateProductInput, ListProductsInput, UpdateProductInput } from "./products.schema.js";

export const productsService = {
  list(filters: ListProductsInput) {
    return productsRepository.list(filters);
  },

  async findById(id: string, includeInactive = false) {
    const product = await productsRepository.findById(id, includeInactive);

    if (!product) {
      throw new AppError("Produto nao encontrado.", 404);
    }

    return product;
  },

  async findBySlug(slug: string, includeInactive = false) {
    const product = await productsRepository.findBySlug(slug, includeInactive);

    if (!product) {
      throw new AppError("Produto nao encontrado.", 404);
    }

    return product;
  },

  create(input: CreateProductInput) {
    return productsRepository.create({
      ...input,
      slug: input.slug ?? slugify(input.name)
    });
  },

  async update(id: string, input: UpdateProductInput) {
    await this.findById(id, true);
    return productsRepository.update(id, {
      ...input,
      slug: input.slug ?? (input.name ? slugify(input.name) : undefined)
    });
  },

  async remove(id: string) {
    await this.findById(id, true);
    await productsRepository.deactivate(id);
  }
};
