import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { formatMoney, type Product } from "../api/client";
import { ArrowIcon } from "./icons";
import { ItemArt } from "./ItemArt";

interface Slide {
  kicker: string;
  title: string;
  subline: string;
  cta: string;
  to: string;
  badge: string;
  tone: string;
  product?: Product;
}

const FALLBACK_SLIDES: Slide[] = [
  {
    kicker: "Winter shelf",
    title: "Up to 30% off cast iron",
    subline: "One-piece skillets, seasoned before they leave the bench.",
    cta: "Shop the skillet",
    to: "/product/no-4-cast-iron-skillet",
    badge: "Save $16",
    tone: "#e9dcc4",
  },
];

export function HeroCarousel({ hero }: { hero: Product | null }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const timer = useRef<number | null>(null);

  const slides: Slide[] = hero
    ? [
        {
          kicker: "Winter shelf · bestseller",
          title: "The pan you keep for twenty years",
          subline: "Cast in one piece, seasoned with flaxseed oil, oven safe to 260°C. Free repairs for life.",
          cta: "Shop the No. 4 skillet",
          to: `/product/${hero.slug}`,
          badge: "Save 19%",
          tone: "#e9dcc4",
          product: hero,
        },
        {
          kicker: "New this month",
          title: "Stoneware that holds the heat",
          subline: "A pour-over set thrown in small batches, with a carafe that keeps coffee hot for the second cup.",
          cta: "See the pour-over set",
          to: "/product/stoneware-pour-over-set",
          badge: "New in",
          tone: "#dfe3d6",
        },
        {
          kicker: "Made to be mended",
          title: "Waxed canvas, built for weather",
          subline: "Bags and duffels in 18oz canvas with bridle leather straps. Repaired free, for as long as you own it.",
          cta: "Shop bags",
          to: "/?category=Bags#shop",
          badge: "Free repairs",
          tone: "#e3d8cd",
        },
      ]
    : FALLBACK_SLIDES;

  useEffect(() => {
    if (paused) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    timer.current = window.setInterval(() => setIndex((current) => (current + 1) % slides.length), 7000);
    return () => {
      if (timer.current) window.clearInterval(timer.current);
    };
  }, [paused, slides.length]);

  function go(step: number) {
    setIndex((current) => (current + step + slides.length) % slides.length);
  }

  const slide = slides[index];

  return (
    <section
      className="hero-carousel"
      aria-roledescription="carousel"
      aria-label="Featured offers"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="hero-slide" style={{ background: slide.tone }}>
        <div className="hero-slide-copy">
          <p className="hero-kicker">{slide.kicker}</p>
          <h1 className="hero-title">{slide.title}</h1>
          <p className="hero-subline">{slide.subline}</p>
          <div className="hero-cta-row">
            <Link className="btn btn-primary btn-lg" to={slide.to}>
              {slide.cta}
            </Link>
            <Link className="btn btn-quiet btn-lg" to="/#shop">
              Browse everything
            </Link>
          </div>
          <p className="hero-offer-badge">{slide.badge}</p>
        </div>
        <div className="hero-slide-art">
          {slide.product?.art ? <ItemArt art={slide.product.art} /> : <ItemArt art="duffel" />}
          {slide.product ? (
            <p className="hero-art-price mono">
              {formatMoney(slide.product.price, slide.product.currency)}
              {slide.product.compareAtPrice ? (
                <span className="price-was">{formatMoney(slide.product.compareAtPrice, slide.product.currency)}</span>
              ) : null}
            </p>
          ) : null}
        </div>
      </div>

      <button type="button" className="hero-arrow is-left" onClick={() => go(-1)} aria-label="Previous slide">
        <ArrowIcon direction="left" />
      </button>
      <button type="button" className="hero-arrow is-right" onClick={() => go(1)} aria-label="Next slide">
        <ArrowIcon />
      </button>

      <div className="hero-dots" role="tablist" aria-label="Choose a slide">
        {slides.map((entry, dotIndex) => (
          <button
            key={entry.title}
            type="button"
            role="tab"
            aria-selected={dotIndex === index}
            aria-label={`Slide ${dotIndex + 1}: ${entry.kicker}`}
            className={dotIndex === index ? "hero-dot is-on" : "hero-dot"}
            onClick={() => setIndex(dotIndex)}
          />
        ))}
      </div>
    </section>
  );
}
