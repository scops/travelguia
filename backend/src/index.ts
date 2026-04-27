import app from "./app";
import config from "./config";
import logger from "./logger";

const server = app.listen(config.port, () => {
  logger.info("Server listening", {
    port: config.port,
    environment: config.nodeEnv,
  });
});

process.on("unhandledRejection", (reason) => {
  logger.error("Unhandled promise rejection", { reason });
});

process.on("uncaughtException", (error) => {
  logger.error("Uncaught exception", { message: error.message, stack: error.stack });
  server.close(() => process.exit(1));
});
