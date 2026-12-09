import { describe, expect, it } from "vitest";
import { ApiError } from "../src/api/client";
import { createMockApi } from "../src/api/mock";

const address = { line1: "1 Test Street", city: "Cairo", country: "Egypt", postalCode: "11511" };

describe("demo catalogue", () => {
  it("pages the catalogue", async () => {
    const api = createMockApi();
    const first = await api.listProducts({ limit: 12, page: 1 });
    const second = await api.listProducts({ limit: 12, page: 2 });

    expect(first.total).toBe(18);
    expect(first.pages).toBe(2);
    expect(first.items).toHaveLength(12);
    expect(second.items).toHaveLength(6);
    expect(second.items[0]?._id).not.toBe(first.items[0]?._id);
  });

  it("filters by category", async () => {
    const api = createMockApi();
    const result = await api.listProducts({ category: "Kitchen", limit: 60 });
    expect(result.total).toBe(6);
    expect(result.items.every((item) => item.category === "Kitchen")).toBe(true);
  });

  it("searches names, descriptions and tags", async () => {
    const api = createMockApi();
    const result = await api.listProducts({ q: "enamel", limit: 60 });
    expect(result.items.map((item) => item.slug).sort()).toEqual(["enamel-camp-cup", "enamel-mug"]);
  });

  it("sorts by price and by name", async () => {
    const api = createMockApi();
    const cheap = await api.listProducts({ sort: "price_asc", limit: 60 });
    const prices = cheap.items.map((item) => item.price);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));

    const named = await api.listProducts({ sort: "name", limit: 60 });
    const names = named.items.map((item) => item.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });

  it("reports a missing product as 404", async () => {
    const api = createMockApi();
    await expect(api.getProduct("nothing-here")).rejects.toMatchObject({ status: 404 });
  });
});

describe("orders", () => {
  it("refuses an order without a signed-in user", async () => {
    const api = createMockApi();
    await expect(api.createOrder([{ productId: "demo-0", quantity: 1 }], address)).rejects.toBeInstanceOf(
      ApiError,
    );
  });

  it("prices the order from the catalogue and decrements stock", async () => {
    const api = createMockApi();
    await api.login("shopper@example.com", "secret");
    const before = await api.getProduct("enamel-mug");

    const { order } = await api.createOrder([{ productId: before.product._id, quantity: 2 }], address);
    expect(order.total).toBe(36);
    expect(order.status).toBe("pending");

    const after = await api.getProduct("enamel-mug");
    expect(after.product.stock).toBe(before.product.stock - 2);

    const mine = await api.myOrders();
    expect(mine.orders).toHaveLength(1);
  });

  it("refuses to oversell", async () => {
    const api = createMockApi();
    await api.login("shopper@example.com", "secret");
    const stool = await api.getProduct("folding-camp-stool");
    expect(stool.product.stock).toBe(0);

    await expect(
      api.createOrder([{ productId: stool.product._id, quantity: 1 }], address),
    ).rejects.toMatchObject({ status: 409, code: "insufficient_stock" });
  });

  it("refuses an order for an unknown product", async () => {
    const api = createMockApi();
    await api.login("shopper@example.com", "secret");
    await expect(
      api.createOrder([{ productId: "demo-999", quantity: 1 }], address),
    ).rejects.toMatchObject({ status: 400 });
  });
});
