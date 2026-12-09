import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { IS_DEMO, api, formatMoney, type Order, type ShippingAddress } from "../api/client";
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
      <section className="page-narrow">
        <h1>Order placed</h1>
        <p className="notice">
          Order <span className="mono">{order.id}</span> for {formatMoney(order.total, order.currency)} is{" "}
          {order.status}.
        </p>
        <Link to="/orders">See your orders</Link>
      </section>
    );
  }

  if (lines.length === 0) {
    return (
      <section className="page-narrow">
        <h1>Checkout</h1>
        <p className="notice">There is nothing to check out.</p>
        <Link to="/">Browse the catalogue</Link>
      </section>
    );
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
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
      setError((cause as Error).message || "The order could not be placed.");
    } finally {
      setPlacing(false);
    }
  }

  return (
    <section className="page">
      <h1>Checkout</h1>
      <div className="checkout">
        <form className="form" onSubmit={submit} noValidate={false}>
          <fieldset className="fieldset">
            <legend>Delivery address</legend>
            <div className="field">
              <label className="label" htmlFor="line1">
                Street address
              </label>
              <input
                id="line1"
                required
                autoComplete="address-line1"
                value={address.line1}
                onChange={(event) => setAddress({ ...address, line1: event.target.value })}
              />
            </div>
            <div className="field">
              <label className="label" htmlFor="city">
                City
              </label>
              <input
                id="city"
                required
                autoComplete="address-level2"
                value={address.city}
                onChange={(event) => setAddress({ ...address, city: event.target.value })}
              />
            </div>
            <div className="field-row">
              <div className="field">
                <label className="label" htmlFor="country">
                  Country
                </label>
                <input
                  id="country"
                  required
                  autoComplete="country-name"
                  value={address.country}
                  onChange={(event) => setAddress({ ...address, country: event.target.value })}
                />
              </div>
              <div className="field">
                <label className="label" htmlFor="postalCode">
                  Postal code
                </label>
                <input
                  id="postalCode"
                  required
                  autoComplete="postal-code"
                  value={address.postalCode}
                  onChange={(event) => setAddress({ ...address, postalCode: event.target.value })}
                />
              </div>
            </div>
          </fieldset>

          {error ? (
            <p className="form-error" role="alert">
              {error}
            </p>
          ) : null}

          <div className="buy">
            <button type="submit" className="btn btn-primary" disabled={placing}>
              {placing ? "Placing order…" : "Place order"}
            </button>
            <button type="button" className="btn btn-quiet" onClick={() => navigate("/cart")}>
              Back to cart
            </button>
          </div>
          {IS_DEMO ? (
            <p className="form-note">
              Demo build: no payment is taken and the order exists only in this browser tab.
            </p>
          ) : null}
        </form>

        <aside className="summary" aria-label="Order summary">
          <h2 className="summary-title">Order summary</h2>
          <ul className="summary-items">
            {lines.map((line) => (
              <li key={line.productId}>
                <span>
                  {line.name} × {line.quantity}
                </span>
                <span className="mono">{formatMoney(line.unitPrice * line.quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="summary-total">
            <span>Total</span>
            <span className="mono">{formatMoney(total)}</span>
          </p>
        </aside>
      </div>
    </section>
  );
}
