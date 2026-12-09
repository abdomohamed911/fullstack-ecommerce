import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Product } from "../api/client";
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

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(readStoredCart);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines]);

  const add = useCallback((product: Product, options: AddOptions = {}) => {
    setLines((current) => addLine(current, product, options));
  }, []);

  const setQuantity = useCallback((key: string, quantity: number) => {
    setLines((current) => setLineQuantity(current, key, quantity));
  }, []);

  const remove = useCallback((key: string) => {
    setLines((current) => removeLine(current, key));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const value = useMemo(
    () => ({ lines, count: cartCount(lines), total: cartTotal(lines), add, setQuantity, remove, clear, keyFor: lineKey }),
    [lines, add, setQuantity, remove, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
