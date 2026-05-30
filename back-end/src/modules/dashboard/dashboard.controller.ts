import type { Request, Response } from "express";
import { dashboardService } from "./dashboard.service.js";

export const dashboardController = {
  async summary(_request: Request, response: Response) {
    return response.json(await dashboardService.summary());
  }
};
