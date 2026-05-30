import { z } from "zod";

const booleanQuery = z.preprocess((value) => {
  if (value === "true") return true;
  if (value === "false") return false;
  return value;
}, z.boolean());

const money = z.coerce.number().nonnegative();

export const productParamsSchema = z.object({
  params: z.object({
    id: z.string().uuid()
  })
});

export const productSlugParamsSchema = z.object({
  params: z.object({
    slug: z.string().min(2).max(140)
  })
});

export const listProductsSchema = z.object({
  query: z.object({
    category: z.string().optional(),
    featured: booleanQuery.optional(),
    includeInactive: booleanQuery.optional(),
    search: z.string().optional()
  })
});

export const createProductSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(120),
    description: z.string().max(1000).optional(),
    slug: z.string().min(2).max(140).optional(),
    price: money,
    promotionalPrice: money.optional(),
    costPrice: money.optional(),
    imageUrl: z.string().min(1).optional(),
    categoryId: z.string().uuid().optional(),
    active: z.boolean().optional(),
    featured: z.boolean().optional(),
    displayOrder: z.coerce.number().int().optional(),
    stockStatus: z.enum(["AVAILABLE", "LIMITED", "UNAVAILABLE"]).optional()
  })
});

export const updateProductSchema = z.object({
  params: productParamsSchema.shape.params,
  body: createProductSchema.shape.body.partial()
});

export type ListProductsInput = z.infer<typeof listProductsSchema>["query"];
export type CreateProductInput = z.infer<typeof createProductSchema>["body"];
export type UpdateProductInput = z.infer<typeof updateProductSchema>["body"];
