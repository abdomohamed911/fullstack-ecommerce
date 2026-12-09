import { Link } from "react-router-dom";
import { formatMoney, type Product } from "../api/client";
import { useCart } from "../context/CartContext";

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();
  const outOfStock = product.stock <= 0;

  return (
    <article className="card">
      <Link to={`/product/${product.slug}`} className="card-image">
        <img src={product.imageUrl} alt={product.name} loading="lazy" />
      </Link>
      <div className="card-body">
        <p className="card-category">
          {product.category} · {product.brand}
        </p>
        <h3>
          <Link to={`/product/${product.slug}`}>{product.name}</Link>
        </h3>
        <p className="card-meta">
          {formatMoney(product.price, product.currency)} · {product.rating.toFixed(1)} ★
        </p>
        <button
          type="button"
          className="primary"
          disabled={outOfStock}
          onClick={() => add(product)}
        >
          {outOfStock ? "Out of stock" : "Add to cart"}
        </button>
      </div>
    </article>
  );
}
