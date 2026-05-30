import { reviewsRepository } from "./reviews.repository.js";
import type { CreateReviewInput, ListReviewsInput } from "./reviews.schema.js";

export const reviewsService = {
  list(filters: ListReviewsInput) {
    return reviewsRepository.list(filters);
  },

  create(input: CreateReviewInput) {
    return reviewsRepository.create(input);
  },

  async remove(id: string) {
    await reviewsRepository.remove(id);
  }
};
