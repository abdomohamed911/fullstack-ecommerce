import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, type Order } from "../api/client";
import { CATALOGUE } from "../data/catalogue";
import { itemName, useDocTitle, useI18n } from "../i18n";

export function Orders() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { t, locale, money } = useI18n();
  useDocTitle("Orders");

  useEffect(() => {
    api
      .myOrders()
      .then((result) => setOrders(result.orders))
      .catch((cause: Error) => setError(cause.message || t("Your orders could not be loaded.")));
  }, [t]);

  if (error) {
    return (
      <section className="page-narrow">
        <h1>{t("Orders")}</h1>
        <p className="form-error" role="alert">
          {error}
        </p>
      </section>
    );
  }

  if (!orders) return <p className="notice">{t("Loading orders…")}</p>;

  if (orders.length === 0) {
    return (
      <section className="page-narrow">
        <h1>{t("Orders")}</h1>
        <p className="notice">{t("No orders yet.")}</p>
        <Link to="/">{t("Browse the catalogue")}</Link>
      </section>
    );
  }

  return (
    <section className="page">
      <h1>{t("Orders")}</h1>
      <ul className="orders">
        {orders.map((order) => (
          <li className="order" key={order.id}>
            <div className="order-head">
              <p className="order-id mono">{order.id}</p>
              <p className="status-chip">{order.status}</p>
              <p className="order-date">
                {new Date(order.createdAt).toLocaleString(locale === "ar" ? "ar-EG-u-nu-latn" : "en-GB")}
              </p>
            </div>
            <ul className="order-items">
              {order.items.map((item) => (
                <li key={item.productId}>
                  <span>
                    {itemName(CATALOGUE.find((entry) => entry.name === item.name)?.slug ?? "", locale, item.name)}
                    {[item.colour, item.size].filter(Boolean).length > 0
                      ? ` · ${[item.colour, item.size].filter(Boolean).join(" / ")}`
                      : ""}{" "}
                    × {item.quantity}
                  </span>
                  <span className="mono">{money(item.unitPrice * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <p className="order-total">
              <span>{t("Total")}</span>
              <span className="mono">{money(order.total)}</span>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
