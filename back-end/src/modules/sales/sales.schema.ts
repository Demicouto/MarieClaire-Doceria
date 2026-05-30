import { z } from "zod";

export const saleItemSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.coerce.number().int().positive(),
  unitPrice: z.coerce.number().nonnegative().optional(),
  unitCost: z.coerce.number().nonnegative().optional()
});

export const createSaleSchema = z.object({
  body: z.object({
    customerName: z.string().min(2).max(120).optional(),
    customerPhone: z.string().min(8).max(30).optional(),
    status: z.enum(["PENDING", "CONFIRMED", "DELIVERED", "CANCELED"]).optional(),
    notes: z.string().max(1000).optional(),
    soldAt: z.coerce.date().optional(),
    items: z.array(saleItemSchema).min(1)
  })
});

export type CreateSaleInput = z.infer<typeof createSaleSchema>["body"];
export type SaleItemInput = z.infer<typeof saleItemSchema>;
