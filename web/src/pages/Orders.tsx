import { useEffect, useState } from "react";
import { api, formatMoney, type Order } from "../api/client";

export function Orders() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .myOrders()
      .then((result) => setOrders(result.orders))
      .catch((cause: Error) => setError(cause.message));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!orders) return <p className="muted">Loading orders…</p>;
  if (orders.length === 0) return <p className="empty">No orders yet.</p>;

  return (
    <section>
      <h1>My orders</h1>
      <ul className="orders">
        {orders.map((order) => (
          <li key={order.id} className="order">
            <div>
              <code>{order.id}</code>
              <p className="muted">
                {new Date(order.createdAt).toLocaleString()} · {order.status}
              </p>
              <ul>
                {order.items.map((item) => (
                  <li key={item.productId}>
                    {item.quantity} × {item.name} at {formatMoney(item.unitPrice)}
                  </li>
                ))}
              </ul>
            </div>
            <p className="price">{formatMoney(order.total, order.currency)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
