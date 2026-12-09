import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import type { Product } from "../api/client";
import { useI18n } from "../i18n";
import { ArrowIcon } from "./icons";
import { ItemArt } from "./ItemArt";
import { ProductStage } from "./three/ProductStage";

interface Slide {
  kicker: string;
  title: string;
  subline: string;
  cta: string;
  to: string;
  badge: string;
  tone: string;
  slug?: string;
}

export function HeroCarousel({ hero, catalogue = [] }: { hero: Product | null; catalogue?: Product[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const timer = useRef<number | null>(null);
  const { t, money } = useI18n();
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 900px)");
    const sync = () => setCompact(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  const slides: Slide[] = hero
    ? [
        {
          kicker: t("Winter shelf · bestseller"),
          title: t("The pan you keep for twenty years"),
          subline: t("Cast in one piece, seasoned with flaxseed oil, oven safe to 260°C. Free repairs for life."),
          cta: t("Shop the No. 4 skillet"),
          to: `/product/${hero.slug}`,
          badge: t("Save 19%"),
          tone: "#e9dcc4",
          slug: hero.slug,
        },
        {
          kicker: t("New this month"),
          title: t("Stoneware that holds the heat"),
          subline: t(
            "A pour-over set thrown in small batches, with a carafe that keeps coffee hot for the second cup.",
          ),
          cta: t("See the pour-over set"),
          to: "/product/stoneware-pour-over-set",
          slug: "stoneware-pour-over-set",
          badge: t("New in"),
          tone: "#dfe3d6",
        },
        {
          kicker: t("Made to be mended"),
          title: t("Waxed canvas, built for weather"),
          subline: t(
            "Bags and duffels in 18oz canvas with bridle leather straps. Repaired free, for as long as you own it.",
          ),
          cta: t("Shop bags"),
          to: "/shelf/Bags",
          slug: "waxed-canvas-tote",
          badge: t("Free repairs"),
          tone: "#e3d8cd",
        },
      ]
    : [
        {
          kicker: t("Winter shelf"),
          title: t("Up to 30% off cast iron"),
          subline: t("One-piece skillets, seasoned before they leave the bench."),
          cta: t("Shop the skillet"),
          to: "/product/no-4-cast-iron-skillet",
          badge: t("Save $16"),
          tone: "#e9dcc4",
        },
      ];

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

  const slide = slides[index % slides.length];
  const bySlug = new Map(catalogue.map((item) => [item.slug, item]));
  const piece = slide.slug ? (slide.slug === hero?.slug ? hero : bySlug.get(slide.slug)) ?? null : null;

  return (
    <section
      className="hero-carousel"
      aria-roledescription="carousel"
      aria-label={t("Featured offers")}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="hs-slide">
        <div className="hs-copy">
          <p className="hero-kicker">{slide.kicker}</p>
          <h1 className="hero-title">{slide.title}</h1>
          <p className="hero-subline">{slide.subline}</p>
          <div className="hero-cta-row">
            <Link className="btn btn-primary btn-lg" to={slide.to}>
              {slide.cta}
            </Link>
            <Link className="btn btn-quiet btn-lg" to="/#shop">
              {t("Browse everything")}
            </Link>
          </div>
          <p className="hero-offer-badge">{slide.badge}</p>
        </div>
        <div className="hs-art">
          {piece?.art ? (
            <ProductStage
              art={piece.art}
              colour="#26262a"
              spin={0}
              interactive={false}
              bg="#0c0c0d"
              distance={compact ? 7.6 : 5.8}
            />
          ) : (
            <ItemArt art="duffel" />
          )}
          {piece ? (
            <p className="hero-art-price mono">
              {money(piece.price)}
              {piece.compareAtPrice ? (
                <span className="price-was">{money(piece.compareAtPrice)}</span>
              ) : null}
            </p>
          ) : null}
          <button type="button" className="hero-arrow is-left" onClick={() => go(-1)} aria-label={t("Previous slide")}>
            <ArrowIcon direction="left" />
          </button>
          <button type="button" className="hero-arrow is-right" onClick={() => go(1)} aria-label={t("Next slide")}>
            <ArrowIcon />
          </button>
        </div>
      </div>

      <div className="hero-dots" role="tablist" aria-label={t("Choose a slide")}>
        {slides.map((entry, dotIndex) => (
          <button
            key={entry.to}
            type="button"
            role="tab"
            aria-selected={dotIndex === index % slides.length}
            aria-label={t("Slide {n}: {kicker}", { n: dotIndex + 1, kicker: entry.kicker })}
            className={dotIndex === index % slides.length ? "hero-dot is-on" : "hero-dot"}
            onClick={() => setIndex(dotIndex)}
          />
        ))}
      </div>
    </section>
  );
}
