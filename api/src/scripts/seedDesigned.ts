/**
 * Seeds the shop the storefront actually shows: the 18 designed pieces, each
 * with its colours, sizes and art key, so the deployed site looks like the
 * designed catalogue rather than a generated list.
 *
 * Run with `npm run seed`. The generated 500-row catalogue is a separate dev
 * fixture (`npm run seed:fixture`) and is not what the shop ships.
 */
import "dotenv/config";
import { connectToDatabase, disconnectFromDatabase } from "../db";
import designed from "../data/designed.json";
import { Product } from "../models/Product";

export const DESIGNED_PRODUCTS = designed;

/** Upserts the designed catalogue into the connected database. */
export async function seedDesignedCatalogue(options: { reset?: boolean } = {}) {
  if (options.reset) {
    const deleted = await Product.deleteMany({});
    console.log(`[seed] removed ${deleted.deletedCount} existing products`);
  }

  const result = await Product.bulkWrite(
    designed.map((product) => ({
      updateOne: {
        filter: { slug: product.slug },
        update: { $set: product },
        upsert: true,
      },
    })),
    { ordered: false },
  );

  const total = await Product.countDocuments();
  console.log(
    `[seed] designed catalogue: ${designed.length} products, ${result.upsertedCount} inserted, ${result.modifiedCount} updated`,
  );
  console.log(`[seed] catalogue now holds ${total} products`);
  return { seeded: designed.length, inserted: result.upsertedCount, updated: result.modifiedCount, total };
}

async function main(): Promise<void> {
  const uri = process.env.MONGO_URI ?? "mongodb://localhost:27017/storefront";
  await connectToDatabase(uri);
  try {
    await seedDesignedCatalogue({ reset: process.argv.includes("--reset") });
  } finally {
    await disconnectFromDatabase();
  }
}

if (process.argv[1] && process.argv[1].endsWith("seedDesigned.ts")) {
  main().catch((error: unknown) => {
    console.error("[seed] failed:", error);
    process.exitCode = 1;
  });
}
