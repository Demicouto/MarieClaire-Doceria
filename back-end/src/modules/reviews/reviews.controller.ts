import type { Request, Response } from "express";
import { reviewsService } from "./reviews.service.js";
import type { ListReviewsInput } from "./reviews.schema.js";

export const reviewsController = {
  async list(request: Request, response: Response) {
    return response.json(await reviewsService.list(request.query as ListReviewsInput));
  },

  async create(request: Request, response: Response) {
    return response.status(201).json(await reviewsService.create(request.body));
  },

  async remove(request: Request, response: Response) {
    await reviewsService.remove(request.params.id as string);
    return response.status(204).send();
  }
};
