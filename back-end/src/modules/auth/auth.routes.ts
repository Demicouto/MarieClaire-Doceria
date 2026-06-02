import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.js";
import { validateRequest } from "../../shared/validators/validateRequest.js";
import { asyncHandler } from "../../shared/utils/asyncHandler.js";
import { authController } from "./auth.controller.js";
import { loginSchema, registerSchema, updateProfileSchema } from "./auth.schema.js";

export const authRoutes = Router();

authRoutes.post("/register", validateRequest(registerSchema), asyncHandler(authController.register));
authRoutes.post("/login", validateRequest(loginSchema), asyncHandler(authController.login));
authRoutes.get("/me", requireAuth, asyncHandler(authController.profile));
authRoutes.patch("/me", requireAuth, validateRequest(updateProfileSchema), asyncHandler(authController.updateProfile));
