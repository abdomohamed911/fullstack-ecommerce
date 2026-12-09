import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth";
import { HttpError, asyncHandler } from "../middleware/errorHandler";
import { Cart, type CartDocument } from "../models/Cart";
import { Product, type ProductDocument } from "../models/Product";

const addSchema = z.object({
  productId: z.string().trim().min(1),
  quantity: z.number().int().min(1).max(50).default(1),
  colour: z.string().trim().max(40).optional(),
  size: z.string().trim().max(40).optional(),
});

const quantitySchema = z.object({ quantity: z.number().int().min(0).max(50) });

/** The line price is the catalogue price plus the chosen size's delta. */
function priceFor(product: ProductDocument, size?: string): number {
  const delta = size ? (product.sizes ?? []).find((option) => option.name === size)?.priceDelta ?? 0 : 0;
  return Math.round((product.price + delta) * 100) / 100;
}

/** A colour or size the product does not offer is refused, never quietly dropped. */
function checkVariant(product: ProductDocument, colour?: string, size?: string): void {
  if (colour && !(product.colours ?? []).some((option) => option.name === colour)) {
    throw new HttpError(400, `${product.name} does not come in ${colour}`, "unknown_variant");
  }
  if (size && !(product.sizes ?? []).some((option) => option.name === size)) {
    throw new HttpError(400, `${product.name} is not made in ${size}`, "unknown_variant");
  }
}

/**
 * The cart lives on the server, keyed to the signed-in user, and every price
 * and stock figure is read from the catalogue on the way out. The browser only
 * ever sends a product id and a quantity.
 */
async function serialize(cart: CartDocument) {
  const products = await Product.find({ _id: { $in: cart.items.map((item) => item.product) } });
  const byId = new Map(products.map((product) => [String(product._id), product]));
  const items = cart.items.flatMap((item) => {
    const product = byId.get(String(item.product));
    if (!product) return [];
    return [
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        imageUrl: product.imageUrl,
        unitPrice: priceFor(product, item.size),
        quantity: item.quantity,
        lineTotal: Math.round(priceFor(product, item.size) * item.quantity * 100) / 100,
        stock: product.stock,
        currency: product.currency,
        colour: item.colour,
        size: item.size,
      },
    ];
  });
  const total = Math.round(items.reduce((sum, item) => sum + item.lineTotal, 0) * 100) / 100;
  return {
    items,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    total,
    currency: items[0]?.currency ?? "USD",
  };
}

async function cartFor(userId: string): Promise<CartDocument> {
  const existing = await Cart.findOne({ user: userId });
  if (existing) return existing;
  return Cart.create({ user: userId, items: [] });
}

export interface CartRouterOptions {
  jwtSecret: string;
}

export function cartRouter(options: CartRouterOptions): Router {
  const router = Router();
  router.use(requireAuth(options.jwtSecret));

  router.get(
    "/",
    asyncHandler(async (req, res) => {
      const cart = await cartFor(req.user!.id);
      res.json(await serialize(cart));
    }),
  );

  router.post(
    "/items",
    asyncHandler(async (req, res) => {
      const body = addSchema.parse(req.body);
      const product = await Product.findById(body.productId);
      if (!product) throw new HttpError(404, "That piece is no longer in the catalogue", "unknown_product");
      checkVariant(product, body.colour, body.size);

      const cart = await cartFor(req.user!.id);
      const line = cart.items.find(
        (item) =>
          String(item.product) === product.id &&
          (item.colour ?? "") === (body.colour ?? "") &&
          (item.size ?? "") === (body.size ?? ""),
      );
      const nextQuantity = (line?.quantity ?? 0) + body.quantity;
      if (nextQuantity > product.stock) {
        throw new HttpError(409, `Only ${product.stock} left of ${product.name}`, "insufficient_stock");
      }
      if (line) line.quantity = nextQuantity;
      else
        cart.items.push({
          product: product._id,
          quantity: body.quantity,
          colour: body.colour,
          size: body.size,
        });
      await cart.save();
      res.status(201).json(await serialize(cart));
    }),
  );

  router.patch(
    "/items/:productId",
    asyncHandler(async (req, res) => {
      const { quantity } = quantitySchema.parse(req.body);
      const cart = await cartFor(req.user!.id);
      const line = cart.items.find((item) => String(item.product) === req.params.productId);
      if (!line) throw new HttpError(404, "That piece is not in the cart", "not_in_cart");
      if (quantity === 0) {
        cart.items = cart.items.filter((item) => String(item.product) !== req.params.productId);
      } else {
        const product = await Product.findById(req.params.productId);
        if (!product) throw new HttpError(404, "That piece is no longer in the catalogue", "unknown_product");
        if (quantity > product.stock) {
          throw new HttpError(409, `Only ${product.stock} left of ${product.name}`, "insufficient_stock");
        }
        line.quantity = quantity;
      }
      await cart.save();
      res.json(await serialize(cart));
    }),
  );

  router.delete(
    "/items/:productId",
    asyncHandler(async (req, res) => {
      const cart = await cartFor(req.user!.id);
      cart.items = cart.items.filter((item) => String(item.product) !== req.params.productId);
      await cart.save();
      res.json(await serialize(cart));
    }),
  );

  router.delete(
    "/",
    asyncHandler(async (req, res) => {
      const cart = await cartFor(req.user!.id);
      cart.items = [];
      await cart.save();
      res.json(await serialize(cart));
    }),
  );

  return router;
}
