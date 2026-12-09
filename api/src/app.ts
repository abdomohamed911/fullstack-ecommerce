import cors from "cors";
import express, { type Express } from "express";
import helmet from "helmet";
import type { Cache } from "./cache";
import { isDatabaseReady } from "./db";
import { asyncHandler, errorHandler, notFound } from "./middleware/errorHandler";
import { authRouter } from "./routes/auth";
import { cartRouter } from "./routes/cart";
import { ordersRouter } from "./routes/orders";
import { productsRouter } from "./routes/products";
import { wishlistRouter } from "./routes/wishlist";

export interface AppOptions {
  cache: Cache;
  jwtSecret: string;
  jwtExpiresIn: string;
  corsOrigin?: string;
  cacheTtlSeconds?: number;
}

/**
 * Builds the Express app. Dependencies are passed in rather than imported as
 * singletons so tests can supply an in-memory cache and a throwaway database.
 */
export function createApp(options: AppOptions): Express {
  const app = express();
  app.disable("x-powered-by");
  app.use(helmet());
  app.use(
    cors({
      origin:
        !options.corsOrigin || options.corsOrigin === "*"
          ? true
          : options.corsOrigin.split(",").map((value) => value.trim()),
    }),
  );
  app.use(express.json({ limit: "64kb" }));

  app.get(
    "/api/health",
    asyncHandler(async (_req, res) => {
      const databaseUp = isDatabaseReady();
      res.status(databaseUp ? 200 : 503).json({
        status: databaseUp ? "ok" : "degraded",
        database: databaseUp ? "up" : "down",
        cache: options.cache.kind,
      });
    }),
  );

  app.use("/api/auth", authRouter({ jwtSecret: options.jwtSecret, jwtExpiresIn: options.jwtExpiresIn }));
  app.use(
    "/api/products",
    productsRouter({
      cache: options.cache,
      jwtSecret: options.jwtSecret,
      cacheTtlSeconds: options.cacheTtlSeconds,
    }),
  );
  app.use("/api/cart", cartRouter({ jwtSecret: options.jwtSecret }));
  app.use("/api/wishlist", wishlistRouter({ jwtSecret: options.jwtSecret }));
  app.use("/api/orders", ordersRouter({ cache: options.cache, jwtSecret: options.jwtSecret }));

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
