import { Router } from "express";
import { requireAdmin, requireAuth } from "../../middlewares/auth.js";
import { asyncHandler } from "../../shared/utils/asyncHandler.js";
import { validateRequest } from "../../shared/validators/validateRequest.js";
import { productsController } from "./products.controller.js";
import { createProductSchema, listProductsSchema, productParamsSchema, productSlugParamsSchema, updateProductSchema } from "./products.schema.js";

export const productsRoutes = Router();
export const adminProductsRoutes = Router();

productsRoutes.get("/", validateRequest(listProductsSchema), asyncHandler(productsController.list));
productsRoutes.get("/slug/:slug", validateRequest(productSlugParamsSchema), asyncHandler(productsController.findBySlug));
productsRoutes.get("/:id", validateRequest(productParamsSchema), asyncHandler(productsController.findById));

adminProductsRoutes.use(requireAuth, requireAdmin);
adminProductsRoutes.get("/", validateRequest(listProductsSchema), asyncHandler(productsController.listAdmin));
adminProductsRoutes.post("/", validateRequest(createProductSchema), asyncHandler(productsController.create));
adminProductsRoutes.patch("/:id", validateRequest(updateProductSchema), asyncHandler(productsController.update));
adminProductsRoutes.delete("/:id", validateRequest(productParamsSchema), asyncHandler(productsController.remove));
