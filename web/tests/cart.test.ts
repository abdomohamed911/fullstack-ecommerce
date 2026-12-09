import { describe, expect, it } from "vitest";
import type { Product } from "../src/api/client";
import {
  addLine,
  cartCount,
  cartTotal,
  lineKey,
  removeLine,
  setLineQuantity,
  toCents,
  variantLabel,
  type CartLine,
} from "../src/lib/cart";

function product(overrides: Partial<Product> = {}): Product {
  return {
    _id: "demo-1",
    slug: "enamel-mug",
    name: "Enamel Mug",
    description: "350 ml, enamel over steel.",
    price: 18,
    currency: "USD",
    category: "Kitchen",
    brand: "Ironmonger",
    stock: 40,
    rating: 0,
    imageUrl: "",
    tags: ["enamel"],
    ...overrides,
  };
}

function line(overrides: Partial<CartLine> = {}): CartLine {
  return {
    productId: "demo-1",
    slug: "enamel-mug",
    name: "Enamel Mug",
    unitPrice: 18,
    quantity: 1,
    imageUrl: "",
    ...overrides,
  };
}

describe("toCents", () => {
  it("rounds to whole cents", () => {
    expect(toCents(0.1 + 0.2)).toBe(0.3);
    expect(toCents(19.999)).toBe(20);
  });
});

describe("addLine", () => {
  it("adds a product that is not in the cart", () => {
    const lines = addLine([], product(), { quantity: 2 });
    expect(lines).toHaveLength(1);
    expect(lines[0]?.quantity).toBe(2);
    expect(lines[0]?.unitPrice).toBe(18);
  });

  it("merges a second add into the existing line", () => {
    const once = addLine([], product());
    const twice = addLine(once, product());
    expect(twice).toHaveLength(1);
    expect(twice[0]?.quantity).toBe(2);
  });

  it("never exceeds the stock the product reports", () => {
    const lines = addLine([], product({ stock: 3 }), { quantity: 5 });
    expect(lines[0]?.quantity).toBe(3);

    const again = addLine(lines, product({ stock: 3 }), { quantity: 5 });
    expect(again[0]?.quantity).toBe(3);
  });

  it("treats a fractional quantity as a whole number and never below one", () => {
    expect(addLine([], product(), { quantity: 2.7 })[0]?.quantity).toBe(2);
    expect(addLine([], product(), { quantity: 0 })[0]?.quantity).toBe(1);
  });
});

describe("setLineQuantity", () => {
  it("sets an explicit quantity", () => {
    const lines = setLineQuantity([line()], lineKey(line()), 4);
    expect(lines[0]?.quantity).toBe(4);
  });

  it("removes the line when the quantity reaches zero", () => {
    expect(setLineQuantity([line()], lineKey(line()), 0)).toEqual([]);
    expect(setLineQuantity([line()], lineKey(line()), -2)).toEqual([]);
  });

  it("leaves other lines alone", () => {
    const lines = setLineQuantity([line(), line({ productId: "demo-2", quantity: 3 })], lineKey(line()), 2);
    expect(lines.map((entry) => entry.quantity)).toEqual([2, 3]);
  });
});

describe("removeLine", () => {
  it("drops the matching line only", () => {
    const lines = removeLine([line(), line({ productId: "demo-2" })], lineKey(line()));
    expect(lines.map((entry) => entry.productId)).toEqual(["demo-2"]);
  });
});

describe("variants", () => {
  const sized = product({
    price: 18,
    colours: [
      { name: "Sand", hex: "#d8c9a3" },
      { name: "Slate", hex: "#5b6169" },
    ],
    sizes: [
      { name: "Small", priceDelta: 0 },
      { name: "Large", priceDelta: 6 },
    ],
  });

  it("keeps two variants of the same product as separate lines", () => {
    const lines = addLine([], sized, { colour: "Sand", size: "Small" });
    const both = addLine(lines, sized, { colour: "Slate", size: "Large" });
    expect(both).toHaveLength(2);
    expect(both.map((entry) => entry.unitPrice)).toEqual([18, 24]);
  });

  it("merges a repeat add of the same variant", () => {
    const once = addLine([], sized, { colour: "Sand", size: "Small" });
    const twice = addLine(once, sized, { colour: "Sand", size: "Small" });
    expect(twice).toHaveLength(1);
    expect(twice[0]?.quantity).toBe(2);
  });

  it("carries the chosen colour and size on the line", () => {
    const lines = addLine([], sized, { colour: "Slate", size: "Large" });
    expect(lines[0]).toMatchObject({ colour: "Slate", size: "Large" });
    expect(variantLabel(lines[0]!)).toBe("Slate / Large");
  });

  it("carries a size price difference into the line total", () => {
    const lines = addLine([], sized, { colour: "Slate", size: "Large", quantity: 2 });
    expect(cartTotal(lines)).toBe(48);
  });

  it("removes only the variant that was asked for", () => {
    const lines = [line({ colour: "Sand" }), line({ colour: "Slate" })];
    const left = removeLine(lines, lineKey({ productId: "demo-1", colour: "Slate" }));
    expect(left.map((entry) => entry.colour)).toEqual(["Sand"]);
  });
});

describe("totals", () => {
  it("counts units across lines", () => {
    expect(cartCount([line({ quantity: 2 }), line({ productId: "demo-2", quantity: 3 })])).toBe(5);
  });

  it("adds line totals without floating point drift", () => {
    const lines = [line({ unitPrice: 19.99, quantity: 3 }), line({ productId: "demo-2", unitPrice: 0.1 })];
    expect(cartTotal(lines)).toBe(60.07);
  });

  it("is zero for an empty cart", () => {
    expect(cartCount([])).toBe(0);
    expect(cartTotal([])).toBe(0);
  });
});
