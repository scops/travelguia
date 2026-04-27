import "express";
import { UserRole } from "@prisma/client";

declare global {
  namespace Express {
    interface AuthenticatedUser {
      id: string;
      role: UserRole;
      email?: string;
      displayName?: string | null;
    }

    interface Request {
      correlationId?: string;
      user?: AuthenticatedUser;
    }
  }
}

export {};
