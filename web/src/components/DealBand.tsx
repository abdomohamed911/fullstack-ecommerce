import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { formatMoney, type Product } from "../api/client";
import { ArrowIcon } from "./icons";
import { ItemArt } from "./ItemArt";

function msUntilMidnight(): number {
  const now = new Date();
  const end = new Date(now);
  end.setHours(24, 0, 0, 0);
  return end.getTime() - now.getTime();
}

function splitDuration(ms: number): { hours: string; minutes: string; seconds: string } {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    hours: String(Math.floor(total / 3600)).padStart(2, "0"),
    minutes: String(Math.floor((total % 3600) / 60)).padStart(2, "0"),
    seconds: String(total % 60).padStart(2, "0"),
  };
}

export function DealBand({ items }: { items: Product[] }) {
  const [remaining, setRemaining] = useState(() => msUntilMidnight());

  useEffect(() => {
    const timer = window.setInterval(() => setRemaining(msUntilMidnight()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const clock = splitDuration(remaining);
  const deals = items.filter((item) => item.compareAtPrice && item.compareAtPrice > item.price).slice(0, 4);

  if (deals.length === 0) return null;

  return (
    <section className="deal-band reveal" id="deals" aria-labelledby="deals-title">
      <div className="deal-head">
        <div>
          <p className="deal-kicker">Today only</p>
          <h2 id="deals-title">Shelf offers</h2>
        </div>
        <div className="countdown" role="timer" aria-label="Time left on today's offers">
          <span className="countdown-cell">
            <span className="countdown-value mono">{clock.hours}</span>
            <span className="countdown-label">hrs</span>
          </span>
          <span className="countdown-cell">
            <span className="countdown-value mono">{clock.minutes}</span>
            <span className="countdown-label">min</span>
          </span>
          <span className="countdown-cell">
            <span className="countdown-value mono">{clock.seconds}</span>
            <span className="countdown-label">sec</span>
          </span>
        </div>
      </div>
      <ul className="deal-row">
        {deals.map((item) => {
          const was = item.compareAtPrice ?? item.price;
          const off = Math.round(((was - item.price) / was) * 100);
          return (
            <li className="deal-item" key={item._id}>
              <Link className="deal-art" to={`/product/${item.slug}`} aria-hidden="true" tabIndex={-1}>
                {item.art ? <ItemArt art={item.art} /> : null}
              </Link>
              <div className="deal-body">
                <p className="deal-off mono">-{off}%</p>
                <h3>
                  <Link to={`/product/${item.slug}`}>{item.name}</Link>
                </h3>
                <p className="deal-price mono">
                  {formatMoney(item.price, item.currency)}
                  <span className="price-was">{formatMoney(was, item.currency)}</span>
                </p>
              </div>
            </li>
          );
        })}
      </ul>
      <Link className="deal-more" to="/#shop">
        All offers <ArrowIcon size={16} />
      </Link>
    </section>
  );
}
