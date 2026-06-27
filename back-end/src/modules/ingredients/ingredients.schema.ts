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
    minimumQuantity: z.coerce.number().nonnegative().optional(),
    unitCost: money,
    expiresAt: z.coerce.date().nullable().optional()
  })
});

export const updateIngredientSchema = z.object({
  params: ingredientParamsSchema.shape.params,
  body: createIngredientSchema.shape.body.partial()
});

export const createStockMovementSchema = z.object({
  params: ingredientParamsSchema.shape.params,
  body: z.object({
    type: z.enum(["ENTRY", "EXIT"]),
    quantity: z.coerce.number().positive(),
    note: z.string().trim().max(300).optional(),
    occurredAt: z.coerce.date().optional()
  })
});

export type CreateIngredientInput = z.infer<typeof createIngredientSchema>["body"];
export type UpdateIngredientInput = z.infer<typeof updateIngredientSchema>["body"];
export type CreateStockMovementInput = z.infer<typeof createStockMovementSchema>["body"];
