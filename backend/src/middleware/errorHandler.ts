import { NextFunction, Request, Response } from "express";
import logger from "../logger";

interface AppError extends Error {
  statusCode?: number;
  code?: string;
}

export const errorHandler = (
  err: AppError,
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  void _next;
  const statusCode = err.statusCode ?? 500;
  const response = {
    error: {
      code: err.code ?? "INTERNAL_ERROR",
      message: statusCode >= 500 ? "Internal server error" : err.message,
    },
  };

  logger.error("Uncaught exception", {
    correlationId: req.correlationId,
    statusCode,
    message: err.message,
    stack: err.stack,
  });

  res.status(statusCode).json(response);
};
