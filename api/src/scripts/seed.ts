/**
 * Seeds the catalogue with a deterministic demo catalogue.
 *
 * The base items and their size and finish options are written by hand, so the
 * names read like a real shop rather than a generated list. Every combination is
 * enumerated in a fixed order, which keeps the seed reproducible: the same seed
 * always produces the same rows, so a screenshot, a load test or a bug report can
 * be repeated exactly.
 */
import "dotenv/config";
import { connectToDatabase, disconnectFromDatabase } from "../db";
import { Product } from "../models/Product";

type Kind =
  | "cookware"
  | "blade"
  | "vessel"
  | "board"
  | "textile"
  | "furniture"
  | "light"
  | "paper"
  | "bag"
  | "leather"
  | "tool"
  | "pen"
  | "device";

interface KindOptions {
  sizes: [string, string, string];
  finishes: [string, string];
}

const KIND_OPTIONS: Record<Kind, KindOptions> = {
  cookware: { sizes: ["8 in", "10 in", "12 in"], finishes: ["seasoned", "enamel"] },
  blade: { sizes: ["6 in", "8 in", "10 in"], finishes: ["walnut handle", "black handle"] },
  vessel: { sizes: ["250 ml", "400 ml", "600 ml"], finishes: ["matte", "glazed"] },
  board: { sizes: ["small", "medium", "large"], finishes: ["oiled", "raw"] },
  textile: { sizes: ["small", "medium", "large"], finishes: ["natural", "charcoal"] },
  furniture: { sizes: ["low", "standard", "tall"], finishes: ["oak", "walnut"] },
  light: { sizes: ["small", "medium", "large"], finishes: ["brass", "black"] },
  paper: { sizes: ["A6", "A5", "A4"], finishes: ["dot grid", "ruled"] },
  bag: { sizes: ["small", "medium", "large"], finishes: ["waxed canvas", "dry canvas"] },
  leather: { sizes: ["small", "medium", "large"], finishes: ["tan", "black"] },
  tool: { sizes: ["small", "medium", "large"], finishes: ["steel", "black oxide"] },
  pen: { sizes: ["fine", "medium", "broad"], finishes: ["brass", "black"] },
  device: { sizes: ["compact", "standard", "large"], finishes: ["black", "silver"] },
};

interface BaseItem {
  noun: string;
  kind: Kind;
}

interface CategorySpec {
  category: string;
  basePrice: number;
  note: string;
  items: BaseItem[];
}

const CATALOGUE: CategorySpec[] = [
  {
    category: "Kitchen",
    basePrice: 42,
    note: "Hand wash and dry it fully before storing.",
    items: [
      { noun: "Cast Iron Skillet", kind: "cookware" },
      { noun: "Carbon Steel Wok", kind: "cookware" },
      { noun: "Copper Saucepan", kind: "cookware" },
      { noun: "Chef Knife", kind: "blade" },
      { noun: "Bread Knife", kind: "blade" },
      { noun: "Paring Knife", kind: "blade" },
      { noun: "Pour-Over Kettle", kind: "vessel" },
      { noun: "Stoneware Mug", kind: "vessel" },
      { noun: "Walnut Cutting Board", kind: "board" },
      { noun: "Linen Apron", kind: "textile" },
    ],
  },
  {
    category: "Desk",
    basePrice: 56,
    note: "Ships flat-packed with the fixings included.",
    items: [
      { noun: "Oak Monitor Riser", kind: "furniture" },
      { noun: "Walnut Laptop Stand", kind: "furniture" },
      { noun: "Felt Desk Mat", kind: "textile" },
      { noun: "Brass Desk Lamp", kind: "light" },
      { noun: "Task Lamp", kind: "light" },
      { noun: "Ceramic Pen Pot", kind: "vessel" },
      { noun: "Cable Tidy Tray", kind: "vessel" },
      { noun: "Grid Notebook", kind: "paper" },
      { noun: "Pocket Notebook", kind: "paper" },
      { noun: "Leather Desk Pad", kind: "leather" },
    ],
  },
  {
    category: "Bags",
    basePrice: 88,
    note: "Wax can be reapplied once a year with a cloth.",
    items: [
      { noun: "Waxed Canvas Tote", kind: "bag" },
      { noun: "Weekender Duffel", kind: "bag" },
      { noun: "Canvas Rucksack", kind: "bag" },
      { noun: "Tool Roll", kind: "bag" },
      { noun: "Bike Saddle Bag", kind: "bag" },
      { noun: "Musette Bag", kind: "bag" },
      { noun: "Dopp Kit", kind: "bag" },
      { noun: "Leather Card Wallet", kind: "leather" },
      { noun: "Passport Sleeve", kind: "leather" },
      { noun: "Key Pouch", kind: "leather" },
    ],
  },
  {
    category: "Outdoors",
    basePrice: 64,
    note: "Field-tested in the rain; nothing here needs a dry day.",
    items: [
      { noun: "Wool Camp Blanket", kind: "textile" },
      { noun: "Tarp Shelter", kind: "textile" },
      { noun: "Folding Camp Stool", kind: "furniture" },
      { noun: "Enamel Camp Cup", kind: "vessel" },
      { noun: "Camp Kettle", kind: "cookware" },
      { noun: "Dry Bag", kind: "bag" },
      { noun: "Packing Cube", kind: "bag" },
      { noun: "Camp Axe", kind: "tool" },
      { noun: "Folding Saw", kind: "tool" },
      { noun: "Head Torch", kind: "light" },
    ],
  },
  {
    category: "Textiles",
    basePrice: 38,
    note: "Wash cold, dry flat, and it keeps its shape.",
    items: [
      { noun: "Wool Throw", kind: "textile" },
      { noun: "Linen Tea Towels", kind: "textile" },
      { noun: "Cotton Bath Towel", kind: "textile" },
      { noun: "Canvas Cushion Cover", kind: "textile" },
      { noun: "Wool Socks", kind: "textile" },
      { noun: "Linen Napkins", kind: "textile" },
      { noun: "Bed Linen Set", kind: "textile" },
      { noun: "Cotton Robe", kind: "textile" },
      { noun: "Wool Scarf", kind: "textile" },
      { noun: "Canvas Laundry Bag", kind: "textile" },
    ],
  },
  {
    category: "Stationery",
    basePrice: 14,
    note: "Paper stock is 100 gsm throughout.",
    items: [
      { noun: "Hardback Notebook", kind: "paper" },
      { noun: "Sketchbook", kind: "paper" },
      { noun: "Letterpress Cards", kind: "paper" },
      { noun: "Desk Calendar", kind: "paper" },
      { noun: "Index Cards", kind: "paper" },
      { noun: "Brass Pen", kind: "pen" },
      { noun: "Mechanical Pencil", kind: "pen" },
      { noun: "Fountain Pen", kind: "pen" },
      { noun: "Ink Bottle", kind: "vessel" },
      { noun: "Pencil Case", kind: "bag" },
    ],
  },
  {
    category: "Lighting",
    basePrice: 96,
    note: "E27 fitting, bulb not included.",
    items: [
      { noun: "Wall Sconce", kind: "light" },
      { noun: "Pendant Lamp", kind: "light" },
      { noun: "Floor Lamp", kind: "light" },
      { noun: "Table Lamp", kind: "light" },
      { noun: "Reading Light", kind: "light" },
      { noun: "Work Light", kind: "light" },
      { noun: "Night Light", kind: "light" },
      { noun: "Clip Lamp", kind: "light" },
      { noun: "Picture Light", kind: "light" },
      { noun: "Lantern", kind: "light" },
    ],
  },
  {
    category: "Tools",
    basePrice: 32,
    note: "Comes with a two-year guarantee against defects.",
    items: [
      { noun: "Claw Hammer", kind: "tool" },
      { noun: "Screwdriver Set", kind: "tool" },
      { noun: "Combination Square", kind: "tool" },
      { noun: "Chisel Set", kind: "tool" },
      { noun: "Hand Plane", kind: "tool" },
      { noun: "Tape Measure", kind: "tool" },
      { noun: "Hacksaw", kind: "tool" },
      { noun: "Pliers", kind: "tool" },
      { noun: "Spirit Level", kind: "tool" },
      { noun: "Sharpening Stone", kind: "tool" },
    ],
  },
  {
    category: "Audio",
    basePrice: 120,
    note: "Ships with the cables and adapters shown.",
    items: [
      { noun: "Bookshelf Speakers", kind: "device" },
      { noun: "Turntable", kind: "device" },
      { noun: "Headphones", kind: "device" },
      { noun: "Portable Radio", kind: "device" },
      { noun: "Cable Set", kind: "device" },
      { noun: "Stand Mounts", kind: "device" },
      { noun: "Phono Preamp", kind: "device" },
      { noun: "Speaker Stands", kind: "device" },
      { noun: "Desk Microphone", kind: "device" },
      { noun: "Record Brush", kind: "device" },
    ],
  },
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

/** Small deterministic PRNG so stock and rating are reproducible too. */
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

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Every base item with each of its size and finish options, in a fixed order. */
export function catalogueCombinations(): GeneratedProduct[] {
  const random = mulberry32(20261209);
  const products: GeneratedProduct[] = [];

  for (const spec of CATALOGUE) {
    for (const item of spec.items) {
      const options = KIND_OPTIONS[item.kind];
      for (const size of options.sizes) {
        for (const finish of options.finishes) {
          const name = `${item.noun}, ${size}, ${finish}`;
          const slug = slugify(name);
          const sizeFactor = 1 + options.sizes.indexOf(size) * 0.18;
          const price = Math.max(4.99, Math.round(spec.basePrice * sizeFactor) - 0.01);
          const stock = random() < 0.07 ? 0 : 4 + Math.floor(random() * 90);
          const rating = Math.round((3.4 + random() * 1.6) * 10) / 10;

          products.push({
            slug,
            name,
            description: `${item.noun}, ${size}, ${finish}. ${spec.note}`,
            price,
            currency: "USD",
            category: spec.category,
            brand: "Ironmonger",
            stock,
            rating,
            imageUrl: `https://images.example.com/halden/${slug}.jpg`,
            tags: [slugify(spec.category), slugify(item.kind), slugify(size), slugify(finish)],
          });
        }
      }
    }
  }

  return products;
}

export function generateProducts(count: number): GeneratedProduct[] {
  const combinations = catalogueCombinations();
  const products: GeneratedProduct[] = [];
  const used = new Set<string>();

  for (const product of combinations) {
    if (products.length >= count) break;
    if (used.has(product.slug)) continue;
    used.add(product.slug);
    products.push(product);
  }

  return products;
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const countArg = args.find((arg) => arg.startsWith("--count="));
  const count = countArg ? Number(countArg.split("=")[1]) : 500;
  const reset = args.includes("--reset");

  if (!Number.isFinite(count) || count < 1) {
    console.error("[seed] --count must be a positive number");
    process.exitCode = 1;
    return;
  }

  const available = catalogueCombinations().length;
  if (count > available) {
    console.warn(`[seed] the base catalogue has ${available} combinations; seeding ${available} products`);
  }

  const uri = process.env.MONGO_URI ?? "mongodb://localhost:27017/storefront";
  await connectToDatabase(uri);

  try {
    if (reset) {
      const deleted = await Product.deleteMany({});
      console.log(`[seed] removed ${deleted.deletedCount} existing products`);
    }

    const products = generateProducts(Math.min(count, available));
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
  } finally {
    await disconnectFromDatabase();
  }
}

if (process.argv[1] && process.argv[1].endsWith("seed.ts")) {
  main().catch((error: unknown) => {
    console.error("[seed] failed:", error);
    process.exitCode = 1;
  });
}
