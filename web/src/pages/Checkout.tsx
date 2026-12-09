import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, formatMoney, type Order, type ShippingAddress } from "../api/client";
import { useCart } from "../context/CartContext";

const emptyAddress: ShippingAddress = { line1: "", city: "", country: "", postalCode: "" };

export function Checkout() {
  const { lines, total, clear } = useCart();
  const navigate = useNavigate();
  const [address, setAddress] = useState<ShippingAddress>(emptyAddress);
  const [error, setError] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);

  if (order) {
    return (
      <section>
        <h1>Order placed</h1>
        <p>
          Order <code>{order.id}</code> for {formatMoney(order.total, order.currency)} is {order.status}.
        </p>
        <Link to="/orders">See my orders</Link>
      </section>
    );
  }

  if (lines.length === 0) {
    return (
      <section>
        <h1>Checkout</h1>
        <p className="empty">There is nothing to check out.</p>
        <Link to="/">Browse the catalogue</Link>
      </section>
    );
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPlacing(true);
    setError(null);
    try {
      const result = await api.createOrder(
        lines.map((line) => ({ productId: line.productId, quantity: line.quantity })),
        address,
      );
      setOrder(result.order);
      clear();
    } catch (cause) {
      setError((cause as Error).message);
    } finally {
      setPlacing(false);
    }
  }

  return (
    <section>
      <h1>Checkout</h1>
      <p className="muted">Total {formatMoney(total)} for {lines.length} item(s).</p>
      <form className="form" onSubmit={submit}>
        <label className="field">
          <span>Address</span>
          <input
            required
            value={address.line1}
            onChange={(event) => setAddress({ ...address, line1: event.target.value })}
          />
        </label>
        <label className="field">
          <span>City</span>
          <input
            required
            value={address.city}
            onChange={(event) => setAddress({ ...address, city: event.target.value })}
          />
        </label>
        <label className="field">
          <span>Country</span>
          <input
            required
            value={address.country}
            onChange={(event) => setAddress({ ...address, country: event.target.value })}
          />
        </label>
        <label className="field">
          <span>Postal code</span>
          <input
            required
            value={address.postalCode}
            onChange={(event) => setAddress({ ...address, postalCode: event.target.value })}
          />
        </label>
        {error ? <p className="error">{error}</p> : null}
        <div className="buy">
          <button type="submit" className="primary" disabled={placing}>
            {placing ? "Placing order…" : "Place order"}
          </button>
          <button type="button" className="link" onClick={() => navigate("/cart")}>
            Back to cart
          </button>
        </div>
      </form>
    </section>
  );
}
