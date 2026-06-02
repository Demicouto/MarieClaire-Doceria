import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { AppError } from "../shared/errors/AppError.js";

export const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  if (error instanceof AppError) {
    return response.status(error.statusCode).json({
      message: error.message,
      details: error.details
    });
  }

  if (error instanceof ZodError) {
    return response.status(422).json({
      message: "Dados invalidos.",
      details: error.flatten()
    });
  }

  console.error(error);

  return response.status(500).json({
    message: "Erro interno do servidor."
  });
};
