import type { Request, Response } from "express";
import { ingredientsService } from "./ingredients.service.js";

export const ingredientsController = {
  async list(_request: Request, response: Response) {
    return response.json(await ingredientsService.list());
  },

  async create(request: Request, response: Response) {
    return response.status(201).json(await ingredientsService.create(request.body));
  },

  async update(request: Request, response: Response) {
    return response.json(await ingredientsService.update(request.params.id as string, request.body));
  },

  async createMovement(request: Request, response: Response) {
    return response.status(201).json(
      await ingredientsService.createMovement(request.params.id as string, request.body)
    );
  },

  async remove(request: Request, response: Response) {
    await ingredientsService.remove(request.params.id as string);
    return response.status(204).send();
  }
};
