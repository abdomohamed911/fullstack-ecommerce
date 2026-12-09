import { Schema, model, type Document, type Types } from "mongoose";

export interface CartItem {
  product: Types.ObjectId;
  quantity: number;
  colour?: string;
  size?: string;
}

export interface CartDocument extends Document {
  user: Types.ObjectId;
  items: CartItem[];
  createdAt: Date;
  updatedAt: Date;
}

const cartItemSchema = new Schema<CartItem>(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    quantity: { type: Number, required: true, min: 1, max: 50 },
    colour: { type: String, trim: true, max: 40 },
    size: { type: String, trim: true, max: 40 },
  },
  { _id: false },
);

const cartSchema = new Schema<CartDocument>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
    items: { type: [cartItemSchema], default: [] },
  },
  { timestamps: true },
);

export const Cart = model<CartDocument>("Cart", cartSchema);
