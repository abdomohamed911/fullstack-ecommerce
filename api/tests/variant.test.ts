import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { Product } from "../src/models/Product";
import { buildApp, clearDatabase, register, startDatabase, stopDatabase } from "./helpers";

let context: ReturnType<typeof buildApp>;
let token: string;
let apronId: string;

const ADDRESS = { line1: "1 Example Street", city: "Testville", country: "Demoland", postalCode: "00000" };

beforeAll(async () => {
  await startDatabase();
});

afterAll(async () => {
  await stopDatabase();
});

beforeEach(async () => {
  await clearDatabase();
  context = buildApp();
  const apron = await Product.create({
    slug: "linen-apron",
    name: "Linen Apron",
    description: "An apron sold in two colours and two sizes, used by the variant tests.",
    price: 40,
    category: "Kitchen",
    brand: "Ironmonger",
    stock: 5,
    rating: 4.4,
    imageUrl: "https://example.com/apron.png",
    tags: ["test"],
    colours: [
      { name: "Ink", hex: "#26262a" },
      { name: "Cream", hex: "#e7dfcd" },
    ],
    sizes: [
      { name: "Small", priceDelta: -6 },
      { name: "Large", priceDelta: 9 },
    ],
  });
  apronId = apron.id;
  token = (await register(context.app)).token;
});

function auth(req: request.Test) {
  return req.set("Authorization", `Bearer ${token}`);
}

describe("chosen colour and size", () => {
  it("prices the line with the size delta, not the base price", async () => {
    const response = await auth(request(context.app).post("/api/cart/items")).send({
      productId: apronId,
      quantity: 2,
      colour: "Ink",
      size: "Large",
    });
    expect(response.status).toBe(201);
    expect(response.body.items[0].unitPrice).toBe(49);
    expect(response.body.items[0].colour).toBe("Ink");
    expect(response.body.items[0].size).toBe("Large");
    expect(response.body.total).toBe(98);
  });

  it("refuses a colour the product does not come in", async () => {
    const response = await auth(request(context.app).post("/api/cart/items")).send({
      productId: apronId,
      quantity: 1,
      colour: "Chartreuse",
    });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe("unknown_variant");
  });

  it("refuses a size the product is not made in", async () => {
    const response = await auth(request(context.app).post("/api/cart/items")).send({
      productId: apronId,
      quantity: 1,
      size: "XXXL",
    });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe("unknown_variant");
  });

  it("keeps two variants of one product as separate cart lines", async () => {
    await auth(request(context.app).post("/api/cart/items")).send({
      productId: apronId,
      quantity: 1,
      colour: "Ink",
      size: "Small",
    });
    const response = await auth(request(context.app).post("/api/cart/items")).send({
      productId: apronId,
      quantity: 1,
      colour: "Cream",
      size: "Large",
    });
    expect(response.status).toBe(201);
    expect(response.body.items).toHaveLength(2);
    expect(response.body.total).toBe(34 + 49);
  });

  it("carries the chosen colour and size from the cart through the order into order history", async () => {
    const cart = await auth(request(context.app).post("/api/cart/items")).send({
      productId: apronId,
      quantity: 1,
      colour: "Cream",
      size: "Large",
    });
    expect(cart.status).toBe(201);

    const placed = await auth(request(context.app).post("/api/orders")).send({
      items: [{ productId: apronId, quantity: 1, colour: "Cream", size: "Large" }],
      shippingAddress: ADDRESS,
    });
    expect(placed.status).toBe(201);
    expect(placed.body.order.items[0]).toMatchObject({ colour: "Cream", size: "Large", unitPrice: 49 });
    expect(placed.body.order.total).toBe(49);

    const history = await auth(request(context.app).get("/api/orders/mine"));
    expect(history.status).toBe(200);
    expect(history.body.orders[0].items[0]).toMatchObject({
      name: "Linen Apron",
      colour: "Cream",
      size: "Large",
      unitPrice: 49,
      quantity: 1,
    });
  });

  it("refuses an order for a variant the product does not offer", async () => {
    const response = await auth(request(context.app).post("/api/orders")).send({
      items: [{ productId: apronId, quantity: 1, colour: "Ink", size: "Enormous" }],
      shippingAddress: ADDRESS,
    });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe("unknown_variant");
  });
});
