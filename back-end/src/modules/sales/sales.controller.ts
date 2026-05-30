import type { Request, Response } from "express";
import { salesService } from "./sales.service.js";

export const salesController = {
  async list(_request: Request, response: Response) {
    return response.json(await salesService.list());
  },

  async create(request: Request, response: Response) {
    return response.status(201).json(await salesService.create(request.body));
  }
};
