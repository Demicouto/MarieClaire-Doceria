import { Router } from "express";
import { requireAdmin, requireAuth } from "../../middlewares/auth.js";
import { asyncHandler } from "../../shared/utils/asyncHandler.js";
import { validateRequest } from "../../shared/validators/validateRequest.js";
import { ingredientsController } from "./ingredients.controller.js";
import {
  createIngredientSchema,
  createStockMovementSchema,
  ingredientParamsSchema,
  updateIngredientSchema
} from "./ingredients.schema.js";

export const adminIngredientsRoutes = Router();

adminIngredientsRoutes.use(requireAuth, requireAdmin);
adminIngredientsRoutes.get("/", asyncHandler(ingredientsController.list));
adminIngredientsRoutes.post("/", validateRequest(createIngredientSchema), asyncHandler(ingredientsController.create));
adminIngredientsRoutes.post(
  "/:id/movements",
  validateRequest(createStockMovementSchema),
  asyncHandler(ingredientsController.createMovement)
);
adminIngredientsRoutes.patch("/:id", validateRequest(updateIngredientSchema), asyncHandler(ingredientsController.update));
adminIngredientsRoutes.delete("/:id", validateRequest(ingredientParamsSchema), asyncHandler(ingredientsController.remove));
