import { z } from "zod";

export const categoryParamsSchema = z.object({
  params: z.object({
    id: z.string().uuid()
  })
});

export const createCategorySchema = z.object({
  body: z.object({
    name: z.string().min(2).max(80),
    slug: z.string().min(2).max(100).optional()
  })
});

export const updateCategorySchema = z.object({
  params: categoryParamsSchema.shape.params,
  body: createCategorySchema.shape.body.partial()
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>["body"];
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>["body"];
