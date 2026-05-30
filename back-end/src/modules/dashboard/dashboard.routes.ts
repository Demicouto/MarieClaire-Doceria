import { Router } from "express";
import { requireAdmin, requireAuth } from "../../middlewares/auth.js";
import { asyncHandler } from "../../shared/utils/asyncHandler.js";
import { dashboardController } from "./dashboard.controller.js";

export const adminDashboardRoutes = Router();

adminDashboardRoutes.use(requireAuth, requireAdmin);
adminDashboardRoutes.get("/summary", asyncHandler(dashboardController.summary));
