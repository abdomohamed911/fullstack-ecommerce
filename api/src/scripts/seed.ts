/**
 * Seeds the catalogue with deterministic demo products.
 *
 * Deterministic on purpose: the same seed always produces the same 500 items,
 * so a screenshot, a load test or a bug report can be reproduced exactly.
 */
import "dotenv/config";
import { connectToDatabase, disconnectFromDatabase } from "../db";
import { Product } from "../models/Product";

interface CategorySpec {
  category: string;
  basePrice: number;
  nouns: string[];
  brands: string[];
}

const CATALOGUE: CategorySpec[] = [
  {
    category: "Electronics",
    basePrice: 89,
    nouns: [
      "Wireless Earbuds", "Mechanical Keyboard", "27-inch Monitor", "Portable SSD", "USB-C Hub",
      "Noise-Cancelling Headphones", "Webcam", "Bluetooth Speaker", "Graphics Tablet",
      "Smart Watch", "Docking Station", "Power Bank",
    ],
    brands: ["Volt", "Kestrel", "Nimbus", "Arcadia"],
  },
  {
    category: "Home & Kitchen",
    basePrice: 34,
    nouns: [
      "Cast Iron Skillet", "Pour-Over Kettle", "Chef Knife", "Bamboo Cutting Board",
      "Vacuum Flask", "Stand Mixer", "Air Fryer", "Dinner Plate Set", "Espresso Tamper",
      "Storage Jar Set", "Dish Rack", "Electric Grinder",
    ],
    brands: ["Hearth", "Copperfield", "Marlow", "Bramwell"],
  },
  {
    category: "Fitness",
    basePrice: 42,
    nouns: [
      "Adjustable Dumbbell", "Yoga Mat", "Resistance Band Set", "Foam Roller", "Jump Rope",
      "Kettlebell", "Pull-Up Bar", "Training Gloves", "Gym Bag", "Heart Rate Strap",
      "Balance Board", "Weighted Vest",
    ],
    brands: ["Ironline", "Tempo", "Basalt", "Stride"],
  },
  {
    category: "Books",
    basePrice: 18,
    nouns: [
      "Systems Design Handbook", "Algorithms Notebook", "Field Guide to APIs", "Data Modelling Primer",
      "Testing Playbook", "Product Metrics Workbook", "Distributed Systems Notes",
      "Interview Casebook", "Security Basics", "Writing at Work", "Statistics Refresher",
      "Architecture Patterns",
    ],
    brands: ["Northgate Press", "Ledger Books", "Marginalia", "Draft House"],
  },
  {
    category: "Fashion",
    basePrice: 55,
    nouns: [
      "Oxford Shirt", "Chino Trousers", "Wool Overcoat", "Canvas Sneakers", "Leather Belt",
      "Merino Sweater", "Rain Shell", "Linen Shirt", "Denim Jacket", "Cotton Socks",
      "Wool Scarf", "Weekender Bag",
    ],
    brands: ["Rivermark", "Ashby", "Nord & Co", "Halden"],
  },
  {
    category: "Beauty",
    basePrice: 24,
    nouns: [
      "Face Cleanser", "Night Cream", "Vitamin C Serum", "Hair Clay", "Body Lotion",
      "Lip Balm Trio", "Beard Oil", "Sunscreen SPF 50", "Clay Mask", "Scalp Brush",
      "Hand Cream", "Shave Kit",
    ],
    brands: ["Cedar Lab", "Plainfolk", "Aster", "Kelp"],
  },
  {
    category: "Toys",
    basePrice: 29,
    nouns: [
      "Building Block Set", "Wooden Puzzle", "Remote Car", "Board Game", "Plush Bear",
      "Marble Run", "Science Kit", "Card Game", "Model Kit", "Magnetic Tiles",
      "Train Set", "Craft Box",
    ],
    brands: ["Tinker", "Pebble", "Brightbox", "Kaboodle"],
  },
  {
    category: "Outdoors",
    basePrice: 76,
    nouns: [
      "Two-Person Tent", "Sleeping Bag", "Head Torch", "Trekking Poles", "Camp Stove",
      "Dry Bag", "Hiking Backpack", "Water Filter", "Camp Chair", "Insulated Bottle",
      "Compass", "First Aid Kit",
    ],
    brands: ["Ridgeline", "Fell", "Campwell", "Northface Trail"],
  },
  {
    category: "Office",
    basePrice: 48,
    nouns: [
      "Standing Desk Converter", "Ergonomic Chair", "Desk Lamp", "Monitor Arm", "Notebook Set",
      "Pen Case", "Whiteboard", "Cable Tray", "Footrest", "Laptop Stand",
      "Document Tray", "Desk Mat",
    ],
    brands: ["Gridworks", "Quill", "Meridian", "Cobalt"],
  },
  {
    category: "Automotive",
    basePrice: 39,
    nouns: [
      "Dash Camera", "Tyre Inflator", "Car Vacuum", "Phone Mount", "Jump Starter",
      "Seat Organiser", "Microfibre Set", "Windscreen Shade", "Tool Roll", "OBD Reader",
      "Cooler Box", "Emergency Kit",
    ],
    brands: ["Torque", "Lane", "Pitline", "Overland"],
  },
];

const ADJECTIVES = [
  "Compact", "Pro", "Lite", "Studio", "Rugged",
  "Everyday", "Signature", "Ultra", "Classic", "Essential",
];

export interface GeneratedProduct {
  slug: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  category: string;
  brand: string;
  stock: number;
  rating: number;
  imageUrl: string;
  tags: string[];
}

/** Small deterministic PRNG so runs are reproducible. */
function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateProducts(count: number, seed = 20261209): GeneratedProduct[] {
  const random = mulberry32(seed);
  const products: GeneratedProduct[] = [];
  const used = new Set<string>();
  let index = 0;

  while (products.length < count) {
    const spec = CATALOGUE[index % CATALOGUE.length] as CategorySpec;
    const noun = spec.nouns[Math.floor(index / CATALOGUE.length) % spec.nouns.length] as string;
    const adjective = ADJECTIVES[Math.floor(random() * ADJECTIVES.length)] as string;
    const brand = spec.brands[Math.floor(random() * spec.brands.length)] as string;
    const variant = 100 + Math.floor(random() * 900);
    index += 1;

    const name = `${adjective} ${noun} ${variant}`;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (used.has(slug)) continue;
    used.add(slug);

    const price = Math.max(4.99, Math.round(spec.basePrice * (0.6 + random() * 1.4)) - 0.01);
    const stock = random() < 0.08 ? 0 : Math.floor(random() * 120);
    const rating = Math.round((3.2 + random() * 1.8) * 10) / 10;

    products.push({
      slug,
      name,
      description:
        `${name} is demo catalogue data generated by the seed script: a ` +
        `${adjective.toLowerCase()} ${noun.toLowerCase()} in the ${spec.category} category, ` +
        `priced and stocked so the storefront has realistic results to page, filter and load test.`,
      price,
      currency: "USD",
      category: spec.category,
      brand,
      stock,
      rating,
      imageUrl: `https://picsum.photos/seed/${slug}/600/400`,
      tags: [...new Set([spec.category.toLowerCase().replace(/[^a-z]+/g, "-"), brand.toLowerCase(), adjective.toLowerCase()])],
    });
  }

  return products;
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const countArg = args.find((arg) => arg.startsWith("--count="));
  const count = countArg ? Number(countArg.split("=")[1]) : 500;
  const reset = args.includes("--reset");

  const uri = process.env.MONGO_URI ?? "mongodb://localhost:27017/storefront";
  await connectToDatabase(uri);

  if (reset) {
    const deleted = await Product.deleteMany({});
    console.log(`[seed] removed ${deleted.deletedCount} existing products`);
  }

  const products = generateProducts(count);
  let inserted = 0;
  let updated = 0;

  for (let start = 0; start < products.length; start += 100) {
    const chunk = products.slice(start, start + 100);
    const result = await Product.bulkWrite(
      chunk.map((product) => ({
        updateOne: {
          filter: { slug: product.slug },
          update: { $set: product },
          upsert: true,
        },
      })),
      { ordered: false },
    );
    inserted += result.upsertedCount;
    updated += result.modifiedCount;
  }

  const total = await Product.countDocuments();
  console.log(`[seed] generated ${products.length} products: ${inserted} inserted, ${updated} updated`);
  console.log(`[seed] catalogue now holds ${total} products`);

  await disconnectFromDatabase();
}

if (require.main === module) {
  main().catch((error: unknown) => {
    console.error("[seed] failed:", error);
    process.exit(1);
  });
}
