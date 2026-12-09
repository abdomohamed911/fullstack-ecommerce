/**
 * Sample catalogue for the shop. Names, prices and descriptions are written by
 * hand rather than generated, so the storefront reads like a real small shop
 * instead of a placeholder list. The API seeds its own, larger catalogue.
 */

export const CATEGORIES = ["Kitchen", "Desk", "Bags", "Outdoors"] as const;

export type Category = (typeof CATEGORIES)[number];

export type ArtKey =
  | "skillet"
  | "knife"
  | "pourOver"
  | "board"
  | "mug"
  | "towel"
  | "riser"
  | "lamp"
  | "notebook"
  | "mat"
  | "pencil"
  | "tote"
  | "wallet"
  | "duffel"
  | "blanket"
  | "rucksack"
  | "stool"
  | "cup";

export interface CatalogueItem {
  slug: string;
  name: string;
  description: string;
  price: number;
  category: Category;
  art: ArtKey;
  stock: number;
  tags: string[];
}

export const CATALOGUE: CatalogueItem[] = [
  {
    slug: "no-4-cast-iron-skillet",
    name: "No. 4 Cast Iron Skillet",
    description:
      "Ten-inch cooking surface, cast in one piece with a helper handle. Pre-seasoned with flaxseed oil.",
    price: 68,
    category: "Kitchen",
    art: "skillet",
    stock: 14,
    tags: ["cast iron", "10 in", "oven safe"],
  },
  {
    slug: "carbon-steel-chef-knife",
    name: "Carbon Steel Chef Knife",
    description: "Eight-inch blade in AUS-10 steel at 58 HRC, full tang, pakkawood handle.",
    price: 96,
    category: "Kitchen",
    art: "knife",
    stock: 9,
    tags: ["8 in", "full tang", "hand wash"],
  },
  {
    slug: "stoneware-pour-over-set",
    name: "Stoneware Pour-Over Set",
    description: "Dripper and 600 ml carafe in matte stoneware. Takes a standard #2 paper filter.",
    price: 54,
    category: "Kitchen",
    art: "pourOver",
    stock: 11,
    tags: ["600 ml", "#2 filter", "dishwasher safe"],
  },
  {
    slug: "walnut-cutting-board",
    name: "Walnut Cutting Board",
    description:
      "End-grain walnut, 40 by 28 cm, with a juice groove and a recessed grip at each end.",
    price: 72,
    category: "Kitchen",
    art: "board",
    stock: 6,
    tags: ["end grain", "40 x 28 cm", "oil monthly"],
  },
  {
    slug: "enamel-mug",
    name: "Enamel Mug",
    description:
      "350 ml, enamel over steel, so it can go from the hob to the fire. The rim chips with use; that is expected.",
    price: 18,
    category: "Kitchen",
    art: "mug",
    stock: 40,
    tags: ["350 ml", "enamel", "camp safe"],
  },
  {
    slug: "linen-tea-towels",
    name: "Linen Tea Towels, pair",
    description:
      "Two towels in stonewashed European linen, 50 by 70 cm. They get softer with each wash.",
    price: 26,
    category: "Kitchen",
    art: "towel",
    stock: 22,
    tags: ["set of 2", "100% linen", "50 x 70 cm"],
  },
  {
    slug: "oak-monitor-riser",
    name: "Oak Monitor Riser",
    description:
      "Solid white oak, 55 by 24 cm, lifting the screen 9 cm. The space underneath takes a full-size keyboard.",
    price: 88,
    category: "Desk",
    art: "riser",
    stock: 8,
    tags: ["white oak", "55 x 24 cm", "9 cm rise"],
  },
  {
    slug: "brass-desk-lamp",
    name: "Brass Desk Lamp",
    description:
      "Patinated brass with a tilted shade and a braided cord. E27 socket, bulb not included.",
    price: 132,
    category: "Desk",
    art: "lamp",
    stock: 4,
    tags: ["brass", "E27", "inline switch"],
  },
  {
    slug: "grid-notebook-a5",
    name: "Grid Notebook, A5",
    description: "192 pages of 100 gsm dot-grid paper, sewn so it opens flat.",
    price: 16,
    category: "Desk",
    art: "notebook",
    stock: 31,
    tags: ["A5", "dot grid", "192 pages"],
  },
  {
    slug: "felt-desk-mat",
    name: "Felt Desk Mat",
    description:
      "Five-millimetre wool felt, 80 by 40 cm, with a stitched edge. Dampens keyboard noise.",
    price: 44,
    category: "Desk",
    art: "mat",
    stock: 17,
    tags: ["wool felt", "80 x 40 cm", "stitched edge"],
  },
  {
    slug: "mechanical-pencil-05",
    name: "Mechanical Pencil, 0.5 mm",
    description:
      "Brass body, knurled grip, retractable lead sleeve. Takes standard 0.5 mm refills.",
    price: 22,
    category: "Desk",
    art: "pencil",
    stock: 25,
    tags: ["0.5 mm", "brass", "refillable"],
  },
  {
    slug: "waxed-canvas-tote",
    name: "Waxed Canvas Tote",
    description:
      "18 oz waxed canvas with bridle leather handles and a riveted base, 38 by 34 cm.",
    price: 110,
    category: "Bags",
    art: "tote",
    stock: 7,
    tags: ["18 oz canvas", "leather handles", "38 x 34 cm"],
  },
  {
    slug: "leather-card-wallet",
    name: "Leather Card Wallet",
    description:
      "Vegetable-tanned leather, four card slots and a note pocket. Darkens with handling.",
    price: 64,
    category: "Bags",
    art: "wallet",
    stock: 13,
    tags: ["veg-tanned", "4 slots", "saddle-stitched"],
  },
  {
    slug: "weekender-duffel",
    name: "Weekender Duffel",
    description:
      "45 litre duffel in waxed canvas with a leather base and a detachable shoulder strap.",
    price: 195,
    category: "Bags",
    art: "duffel",
    stock: 2,
    tags: ["45 l", "waxed canvas", "detachable strap"],
  },
  {
    slug: "wool-camp-blanket",
    name: "Wool Camp Blanket",
    description:
      "Recycled wool, 200 by 140 cm, whipstitched along the edge. Heavy enough to sit on.",
    price: 124,
    category: "Outdoors",
    art: "blanket",
    stock: 5,
    tags: ["200 x 140 cm", "recycled wool", "whipstitched"],
  },
  {
    slug: "canvas-rucksack",
    name: "Canvas Rucksack",
    description:
      "30 litre rucksack in waxed canvas with a leather flap, two side pockets and a padded back panel.",
    price: 148,
    category: "Outdoors",
    art: "rucksack",
    stock: 6,
    tags: ["30 l", "waxed canvas", "padded back"],
  },
  {
    slug: "folding-camp-stool",
    name: "Folding Camp Stool",
    description: "Ash frame with a canvas seat, 32 cm high. Folds flat to 4 cm.",
    price: 58,
    category: "Outdoors",
    art: "stool",
    stock: 0,
    tags: ["ash frame", "32 cm", "folds flat"],
  },
  {
    slug: "enamel-camp-cup",
    name: "Enamel Camp Cup",
    description: "300 ml enamel cup with a rolled rim. Weighs 140 g.",
    price: 14,
    category: "Outdoors",
    art: "cup",
    stock: 45,
    tags: ["300 ml", "enamel", "140 g"],
  },
];
