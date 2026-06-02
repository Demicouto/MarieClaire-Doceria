import { Router } from "express";
import { requireAdmin, requireAuth } from "../../middlewares/auth.js";
import { asyncHandler } from "../../shared/utils/asyncHandler.js";
import { validateRequest } from "../../shared/validators/validateRequest.js";
import { categoriesController } from "./categories.controller.js";
import { categoryParamsSchema, createCategorySchema, updateCategorySchema } from "./categories.schema.js";

export const categoriesRoutes = Router();
export const adminCategoriesRoutes = Router();

categoriesRoutes.get("/", asyncHandler(categoriesController.list));

adminCategoriesRoutes.use(requireAuth, requireAdmin);
adminCategoriesRoutes.post("/", validateRequest(createCategorySchema), asyncHandler(categoriesController.create));
adminCategoriesRoutes.patch("/:id", validateRequest(updateCategorySchema), asyncHandler(categoriesController.update));
adminCategoriesRoutes.delete("/:id", validateRequest(categoryParamsSchema), asyncHandler(categoriesController.remove));
