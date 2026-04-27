/// <reference path="./types/express.d.ts" />
import cors from "cors";
import express, { NextFunction, Request, Response } from "express";
import helmet from "helmet";
import config from "./config";
import healthRouter from "./routes/health";
import experiencesRouter from "./routes/experiences";
import reviewsRouter from "./routes/reviews";
import commentsRouter from "./routes/comments";
import { correlationIdMiddleware } from "./middleware/correlationId";
import { errorHandler } from "./middleware/errorHandler";
import logger from "./logger";

const app = express();

const corsOptions: cors.CorsOptions = {
  origin: (origin, callback) => {
    if (!origin || config.corsOrigins.includes(origin)) {
      callback(null, true);
      return;
    }
    callback(new Error("CORS origin denied"));
  },
  optionsSuccessStatus: 204,
};

app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(correlationIdMiddleware);

app.use((req: Request, _res: Response, next: NextFunction) => {
  logger.info("http.request.start", {
    method: req.method,
    path: req.originalUrl,
    correlationId: req.correlationId,
  });

  next();
});

app.use("/health", healthRouter);
app.use("/api/v1/experiences", experiencesRouter);
app.use("/api/v1/reviews", reviewsRouter);
app.use("/api/v1/comments", commentsRouter);

app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) {
    return next(err);
  }
  errorHandler(err, req, res, next);
});

export default app;
