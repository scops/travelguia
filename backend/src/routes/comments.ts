import { Router, Request, Response, NextFunction } from "express";
import { body, query, validationResult } from "express-validator";
import prisma from "../db/client";
import { authenticate } from "../middleware/authenticate";
import { sanitizeBodyFields } from "../middleware/piiSanitizer";
import { createUserRateLimiter } from "../middleware/rateLimit";
import { findSampleExperience } from "../data/sampleExperiences";
import { addSampleComment, getSampleCommentsForExperience, SampleComment } from "../data/sampleComments";
import { isTableMissingError } from "../utils/prismaErrors";

const router = Router();
const sanitizeCommentBody = sanitizeBodyFields(["commentText"]);
const commentRateLimit = createUserRateLimiter({
  windowMs: 60 * 60 * 1000,
  max: 5,
  name: "comments",
});

const UUID_REGEX = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

const validateExperienceReference = (value: string) => {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error("Invalid experience id");
  }
  if (UUID_REGEX.test(value)) {
    return true;
  }
  if (findSampleExperience(value)) {
    return true;
  }
  throw new Error("Invalid experience id");
};

const handleValidationErrors = (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ error: { code: "BAD_REQUEST", message: errors.array()[0].msg } });
    return true;
  }
  return false;
};

const serializeComment = (comment: {
  id: string;
  experienceId: string;
  commentText: string;
  createdAt: Date;
  user: { id: string; displayName: string | null; profilePhotoUrl: string | null };
}) => ({
  id: comment.id,
  experienceId: comment.experienceId,
  commentText: comment.commentText,
  createdAt: comment.createdAt.toISOString(),
  user: {
    id: comment.user.id,
    displayName: comment.user.displayName,
    profilePhotoUrl: comment.user.profilePhotoUrl,
  },
});

const serializeSampleComment = (comment: SampleComment) => ({
  id: comment.id,
  experienceId: comment.experienceId,
  commentText: comment.commentText,
  createdAt: comment.createdAt,
  user: comment.user,
});

router.post(
  "/",
  authenticate,
  commentRateLimit,
  [
    body("experienceId").custom(validateExperienceReference),
    body("commentText")
      .isString()
      .trim()
      .isLength({ min: 1, max: 280 })
      .withMessage("commentText must be between 1 and 280 characters"),
  ],
  sanitizeCommentBody,
  async (req: Request, res: Response, next: NextFunction) => {
    if (handleValidationErrors(req, res)) {
      return;
    }

    const { experienceId } = req.body as { experienceId: string };
    const commentText = (req.body.commentText as string).trim();

    if (!commentText) {
      return res.status(400).json({ error: { code: "BAD_REQUEST", message: "commentText cannot be empty" } });
    }

    if (!UUID_REGEX.test(experienceId) && !findSampleExperience(experienceId)) {
      return res.status(404).json({ error: { code: "NOT_FOUND", message: "Experience not found" } });
    }

    try {
      const comment = await prisma.comment.create({
        data: {
          experienceId,
          userId: req.user!.id,
          commentText,
        },
        select: {
          id: true,
          experienceId: true,
          commentText: true,
          createdAt: true,
          user: {
            select: {
              id: true,
              displayName: true,
              profilePhotoUrl: true,
            },
          },
        },
      });

      return res.status(201).json({ data: serializeComment(comment) });
    } catch (error) {
      if (isTableMissingError(error, "comments")) {
        const fallback = addSampleComment({
          experienceId,
          commentText,
          user: {
            id: req.user!.id,
            displayName: req.user!.displayName,
            profilePhotoUrl: undefined,
          },
        });
        return res.status(201).json({ data: serializeSampleComment(fallback) });
      }
      return next(error);
    }
  }
);

router.get(
  "/",
  [query("experience").custom(validateExperienceReference)],
  async (req: Request, res: Response, next: NextFunction) => {
    if (handleValidationErrors(req, res)) {
      return;
    }

    const experienceId = req.query.experience as string;

    try {
      const comments = await prisma.comment.findMany({
        where: { experienceId },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          experienceId: true,
          commentText: true,
          createdAt: true,
          user: {
            select: {
              id: true,
              displayName: true,
              profilePhotoUrl: true,
            },
          },
        },
      });

      return res.json({ data: comments.map(serializeComment) });
    } catch (error) {
      if (isTableMissingError(error, "comments")) {
        const fallback = getSampleCommentsForExperience(experienceId);
        return res.json({ data: fallback.map((comment) => serializeSampleComment(comment)) });
      }
      return next(error);
    }
  }
);

export default router;
