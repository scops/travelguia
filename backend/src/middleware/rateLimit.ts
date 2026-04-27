import rateLimit from "express-rate-limit";
import { Request } from "express";
import logger from "../logger";

interface UserRateLimitOptions {
  windowMs: number;
  max: number;
  name: string;
}

export const createUserRateLimiter = ({ windowMs, max, name }: UserRateLimitOptions) =>
  rateLimit({
    windowMs,
    max,
    legacyHeaders: false,
    standardHeaders: true,
    keyGenerator: (req: Request) => req.user?.id ?? req.ip ?? "anonymous",
    handler: (req, res) => {
      logger.warn("security.rate_limit_exceeded", {
        userId: req.user?.id ?? "anonymous",
        route: req.originalUrl,
        name,
        correlationId: req.correlationId,
      });

      const retryAfterSeconds = Math.ceil(windowMs / 1000);
      res.setHeader("Retry-After", retryAfterSeconds.toString());
      res.status(429).json({
        error: {
          code: "RATE_LIMITED",
          message: `Too many ${name}. Try again later.`,
        },
      });
    },
  });
