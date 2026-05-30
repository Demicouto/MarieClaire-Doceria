import type { NextFunction, Request, Response } from "express";
import type { AnyZodObject } from "zod";
import { AppError } from "../errors/AppError.js";

export function validateRequest(schema: AnyZodObject) {
  return (request: Request, _response: Response, next: NextFunction) => {
    const result = schema.safeParse({
      body: request.body,
      params: request.params,
      query: request.query
    });

    if (!result.success) {
      throw new AppError("Dados invalidos.", 422, result.error.flatten());
    }

    request.body = result.data.body ?? request.body;
    request.params = (result.data.params ?? request.params) as typeof request.params;
    request.query = (result.data.query ?? request.query) as typeof request.query;
    next();
  };
}
