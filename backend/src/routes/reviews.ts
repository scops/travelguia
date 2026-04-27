import { Router, Request, Response, NextFunction } from "express";
import { body, param, query, validationResult } from "express-validator";
import { Prisma } from "@prisma/client";
import prisma from "../db/client";
import { authenticate } from "../middleware/authenticate";
import logger from "../logger";
import { sanitizeBodyFields } from "../middleware/piiSanitizer";
import { createUserRateLimiter } from "../middleware/rateLimit";

const router = Router();
const sanitizeReviewBody = sanitizeBodyFields(["reviewText"]);
const reviewSubmissionRateLimit = createUserRateLimiter({
  windowMs: 60 * 60 * 1000,
  max: 5,
  name: "review submissions",
});

const reviewSelect = {
  id: true,
  experienceId: true,
  userId: true,
  rating: true,
  reviewText: true,
  createdAt: true,
  editedAt: true,
  user: {
    select: {
      id: true,
      displayName: true,
      profilePhotoUrl: true,
    },
  },
} as const;

const serializeReview = (review: {
  id: string;
  experienceId: string;
  userId: string;
  rating: number;
  reviewText: string | null;
  createdAt: Date;
  editedAt: Date | null;
  user: { id: string; displayName: string | null; profilePhotoUrl: string | null };
}) => ({
  id: review.id,
  experienceId: review.experienceId,
  rating: review.rating,
  reviewText: review.reviewText,
  createdAt: review.createdAt.toISOString(),
  editedAt: review.editedAt ? review.editedAt.toISOString() : null,
  user: {
    id: review.user.id,
    displayName: review.user.displayName,
    profilePhotoUrl: review.user.profilePhotoUrl,
  },
});

const handleValidationErrors = (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ error: { code: "BAD_REQUEST", message: errors.array()[0].msg } });
    return true;
  }
  return false;
};

router.post(
  "/",
  authenticate,
  reviewSubmissionRateLimit,
  [
    body("experienceId").isUUID().withMessage("experienceId must be a valid UUID"),
    body("rating").isInt({ min: 1, max: 5 }).withMessage("rating must be between 1 and 5").toInt(),
    body("reviewText").optional().isString().trim().isLength({ max: 500 }).withMessage("reviewText must be 500 chars or less"),
  ],
  sanitizeReviewBody,
  async (req: Request, res: Response, next: NextFunction) => {
    if (handleValidationErrors(req, res)) {
      return;
    }

    const { experienceId, rating } = req.body as { experienceId: string; rating: number };
    const reviewTextValue = (req.body.reviewText as string | undefined)?.trim();
    const reviewText = reviewTextValue && reviewTextValue.length > 0 ? reviewTextValue : undefined;

    try {
      const experienceExists = await prisma.experience.findUnique({ where: { id: experienceId }, select: { id: true } });
      if (!experienceExists) {
        return res.status(404).json({ error: { code: "NOT_FOUND", message: "Experience not found" } });
      }

      const review = await prisma.review.create({
        data: {
          experienceId,
          userId: req.user!.id,
          rating,
          reviewText: reviewText ?? null,
        },
        select: reviewSelect,
      });

      logger.info("review.create", {
        correlationId: req.correlationId,
        reviewId: review.id,
        experienceId,
        userId: req.user!.id,
        event: "review.create",
      });

      return res.status(201).json({ data: serializeReview(review) });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        return res.status(409).json({
          error: { code: "REVIEW_DUPLICATE", message: "Duplicate review detected" },
        });
      }
      return next(error);
    }
  }
);

router.patch(
  "/:id",
  authenticate,
  [
    param("id").isUUID().withMessage("Invalid review id"),
    body("rating").optional().isInt({ min: 1, max: 5 }).withMessage("rating must be between 1 and 5").toInt(),
    body("reviewText").optional().isString().trim().isLength({ max: 500 }).withMessage("reviewText must be 500 chars or less"),
  ],
  sanitizeReviewBody,
  async (req: Request, res: Response, next: NextFunction) => {
    if (handleValidationErrors(req, res)) {
      return;
    }

    const { id } = req.params;
    const rating = req.body.rating as number | undefined;
    const reviewTextValue = (req.body.reviewText as string | undefined)?.trim();
    const reviewText = reviewTextValue && reviewTextValue.length > 0 ? reviewTextValue : undefined;

    if (rating === undefined && reviewText === undefined) {
      return res.status(400).json({ error: { code: "BAD_REQUEST", message: "No fields provided" } });
    }

    try {
      const review = await prisma.review.findUnique({
        where: { id },
        select: { id: true, userId: true, createdAt: true, deletedAt: true },
      });

      if (!review || review.deletedAt) {
        return res.status(404).json({ error: { code: "NOT_FOUND", message: "Review not found" } });
      }

      if (review.userId !== req.user!.id) {
        return res.status(403).json({ error: { code: "FORBIDDEN", message: "You cannot edit this review" } });
      }

      const diffMs = Date.now() - review.createdAt.getTime();
      const hours24 = 24 * 60 * 60 * 1000;
      if (diffMs > hours24) {
        return res.status(403).json({ error: { code: "EDIT_WINDOW_EXPIRED", message: "Review can only be edited within 24 hours" } });
      }

      const updateData: Prisma.ReviewUpdateInput = { editedAt: new Date() };
      if (rating !== undefined) {
        updateData.rating = rating;
      }
      if (reviewText !== undefined) {
        updateData.reviewText = reviewText || null;
      }

      const updated = await prisma.review.update({
        where: { id },
        data: updateData,
        select: reviewSelect,
      });

      logger.info("review.edit", {
        correlationId: req.correlationId,
        reviewId: id,
        userId: req.user!.id,
        event: "review.edit",
      });

      return res.json({ data: serializeReview(updated) });
    } catch (error) {
      return next(error);
    }
  }
);

router.delete(
  "/:id",
  authenticate,
  [param("id").isUUID().withMessage("Invalid review id")],
  async (req: Request, res: Response, next: NextFunction) => {
    if (handleValidationErrors(req, res)) {
      return;
    }

    const { id } = req.params;

    try {
      const review = await prisma.review.findUnique({
        where: { id },
        select: { id: true, userId: true, deletedAt: true },
      });

      if (!review || review.deletedAt) {
        return res.status(404).json({ error: { code: "NOT_FOUND", message: "Review not found" } });
      }

      if (review.userId !== req.user!.id) {
        return res.status(403).json({ error: { code: "FORBIDDEN", message: "You cannot delete this review" } });
      }

      await prisma.review.update({
        where: { id },
        data: { deletedAt: new Date() },
      });

      logger.info("review.delete", {
        correlationId: req.correlationId,
        reviewId: id,
        userId: req.user!.id,
        event: "review.delete",
      });

      return res.status(204).send();
    } catch (error) {
      return next(error);
    }
  }
);

router.get(
  "/",
  [
    query("experience").isUUID().withMessage("experience is required"),
    query("page").optional().isInt({ min: 1, max: 50 }).toInt(),
    query("limit").optional().isInt({ min: 1, max: 50 }).toInt(),
  ],
  async (req: Request, res: Response, next: NextFunction) => {
    if (handleValidationErrors(req, res)) {
      return;
    }

    const experienceId = req.query.experience as string;
    const page = (req.query.page as number | undefined) ?? 1;
    const limit = (req.query.limit as number | undefined) ?? 10;
    const take = Math.min(limit, 50);
    const skip = (page - 1) * take;

    try {
      const [total, reviews] = await prisma.$transaction([
        prisma.review.count({ where: { experienceId, deletedAt: null } }),
        prisma.review.findMany({
          where: { experienceId, deletedAt: null },
          orderBy: { createdAt: "desc" },
          skip,
          take,
          select: reviewSelect,
        }),
      ]);

      return res.json({
        data: reviews.map(serializeReview),
        pagination: {
          total,
          page,
          pageSize: take,
        },
      });
    } catch (error) {
      return next(error);
    }
  }
);

export default router;
