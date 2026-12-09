import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api, type CartDto, type Product } from "../api/client";
import { useAuth } from "./AuthContext";
import {
  addLine,
  cartCount,
  cartTotal,
  lineKey,
  removeLine,
  setLineQuantity,
  type AddOptions,
  type CartLine,
} from "../lib/cart";

interface CartContextValue {
  lines: CartLine[];
  count: number;
  total: number;
  error: string | null;
  add: (product: Product, options?: AddOptions) => void;
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  keyFor: typeof lineKey;
}

const STORAGE_KEY = "storefront.cart";
const CartContext = createContext<CartContextValue | undefined>(undefined);

function readStoredCart(): CartLine[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CartLine[]) : [];
  } catch {
    return [];
  }
}

/** Server lines carry the catalogue price and stock; the shape matches CartLine. */
function fromServer(dto: CartDto): CartLine[] {
  return dto.items.map((item) => ({
    productId: item.productId,
    slug: item.slug,
    name: item.name,
    unitPrice: item.unitPrice,
    quantity: item.quantity,
    imageUrl: item.imageUrl,
    variant: [item.colour, item.size].filter(Boolean).join(" / ") || undefined,
  }));
}

/**
 * A signed-in shopper's cart lives on the server: every add, quantity change and
 * removal goes through the API and the reply replaces local state, so prices and
 * stock are always the catalogue's. A signed-out visitor gets a cart in this
 * browser only, and it is pushed to the server the moment they sign in.
 */
export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [lines, setLines] = useState<CartLine[]>(readStoredCart);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines, user]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const guest = readStoredCart();
    (async () => {
      try {
        let dto = await api.getCart();
        for (const line of guest) {
          dto = await api.addToCart(line.productId, line.quantity, line.variant);
        }
        if (guest.length > 0) window.localStorage.removeItem(STORAGE_KEY);
        if (!cancelled) {
          setLines(fromServer(dto));
          setError(null);
        }
      } catch (cause) {
        if (!cancelled) setError(cause instanceof Error ? cause.message : "The cart could not be loaded.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const run = useCallback((work: Promise<CartDto>) => {
    work
      .then((dto) => {
        setLines(fromServer(dto));
        setError(null);
      })
      .catch((cause: unknown) =>
        setError(cause instanceof Error ? cause.message : "The cart could not be updated."),
      );
  }, []);

  const add = useCallback(
    (product: Product, options: AddOptions = {}) => {
      if (user) {
        run(api.addToCart(product._id, options.quantity ?? 1, options.variant));
        return;
      }
      setLines((current) => addLine(current, product, options));
    },
    [user, run],
  );

  const setQuantity = useCallback(
    (key: string, quantity: number) => {
      const line = lines.find((entry) => lineKey(entry) === key);
      if (user && line) {
        run(api.setCartQuantity(line.productId, quantity));
        return;
      }
      setLines((current) => setLineQuantity(current, key, quantity));
    },
    [user, lines, run],
  );

  const remove = useCallback(
    (key: string) => {
      const line = lines.find((entry) => lineKey(entry) === key);
      if (user && line) {
        run(api.removeFromCart(line.productId));
        return;
      }
      setLines((current) => removeLine(current, key));
    },
    [user, lines, run],
  );

  const clear = useCallback(() => {
    if (user) {
      run(api.clearCart());
      return;
    }
    setLines([]);
  }, [user, run]);

  const value = useMemo(
    () => ({
      lines,
      count: cartCount(lines),
      total: cartTotal(lines),
      error,
      add,
      setQuantity,
      remove,
      clear,
      keyFor: lineKey,
    }),
    [lines, error, add, setQuantity, remove, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
