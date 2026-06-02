import { Router } from "express";
import { requireAdmin, requireAuth } from "../../middlewares/auth.js";
import { asyncHandler } from "../../shared/utils/asyncHandler.js";
import { validateRequest } from "../../shared/validators/validateRequest.js";
import { reviewsController } from "./reviews.controller.js";
import { createReviewSchema, listReviewsSchema, reviewParamsSchema } from "./reviews.schema.js";

export const reviewsRoutes = Router();
export const adminReviewsRoutes = Router();

reviewsRoutes.get("/", validateRequest(listReviewsSchema), asyncHandler(reviewsController.list));

adminReviewsRoutes.use(requireAuth, requireAdmin);
adminReviewsRoutes.post("/", validateRequest(createReviewSchema), asyncHandler(reviewsController.create));
adminReviewsRoutes.delete("/:id", validateRequest(reviewParamsSchema), asyncHandler(reviewsController.remove));
