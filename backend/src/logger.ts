import { createLogger, format, transports } from "winston";
import config from "./config";

const logger = createLogger({
  level: config.logLevel,
  format: format.combine(
    format.errors({ stack: true }),
    format.timestamp(),
    format.json()
  ),
  transports: [new transports.Console()],
  defaultMeta: { service: "travelguia-backend" },
});

export default logger;
