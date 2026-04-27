import { PrismaClient } from "@prisma/client";
import logger from "../logger";

const prisma = new PrismaClient({
  log: [
    {
      emit: "event",
      level: "error",
    },
  ],
});

prisma.$on("error", (event) => {
  if (event.message.includes("does not exist") || event.message.includes("42P01")) {
    logger.warn("Prisma schema missing", { message: event.message, target: event.target });
    return;
  }
  logger.error("Prisma error", { message: event.message, target: event.target });
});

export default prisma;
