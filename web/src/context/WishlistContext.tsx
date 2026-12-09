import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api, type Product, type WishlistDto } from "../api/client";
import { useAuth } from "./AuthContext";

interface WishlistContextValue {
  items: Product[];
  count: number;
  error: string | null;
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

/**
 * Saved items follow the account: a signed-in shopper's list is stored on the
 * server and the products come back from the catalogue, so a saved price is
 * never a remembered price. A signed-out visitor keeps a list in this browser
 * only, and it is pushed to the server the moment they sign in.
 */
export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<Product[]>(readStoredWishlist);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, user]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const guest = readStoredWishlist();
    (async () => {
      try {
        let dto: WishlistDto = await api.getWishlist();
        for (const item of guest) {
          dto = await api.addToWishlist(item._id);
        }
        if (guest.length > 0) window.localStorage.removeItem(STORAGE_KEY);
        if (!cancelled) {
          setItems(dto.items);
          setError(null);
        }
      } catch (cause) {
        if (!cancelled) setError(cause instanceof Error ? cause.message : "Saved items could not be loaded.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const run = useCallback((work: Promise<WishlistDto>) => {
    work
      .then((dto) => {
        setItems(dto.items);
        setError(null);
      })
      .catch((cause: unknown) =>
        setError(cause instanceof Error ? cause.message : "Saved items could not be updated."),
      );
  }, []);

  const toggle = useCallback(
    (product: Product) => {
      if (user) {
        run(
          items.some((entry) => entry._id === product._id)
            ? api.removeFromWishlist(product._id)
            : api.addToWishlist(product._id),
        );
        return;
      }
      setItems((current) =>
        current.some((entry) => entry._id === product._id)
          ? current.filter((entry) => entry._id !== product._id)
          : [...current, product],
      );
    },
    [user, items, run],
  );

  const remove = useCallback(
    (productId: string) => {
      if (user) {
        run(api.removeFromWishlist(productId));
        return;
      }
      setItems((current) => current.filter((entry) => entry._id !== productId));
    },
    [user, run],
  );

  const clear = useCallback(() => {
    if (user) {
      run(api.clearWishlist());
      return;
    }
    setItems([]);
  }, [user, run]);

  const value = useMemo(
    () => ({
      items,
      count: items.length,
      error,
      has: (productId: string) => items.some((entry) => entry._id === productId),
      toggle,
      remove,
      clear,
    }),
    [items, error, toggle, remove, clear],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist(): WishlistContextValue {
  const context = useContext(WishlistContext);
  if (!context) throw new Error("useWishlist must be used inside WishlistProvider");
  return context;
}
