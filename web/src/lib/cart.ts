import type { Product } from "../api/client";

export interface CartLine {
  productId: string;
  slug: string;
  name: string;
  unitPrice: number;
  quantity: number;
  imageUrl: string;
  /** Colour and size the shopper picked, as one readable label. */
  variant?: string;
}

export interface AddOptions {
  quantity?: number;
  variant?: string;
  unitPrice?: number;
}

/** Rounds to whole cents so totals never drift through floating point addition. */
export function toCents(amount: number): number {
  return Math.round(amount * 100) / 100;
}

export function lineKey(line: Pick<CartLine, "productId" | "variant">): string {
  return `${line.productId}::${line.variant ?? ""}`;
}

export function lineFromProduct(product: Product, quantity: number, options: AddOptions = {}): CartLine {
  return {
    productId: product._id,
    slug: product.slug,
    name: product.name,
    unitPrice: options.unitPrice ?? product.price,
    quantity,
    imageUrl: product.imageUrl,
    variant: options.variant,
  };
}

/**
 * Adds a product, merging with a line that already holds the same variant.
 * Quantity never goes above the stock the product reports, and never below one.
 */
export function addLine(lines: CartLine[], product: Product, options: AddOptions = {}): CartLine[] {
  const wanted = Math.max(1, Math.floor(options.quantity ?? 1));
  const ceiling = product.stock > 0 ? product.stock : wanted;
  const key = lineKey({ productId: product._id, variant: options.variant });
  const existing = lines.find((line) => lineKey(line) === key);

  if (!existing) {
    return [...lines, lineFromProduct(product, Math.min(wanted, ceiling), options)];
  }

  return lines.map((line) =>
    lineKey(line) === key ? { ...line, quantity: Math.min(line.quantity + wanted, ceiling) } : line,
  );
}

/** Sets an explicit quantity; zero or less removes the line. */
export function setLineQuantity(lines: CartLine[], key: string, quantity: number): CartLine[] {
  if (!Number.isFinite(quantity) || quantity <= 0) return removeLine(lines, key);
  return lines.map((line) => (lineKey(line) === key ? { ...line, quantity: Math.floor(quantity) } : line));
}

export function removeLine(lines: CartLine[], key: string): CartLine[] {
  return lines.filter((line) => lineKey(line) !== key);
}

export function cartCount(lines: CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}

export function cartTotal(lines: CartLine[]): number {
  return toCents(lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0));
}
