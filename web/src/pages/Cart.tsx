import { Link, useNavigate } from "react-router-dom";
import { formatMoney } from "../api/client";
import { useCart } from "../context/CartContext";

export function Cart() {
  const { lines, total, setQuantity, remove } = useCart();
  const navigate = useNavigate();

  if (lines.length === 0) {
    return (
      <section>
        <h1>Cart</h1>
        <p className="empty">Your cart is empty.</p>
        <Link to="/">Browse the catalogue</Link>
      </section>
    );
  }

  return (
    <section>
      <h1>Cart</h1>
      <table className="table">
        <thead>
          <tr>
            <th>Item</th>
            <th>Price</th>
            <th>Quantity</th>
            <th>Subtotal</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {lines.map((line) => (
            <tr key={line.productId}>
              <td>
                <Link to={`/product/${line.slug}`}>{line.name}</Link>
              </td>
              <td>{formatMoney(line.unitPrice)}</td>
              <td>
                <input
                  type="number"
                  min={0}
                  value={line.quantity}
                  aria-label={`Quantity for ${line.name}`}
                  onChange={(event) => setQuantity(line.productId, Number(event.target.value) || 0)}
                />
              </td>
              <td>{formatMoney(line.unitPrice * line.quantity)}</td>
              <td>
                <button type="button" className="link" onClick={() => remove(line.productId)}>
                  Remove
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="cart-footer">
        <p className="price">Total {formatMoney(total)}</p>
        <button type="button" className="primary" onClick={() => navigate("/checkout")}>
          Checkout
        </button>
      </div>
    </section>
  );
}
