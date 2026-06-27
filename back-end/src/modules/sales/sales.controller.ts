import type { Request, Response } from "express";
import { salesService } from "./sales.service.js";

export const salesController = {
  async list(_request: Request, response: Response) {
    return response.json(await salesService.list());
  },

  async create(request: Request, response: Response) {
    return response.status(201).json(await salesService.create(request.body));
  },

  async updateStatus(request: Request, response: Response) {
    return response.json(await salesService.updateStatus(request.params.id as string, request.body));
  },

  async checkout(request: Request, response: Response) {
    return response.status(201).json(await salesService.checkout(request.user!.id, request.body));
  },

  async mine(request: Request, response: Response) {
    return response.json(await salesService.listByUser(request.user!.id));
  }
};
