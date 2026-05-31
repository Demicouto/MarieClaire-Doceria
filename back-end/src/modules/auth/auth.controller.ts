import type { Request, Response } from "express";
import { authService } from "./auth.service.js";

export const authController = {
  async register(request: Request, response: Response) {
    const result = await authService.register(request.body);
    return response.status(201).json(result);
  },

  async login(request: Request, response: Response) {
    const result = await authService.login(request.body);
    return response.json(result);
  },

  async profile(request: Request, response: Response) {
    const result = await authService.profile(request.user!.id);
    return response.json(result);
  },

  async updateProfile(request: Request, response: Response) {
    const result = await authService.updateProfile(request.user!.id, request.body);
    return response.json(result);
  }
};
