import { Router } from "express";
import { z } from "zod";
import type { Cache } from "../cache";
import { requireAdmin, requireAuth } from "../middleware/auth";
import { HttpError, asyncHandler } from "../middleware/errorHandler";
import { Order, type OrderDocument } from "../models/Order";
import { Product } from "../models/Product";

const addressSchema = z.object({
  line1: z.string().trim().min(3).max(120),
  city: z.string().trim().min(1).max(80),
  country: z.string().trim().min(2).max(60),
  postalCode: z.string().trim().min(2).max(20),
});

const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1),
        quantity: z.number().int().min(1).max(50),
        colour: z.string().trim().max(40).optional(),
        size: z.string().trim().max(40).optional(),
      }),
    )
    .min(1)
    .max(20),
  shippingAddress: addressSchema,
});

const statusSchema = z.object({
  status: z.enum(["pending", "paid", "shipped", "cancelled"]),
});

export interface OrdersRouterOptions {
  cache: Cache;
  jwtSecret: string;
}

function serializeOrder(order: OrderDocument) {
  return {
    id: order.id,
    status: order.status,
    total: order.total,
    currency: order.currency,
    items: order.items.map((item) => ({
      productId: String(item.product),
      name: item.name,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      colour: item.colour,
      size: item.size,
    })),
    shippingAddress: order.shippingAddress,
    createdAt: order.createdAt,
  };
}

export function ordersRouter(options: OrdersRouterOptions): Router {
  const router = Router();
  const auth = requireAuth(options.jwtSecret);

  router.post(
    "/",
    auth,
    asyncHandler(async (req, res) => {
      const body = createOrderSchema.parse(req.body);

      const products = await Product.find({ _id: { $in: body.items.map((item) => item.productId) } });
      const byId = new Map(products.map((product) => [product.id, product]));
      if (byId.size !== new Set(body.items.map((item) => item.productId)).size) {
        throw new HttpError(400, "One or more products do not exist", "unknown_product");
      }

      // Prices and totals come from the database, never from the request body.
      let total = 0;
      const items = body.items.map((line) => {
        const product = byId.get(line.productId);
        if (!product) throw new HttpError(400, "One or more products do not exist", "unknown_product");
        if (product.stock < line.quantity) {
          throw new HttpError(
            409,
            `Only ${product.stock} left of ${product.name}`,
            "insufficient_stock",
          );
        }
        if (line.colour && !(product.colours ?? []).some((option) => option.name === line.colour)) {
          throw new HttpError(400, `${product.name} does not come in ${line.colour}`, "unknown_variant");
        }
        if (line.size && !(product.sizes ?? []).some((option) => option.name === line.size)) {
          throw new HttpError(400, `${product.name} is not made in ${line.size}`, "unknown_variant");
        }
        const delta = line.size
          ? (product.sizes ?? []).find((option) => option.name === line.size)?.priceDelta ?? 0
          : 0;
        const unitPrice = Math.round((product.price + delta) * 100) / 100;
        total += unitPrice * line.quantity;
        return {
          product: product._id,
          name: product.name,
          unitPrice,
          quantity: line.quantity,
          colour: line.colour,
          size: line.size,
        };
      });

      const reserved: { productId: string; quantity: number }[] = [];
      try {
        for (const line of body.items) {
          // Conditional decrement: two concurrent orders cannot both take the last unit.
          const updated = await Product.findOneAndUpdate(
            { _id: line.productId, stock: { $gte: line.quantity } },
            { $inc: { stock: -line.quantity } },
          );
          if (!updated) {
            throw new HttpError(409, "Not enough stock for one of the items", "insufficient_stock");
          }
          reserved.push(line);
        }

        const order = await Order.create({
          user: req.user?.id,
          items,
          total: Math.round(total * 100) / 100,
          currency: byId.get(body.items[0].productId)?.currency ?? "USD",
          status: "pending",
          shippingAddress: body.shippingAddress,
        });

        await options.cache.deleteByPrefix("products:");
        res.status(201).json({ order: serializeOrder(order) });
      } catch (error) {
        for (const line of reserved) {
          await Product.updateOne({ _id: line.productId }, { $inc: { stock: line.quantity } });
        }
        throw error;
      }
    }),
  );

  router.get(
    "/mine",
    auth,
    asyncHandler(async (req, res) => {
      const orders = await Order.find({ user: req.user?.id }).sort({ createdAt: -1 }).limit(50);
      res.json({ orders: orders.map(serializeOrder) });
    }),
  );

  router.get(
    "/:id",
    auth,
    asyncHandler(async (req, res) => {
      const order = await Order.findById(req.params.id);
      if (!order) throw new HttpError(404, "Order not found", "order_not_found");
      const isOwner = String(order.user) === req.user?.id;
      if (!isOwner && req.user?.role !== "admin") {
        throw new HttpError(403, "That order belongs to another account", "forbidden");
      }
      res.json({ order: serializeOrder(order) });
    }),
  );

  router.patch(
    "/:id/status",
    auth,
    requireAdmin,
    asyncHandler(async (req, res) => {
      const body = statusSchema.parse(req.body);
      const order = await Order.findByIdAndUpdate(
        req.params.id,
        { status: body.status },
        { new: true },
      );
      if (!order) throw new HttpError(404, "Order not found", "order_not_found");
      res.json({ order: serializeOrder(order) });
    }),
  );

  return router;
}
