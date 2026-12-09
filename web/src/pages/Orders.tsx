import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, formatMoney, type Order } from "../api/client";

export function Orders() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .myOrders()
      .then((result) => setOrders(result.orders))
      .catch((cause: Error) => setError(cause.message || "Your orders could not be loaded."));
  }, []);

  if (error) {
    return (
      <section className="page-narrow">
        <h1>Orders</h1>
        <p className="form-error" role="alert">
          {error}
        </p>
      </section>
    );
  }

  if (!orders) return <p className="notice">Loading orders…</p>;

  if (orders.length === 0) {
    return (
      <section className="page-narrow">
        <h1>Orders</h1>
        <p className="notice">No orders yet.</p>
        <Link to="/">Browse the catalogue</Link>
      </section>
    );
  }

  return (
    <section className="page">
      <h1>Orders</h1>
      <ul className="orders">
        {orders.map((order) => (
          <li className="order" key={order.id}>
            <div className="order-head">
              <p className="order-id mono">{order.id}</p>
              <p className="status-chip">{order.status}</p>
              <p className="order-date">{new Date(order.createdAt).toLocaleString()}</p>
            </div>
            <ul className="order-items">
              {order.items.map((item) => (
                <li key={item.productId}>
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <span className="mono">{formatMoney(item.unitPrice * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <p className="order-total">
              <span>Total</span>
              <span className="mono">{formatMoney(order.total, order.currency)}</span>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
