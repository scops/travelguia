import { NextFunction, Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";

const HEADER_NAME = "x-correlation-id";

export const correlationIdMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const incoming = req.header(HEADER_NAME);
  const correlationId = incoming?.trim() || uuidv4();
  req.correlationId = correlationId;
  res.setHeader(HEADER_NAME, correlationId);
  next();
};
