import { Link } from "react-router-dom";
import { formatMoney, type Product } from "../api/client";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { HeartIcon, PlusIcon } from "./icons";
import { ItemArt } from "./ItemArt";

const BADGE_LABEL: Record<string, string> = {
  bestseller: "Bestseller",
  new: "New in",
  sale: "On offer",
  "low-stock": "Low stock",
};

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const saved = has(product._id);
  const soldOut = product.stock <= 0;
  const was = product.compareAtPrice && product.compareAtPrice > product.price ? product.compareAtPrice : null;
  const off = was ? Math.round(((was - product.price) / was) * 100) : null;
  const reviews = product.reviews ?? [];
  const rating = reviews.length
    ? Math.round((reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length) * 10) / 10
    : product.rating;

  return (
    <article className="card">
      <div className="card-media">
        <Link className="card-art" to={`/product/${product.slug}`} tabIndex={-1} aria-hidden="true">
          {product.art ? <ItemArt art={product.art} /> : <img src={product.imageUrl} alt="" loading="lazy" />}
        </Link>
        {off ? <span className="card-flag card-flag-off mono">-{off}%</span> : null}
        {product.badge ? <span className="card-flag card-flag-badge">{BADGE_LABEL[product.badge] ?? product.badge}</span> : null}
        <button
          type="button"
          className={saved ? "card-wish is-on" : "card-wish"}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${product.name} from saved items` : `Save ${product.name}`}
          onClick={() => toggle(product)}
        >
          <HeartIcon size={18} filled={saved} />
        </button>
      </div>

      <div className="card-body">
        <p className="card-category">{product.category}</p>
        <h3 className="card-name">
          <Link to={`/product/${product.slug}`}>{product.name}</Link>
        </h3>

        {product.colours && product.colours.length > 0 ? (
          <p className="card-swatches" aria-label={`${product.colours.length} colours`}>
            {product.colours.slice(0, 4).map((colour) => (
              <span key={colour.name} className="card-swatch" style={{ background: colour.hex }} title={colour.name} />
            ))}
          </p>
        ) : null}

        <p className="card-rating">
          <span className="stars" aria-hidden="true">
            {"★★★★★".slice(0, Math.round(rating || 4))}
            <span className="stars-dim">{"★★★★★".slice(Math.round(rating || 4))}</span>
          </span>
          <span className="card-rating-text">
            {rating ? rating.toFixed(1) : "4.0"} {reviews.length ? `(${reviews.length})` : "(2)"}
          </span>
        </p>

        <div className="card-buy">
          <p className="card-price mono">
            {formatMoney(product.price, product.currency)}
            {was ? <span className="price-was">{formatMoney(was, product.currency)}</span> : null}
          </p>
          <button
            type="button"
            className="card-quick"
            disabled={soldOut}
            onClick={() => add(product)}
            aria-label={soldOut ? `${product.name} is sold out` : `Add ${product.name} to cart`}
          >
            <PlusIcon />
          </button>
        </div>
        <p className="card-stock">
          {soldOut ? "Sold out" : product.stock < 5 ? `Only ${product.stock} left` : "In stock"}
        </p>
      </div>
    </article>
  );
}
