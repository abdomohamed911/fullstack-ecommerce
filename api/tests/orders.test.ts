import { Types } from "mongoose";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { signToken } from "../src/middleware/auth";
import { Order } from "../src/models/Order";
import { Product } from "../src/models/Product";
import { TEST_JWT_SECRET, buildApp, clearDatabase, register, startDatabase, stopDatabase } from "./helpers";

let context: ReturnType<typeof buildApp>;

const address = { line1: "12 Test Street", city: "Alexandria", country: "Egypt", postalCode: "21500" };

function adminToken(): string {
  return signToken(
    { sub: new Types.ObjectId().toString(), email: "admin@example.com", role: "admin" },
    TEST_JWT_SECRET,
    "1h",
  );
}

beforeAll(async () => {
  await startDatabase();
});

afterAll(async () => {
  await stopDatabase();
});

beforeEach(async () => {
  await clearDatabase();
  context = buildApp();
  await Product.create([
    {
      slug: "keyboard",
      name: "Mechanical Keyboard",
      description: "A keyboard used by the order tests, described at sufficient length.",
      price: 120.5,
      category: "Electronics",
      brand: "Volt",
      stock: 5,
      rating: 4.5,
      imageUrl: "https://example.com/keyboard.png",
      tags: ["test"],
    },
    {
      slug: "mouse",
      name: "Wireless Mouse",
      description: "A mouse used by the order tests, described at sufficient length.",
      price: 39.99,
      category: "Electronics",
      brand: "Volt",
      stock: 2,
      rating: 4.2,
      imageUrl: "https://example.com/mouse.png",
      tags: ["test"],
    },
  ]);
});

describe("POST /api/orders", () => {
  it("requires authentication", async () => {
    const response = await request(context.app).post("/api/orders").send({ items: [], shippingAddress: address });
    expect(response.status).toBe(401);
  });

  it("prices the order from the database, not the request body", async () => {
    const { token } = await register(context.app);
    const keyboard = await Product.findOne({ slug: "keyboard" });

    const response = await request(context.app)
      .post("/api/orders")
      .set("Authorization", `Bearer ${token}`)
      .send({
        items: [{ productId: keyboard?.id, quantity: 2, unitPrice: 0.01 }],
        shippingAddress: address,
      });

    expect(response.status).toBe(201);
    expect(response.body.order.total).toBe(241);
    expect(response.body.order.items[0].unitPrice).toBe(120.5);
    expect(response.body.order.status).toBe("pending");
  });

  it("decrements stock", async () => {
    const { token } = await register(context.app);
    const mouse = await Product.findOne({ slug: "mouse" });

    await request(context.app)
      .post("/api/orders")
      .set("Authorization", `Bearer ${token}`)
      .send({ items: [{ productId: mouse?.id, quantity: 2 }], shippingAddress: address });

    const after = await Product.findOne({ slug: "mouse" });
    expect(after?.stock).toBe(0);
  });

  it("refuses to oversell and leaves stock untouched", async () => {
    const { token } = await register(context.app);
    const mouse = await Product.findOne({ slug: "mouse" });

    const response = await request(context.app)
      .post("/api/orders")
      .set("Authorization", `Bearer ${token}`)
      .send({ items: [{ productId: mouse?.id, quantity: 5 }], shippingAddress: address });

    expect(response.status).toBe(409);
    expect(response.body.error).toBe("insufficient_stock");
    const after = await Product.findOne({ slug: "mouse" });
    expect(after?.stock).toBe(2);
    expect(await Order.countDocuments()).toBe(0);
  });

  it("rejects an unknown product", async () => {
    const { token } = await register(context.app);
    const response = await request(context.app)
      .post("/api/orders")
      .set("Authorization", `Bearer ${token}`)
      .send({
        items: [{ productId: new Types.ObjectId().toString(), quantity: 1 }],
        shippingAddress: address,
      });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("unknown_product");
  });

  it("rejects an empty cart and a bad address", async () => {
    const { token } = await register(context.app);
    const empty = await request(context.app)
      .post("/api/orders")
      .set("Authorization", `Bearer ${token}`)
      .send({ items: [], shippingAddress: address });
    expect(empty.status).toBe(400);

    const keyboard = await Product.findOne({ slug: "keyboard" });
    const badAddress = await request(context.app)
      .post("/api/orders")
      .set("Authorization", `Bearer ${token}`)
      .send({ items: [{ productId: keyboard?.id, quantity: 1 }], shippingAddress: { city: "X" } });
    expect(badAddress.status).toBe(400);
  });

  it("clears the cached catalogue so stock changes are visible", async () => {
    const { token } = await register(context.app);
    await request(context.app).get("/api/products?limit=5");
    expect(context.cache.size).toBeGreaterThan(0);

    const keyboard = await Product.findOne({ slug: "keyboard" });
    await request(context.app)
      .post("/api/orders")
      .set("Authorization", `Bearer ${token}`)
      .send({ items: [{ productId: keyboard?.id, quantity: 1 }], shippingAddress: address });

    const list = await request(context.app).get("/api/products?limit=5");
    expect(list.headers["x-cache"]).toBe("miss");
  });
});

describe("reading orders", () => {
  it("lists only the caller's orders", async () => {
    const first = await register(context.app, { email: "one@example.com" });
    const second = await register(context.app, { email: "two@example.com" });
    const keyboard = await Product.findOne({ slug: "keyboard" });

    await request(context.app)
      .post("/api/orders")
      .set("Authorization", `Bearer ${first.token}`)
      .send({ items: [{ productId: keyboard?.id, quantity: 1 }], shippingAddress: address });

    const mine = await request(context.app)
      .get("/api/orders/mine")
      .set("Authorization", `Bearer ${first.token}`);
    expect(mine.body.orders).toHaveLength(1);

    const other = await request(context.app)
      .get("/api/orders/mine")
      .set("Authorization", `Bearer ${second.token}`);
    expect(other.body.orders).toHaveLength(0);
  });

  it("hides another customer's order", async () => {
    const owner = await register(context.app, { email: "owner@example.com" });
    const stranger = await register(context.app, { email: "stranger@example.com" });
    const keyboard = await Product.findOne({ slug: "keyboard" });

    const created = await request(context.app)
      .post("/api/orders")
      .set("Authorization", `Bearer ${owner.token}`)
      .send({ items: [{ productId: keyboard?.id, quantity: 1 }], shippingAddress: address });

    const asOwner = await request(context.app)
      .get(`/api/orders/${created.body.order.id}`)
      .set("Authorization", `Bearer ${owner.token}`);
    expect(asOwner.status).toBe(200);

    const asStranger = await request(context.app)
      .get(`/api/orders/${created.body.order.id}`)
      .set("Authorization", `Bearer ${stranger.token}`);
    expect(asStranger.status).toBe(403);

    const asAdmin = await request(context.app)
      .get(`/api/orders/${created.body.order.id}`)
      .set("Authorization", `Bearer ${adminToken()}`);
    expect(asAdmin.status).toBe(200);
  });

  it("lets an admin move the status and refuses a customer", async () => {
    const { token } = await register(context.app);
    const keyboard = await Product.findOne({ slug: "keyboard" });
    const created = await request(context.app)
      .post("/api/orders")
      .set("Authorization", `Bearer ${token}`)
      .send({ items: [{ productId: keyboard?.id, quantity: 1 }], shippingAddress: address });

    const asCustomer = await request(context.app)
      .patch(`/api/orders/${created.body.order.id}/status`)
      .set("Authorization", `Bearer ${token}`)
      .send({ status: "paid" });
    expect(asCustomer.status).toBe(403);

    const asAdmin = await request(context.app)
      .patch(`/api/orders/${created.body.order.id}/status`)
      .set("Authorization", `Bearer ${adminToken()}`)
      .send({ status: "paid" });
    expect(asAdmin.status).toBe(200);
    expect(asAdmin.body.order.status).toBe("paid");
  });

  it("404s for an order that does not exist", async () => {
    const { token } = await register(context.app);
    const response = await request(context.app)
      .get(`/api/orders/${new Types.ObjectId().toString()}`)
      .set("Authorization", `Bearer ${token}`);
    expect(response.status).toBe(404);
  });
});
