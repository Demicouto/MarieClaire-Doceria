import { prisma } from "../../database/prisma.js";
import type { CreateReviewInput, ListReviewsInput } from "./reviews.schema.js";

export const reviewsRepository = {
  list(filters: ListReviewsInput = {}) {
    return prisma.review.findMany({
      where: {
        published: true,
        productId: filters.productId
      },
      include: {
        product: {
          select: { id: true, name: true, imageUrl: true }
        }
      },
      orderBy: { createdAt: "desc" }
    });
  },

  create(input: CreateReviewInput) {
    return prisma.review.create({ data: input });
  },

  remove(id: string) {
    return prisma.review.delete({ where: { id } });
  }
};
