import { z } from "zod";

export const listReviewsSchema = z.object({
  query: z.object({
    productId: z.string().uuid().optional()
  })
});

export const reviewParamsSchema = z.object({
  params: z.object({
    id: z.string().uuid()
  })
});

export const createReviewSchema = z.object({
  body: z.object({
    productId: z.string().uuid(),
    customerName: z.string().min(2).max(120),
    rating: z.coerce.number().int().min(1).max(5),
    comment: z.string().min(2).max(800),
    imageUrl: z.string().min(1).optional(),
    published: z.boolean().optional()
  })
});

export type ListReviewsInput = z.infer<typeof listReviewsSchema>["query"];
export type CreateReviewInput = z.infer<typeof createReviewSchema>["body"];
