import { Link } from "react-router-dom";
import type { Product } from "../api/client";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { categoryName, colourName, itemText, useI18n } from "../i18n";
import { HeartIcon, PlusIcon } from "./icons";
import { RENDERS } from "../data/renders";

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const { t, locale, money } = useI18n();
  const saved = has(product._id);
  const soldOut = product.stock <= 0;
  const was = product.compareAtPrice && product.compareAtPrice > product.price ? product.compareAtPrice : null;
  const off = was ? Math.round(((was - product.price) / was) * 100) : null;
  const reviews = product.reviews ?? [];
  const rating = reviews.length
    ? Math.round((reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length) * 10) / 10
    : product.rating;
  const text = itemText(product.slug, locale, product);

  const badgeLabel =
    product.badge === "bestseller"
      ? t("Bestseller")
      : product.badge === "new"
        ? t("New in")
        : product.badge === "sale"
          ? t("On offer")
          : product.badge === "low-stock"
            ? t("Low stock")
            : product.badge;

  return (
    <article className="card">
      <div className="card-media">
        <Link className="card-art" to={`/product/${product.slug}`} tabIndex={-1} aria-hidden="true">
          {product.art ? <img src={RENDERS[product.art]} alt="" loading="lazy" /> : <img src={product.imageUrl} alt="" loading="lazy" />}
        </Link>
        {off ? <span className="card-flag card-flag-off mono">-{off}%</span> : null}
        {product.badge ? <span className="card-flag card-flag-badge">{badgeLabel}</span> : null}
        <button
          type="button"
          className={saved ? "card-wish is-on" : "card-wish"}
          aria-pressed={saved}
          aria-label={saved ? t("Remove {name} from saved items", { name: text.name }) : t("Save {name}", { name: text.name })}
          onClick={() => toggle(product)}
        >
          <HeartIcon size={18} filled={saved} />
        </button>
      </div>

      <div className="card-body">
        <p className="card-category">{categoryName(product.category, locale)}</p>
        <h3 className="card-name">
          <Link to={`/product/${product.slug}`}>{text.name}</Link>
        </h3>

        {product.colours && product.colours.length > 0 ? (
          <p className="card-swatches" aria-label={t("{n} colours", { n: product.colours.length })}>
            {product.colours.slice(0, 4).map((colour) => (
              <span
                key={colour.name}
                className="card-swatch"
                style={{ background: colour.hex }}
                title={colourName(colour.name, locale)}
              />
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
            {money(product.price)}
            {was ? <span className="price-was">{money(was)}</span> : null}
          </p>
          <button
            type="button"
            className="card-quick"
            disabled={soldOut}
            onClick={() => add(product)}
            aria-label={
              soldOut
                ? t("{name} is sold out", { name: text.name })
                : t("Add {name} to cart", { name: text.name })
            }
          >
            <PlusIcon />
          </button>
        </div>
        <p className="card-stock">
          {soldOut ? t("Sold out") : product.stock < 5 ? t("Only {n} left", { n: product.stock }) : t("In stock")}
        </p>
      </div>
    </article>
  );
}
