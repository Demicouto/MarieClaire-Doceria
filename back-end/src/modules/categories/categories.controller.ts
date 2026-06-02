import type { Request, Response } from "express";
import { categoriesService } from "./categories.service.js";

export const categoriesController = {
  async list(_request: Request, response: Response) {
    return response.json(await categoriesService.list());
  },

  async create(request: Request, response: Response) {
    return response.status(201).json(await categoriesService.create(request.body));
  },

  async update(request: Request, response: Response) {
    return response.json(await categoriesService.update(request.params.id as string, request.body));
  },

  async remove(request: Request, response: Response) {
    await categoriesService.remove(request.params.id as string);
    return response.status(204).send();
  }
};
