import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, formatMoney, type Product } from "../api/client";
import { ItemArt } from "../components/ItemArt";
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
    setAdded(false);
    setQuantity(1);
    api
      .getProduct(slug)
      .then((result) => setProduct(result.product))
      .catch((cause: Error) => setError(cause.message || "That item could not be loaded."));
  }, [slug]);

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

  return (
    <section className="detail">
      <div className="detail-art">
        {product.art ? <ItemArt art={product.art} /> : <img src={product.imageUrl} alt={product.name} />}
      </div>
      <div className="detail-body">
        <p className="card-category">{product.category}</p>
        <h1>{product.name}</h1>
        <p className="detail-price">{formatMoney(product.price, product.currency)}</p>
        <p className={soldOut ? "detail-stock is-out" : "detail-stock"}>
          {soldOut ? "Sold out" : product.stock < 5 ? `Only ${product.stock} left` : "In stock"}
        </p>
        <p className="detail-description">{product.description}</p>
        <ul className="tags">
          {product.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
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
              add(product, quantity);
              setAdded(true);
            }}
          >
            {soldOut ? "Sold out" : "Add to cart"}
          </button>
          {added ? (
            <Link className="buy-link" to="/cart">
              In your cart. Go to cart
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}
