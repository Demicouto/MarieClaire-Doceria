import type { Request, Response } from "express";

export function notFound(request: Request, response: Response) {
  return response.status(404).json({
    message: `Rota nao encontrada: ${request.method} ${request.originalUrl}`
  });
}
