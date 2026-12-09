import { useRef } from "react";
import { Link } from "react-router-dom";
import type { Product } from "../api/client";
import { useI18n } from "../i18n";
import { ArrowIcon } from "./icons";
import { ProductCard } from "./ProductCard";

interface Props {
  title: string;
  items: Product[];
  href?: string;
  linkLabel?: string;
}

export function ProductCarousel({ title, items, href = "/#shop", linkLabel }: Props) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const { t, dir } = useI18n();
  const id = `rail-${title.replace(/\s+/g, "-").toLowerCase()}`;

  function scrollBy(direction: 1 | -1) {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * Math.max(240, track.clientWidth * 0.8), behavior: "smooth" });
  }

  if (items.length === 0) return null;

  return (
    <section className="rail reveal" aria-labelledby={id}>
      <div className="section-head">
        <h2 id={id}>{t(title)}</h2>
        <div className="rail-actions">
          <Link className="section-link" to={href}>
            {t(linkLabel ?? "See all")}
          </Link>
          <div className="rail-buttons">
            <button
              type="button"
              className="rail-arrow"
              onClick={() => scrollBy(dir === "rtl" ? 1 : -1)}
              aria-label={t("Scroll {title} left", { title: t(title) })}
            >
              <ArrowIcon direction="left" size={16} />
            </button>
            <button
              type="button"
              className="rail-arrow"
              onClick={() => scrollBy(dir === "rtl" ? -1 : 1)}
              aria-label={t("Scroll {title} right", { title: t(title) })}
            >
              <ArrowIcon size={16} />
            </button>
          </div>
        </div>
      </div>
      <div className="rail-track" ref={trackRef}>
        {items.map((item) => (
          <div className="rail-item" key={item._id}>
            <ProductCard product={item} />
          </div>
        ))}
      </div>
    </section>
  );
}
