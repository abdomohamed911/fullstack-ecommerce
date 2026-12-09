import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { Product } from "../src/models/Product";
import { buildApp, clearDatabase, register, startDatabase, stopDatabase } from "./helpers";

let context: ReturnType<typeof buildApp>;
let token: string;
let skilletId: string;
let mugId: string;

beforeAll(async () => {
  await startDatabase();
});

afterAll(async () => {
  await stopDatabase();
});

beforeEach(async () => {
  await clearDatabase();
  context = buildApp();
  const [skillet, mug] = await Product.create([
    {
      slug: "skillet",
      name: "No. 4 Cast Iron Skillet",
      description: "A skillet used by the cart tests, described at sufficient length.",
      price: 68,
      category: "Kitchen",
      brand: "Ironmonger",
      stock: 3,
      rating: 4.5,
      imageUrl: "https://example.com/skillet.png",
      tags: ["test"],
      colours: [{ name: "Walnut", hex: "#6b4a33" }],
    },
    {
      slug: "mug",
      name: "Enamel Mug",
      description: "A mug used by the cart tests, described at sufficient length.",
      price: 18,
      category: "Kitchen",
      brand: "Ironmonger",
      stock: 10,
      rating: 4.5,
      imageUrl: "https://example.com/mug.png",
      tags: ["test"],
    },
  ]);
  skilletId = skillet.id;
  mugId = mug.id;
  token = (await register(context.app)).token;
});

function auth(req: request.Test) {
  return req.set("Authorization", `Bearer ${token}`);
}

describe("cart", () => {
  it("requires a signed-in user", async () => {
    const response = await request(context.app).get("/api/cart");
    expect(response.status).toBe(401);
  });

  it("starts empty", async () => {
    const response = await auth(request(context.app).get("/api/cart"));
    expect(response.status).toBe(200);
    expect(response.body.items).toEqual([]);
    expect(response.body.total).toBe(0);
  });

  it("adds a piece and prices it from the catalogue", async () => {
    const response = await auth(request(context.app).post("/api/cart/items")).send({
      productId: skilletId,
      quantity: 2,
      colour: "Walnut",
    });
    expect(response.status).toBe(201);
    expect(response.body.items).toHaveLength(1);
    expect(response.body.items[0].unitPrice).toBe(68);
    expect(response.body.items[0].lineTotal).toBe(136);
    expect(response.body.total).toBe(136);
    expect(response.body.count).toBe(2);
  });

  it("ignores a price sent by the browser", async () => {
    const response = await auth(request(context.app).post("/api/cart/items")).send({
      productId: skilletId,
      quantity: 1,
      unitPrice: 1,
    });
    expect(response.status).toBe(201);
    expect(response.body.items[0].unitPrice).toBe(68);
  });

  it("adds the same piece again as a quantity, not a second line", async () => {
    await auth(request(context.app).post("/api/cart/items")).send({ productId: mugId, quantity: 1 });
    const second = await auth(request(context.app).post("/api/cart/items")).send({
      productId: mugId,
      quantity: 2,
    });
    expect(second.body.items).toHaveLength(1);
    expect(second.body.items[0].quantity).toBe(3);
  });

  it("refuses more than the shelf holds", async () => {
    const response = await auth(request(context.app).post("/api/cart/items")).send({
      productId: skilletId,
      quantity: 4,
    });
    expect(response.status).toBe(409);
    expect(response.body.error).toBe("insufficient_stock");
  });

  it("changes a quantity and removes a line", async () => {
    await auth(request(context.app).post("/api/cart/items")).send({ productId: mugId, quantity: 1 });
    const patched = await auth(request(context.app).patch(`/api/cart/items/${mugId}`)).send({ quantity: 4 });
    expect(patched.body.items[0].quantity).toBe(4);
    expect(patched.body.total).toBe(72);
    const removed = await auth(request(context.app).patch(`/api/cart/items/${mugId}`)).send({ quantity: 0 });
    expect(removed.body.items).toEqual([]);
  });

  it("keeps each user's cart to themselves", async () => {
    await auth(request(context.app).post("/api/cart/items")).send({ productId: mugId, quantity: 2 });
    const other = await register(context.app, { email: "other@example.com", name: "Other Customer" });
    const otherCart = await request(context.app)
      .get("/api/cart")
      .set("Authorization", `Bearer ${other.token}`);
    expect(otherCart.body.items).toEqual([]);
  });

  it("clears the cart", async () => {
    await auth(request(context.app).post("/api/cart/items")).send({ productId: mugId, quantity: 2 });
    const cleared = await auth(request(context.app).delete("/api/cart"));
    expect(cleared.status).toBe(200);
    expect(cleared.body.items).toEqual([]);
  });
});
