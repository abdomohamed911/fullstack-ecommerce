import bcrypt from "bcryptjs";
import { Schema, model, type Document } from "mongoose";

export type UserRole = "customer" | "admin";

export interface UserDocument extends Document {
  email: string;
  name: string;
  passwordHash: string;
  role: UserRole;
  createdAt: Date;
  verifyPassword(candidate: string): Promise<boolean>;
}

const userSchema = new Schema<UserDocument>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    // select:false keeps the hash out of every query result unless asked for.
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ["customer", "admin"], default: "customer" },
  },
  { timestamps: true },
);

userSchema.methods.verifyPassword = function verifyPassword(
  this: UserDocument,
  candidate: string,
): Promise<boolean> {
  return bcrypt.compare(candidate, this.passwordHash);
};

export const User = model<UserDocument>("User", userSchema);
