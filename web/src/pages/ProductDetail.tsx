import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, formatMoney, type Product } from "../api/client";
import { ItemArt } from "../components/ItemArt";
import { ProductCard } from "../components/ProductCard";
import { ProductStage } from "../components/three/ProductStage";
import { WishButton } from "../components/WishButton";
import { useCart } from "../context/CartContext";

export function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { add } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [colourIndex, setColourIndex] = useState(0);
  const [sizeIndex, setSizeIndex] = useState(0);
  const [view, setView] = useState<"3d" | "drawing">("3d");
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setProduct(null);
    setError(null);
    setAdded(false);
    setQuantity(1);
    setColourIndex(0);
    setSizeIndex(0);
    api
      .getProduct(slug)
      .then((result) => {
        setProduct(result.product);
        const defaultSize = result.product.sizes?.findIndex((size) => size.priceDelta === 0) ?? -1;
        if (defaultSize > 0) setSizeIndex(defaultSize);
        return api.listProducts({ category: result.product.category, limit: 4 });
      })
      .then((list) => setRelated(list.items.filter((item) => item.slug !== slug).slice(0, 3)))
      .catch((cause: Error) => setError(cause.message || "That item could not be loaded."));
  }, [slug]);

  const price = useMemo(() => {
    if (!product) return 0;
    const delta = product.sizes?.[sizeIndex]?.priceDelta ?? 0;
    return Math.max(0, product.price + delta);
  }, [product, sizeIndex]);

  if (error) {
    return (
      <section className="page-narrow">
        <h1>Item not available</h1>
        <p className="notice" role="alert">
          {error}
        </p>
        <Link to="/">Back to the catalogue</Link>
      </section>
    );
  }

  if (!product) return <p className="notice">Loading item…</p>;

  const soldOut = product.stock <= 0;
  const colours = product.colours ?? [];
  const sizes = product.sizes ?? [];
  const reviews = product.reviews ?? [];
  const colour = colours[colourIndex] ?? { name: "Natural", hex: "#ded0b4" };
  const size = sizes[sizeIndex];
  const rating = reviews.length
    ? Math.round((reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length) * 10) / 10
    : null;
  const variant = [colour.name, size?.name].filter(Boolean).join(" / ");

  return (
    <section className="product">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Catalogue</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/?category=${encodeURIComponent(product.category)}`}>{product.category}</Link>
        <span aria-hidden="true">/</span>
        <span>{product.name}</span>
      </nav>

      <div className="product-grid">
        <div className="product-media">
          <div className="stage">
            {view === "3d" && product.art ? (
              <ProductStage art={product.art} colour={colour.hex} />
            ) : product.art ? (
              <ItemArt art={product.art} />
            ) : (
              <img src={product.imageUrl} alt={product.name} />
            )}
          </div>
          <div className="view-switch" role="group" aria-label="Product view">
            <button
              type="button"
              className={view === "3d" ? "chip is-on" : "chip"}
              aria-pressed={view === "3d"}
              onClick={() => setView("3d")}
            >
              3D view
            </button>
            <button
              type="button"
              className={view === "drawing" ? "chip is-on" : "chip"}
              aria-pressed={view === "drawing"}
              onClick={() => setView("drawing")}
            >
              Drawing
            </button>
            <span className="stage-hint">Drag to turn it</span>
          </div>
        </div>

        <div className="product-info">
          <p className="card-category">
            {product.category} · {product.material}
          </p>
          <h1>{product.name}</h1>
          <WishButton product={product} />
          <div className="product-price-row">
            <p className="product-price">{formatMoney(price, product.currency)}</p>
            {rating ? (
              <p className="rating" aria-label={`${rating} out of 5 from ${reviews.length} reviews`}>
                <span aria-hidden="true">★★★★★</span> {rating} · {reviews.length} reviews
              </p>
            ) : null}
          </div>
          <p className={soldOut ? "detail-stock is-out" : "detail-stock"}>
            {soldOut ? "Sold out" : product.stock < 5 ? `Only ${product.stock} left` : "In stock"}
          </p>
          <p className="detail-description">{product.description}</p>

          {colours.length > 0 ? (
            <div className="option-group">
              <p className="label">Colour: {colour.name}</p>
              <div className="swatches">
                {colours.map((option, index) => (
                  <button
                    key={option.name}
                    type="button"
                    className={index === colourIndex ? "swatch is-on" : "swatch"}
                    style={{ background: option.hex }}
                    aria-pressed={index === colourIndex}
                    aria-label={option.name}
                    onClick={() => setColourIndex(index)}
                  />
                ))}
              </div>
            </div>
          ) : null}

          {sizes.length > 0 ? (
            <div className="option-group">
              <p className="label">Size</p>
              <div className="size-list">
                {sizes.map((option, index) => (
                  <button
                    key={option.name}
                    type="button"
                    className={index === sizeIndex ? "size-chip is-on" : "size-chip"}
                    aria-pressed={index === sizeIndex}
                    onClick={() => setSizeIndex(index)}
                  >
                    {option.name}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="buy">
            <div className="field field-quantity">
              <label className="label" htmlFor="quantity">
                Quantity
              </label>
              <input
                id="quantity"
                type="number"
                min={1}
                max={Math.max(1, product.stock)}
                value={quantity}
                disabled={soldOut}
                onChange={(event) => setQuantity(Math.max(1, Number(event.target.value) || 1))}
              />
            </div>
            <button
              type="button"
              className="btn btn-primary"
              disabled={soldOut}
              onClick={() => {
                add(product, { quantity, variant, unitPrice: price });
                setAdded(true);
              }}
            >
              {soldOut ? "Sold out" : `Add to cart · ${formatMoney(price)}`}
            </button>
            {added ? (
              <Link className="buy-link" to="/cart">
                In your cart. Go to cart
              </Link>
            ) : null}
          </div>

          <ul className="tags">
            {product.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        </div>
      </div>

      <section className="band band-tint product-extras reveal" aria-labelledby="extras-title">
        <h2 id="extras-title">The details</h2>
        <dl className="extras-grid">
          <div>
            <dt>Material</dt>
            <dd>{product.material ?? "See the notes above"}</dd>
          </div>
          <div>
            <dt>Category</dt>
            <dd>{product.category}</dd>
          </div>
          <div>
            <dt>Colours</dt>
            <dd>{product.colours?.length ? product.colours.map((colour) => colour.name).join(", ") : "One finish"}</dd>
          </div>
          <div>
            <dt>Sizes</dt>
            <dd>{product.sizes?.length ? product.sizes.map((size) => size.name).join(", ") : "One size"}</dd>
          </div>
          <div>
            <dt>Stock</dt>
            <dd>{product.stock > 0 ? `${product.stock} on the shelf` : "Sold out"}</dd>
          </div>
          <div>
            <dt>Shipping and repairs</dt>
            <dd>Ships within two days. Repairs free for life.</dd>
          </div>
        </dl>
      </section>

      {reviews.length > 0 ? (
        <section className="reviews" aria-labelledby="reviews-title">
          <h2 id="reviews-title">Reviews</h2>
          <ul>
            {reviews.map((review) => (
              <li key={`${review.author}-${review.date}`} className="review">
                <div className="review-head">
                  <p className="review-title">{review.title}</p>
                  <p className="review-stars" aria-label={`${review.rating} out of 5`}>
                    {"★".repeat(review.rating)}
                    <span className="review-dim">{"★".repeat(5 - review.rating)}</span>
                  </p>
                </div>
                <p className="review-body">{review.body}</p>
                <p className="review-meta">
                  {review.author} ·{" "}
                  {new Date(review.date).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
                </p>
              </li>
            ))}
          </ul>
          <p className="form-note">Reviews are sample text written for this demo catalogue.</p>
        </section>
      ) : null}

      {related.length > 0 ? (
        <section className="related" aria-labelledby="related-title">
          <h2 id="related-title">More in {product.category}</h2>
          <div className="grid">
            {related.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </section>
  );
}
