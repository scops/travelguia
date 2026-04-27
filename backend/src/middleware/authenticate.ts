import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { UserRole } from "@prisma/client";
import config from "../config";

interface JwtClaims extends jwt.JwtPayload {
  sub?: string;
  role?: UserRole;
  email?: string;
  displayName?: string | null;
}

const isUserRole = (value: unknown): value is UserRole =>
  typeof value === "string" && Object.values(UserRole).includes(value as UserRole);

const unauthorized = (res: Response, message = "Unauthorized") =>
  res.status(401).json({ error: { code: "UNAUTHORIZED", message } });

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  const header = req.header("authorization");
  if (!header || !header.toLowerCase().startsWith("bearer ")) {
    return unauthorized(res, "Missing bearer token");
  }

  const token = header.slice(7).trim();
  if (!token) {
    return unauthorized(res, "Missing bearer token");
  }

  try {
    const decoded = jwt.verify(token, config.jwtSecret) as JwtClaims;
    if (!decoded.sub) {
      return unauthorized(res, "Invalid token payload");
    }

    req.user = {
      id: decoded.sub,
      role: isUserRole(decoded.role) ? decoded.role : UserRole.USER,
      email: decoded.email,
      displayName: decoded.displayName ?? null,
    };

    next();
  } catch (error) {
    return unauthorized(res, "Invalid token");
  }
};
