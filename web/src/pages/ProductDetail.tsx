import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, formatMoney, type Product } from "../api/client";
import { useCart } from "../context/CartContext";

export function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { add } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setProduct(null);
    setError(null);
    api
      .getProduct(slug)
      .then((result) => setProduct(result.product))
      .catch((cause: Error) => setError(cause.message));
  }, [slug]);

  if (error) {
    return (
      <section>
        <p className="error">{error}</p>
        <Link to="/">Back to the catalogue</Link>
      </section>
    );
  }

  if (!product) return <p className="muted">Loading…</p>;

  return (
    <section className="detail">
      <img className="detail-image" src={product.imageUrl} alt={product.name} />
      <div>
        <p className="card-category">
          {product.category} · {product.brand}
        </p>
        <h1>{product.name}</h1>
        <p className="price">{formatMoney(product.price, product.currency)}</p>
        <p className="muted">
          {product.rating.toFixed(1)} ★ · {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
        </p>
        <p>{product.description}</p>
        <ul className="tags">
          {product.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
        <div className="buy">
          <label className="field inline">
            <span>Quantity</span>
            <input
              type="number"
              min={1}
              max={Math.max(1, product.stock)}
              value={quantity}
              onChange={(event) => setQuantity(Math.max(1, Number(event.target.value) || 1))}
            />
          </label>
          <button
            type="button"
            className="primary"
            disabled={product.stock <= 0}
            onClick={() => {
              add(product, quantity);
              setAdded(true);
            }}
          >
            Add to cart
          </button>
          {added ? <Link to="/cart">Go to cart</Link> : null}
        </div>
      </div>
    </section>
  );
}
