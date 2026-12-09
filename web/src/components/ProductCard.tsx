import { Link } from "react-router-dom";
import { formatMoney, type Product } from "../api/client";
import { useCart } from "../context/CartContext";
import { ItemArt } from "./ItemArt";
import { WishButton } from "./WishButton";

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();
  const soldOut = product.stock <= 0;

  return (
    <article className="card">
      <Link className="card-art" to={`/product/${product.slug}`} tabIndex={-1} aria-hidden="true">
        {product.art ? <ItemArt art={product.art} /> : <img src={product.imageUrl} alt="" loading="lazy" />}
      </Link>
      <WishButton product={product} compact />
      <div className="card-body">
        <p className="card-category">{product.category}</p>
        <h3 className="card-name">
          <Link to={`/product/${product.slug}`}>{product.name}</Link>
        </h3>
        <p className="card-price">{formatMoney(product.price, product.currency)}</p>
        {soldOut ? (
          <p className="card-stock">Sold out</p>
        ) : (
          <p className="card-stock">{product.stock < 5 ? `Only ${product.stock} left` : "In stock"}</p>
        )}
        <button
          type="button"
          className="btn btn-primary card-add"
          disabled={soldOut}
          onClick={() => add(product)}
        >
          {soldOut ? "Sold out" : "Add to cart"}
          <span className="sr-only">: {product.name}</span>
        </button>
      </div>
    </article>
  );
}
