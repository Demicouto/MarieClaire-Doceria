import { Router } from "express";
import { requireAdmin, requireAuth } from "../../middlewares/auth.js";
import { asyncHandler } from "../../shared/utils/asyncHandler.js";
import { validateRequest } from "../../shared/validators/validateRequest.js";
import { salesController } from "./sales.controller.js";
import { createSaleSchema } from "./sales.schema.js";

export const adminSalesRoutes = Router();

adminSalesRoutes.use(requireAuth, requireAdmin);
adminSalesRoutes.get("/", asyncHandler(salesController.list));
adminSalesRoutes.post("/", validateRequest(createSaleSchema), asyncHandler(salesController.create));
