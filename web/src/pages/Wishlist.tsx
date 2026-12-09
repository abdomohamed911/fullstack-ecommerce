import { Link } from "react-router-dom";
import { formatMoney } from "../api/client";
import { ItemArt } from "../components/ItemArt";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

export function Wishlist() {
  const { items, remove, clear } = useWishlist();
  const { add } = useCart();

  if (items.length === 0) {
    return (
      <section className="page-narrow">
        <h1>Saved items</h1>
        <p className="notice">Nothing saved yet. Use Save on any item to keep it here.</p>
        <Link to="/">Browse the catalogue</Link>
      </section>
    );
  }

  return (
    <section className="page">
      <div className="section-head">
        <h1>Saved items</h1>
        <button type="button" className="btn btn-quiet" onClick={clear}>
          Clear all
        </button>
      </div>
      <ul className="wishlist">
        {items.map((item) => (
          <li className="wish-row" key={item._id}>
            <Link className="wish-art" to={`/product/${item.slug}`} tabIndex={-1} aria-hidden="true">
              {item.art ? <ItemArt art={item.art} /> : <img src={item.imageUrl} alt="" loading="lazy" />}
            </Link>
            <div className="wish-body">
              <p className="card-category">{item.category}</p>
              <h2 className="wish-name">
                <Link to={`/product/${item.slug}`}>{item.name}</Link>
              </h2>
              <p className="mono">{formatMoney(item.price, item.currency)}</p>
            </div>
            <div className="wish-actions">
              <button
                type="button"
                className="btn btn-primary"
                disabled={item.stock <= 0}
                onClick={() => add(item)}
              >
                {item.stock <= 0 ? "Sold out" : "Add to cart"}
              </button>
              <button type="button" className="btn btn-quiet" onClick={() => remove(item._id)}>
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
