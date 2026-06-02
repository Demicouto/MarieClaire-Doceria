import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { prisma } from "../database/prisma.js";
import { AppError } from "../shared/errors/AppError.js";
import { asyncHandler } from "../shared/utils/asyncHandler.js";

type JwtPayload = {
  sub: string;
  role: "CUSTOMER" | "ADMIN";
};

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role: "CUSTOMER" | "ADMIN";
      };
    }
  }
}

export const requireAuth = asyncHandler(async (request: Request, _response: Response, next: NextFunction) => {
  const header = request.headers.authorization;

  if (!header?.startsWith("Bearer ")) {
    throw new AppError("Token de autenticacao ausente.", 401);
  }

  const token = header.replace("Bearer ", "");

  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, role: true }
    });

    if (!user) {
      throw new AppError("Usuario nao encontrado.", 401);
    }

    request.user = user;
    next();
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    throw new AppError("Token invalido.", 401);
  }
});

export function requireAdmin(request: Request, _response: Response, next: NextFunction) {
  if (request.user?.role !== "ADMIN") {
    throw new AppError("Acesso restrito a administradores.", 403);
  }

  next();
}
