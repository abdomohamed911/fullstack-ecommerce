import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { Product } from "../src/models/Product";
import { DESIGNED_PRODUCTS, seedDesignedCatalogue } from "../src/scripts/seedDesigned";
import { clearDatabase, startDatabase, stopDatabase } from "./helpers";

beforeAll(async () => {
  await startDatabase();
});

afterAll(async () => {
  await stopDatabase();
});

beforeEach(async () => {
  await clearDatabase();
});

describe("designed catalogue", () => {
  it("holds the 18 designed pieces with unique slugs", () => {
    expect(DESIGNED_PRODUCTS).toHaveLength(18);
    const slugs = new Set(DESIGNED_PRODUCTS.map((product) => product.slug));
    expect(slugs.size).toBe(18);
  });

  it("gives every piece an art key, a colour and a size, so the cards and the pickers work", () => {
    for (const product of DESIGNED_PRODUCTS) {
      expect(product.art, product.slug).toBeTruthy();
      expect(product.colours.length, product.slug).toBeGreaterThan(0);
      expect(product.sizes.length, product.slug).toBeGreaterThan(0);
      expect(product.price, product.slug).toBeGreaterThan(0);
      expect(product.reviews.length, product.slug).toBeGreaterThan(0);
    }
  });

  it("seeds all 18 into the database and keeps the variant options", async () => {
    const result = await seedDesignedCatalogue();
    expect(result.seeded).toBe(18);
    expect(await Product.countDocuments()).toBe(18);

    const skillet = await Product.findOne({ slug: "no-4-cast-iron-skillet" });
    expect(skillet?.art).toBe("skillet");
    expect(skillet?.colours.map((colour) => colour.name)).toContain("Ink");
    expect(skillet?.sizes.map((size) => size.name)).toContain("12 in");
  });

  it("is repeatable: seeding twice does not duplicate a piece", async () => {
    await seedDesignedCatalogue();
    await seedDesignedCatalogue();
    expect(await Product.countDocuments()).toBe(18);
  });
});
