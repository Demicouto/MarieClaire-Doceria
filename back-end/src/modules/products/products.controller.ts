import type { Request, Response } from "express";
import { productsService } from "./products.service.js";
import type { ListProductsInput } from "./products.schema.js";

export const productsController = {
  async list(request: Request, response: Response) {
    return response.json(await productsService.list(request.query as ListProductsInput));
  },

  async listAdmin(request: Request, response: Response) {
    return response.json(
      await productsService.list({
        ...(request.query as ListProductsInput),
        includeInactive: true
      })
    );
  },

  async findById(request: Request, response: Response) {
    return response.json(await productsService.findById(request.params.id as string));
  },

  async findBySlug(request: Request, response: Response) {
    return response.json(await productsService.findBySlug(request.params.slug as string));
  },

  async create(request: Request, response: Response) {
    return response.status(201).json(await productsService.create(request.body));
  },

  async update(request: Request, response: Response) {
    return response.json(await productsService.update(request.params.id as string, request.body));
  },

  async remove(request: Request, response: Response) {
    await productsService.remove(request.params.id as string);
    return response.status(204).send();
  }
};
