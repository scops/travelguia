import dotenv from "dotenv";

dotenv.config();

const requireEnv = (name: string, value: string | undefined): string => {
  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }
  return value;
};

const parseNumber = (key: string, value: string | undefined, fallback: number): number => {
  if (!value) {
    return fallback;
  }
  const parsed = Number(value);
  if (Number.isNaN(parsed)) {
    throw new Error(`Environment variable ${key} must be a number`);
  }
  return parsed;
};

const corsOrigins = ((): string[] => {
  const raw = process.env.CORS_ORIGINS ?? "http://localhost:5173";
  return raw
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
})();

const config = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: parseNumber("PORT", process.env.PORT, 3000),
  databaseUrl: requireEnv("DATABASE_URL", process.env.DATABASE_URL),
  jwtSecret: requireEnv("JWT_SECRET", process.env.JWT_SECRET),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "7d",
  corsOrigins,
  smtp: {
    host: process.env.SMTP_HOST ?? "mailhog",
    port: parseNumber("SMTP_PORT", process.env.SMTP_PORT, 1025),
    from: process.env.SMTP_FROM ?? "noreply@example.com",
  },
  logLevel: (process.env.LOG_LEVEL ?? "info").toLowerCase(),
  openAI: {
    apiKey: requireEnv("OPENAI_API_KEY", process.env.OPENAI_API_KEY),
    ttsModel: process.env.OPENAI_TTS_MODEL ?? "gpt-4o-mini-tts",
    ttsVoice: process.env.OPENAI_TTS_VOICE ?? "alloy",
  },
};

export type Config = typeof config;

export default config;
