import { Schema, model, type Document } from "mongoose";

export interface ColourOption {
  name: string;
  hex: string;
}

export interface SizeOption {
  name: string;
  priceDelta: number;
}

export interface ProductReview {
  author: string;
  rating: number;
  date: string;
  title: string;
  body: string;
}

export interface ProductDocument extends Document {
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
  /** Empty on a product sold as a single SKU; filled when the shopper picks a finish. */
  colours: ColourOption[];
  /** Empty on a product sold as a single SKU; a non-zero delta moves the line price. */
  sizes: SizeOption[];
  /** Which drawn render the storefront shows for this piece. */
  art?: string;
  material?: string;
  compareAtPrice?: number;
  badge?: string;
  reviews: ProductReview[];
  createdAt: Date;
  updatedAt: Date;
}

const colourOptionSchema = new Schema<ColourOption>(
  {
    name: { type: String, required: true, trim: true },
    hex: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const sizeOptionSchema = new Schema<SizeOption>(
  {
    name: { type: String, required: true, trim: true },
    priceDelta: { type: Number, required: true, default: 0 },
  },
  { _id: false },
);

const reviewSchema = new Schema<ProductReview>(
  {
    author: { type: String, required: true, trim: true },
    rating: { type: Number, required: true, min: 0, max: 5 },
    date: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    body: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const productSchema = new Schema<ProductDocument>(
  {
    slug: { type: String, required: true, unique: true, trim: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true, default: "USD" },
    category: { type: String, required: true, index: true },
    brand: { type: String, required: true, index: true },
    stock: { type: Number, required: true, min: 0, default: 0 },
    rating: { type: Number, required: true, min: 0, max: 5, default: 0 },
    imageUrl: { type: String, required: true },
    tags: { type: [String], default: [] },
    colours: { type: [colourOptionSchema], default: [] },
    sizes: { type: [sizeOptionSchema], default: [] },
    art: { type: String, trim: true },
    material: { type: String, trim: true },
    compareAtPrice: { type: Number, min: 0 },
    badge: { type: String, trim: true },
    reviews: { type: [reviewSchema], default: [] },
  },
  { timestamps: true },
);

productSchema.index({ name: "text", description: "text", tags: "text" });
productSchema.index({ category: 1, price: 1 });

export const Product = model<ProductDocument>("Product", productSchema);
