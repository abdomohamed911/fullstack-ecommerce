import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { Product } from "../src/models/Product";
import { buildApp, clearDatabase, register, startDatabase, stopDatabase } from "./helpers";

let context: ReturnType<typeof buildApp>;
let token: string;
let mugId: string;
let boardId: string;

beforeAll(async () => {
  await startDatabase();
});

afterAll(async () => {
  await stopDatabase();
});

beforeEach(async () => {
  await clearDatabase();
  context = buildApp();
  const [mug, board] = await Product.create([
    {
      slug: "mug",
      name: "Enamel Mug",
      description: "A mug used by the wishlist tests, described at sufficient length.",
      price: 18,
      category: "Kitchen",
      brand: "Ironmonger",
      stock: 10,
      rating: 4.5,
      imageUrl: "https://example.com/mug.png",
      tags: ["test"],
    },
    {
      slug: "board",
      name: "Walnut Board",
      description: "A board used by the wishlist tests, described at sufficient length.",
      price: 54,
      category: "Kitchen",
      brand: "Ironmonger",
      stock: 4,
      rating: 4.6,
      imageUrl: "https://example.com/board.png",
      tags: ["test"],
    },
  ]);
  mugId = mug.id;
  boardId = board.id;
  token = (await register(context.app)).token;
});

function auth(req: request.Test) {
  return req.set("Authorization", `Bearer ${token}`);
}

describe("wishlist", () => {
  it("requires a signed-in user", async () => {
    const response = await request(context.app).get("/api/wishlist");
    expect(response.status).toBe(401);
  });

  it("starts empty", async () => {
    const response = await auth(request(context.app).get("/api/wishlist"));
    expect(response.status).toBe(200);
    expect(response.body.items).toEqual([]);
    expect(response.body.count).toBe(0);
  });

  it("saves a product and returns it from the catalogue", async () => {
    const response = await auth(request(context.app).post("/api/wishlist/items")).send({ productId: mugId });
    expect(response.status).toBe(201);
    expect(response.body.count).toBe(1);
    expect(response.body.items[0]).toMatchObject({ slug: "mug", price: 18 });
  });

  it("saving the same product twice does not duplicate it", async () => {
    await auth(request(context.app).post("/api/wishlist/items")).send({ productId: mugId });
    const response = await auth(request(context.app).post("/api/wishlist/items")).send({ productId: mugId });
    expect(response.body.count).toBe(1);
  });

  it("returns the current catalogue price, not the price when it was saved", async () => {
    await auth(request(context.app).post("/api/wishlist/items")).send({ productId: mugId });
    await Product.updateOne({ _id: mugId }, { price: 21 });
    const response = await auth(request(context.app).get("/api/wishlist"));
    expect(response.body.items[0].price).toBe(21);
  });

  it("removes one product and empties the list", async () => {
    await auth(request(context.app).post("/api/wishlist/items")).send({ productId: mugId });
    await auth(request(context.app).post("/api/wishlist/items")).send({ productId: boardId });

    const removed = await auth(request(context.app).delete(`/api/wishlist/items/${mugId}`));
    expect(removed.status).toBe(200);
    expect(removed.body.count).toBe(1);
    expect(removed.body.items[0].slug).toBe("board");

    const cleared = await auth(request(context.app).delete("/api/wishlist"));
    expect(cleared.body.count).toBe(0);
  });

  it("refuses a product that is not in the catalogue", async () => {
    const response = await auth(request(context.app).post("/api/wishlist/items")).send({
      productId: "6b19e57bf14cbf3b4b013700",
    });
    expect(response.status).toBe(404);
  });

  it("keeps one shopper's saved items away from another's", async () => {
    await auth(request(context.app).post("/api/wishlist/items")).send({ productId: mugId });
    const other = await register(context.app, { email: "other@example.com" });
    const response = await request(context.app)
      .get("/api/wishlist")
      .set("Authorization", `Bearer ${other.token}`);
    expect(response.body.count).toBe(0);
  });

  it("drops a product that has since left the catalogue", async () => {
    await auth(request(context.app).post("/api/wishlist/items")).send({ productId: mugId });
    await Product.deleteOne({ _id: mugId });
    const response = await auth(request(context.app).get("/api/wishlist"));
    expect(response.body.items).toEqual([]);
  });
});
