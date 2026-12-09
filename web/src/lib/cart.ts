import type { Product } from "../api/client";

export interface CartLine {
  productId: string;
  slug: string;
  name: string;
  unitPrice: number;
  quantity: number;
  imageUrl: string;
}

/** Rounds to whole cents so totals never drift through floating point addition. */
export function toCents(amount: number): number {
  return Math.round(amount * 100) / 100;
}

export function lineFromProduct(product: Product, quantity: number): CartLine {
  return {
    productId: product._id,
    slug: product.slug,
    name: product.name,
    unitPrice: product.price,
    quantity,
    imageUrl: product.imageUrl,
  };
}

/**
 * Adds a product, merging with a line that already holds it. Quantity never goes
 * above the stock the product reports, and never below one.
 */
export function addLine(lines: CartLine[], product: Product, quantity = 1): CartLine[] {
  const wanted = Math.max(1, Math.floor(quantity));
  const ceiling = product.stock > 0 ? product.stock : wanted;
  const existing = lines.find((line) => line.productId === product._id);

  if (!existing) return [...lines, lineFromProduct(product, Math.min(wanted, ceiling))];

  return lines.map((line) =>
    line.productId === product._id
      ? { ...line, quantity: Math.min(line.quantity + wanted, ceiling) }
      : line,
  );
}

/** Sets an explicit quantity; zero or less removes the line. */
export function setLineQuantity(lines: CartLine[], productId: string, quantity: number): CartLine[] {
  if (!Number.isFinite(quantity) || quantity <= 0) return removeLine(lines, productId);
  return lines.map((line) =>
    line.productId === productId ? { ...line, quantity: Math.floor(quantity) } : line,
  );
}

export function removeLine(lines: CartLine[], productId: string): CartLine[] {
  return lines.filter((line) => line.productId !== productId);
}

export function cartCount(lines: CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}

export function cartTotal(lines: CartLine[]): number {
  return toCents(lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0));
}
