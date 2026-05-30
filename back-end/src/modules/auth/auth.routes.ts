import { Router } from "express";
import { validateRequest } from "../../shared/validators/validateRequest.js";
import { asyncHandler } from "../../shared/utils/asyncHandler.js";
import { authController } from "./auth.controller.js";
import { loginSchema, registerSchema } from "./auth.schema.js";

export const authRoutes = Router();

authRoutes.post("/register", validateRequest(registerSchema), asyncHandler(authController.register));
authRoutes.post("/login", validateRequest(loginSchema), asyncHandler(authController.login));
