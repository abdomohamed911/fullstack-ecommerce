import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, formatMoney, type Product } from "../api/client";
import { ItemArt } from "../components/ItemArt";
import { ProductCard } from "../components/ProductCard";
import { ProductStage } from "../components/three/ProductStage";
import { PaymentMarks, ReturnIcon, ShieldIcon, TruckIcon } from "../components/icons";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

function deliveryWindow(postcode: string): string {
  const start = new Date();
  start.setDate(start.getDate() + 2);
  const end = new Date(start);
  end.setDate(end.getDate() + 2);
  const format = (date: Date) =>
    date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  return `${format(start)} to ${format(end)} for ${postcode}`;
}

export function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [colourIndex, setColourIndex] = useState(0);
  const [sizeIndex, setSizeIndex] = useState(0);
  const [view, setView] = useState<"3d" | "drawing">("3d");
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const [postcode, setPostcode] = useState("");
  const [delivery, setDelivery] = useState<string | null>(null);
  const [deliveryError, setDeliveryError] = useState<string | null>(null);
  const [showSticky, setShowSticky] = useState(false);
  const buyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!slug) return;
    setProduct(null);
    setError(null);
    setAdded(false);
    setQuantity(1);
    setColourIndex(0);
    setSizeIndex(0);
    setDelivery(null);
    setPostcode("");
    api
      .getProduct(slug)
      .then((result) => {
        setProduct(result.product);
        const defaultSize = result.product.sizes?.findIndex((size) => size.priceDelta === 0) ?? -1;
        if (defaultSize > 0) setSizeIndex(defaultSize);
        return api.listProducts({ category: result.product.category, limit: 4 });
      })
      .then((list) => setRelated(list.items.filter((item) => item.slug !== slug).slice(0, 4)))
      .catch((cause: Error) => setError(cause.message || "That item could not be loaded."));
  }, [slug]);

  useEffect(() => {
    const node = buyRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) setShowSticky(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0.1 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [product]);

  const colours = product?.colours ?? [];
  const sizes = product?.sizes ?? [];
  const reviews = product?.reviews ?? [];
  const colour = colours[colourIndex] ?? colours[0];
  const size = sizes[sizeIndex];

  const price = useMemo(() => {
    if (!product) return 0;
    return Math.max(0, product.price + (size?.priceDelta ?? 0));
  }, [product, size]);

  const rating = reviews.length
    ? Math.round((reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length) * 10) / 10
    : 4;

  const breakdown = [5, 4, 3, 2, 1].map((star) => {
    const count = reviews.filter((review) => review.rating === star).length;
    return { star, count, share: reviews.length ? Math.round((count / reviews.length) * 100) : 0 };
  });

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
  const was = product.compareAtPrice && product.compareAtPrice > product.price ? product.compareAtPrice : null;
  const variantLabel = [colour?.name, size?.name].filter(Boolean).join(" / ");
  const saved = has(product._id);

  function addToCart() {
    if (!product) return;
    add(product, { quantity, variant: variantLabel, unitPrice: price });
    setAdded(true);
  }

  function checkDelivery(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = postcode.trim();
    if (!/^[A-Za-z0-9 -]{3,8}$/.test(trimmed)) {
      setDeliveryError("Enter a postcode of 3 to 8 characters.");
      setDelivery(null);
      return;
    }
    setDeliveryError(null);
    setDelivery(deliveryWindow(trimmed.toUpperCase()));
  }

  return (
    <section className="page product-page">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Catalogue</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/?category=${product.category}#shop`}>{product.category}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{product.name}</span>
      </nav>

      <div className="product-grid">
        <div className="product-media">
          <div className="stage">
            {view === "3d" && product.art ? (
              <ProductStage art={product.art} colour={colour?.hex ?? "#26262a"} spin={0.12} interactive />
            ) : product.art ? (
              <ItemArt art={product.art} />
            ) : (
              <img src={product.imageUrl} alt={product.name} />
            )}
            {was ? <span className="stage-flag mono">-{Math.round(((was - product.price) / was) * 100)}%</span> : null}
          </div>
          <div className="view-switch">
            <button
              type="button"
              className={view === "3d" ? "chip is-on" : "chip"}
              onClick={() => setView("3d")}
              aria-pressed={view === "3d"}
            >
              3D view
            </button>
            <button
              type="button"
              className={view === "drawing" ? "chip is-on" : "chip"}
              onClick={() => setView("drawing")}
              aria-pressed={view === "drawing"}
            >
              Drawing
            </button>
            <span className="stage-hint">Drag to turn it</span>
          </div>
        </div>

        <div className="product-info">
          <p className="product-brand">
            {product.category} · {product.material ?? "Halden"}
          </p>
          <h1>{product.name}</h1>

          <div className="product-rating-row">
            <span className="stars" aria-hidden="true">
              {"★★★★★".slice(0, Math.round(rating))}
              <span className="stars-dim">{"★★★★★".slice(Math.round(rating))}</span>
            </span>
            <span className="rating-text">
              {rating.toFixed(1)} · {reviews.length} reviews
            </span>
            <a className="rating-jump" href="#reviews">
              Read them
            </a>
          </div>

          <div className="product-price-row">
            <p className="product-price mono">{formatMoney(price, product.currency)}</p>
            {was ? <p className="price-was price-was-lg">{formatMoney(was, product.currency)}</p> : null}
            {was ? (
              <p className="price-save mono">
                Save {formatMoney(was - product.price, product.currency)}
              </p>
            ) : null}
          </div>
          <p className={soldOut ? "stock-line is-out" : "stock-line"}>
            {soldOut ? "Sold out" : product.stock < 5 ? `Only ${product.stock} left` : "In stock, ships in two days"}
          </p>

          <p className="detail-description">{product.description}</p>

          {colours.length > 0 ? (
            <div className="option-group">
              <p className="label">Colour: {colour?.name}</p>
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
              <div className="option-head">
                <p className="label">Size</p>
                <details className="size-guide">
                  <summary>Size guide</summary>
                  <div className="size-guide-scroll">
                  <table>
                    <caption>Measurements written for this demo catalogue</caption>
                    <thead>
                      <tr>
                        <th scope="col">Size</th>
                        <th scope="col">Across</th>
                        <th scope="col">Depth</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sizes.map((option, index) => (
                        <tr key={option.name}>
                          <th scope="row">{option.name}</th>
                          <td>{8 + index * 2} in</td>
                          <td>{2 + index} in</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  </div>
                </details>
              </div>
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
                    {option.priceDelta !== 0 ? (
                      <span className="size-delta mono">
                        {option.priceDelta > 0 ? "+" : "−"}
                        {formatMoney(Math.abs(option.priceDelta), product.currency)}
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="buy" ref={buyRef}>
            <div className="qty-stepper">
              <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label="Decrease quantity">
                −
              </button>
              <input
                id="quantity"
                type="number"
                min={1}
                max={Math.max(1, product.stock)}
                value={quantity}
                onChange={(event) => setQuantity(Math.max(1, Number(event.target.value) || 1))}
                aria-label="Quantity"
              />
              <button type="button" onClick={() => setQuantity((value) => Math.min(product.stock || 99, value + 1))} aria-label="Increase quantity">
                +
              </button>
            </div>
            <button type="button" className="btn btn-primary btn-lg buy-add" disabled={soldOut} onClick={addToCart}>
              {soldOut ? "Sold out" : `Add to cart · ${formatMoney(price, product.currency)}`}
            </button>
            <button
              type="button"
              className={saved ? "btn buy-save is-on" : "btn buy-save"}
              aria-pressed={saved}
              onClick={() => toggle(product)}
            >
              {saved ? "Saved" : "Save"}
            </button>
          </div>
          {added ? (
            <p className="added-note" role="status">
              Added to your cart. <Link to="/cart">Go to cart</Link>
            </p>
          ) : null}

          <div className="delivery-box">
            <TruckIcon />
            <div>
              <p className="delivery-title">Delivery estimate</p>
              <form className="postcode-form" onSubmit={checkDelivery}>
                <label className="sr-only" htmlFor="postcode">
                  Postcode
                </label>
                <input
                  id="postcode"
                  placeholder="Your postcode"
                  value={postcode}
                  onChange={(event) => setPostcode(event.target.value)}
                />
                <button type="submit" className="btn btn-quiet">
                  Check
                </button>
              </form>
              {delivery ? (
                <p className="delivery-result" role="status">
                  Arrives {delivery}. Free over $75.
                </p>
              ) : null}
              {deliveryError ? (
                <p className="form-error" role="alert">
                  {deliveryError}
                </p>
              ) : null}
            </div>
          </div>

          <div className="trust-row">
            <span>
              <ReturnIcon size={18} /> 30-day returns
            </span>
            <span>
              <ShieldIcon size={18} /> Repairs for life
            </span>
            <span>
              <TruckIcon size={18} /> Ships in 2 days
            </span>
          </div>

          <PaymentMarks />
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
            <dd>{colours.length ? colours.map((entry) => entry.name).join(", ") : "One finish"}</dd>
          </div>
          <div>
            <dt>Sizes</dt>
            <dd>{sizes.length ? sizes.map((entry) => entry.name).join(", ") : "One size"}</dd>
          </div>
          <div>
            <dt>Stock</dt>
            <dd>{soldOut ? "Sold out" : `${product.stock} on the shelf`}</dd>
          </div>
          <div>
            <dt>Shipping and repairs</dt>
            <dd>Ships within two days. Repairs free for life.</dd>
          </div>
        </dl>
      </section>

      {reviews.length > 0 ? (
        <section className="reviews reveal" id="reviews" aria-labelledby="reviews-title">
          <div className="section-head">
            <h2 id="reviews-title">Reviews</h2>
            <p className="section-note">Sample reviews written for the demo catalogue</p>
          </div>

          <div className="review-summary">
            <div className="review-score">
              <p className="review-score-value mono">{rating.toFixed(1)}</p>
              <span className="stars" aria-hidden="true">
                {"★★★★★".slice(0, Math.round(rating))}
                <span className="stars-dim">{"★★★★★".slice(Math.round(rating))}</span>
              </span>
              <p className="review-score-count">{reviews.length} reviews</p>
            </div>
            <ul className="review-bars">
              {breakdown.map((row) => (
                <li key={row.star}>
                  <span className="review-bar-label mono">{row.star}★</span>
                  <span className="review-bar">
                    <span style={{ width: `${row.share}%` }} />
                  </span>
                  <span className="review-bar-count mono">{row.count}</span>
                </li>
              ))}
            </ul>
          </div>

          <ul className="review-list">
            {reviews.map((review) => (
              <li className="review" key={`${review.author}-${review.title}`}>
                <div className="review-head">
                  <p className="review-title">{review.title}</p>
                  <p className="review-stars" aria-label={`${review.rating} out of 5`}>
                    {"★".repeat(review.rating)}
                    <span className="review-dim">{"★".repeat(5 - review.rating)}</span>
                  </p>
                </div>
                <p className="review-body">{review.body}</p>
                <div className="review-photos" aria-label="Photos from buyers, drawn from the catalogue art">
                  {product.art ? (
                    <>
                      <span className="review-photo" aria-hidden="true">
                        <ItemArt art={product.art} />
                      </span>
                      <span className="review-photo" aria-hidden="true">
                        <ItemArt art={product.art} />
                      </span>
                    </>
                  ) : null}
                </div>
                <p className="review-meta">
                  {review.author} · {review.date}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {related.length > 0 ? (
        <section className="related reveal" aria-labelledby="related-title">
          <div className="section-head">
            <h2 id="related-title">More in {product.category}</h2>
            <Link className="section-link" to={`/?category=${product.category}#shop`}>
              Shop the shelf
            </Link>
          </div>
          <div className="grid">
            {related.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      ) : null}

      <div className={showSticky ? "sticky-buy is-on" : "sticky-buy"}>
        <div className="sticky-buy-info">
          <p className="sticky-buy-name">{product.name}</p>
          <p className="sticky-buy-price mono">{formatMoney(price, product.currency)}</p>
        </div>
        <button type="button" className="btn btn-primary" disabled={soldOut} onClick={addToCart}>
          {soldOut ? "Sold out" : "Add to cart"}
        </button>
      </div>
    </section>
  );
}
