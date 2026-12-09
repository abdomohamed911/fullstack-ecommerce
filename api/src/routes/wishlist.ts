import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth";
import { HttpError, asyncHandler } from "../middleware/errorHandler";
import { Product } from "../models/Product";
import { Wishlist, type WishlistDocument } from "../models/Wishlist";

const addSchema = z.object({ productId: z.string().trim().min(1) });

/**
 * Saved items live on the account, and the products are read back from the
 * catalogue on every request, so a saved price is never a remembered price.
 * Products deleted from the catalogue simply drop out of the list.
 */
async function serialize(wishlist: WishlistDocument) {
  const products = await Product.find({ _id: { $in: wishlist.products } }).lean();
  const byId = new Map(products.map((product) => [String(product._id), product]));
  const items = wishlist.products.flatMap((id) => {
    const product = byId.get(String(id));
    return product ? [product] : [];
  });
  return { items, count: items.length };
}

async function wishlistFor(userId: string): Promise<WishlistDocument> {
  const existing = await Wishlist.findOne({ user: userId });
  if (existing) return existing;
  return Wishlist.create({ user: userId, products: [] });
}

export interface WishlistRouterOptions {
  jwtSecret: string;
}

export function wishlistRouter(options: WishlistRouterOptions): Router {
  const router = Router();
  router.use(requireAuth(options.jwtSecret));

  router.get(
    "/",
    asyncHandler(async (req, res) => {
      const wishlist = await wishlistFor(req.user!.id);
      res.json(await serialize(wishlist));
    }),
  );

  router.post(
    "/items",
    asyncHandler(async (req, res) => {
      const body = addSchema.parse(req.body);
      const product = await Product.findById(body.productId);
      if (!product) throw new HttpError(404, "That piece is no longer in the catalogue", "unknown_product");

      const wishlist = await wishlistFor(req.user!.id);
      if (!wishlist.products.some((id) => String(id) === product.id)) {
        wishlist.products.push(product._id);
        await wishlist.save();
      }
      res.status(201).json(await serialize(wishlist));
    }),
  );

  router.delete(
    "/items/:productId",
    asyncHandler(async (req, res) => {
      const wishlist = await wishlistFor(req.user!.id);
      wishlist.products = wishlist.products.filter((id) => String(id) !== req.params.productId);
      await wishlist.save();
      res.json(await serialize(wishlist));
    }),
  );

  router.delete(
    "/",
    asyncHandler(async (req, res) => {
      const wishlist = await wishlistFor(req.user!.id);
      wishlist.products = [];
      await wishlist.save();
      res.json(await serialize(wishlist));
    }),
  );

  return router;
}
