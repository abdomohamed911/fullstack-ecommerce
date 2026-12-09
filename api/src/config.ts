import "dotenv/config";

export interface AppConfig {
  nodeEnv: string;
  port: number;
  mongoUri: string;
  redisUrl: string | undefined;
  jwtSecret: string;
  jwtExpiresIn: string;
  cacheTtlSeconds: number;
  corsOrigin: string;
}

/**
 * Reads configuration from the environment and fails fast on anything the API
 * cannot run without. A missing JWT secret is a startup error, not a 500 later.
 */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const jwtSecret = env.JWT_SECRET?.trim();
  if (!jwtSecret || jwtSecret.length < 16) {
    throw new Error("JWT_SECRET must be set to at least 16 characters");
  }
  const port = Number(env.PORT ?? 4000);
  if (!Number.isInteger(port) || port <= 0 || port > 65535) {
    throw new Error(`PORT is not a valid port number: ${env.PORT}`);
  }
  return {
    nodeEnv: env.NODE_ENV ?? "development",
    port,
    mongoUri: env.MONGO_URI?.trim() || "mongodb://localhost:27017/storefront",
    redisUrl: env.REDIS_URL?.trim() || undefined,
    jwtSecret,
    jwtExpiresIn: env.JWT_EXPIRES_IN?.trim() || "1h",
    cacheTtlSeconds: Number(env.CACHE_TTL_SECONDS ?? 60),
    corsOrigin: env.CORS_ORIGIN?.trim() || "*",
  };
}
