import { Link, useNavigate } from "react-router-dom";
import { formatMoney } from "../api/client";
import { useCart } from "../context/CartContext";

export function Cart() {
  const { lines, total, setQuantity, remove, keyFor } = useCart();
  const navigate = useNavigate();

  if (lines.length === 0) {
    return (
      <section className="page-narrow">
        <h1>Cart</h1>
        <p className="notice">Your cart is empty.</p>
        <Link to="/">Browse the catalogue</Link>
      </section>
    );
  }

  return (
    <section className="page">
      <h1>Cart</h1>
      <ul className="cart-list">
        {lines.map((line) => {
          const key = keyFor(line);
          return (
            <li className="cart-row" key={key}>
              <div className="cart-item">
                <Link to={`/product/${line.slug}`}>{line.name}</Link>
                <p className="cart-meta">
                  {line.variant ? `${line.variant} · ` : ""}
                  {formatMoney(line.unitPrice)} each
                </p>
              </div>
              <div className="cart-qty">
                <label className="label" htmlFor={`qty-${key}`}>
                  Quantity
                </label>
                <input
                  id={`qty-${key}`}
                  type="number"
                  min={0}
                  value={line.quantity}
                  onChange={(event) => setQuantity(key, Number(event.target.value) || 0)}
                />
              </div>
              <p className="cart-line-total">{formatMoney(line.unitPrice * line.quantity)}</p>
              <button type="button" className="btn btn-quiet" onClick={() => remove(key)}>
                Remove
                <span className="sr-only"> {line.name}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="cart-summary">
        <div>
          <p className="cart-summary-label">Subtotal</p>
          <p className="cart-total">{formatMoney(total)}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => navigate("/checkout")}>
          Continue to checkout
        </button>
      </div>
    </section>
  );
}
