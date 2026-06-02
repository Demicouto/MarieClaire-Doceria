import { z } from "zod";

const money = z.coerce.number().nonnegative();

export const ingredientParamsSchema = z.object({
  params: z.object({
    id: z.string().uuid()
  })
});

export const createIngredientSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(120),
    unit: z.string().min(1).max(20),
    availableQuantity: z.coerce.number().nonnegative(),
    unitCost: money
  })
});

export const updateIngredientSchema = z.object({
  params: ingredientParamsSchema.shape.params,
  body: createIngredientSchema.shape.body.partial()
});

export type CreateIngredientInput = z.infer<typeof createIngredientSchema>["body"];
export type UpdateIngredientInput = z.infer<typeof updateIngredientSchema>["body"];
