import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildApp, clearDatabase, register, startDatabase, stopDatabase } from "./helpers";

let context: ReturnType<typeof buildApp>;

beforeAll(async () => {
  await startDatabase();
});

afterAll(async () => {
  await stopDatabase();
});

beforeEach(async () => {
  await clearDatabase();
  context = buildApp();
});

describe("POST /api/auth/register", () => {
  it("creates a user and returns a usable token", async () => {
    const response = await request(context.app)
      .post("/api/auth/register")
      .send({ email: "New.User@Example.com", password: "password123", name: "New User" });

    expect(response.status).toBe(201);
    expect(response.body.token).toBeTypeOf("string");
    expect(response.body.user).toMatchObject({
      email: "new.user@example.com",
      name: "New User",
      role: "customer",
    });
    expect(response.body.user).not.toHaveProperty("passwordHash");

    const me = await request(context.app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${response.body.token}`);
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe("new.user@example.com");
  });

  it("rejects a duplicate email", async () => {
    await register(context.app, { email: "dup@example.com" });
    const response = await request(context.app)
      .post("/api/auth/register")
      .send({ email: "dup@example.com", password: "password123", name: "Second" });

    expect(response.status).toBe(409);
    expect(response.body.error).toBe("email_taken");
  });

  it("rejects a short password with field detail", async () => {
    const response = await request(context.app)
      .post("/api/auth/register")
      .send({ email: "short@example.com", password: "abc", name: "Short" });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("validation_failed");
    expect(response.body.issues[0].path).toBe("password");
  });

  it("rejects an invalid email", async () => {
    const response = await request(context.app)
      .post("/api/auth/register")
      .send({ email: "not-an-email", password: "password123", name: "Nope" });

    expect(response.status).toBe(400);
  });
});

describe("POST /api/auth/login", () => {
  it("returns a token for the right password", async () => {
    await register(context.app, { email: "login@example.com", password: "password123" });
    const response = await request(context.app)
      .post("/api/auth/login")
      .send({ email: "login@example.com", password: "password123" });

    expect(response.status).toBe(200);
    expect(response.body.token).toBeTypeOf("string");
  });

  it("rejects the wrong password without leaking which field was wrong", async () => {
    await register(context.app, { email: "login2@example.com", password: "password123" });
    const response = await request(context.app)
      .post("/api/auth/login")
      .send({ email: "login2@example.com", password: "wrong-password" });

    expect(response.status).toBe(401);
    expect(response.body.message).toBe("Email or password is incorrect");
  });

  it("rejects an unknown account with the same message", async () => {
    const response = await request(context.app)
      .post("/api/auth/login")
      .send({ email: "ghost@example.com", password: "password123" });

    expect(response.status).toBe(401);
    expect(response.body.message).toBe("Email or password is incorrect");
  });
});

describe("GET /api/auth/me", () => {
  it("requires a token", async () => {
    const response = await request(context.app).get("/api/auth/me");
    expect(response.status).toBe(401);
    expect(response.body.error).toBe("unauthorized");
  });

  it("rejects a malformed token", async () => {
    const response = await request(context.app)
      .get("/api/auth/me")
      .set("Authorization", "Bearer not.a.jwt");
    expect(response.status).toBe(401);
  });
});
