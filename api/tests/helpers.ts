import type { Express } from "express";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { createApp } from "../src/app";
import { MemoryCache } from "../src/cache";

export const TEST_JWT_SECRET = "test-secret-value-0123456789";

let mongo: MongoMemoryServer | undefined;

export async function startDatabase(): Promise<void> {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri("storefront-test"));
}

export async function stopDatabase(): Promise<void> {
  await mongoose.disconnect();
  await mongo?.stop();
}

export async function clearDatabase(): Promise<void> {
  const collections = (await mongoose.connection.db?.collections()) ?? [];
  for (const collection of collections) {
    await collection.deleteMany({});
  }
}

export interface TestContext {
  app: Express;
  cache: MemoryCache;
}

export function buildApp(): TestContext {
  const cache = new MemoryCache();
  const app = createApp({
    cache,
    jwtSecret: TEST_JWT_SECRET,
    jwtExpiresIn: "1h",
    cacheTtlSeconds: 60,
  });
  return { app, cache };
}

export async function register(
  app: Express,
  overrides: Partial<{ email: string; password: string; name: string }> = {},
): Promise<{ token: string; user: { id: string; email: string; name: string; role: string } }> {
  const response = await request(app)
    .post("/api/auth/register")
    .send({ email: "customer@example.com", password: "password123", name: "Test Customer", ...overrides });
  if (response.status !== 201) {
    throw new Error(`registration failed: ${response.status} ${JSON.stringify(response.body)}`);
  }
  return response.body;
}
