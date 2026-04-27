import { Router, Request, Response, NextFunction } from "express";
import { Prisma } from "@prisma/client";
import { query, param, validationResult } from "express-validator";
import prisma from "../db/client";
import { createUserRateLimiter } from "../middleware/rateLimit";
import { synthesizeNarration } from "../services/textToSpeech";
import { buildAudioScript } from "../services/audioDescriptionBuilder";
import logger from "../logger";
import { findSampleExperience, searchSampleExperiences } from "../data/sampleExperiences";
import { isTableMissingError } from "../utils/prismaErrors";
import type { SampleExperience } from "../data/sampleExperiences";

const router = Router();
const audioPreviewRateLimit = createUserRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  name: "audio previews",
});

const experienceNarrationSelect = {
  id: true,
  name: true,
  description: true,
  difficultyLevel: true,
  estimatedDuration: true,
  seasonality: true,
  sustainabilityData: true,
  safetyNotes: true,
  accessRequirements: true,
  category: { select: { name: true } },
  location: { select: { name: true, region: true, country: true } },
} satisfies Prisma.ExperienceSelect;

type ExperienceNarrationResult = Prisma.ExperienceGetPayload<{ select: typeof experienceNarrationSelect }>;

const UUID_REGEX = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

const experienceIdValidators = [
  param("id")
    .custom((value) => {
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
    })
    .withMessage("Invalid experience id"),
];

const isUndefinedTableError = (error: unknown): boolean => isTableMissingError(error, "experiences");

const serializeSampleExperience = (item: SampleExperience) => ({
  id: item.id,
  name: item.name,
  description: item.description,
  photos: item.photos,
  difficulty: item.difficultyLevel,
  categoryId: item.categoryId,
  categoryName: item.categoryName,
  locationName: item.locationName,
  region: item.region,
  country: item.country,
  coordinates: { lat: item.coordinates.lat, lon: item.coordinates.lon },
  averageRating: item.averageRating,
  reviewCount: item.reviewCount,
  distanceKm: null,
});

const serializeSampleDetail = (sample: SampleExperience) => ({
  id: sample.id,
  name: sample.name,
  description: sample.description,
  photos: sample.photos,
  difficulty: sample.difficultyLevel,
  estimatedDuration: sample.estimatedDuration ?? null,
  seasonality: sample.seasonality ?? null,
  sustainabilityData: sample.sustainabilityData ?? null,
  safetyNotes: sample.safetyNotes ?? null,
  accessRequirements: sample.accessRequirements ?? null,
  categoryId: sample.categoryId,
  categoryName: sample.categoryName,
  locationName: sample.locationName,
  region: sample.region,
  country: sample.country,
  coordinates: { lat: sample.coordinates.lat, lon: sample.coordinates.lon },
  averageRating: sample.averageRating,
  reviewCount: sample.reviewCount,
});

const respondWithSampleList = (res: Response, list: SampleExperience[], page: number, take: number) => {
  const total = list.length;
  const start = (page - 1) * take;
  const paged = list.slice(start, start + take);
  res.json({
    data: paged.map(serializeSampleExperience),
    pagination: {
      total,
      page,
      pageSize: take,
    },
  });
};

const sendAudioResponse = async (res: Response, narrationScript: string, experienceName: string) => {
  const narration = await synthesizeNarration(narrationScript);
  res.setHeader("Content-Type", "audio/mpeg");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader(
    "Content-Disposition",
    `inline; filename="${experienceName.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "experience"}.mp3"`
  );
  res.send(narration);
};

const respondWithSampleAudio = async (res: Response, sample: SampleExperience) => {
  const narrationScript = buildAudioScript({
    name: sample.name,
    description: sample.description,
    categoryName: sample.categoryName,
    locationName: sample.locationName,
    region: sample.region,
    country: sample.country,
    estimatedDuration: sample.estimatedDuration ?? null,
    difficultyLevel: sample.difficultyLevel,
    seasonality: sample.seasonality ?? null,
    sustainabilityData: sample.sustainabilityData ?? null,
    safetyNotes: sample.safetyNotes ?? null,
    accessRequirements: sample.accessRequirements ?? null,
  });
  await sendAudioResponse(res, narrationScript, sample.name);
};

const searchValidators = [
  query("page").optional().isInt({ min: 1, max: 50 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 50 }).toInt(),
  query("category").optional().isString().trim(),
  query("difficulty").optional().isIn(["EASY", "MODERATE", "CHALLENGING", "EXPERT"]),
  query("lat").optional().isFloat({ min: -90, max: 90 }).toFloat(),
  query("lon").optional().isFloat({ min: -180, max: 180 }).toFloat(),
  query("radius").optional().isFloat({ gt: 0, lt: 500 }).toFloat(),
  query("q").optional().isString().trim().isLength({ max: 120 }),
];

router.get("/", searchValidators, async (req: Request, res: Response, next: NextFunction) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: { code: "BAD_REQUEST", message: errors.array()[0].msg } });
  }

  const {
    q,
    category,
    difficulty,
    lat,
    lon,
    radius,
  } = req.query as {
    q?: string;
    category?: string;
    difficulty?: string;
    lat?: number;
    lon?: number;
    radius?: number;
  };
  const page = (req.query.page as number | undefined) ?? 1;
  const limit = (req.query.limit as number | undefined) ?? 10;
  const take = Math.min(limit, 50);
  const skip = (page - 1) * take;

  const conditions: Prisma.Sql[] = [];
  const textVector = Prisma.sql`to_tsvector('spanish', coalesce(e.name, '') || ' ' || coalesce(e.description, ''))`;
  let textQuerySql: Prisma.Sql | null = null;
  if (q) {
    textQuerySql = Prisma.sql`plainto_tsquery('spanish', ${q})`;
    conditions.push(Prisma.sql`${textVector} @@ ${textQuerySql}`);
  }

  if (category && category !== "all") {
    conditions.push(Prisma.sql`e.category_id = ${category}`);
  }

  if (difficulty) {
    conditions.push(Prisma.sql`e.difficulty_level = ${difficulty}`);
  }

  let geoPointSql: Prisma.Sql | null = null;
  if (typeof lat === "number" && typeof lon === "number" && typeof radius === "number") {
    const radiusMeters = radius * 1000;
    geoPointSql = Prisma.sql`ST_SetSRID(ST_MakePoint(${lon}, ${lat}), 4326)::geography`;
    conditions.push(Prisma.sql`ST_DWithin(e.coordinates, ${geoPointSql}, ${radiusMeters})`);
  }

  const whereSql = conditions.length
    ? Prisma.sql`WHERE ${Prisma.join(conditions, " AND ")}`
    : Prisma.sql``;

  const orderClauses: Prisma.Sql[] = [];
  if (textQuerySql) {
    orderClauses.push(Prisma.sql`ts_rank(${textVector}, ${textQuerySql}) DESC`);
  }
  if (geoPointSql) {
    orderClauses.push(Prisma.sql`ST_Distance(e.coordinates, ${geoPointSql}) ASC`);
  }
  orderClauses.push(Prisma.sql`e.created_at DESC`);
  const orderSql = Prisma.sql`ORDER BY ${Prisma.join(orderClauses, ", ")}`;

  try {
    const results = await prisma.$queryRaw<Array<{
      id: string;
      name: string;
      description: string;
      photos: string[];
      difficulty_level: string;
      category_id: string;
      category_name: string;
      location_name: string;
      region: string | null;
      country: string;
      lat: number;
      lon: number;
      avg_rating: number | null;
      review_count: number | null;
      total_count: number;
      distance_km?: number;
    }>>(Prisma.sql`
      WITH search_results AS (
        SELECT
          e.id,
          e.name,
          e.description,
          e.photos,
          e.difficulty_level,
          e.category_id,
          c.name AS category_name,
          l.name AS location_name,
          l.region,
          l.country,
          ST_Y(e.coordinates::geometry) AS lat,
          ST_X(e.coordinates::geometry) AS lon,
          r.avg_rating,
          r.review_count
          ${geoPointSql ? Prisma.sql`, ST_Distance(e.coordinates, ${geoPointSql}) / 1000 AS distance_km` : Prisma.sql``}
        FROM experiences e
        JOIN categories c ON c.id = e.category_id
        JOIN locations l ON l.id = e.location_id
        LEFT JOIN (
          SELECT experience_id, AVG(rating) AS avg_rating, COUNT(*) AS review_count
          FROM reviews
          WHERE deleted_at IS NULL
          GROUP BY experience_id
        ) r ON r.experience_id = e.id
        ${whereSql}
      )
      SELECT *, COUNT(*) OVER() AS total_count
      FROM search_results
      ${orderSql}
      LIMIT ${take} OFFSET ${skip};
    `);

    const total = results[0]?.total_count ?? 0;
    const isDefaultListing =
      !q &&
      !category &&
      !difficulty &&
      typeof lat !== "number" &&
      typeof lon !== "number" &&
      typeof radius !== "number";

    if (total === 0 && isDefaultListing) {
      const fallback = searchSampleExperiences({});
      return respondWithSampleList(res, fallback, page, take);
    }

    res.json({
      data: results.map((item) => ({
        id: item.id,
        name: item.name,
        description: item.description,
        photos: item.photos,
        difficulty: item.difficulty_level,
        categoryId: item.category_id,
        categoryName: item.category_name,
        locationName: item.location_name,
        region: item.region,
        country: item.country,
        coordinates: { lat: Number(item.lat), lon: Number(item.lon) },
        averageRating: item.avg_rating ? Number(item.avg_rating) : null,
        reviewCount: item.review_count ?? 0,
        distanceKm: item.distance_km ? Number(item.distance_km) : null,
      })),
      pagination: {
        total,
        page,
        pageSize: take,
      },
    });
  } catch (error) {
    if (isUndefinedTableError(error)) {
      const fallback = searchSampleExperiences({ q, category, difficulty, lat, lon, radius });
      return respondWithSampleList(res, fallback, page, take);
    }
    next(error);
  }
});

router.get(
  "/:id/audio",
  experienceIdValidators,
  audioPreviewRateLimit,
  async (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: { code: "BAD_REQUEST", message: "Invalid experience id" } });
    }

    try {
      const experience = (await prisma.experience.findUnique({
        where: { id: req.params.id },
        select: experienceNarrationSelect,
      })) as ExperienceNarrationResult | null;

      if (!experience) {
        const sample = findSampleExperience(req.params.id);
        if (!sample) {
          return res.status(404).json({ error: { code: "NOT_FOUND", message: "Experience not found" } });
        }

        await respondWithSampleAudio(res, sample);
        return;
      }

      const narrationScript = buildAudioScript({
        name: experience.name,
        description: experience.description,
        categoryName: experience.category.name,
        locationName: experience.location.name,
        region: experience.location.region,
        country: experience.location.country,
        estimatedDuration: experience.estimatedDuration,
        difficultyLevel: experience.difficultyLevel,
        seasonality: experience.seasonality,
        sustainabilityData: experience.sustainabilityData,
        safetyNotes: experience.safetyNotes,
        accessRequirements: experience.accessRequirements,
      });

      await sendAudioResponse(res, narrationScript, experience.name);
    } catch (error) {
      if (isUndefinedTableError(error)) {
        const sample = findSampleExperience(req.params.id);
        if (!sample) {
          return res.status(404).json({ error: { code: "NOT_FOUND", message: "Experience not found" } });
        }
        await respondWithSampleAudio(res, sample);
        return;
      }
      if (error instanceof Error && error.message?.includes("rate limit")) {
        return next(error);
      }
      logger.error("audio.preview.failed", {
        correlationId: req.correlationId,
        experienceId: req.params.id,
        message: error instanceof Error ? error.message : "Unknown error",
      });
      return res
        .status(502)
        .json({ error: { code: "AUDIO_SERVICE_UNAVAILABLE", message: "No pudimos generar el audio en este momento" } });
    }
  }
);

router.get(
  "/:id",
  experienceIdValidators,
  async (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: { code: "BAD_REQUEST", message: "Invalid experience id" } });
    }

    const { id } = req.params;

    try {
      const [experience] = await prisma.$queryRaw<Array<{
        id: string;
        name: string;
        description: string;
        photos: string[];
        difficulty_level: string;
        estimated_duration: number | null;
        seasonality: string[] | null;
        sustainability_data: Record<string, unknown> | null;
        safety_notes: string | null;
        access_requirements: string | null;
        category_id: string;
        category_name: string;
        location_name: string;
        region: string | null;
        country: string;
        lat: number;
        lon: number;
        avg_rating: number | null;
        review_count: number | null;
      }>>(Prisma.sql`
        SELECT
          e.id,
          e.name,
          e.description,
          e.photos,
          e.difficulty_level,
          e.estimated_duration,
          e.seasonality,
          e.sustainability_data,
          e.safety_notes,
          e.access_requirements,
          e.category_id,
          c.name AS category_name,
          l.name AS location_name,
          l.region,
          l.country,
          ST_Y(e.coordinates::geometry) AS lat,
          ST_X(e.coordinates::geometry) AS lon,
          r.avg_rating,
          r.review_count
        FROM experiences e
        JOIN categories c ON c.id = e.category_id
        JOIN locations l ON l.id = e.location_id
        LEFT JOIN (
          SELECT experience_id, AVG(rating) AS avg_rating, COUNT(*) AS review_count
          FROM reviews
          WHERE deleted_at IS NULL
          GROUP BY experience_id
        ) r ON r.experience_id = e.id
        WHERE e.id = ${id}
        LIMIT 1;
      `);

      if (!experience) {
        const sample = findSampleExperience(id);
        if (!sample) {
          return res.status(404).json({ error: { code: "NOT_FOUND", message: "Experience not found" } });
        }

        return res.json(serializeSampleDetail(sample));
      }

      res.json({
        id: experience.id,
        name: experience.name,
        description: experience.description,
        photos: experience.photos,
        difficulty: experience.difficulty_level,
        estimatedDuration: experience.estimated_duration,
        seasonality: experience.seasonality,
        sustainabilityData: experience.sustainability_data,
        safetyNotes: experience.safety_notes,
        accessRequirements: experience.access_requirements,
        categoryId: experience.category_id,
        categoryName: experience.category_name,
        locationName: experience.location_name,
        region: experience.region,
        country: experience.country,
        coordinates: { lat: Number(experience.lat), lon: Number(experience.lon) },
        averageRating: experience.avg_rating ? Number(experience.avg_rating) : null,
        reviewCount: experience.review_count ?? 0,
      });
    } catch (error) {
      if (isUndefinedTableError(error)) {
        const sample = findSampleExperience(id);
        if (!sample) {
          return res.status(404).json({ error: { code: "NOT_FOUND", message: "Experience not found" } });
        }
        return res.json(serializeSampleDetail(sample));
      }
      next(error);
    }
  }
);

export default router;
