import { Router } from "express";
import { requireAdmin, requireAuth } from "../../middlewares/auth.js";
import { asyncHandler } from "../../shared/utils/asyncHandler.js";
import { validateRequest } from "../../shared/validators/validateRequest.js";
import { salesController } from "./sales.controller.js";
import { checkoutSaleSchema, createSaleSchema, updateSaleStatusSchema } from "./sales.schema.js";

export const adminSalesRoutes = Router();
export const salesRoutes = Router();

salesRoutes.use(requireAuth);
salesRoutes.get("/my", asyncHandler(salesController.mine));
salesRoutes.post("/checkout", validateRequest(checkoutSaleSchema), asyncHandler(salesController.checkout));

adminSalesRoutes.use(requireAuth, requireAdmin);
adminSalesRoutes.get("/", asyncHandler(salesController.list));
adminSalesRoutes.post("/", validateRequest(createSaleSchema), asyncHandler(salesController.create));
adminSalesRoutes.patch("/:id/status", validateRequest(updateSaleStatusSchema), asyncHandler(salesController.updateStatus));
