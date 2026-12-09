/**
 * In-browser stand-in for the Express API, used only by the static demo build
 * (VITE_DEMO=1). It keeps the same shapes and the same rules the real API
 * enforces: prices come from the catalogue, stock cannot go below zero, and a
 * missing token means 401. Data lives in memory and resets on reload.
 */
import { ApiError } from "./client";
import type { AuthUser, ListParams, Order, Product, ProductList, ShippingAddress } from "./client";

const CATEGORIES: { category: string; brand: string; nouns: string[]; base: number }[] = [
  { category: "Electronics", brand: "Volt", base: 89, nouns: ["Wireless Earbuds", "Mechanical Keyboard", "Portable SSD", "USB-C Hub", "Smart Watch"] },
  { category: "Home & Kitchen", brand: "Hearth", base: 34, nouns: ["Cast Iron Skillet", "Pour-Over Kettle", "Chef Knife", "Vacuum Flask", "Stand Mixer"] },
  { category: "Fitness", brand: "Tempo", base: 42, nouns: ["Yoga Mat", "Resistance Band Set", "Foam Roller", "Kettlebell", "Gym Bag"] },
  { category: "Books", brand: "Ledger Books", base: 18, nouns: ["Systems Design Handbook", "Testing Playbook", "Security Basics", "Writing at Work", "Statistics Refresher"] },
  { category: "Fashion", brand: "Ashby", base: 55, nouns: ["Oxford Shirt", "Wool Overcoat", "Canvas Sneakers", "Leather Belt", "Weekender Bag"] },
  { category: "Office", brand: "Gridworks", base: 48, nouns: ["Desk Lamp", "Monitor Arm", "Laptop Stand", "Notebook Set", "Desk Mat"] },
];

const ADJECTIVES = ["Compact", "Pro", "Lite", "Studio", "Rugged", "Everyday", "Signature", "Classic"];

function buildCatalogue(): Product[] {
  const products: Product[] = [];
  let index = 0;
  for (const spec of CATEGORIES) {
    for (const noun of spec.nouns) {
      for (const adjective of ADJECTIVES.slice(0, 2)) {
        const variant = 100 + ((index * 37) % 900);
        const name = `${adjective} ${noun} ${variant}`;
        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        const price = Math.max(4.99, Math.round(spec.base * (0.6 + ((index % 9) / 10)) * 100) / 100);
        products.push({
          _id: `demo-${index}`,
          slug,
          name,
          description: `${name} is demo catalogue data generated in the browser for this static build. The real API seeds 500 products into MongoDB and serves them with a Redis cache.`,
          price,
          currency: "USD",
          category: spec.category,
          brand: spec.brand,
          stock: index % 11 === 0 ? 0 : 3 + (index % 40),
          rating: Math.round((3.4 + ((index % 16) / 10)) * 10) / 10,
          imageUrl: `https://picsum.photos/seed/${slug}/600/400`,
          tags: [spec.category.toLowerCase().replace(/[^a-z]+/g, "-"), spec.brand.toLowerCase(), adjective.toLowerCase()],
        });
        index += 1;
      }
    }
  }
  return products;
}

const catalogue = buildCatalogue();
let currentUser: AuthUser | null = null;
const orders: Order[] = [];

function tokenUser(): AuthUser {
  if (!currentUser) throw new ApiError(401, "unauthorized", "Missing bearer token");
  return currentUser;
}

export const mockApi = {
  async listProducts(params: ListParams): Promise<ProductList> {
    const limit = params.limit ?? 12;
    const page = params.page ?? 1;
    let items = [...catalogue];
    if (params.q) {
      const needle = params.q.toLowerCase();
      items = items.filter(
        (product) =>
          product.name.toLowerCase().includes(needle) ||
          product.description.toLowerCase().includes(needle) ||
          product.brand.toLowerCase().includes(needle),
      );
    }
    if (params.category) items = items.filter((product) => product.category === params.category);
    if (params.sort === "price_asc") items.sort((a, b) => a.price - b.price);
    else if (params.sort === "price_desc") items.sort((a, b) => b.price - a.price);
    else if (params.sort === "rating") items.sort((a, b) => b.rating - a.rating);
    const total = items.length;
    return {
      items: items.slice((page - 1) * limit, page * limit),
      page,
      limit,
      total,
      pages: Math.max(1, Math.ceil(total / limit)),
    };
  },

  async getProduct(slug: string): Promise<{ product: Product }> {
    const product = catalogue.find((item) => item.slug === slug);
    if (!product) throw new ApiError(404, "product_not_found", "Product not found");
    return { product };
  },

  async listCategories(): Promise<{ categories: string[] }> {
    return { categories: [...new Set(catalogue.map((product) => product.category))].sort() };
  },

  async login(email: string, password: string): Promise<{ token: string; user: AuthUser }> {
    if (password.length < 1) throw new ApiError(401, "invalid_credentials", "Email or password is incorrect");
    currentUser = { id: "demo-user", email, name: email.split("@")[0] ?? "Demo shopper", role: "customer" };
    return { token: "demo-token", user: currentUser };
  },

  async register(email: string, password: string, name: string): Promise<{ token: string; user: AuthUser }> {
    if (password.length < 8) throw new ApiError(400, "validation_failed", "password must be at least 8 characters");
    currentUser = { id: "demo-user", email, name, role: "customer" };
    return { token: "demo-token", user: currentUser };
  },

  async me(): Promise<{ user: AuthUser }> {
    return { user: tokenUser() };
  },

  async createOrder(
    items: { productId: string; quantity: number }[],
    shippingAddress: ShippingAddress,
  ): Promise<{ order: Order }> {
    const user = tokenUser();
    let total = 0;
    const lines = items.map((line) => {
      const product = catalogue.find((item) => item._id === line.productId);
      if (!product) throw new ApiError(400, "unknown_product", "One or more products do not exist");
      if (product.stock < line.quantity) {
        throw new ApiError(409, "insufficient_stock", `Only ${product.stock} left of ${product.name}`);
      }
      total += product.price * line.quantity;
      product.stock -= line.quantity;
      return { productId: product._id, name: product.name, unitPrice: product.price, quantity: line.quantity };
    });

    const order: Order = {
      id: `demo-order-${orders.length + 1}`,
      status: "pending",
      total: Math.round(total * 100) / 100,
      currency: "USD",
      items: lines,
      shippingAddress,
      createdAt: new Date().toISOString(),
    };
    orders.unshift(order);
    void user;
    return { order };
  },

  async myOrders(): Promise<{ orders: Order[] }> {
    tokenUser();
    return { orders };
  },
};
