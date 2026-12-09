import type { Product } from "../api/client";
import { useWishlist } from "../context/WishlistContext";

export function WishButton({ product, compact = false }: { product: Product; compact?: boolean }) {
  const { has, toggle } = useWishlist();
  const saved = has(product._id);

  return (
    <button
      type="button"
      className={compact ? "wish-btn is-compact" : "wish-btn"}
      aria-pressed={saved}
      onClick={() => toggle(product)}
      title={saved ? "Remove from saved items" : "Save for later"}
    >
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
        <path
          d="M12 20.2 4.9 13.5a4.4 4.4 0 0 1 6.2-6.2l.9.9.9-.9a4.4 4.4 0 0 1 6.2 6.2Z"
          fill={saved ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
      <span>{saved ? "Saved" : "Save"}</span>
      <span className="sr-only">: {product.name}</span>
    </button>
  );
}
