import { Schema, model, type Document } from "mongoose";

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
  createdAt: Date;
  updatedAt: Date;
}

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
  },
  { timestamps: true },
);

productSchema.index({ name: "text", description: "text", tags: "text" });
productSchema.index({ category: 1, price: 1 });

export const Product = model<ProductDocument>("Product", productSchema);
