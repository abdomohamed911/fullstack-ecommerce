import { Schema, model, type Document, type Types } from "mongoose";

export type OrderStatus = "pending" | "paid" | "shipped" | "cancelled";

export interface OrderItem {
  product: Types.ObjectId;
  name: string;
  unitPrice: number;
  quantity: number;
  /** What the shopper picked, kept so the confirmation and history can show it. */
  colour?: string;
  size?: string;
}

export interface ShippingAddress {
  line1: string;
  city: string;
  country: string;
  postalCode: string;
}

export interface OrderDocument extends Document {
  user: Types.ObjectId;
  items: OrderItem[];
  total: number;
  currency: string;
  status: OrderStatus;
  shippingAddress: ShippingAddress;
  createdAt: Date;
  updatedAt: Date;
}

const orderItemSchema = new Schema<OrderItem>(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    colour: { type: String, trim: true },
    size: { type: String, trim: true },
  },
  { _id: false },
);

const addressSchema = new Schema<ShippingAddress>(
  {
    line1: { type: String, required: true },
    city: { type: String, required: true },
    country: { type: String, required: true },
    postalCode: { type: String, required: true },
  },
  { _id: false },
);

const orderSchema = new Schema<OrderDocument>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    items: { type: [orderItemSchema], required: true },
    total: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true, default: "USD" },
    status: {
      type: String,
      enum: ["pending", "paid", "shipped", "cancelled"],
      default: "pending",
    },
    shippingAddress: { type: addressSchema, required: true },
  },
  { timestamps: true },
);

orderSchema.index({ user: 1, createdAt: -1 });

export const Order = model<OrderDocument>("Order", orderSchema);
