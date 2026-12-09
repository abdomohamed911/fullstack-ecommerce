import { useRef } from "react";
import { Link } from "react-router-dom";
import type { Product } from "../api/client";
import { ArrowIcon } from "./icons";
import { ProductCard } from "./ProductCard";

interface Props {
  title: string;
  items: Product[];
  href?: string;
  linkLabel?: string;
}

export function ProductCarousel({ title, items, href = "/#shop", linkLabel = "See all" }: Props) {
  const trackRef = useRef<HTMLDivElement | null>(null);

  function scrollBy(direction: 1 | -1) {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * Math.max(240, track.clientWidth * 0.8), behavior: "smooth" });
  }

  if (items.length === 0) return null;

  return (
    <section className="rail reveal" aria-labelledby={`rail-${title.replace(/\s+/g, "-").toLowerCase()}`}>
      <div className="section-head">
        <h2 id={`rail-${title.replace(/\s+/g, "-").toLowerCase()}`}>{title}</h2>
        <div className="rail-actions">
          <Link className="section-link" to={href}>
            {linkLabel}
          </Link>
          <div className="rail-buttons">
            <button type="button" className="rail-arrow" onClick={() => scrollBy(-1)} aria-label={`Scroll ${title} left`}>
              <ArrowIcon direction="left" size={16} />
            </button>
            <button type="button" className="rail-arrow" onClick={() => scrollBy(1)} aria-label={`Scroll ${title} right`}>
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
