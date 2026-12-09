import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Product } from "../api/client";

interface WishlistContextValue {
  items: Product[];
  count: number;
  has: (productId: string) => boolean;
  toggle: (product: Product) => void;
  remove: (productId: string) => void;
  clear: () => void;
}

const STORAGE_KEY = "storefront.wishlist";
const WishlistContext = createContext<WishlistContextValue | undefined>(undefined);

function readStoredWishlist(): Product[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Product[]) : [];
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Product[]>(readStoredWishlist);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const toggle = useCallback((product: Product) => {
    setItems((current) =>
      current.some((entry) => entry._id === product._id)
        ? current.filter((entry) => entry._id !== product._id)
        : [...current, product],
    );
  }, []);

  const remove = useCallback((productId: string) => {
    setItems((current) => current.filter((entry) => entry._id !== productId));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(
    () => ({
      items,
      count: items.length,
      has: (productId: string) => items.some((entry) => entry._id === productId),
      toggle,
      remove,
      clear,
    }),
    [items, toggle, remove, clear],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist(): WishlistContextValue {
  const context = useContext(WishlistContext);
  if (!context) throw new Error("useWishlist must be used inside WishlistProvider");
  return context;
}
