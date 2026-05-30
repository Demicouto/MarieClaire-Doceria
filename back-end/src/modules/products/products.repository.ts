import { Prisma } from "@prisma/client";
import { prisma } from "../../database/prisma.js";
import type { CreateProductInput, ListProductsInput, UpdateProductInput } from "./products.schema.js";

function productCreateData(input: CreateProductInput): Prisma.ProductUncheckedCreateInput {
  return {
    name: input.name,
    description: input.description,
    price: input.price,
    promotionalPrice: input.promotionalPrice,
    costPrice: input.costPrice,
    imageUrl: input.imageUrl,
    active: input.active,
    featured: input.featured,
    categoryId: input.categoryId
  };
}

function productUpdateData(input: UpdateProductInput): Prisma.ProductUncheckedUpdateInput {
  return {
    name: input.name,
    description: input.description,
    price: input.price,
    promotionalPrice: input.promotionalPrice,
    costPrice: input.costPrice,
    imageUrl: input.imageUrl,
    active: input.active,
    featured: input.featured,
    categoryId: input.categoryId
  };
}

export function buildProductWhere(filters: ListProductsInput = {}): Prisma.ProductWhereInput {
  return {
    active: filters.includeInactive ? undefined : true,
    featured: filters.featured,
    category: filters.category ? { slug: filters.category } : undefined,
    name: filters.search ? { contains: filters.search, mode: "insensitive" } : undefined
  };
}

export const productsRepository = {
  list(filters: ListProductsInput = {}) {
    return prisma.product.findMany({
      where: buildProductWhere(filters),
      include: { category: true },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }]
    });
  },

  findById(id: string, includeInactive = false) {
    return prisma.product.findFirst({
      where: { id, active: includeInactive ? undefined : true },
      include: { category: true }
    });
  },

  create(input: CreateProductInput) {
    return prisma.product.create({
      data: productCreateData(input),
      include: { category: true }
    });
  },

  update(id: string, input: UpdateProductInput) {
    return prisma.product.update({
      where: { id },
      data: productUpdateData(input),
      include: { category: true }
    });
  },

  deactivate(id: string) {
    return prisma.product.update({
      where: { id },
      data: { active: false }
    });
  }
};
