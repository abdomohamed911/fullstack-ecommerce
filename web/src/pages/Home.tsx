import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api, type Product, type ProductList } from "../api/client";
import { CategoryStrip } from "../components/CategoryStrip";
import { DealBand } from "../components/DealBand";
import { HeroCarousel } from "../components/HeroCarousel";
import { ProductCard } from "../components/ProductCard";
import { ProductCarousel } from "../components/ProductCarousel";
import { ProductStage } from "../components/three/ProductStage";
import { ReturnIcon, ShieldIcon, TruckIcon } from "../components/icons";
import { useRevealAll } from "../hooks/useReveal";

const CATEGORY_BLURB: Record<string, string> = {
  Kitchen: "Cast iron, carbon steel, stoneware.",
  Desk: "Oak, felt, brass.",
  Bags: "Waxed canvas and bridle leather.",
  Outdoors: "Wool, ash, enamel.",
};

const PAGE_SIZE = 12;

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price, low to high" },
  { value: "price_desc", label: "Price, high to low" },
  { value: "name", label: "Name, A to Z" },
];

const TESTIMONIALS = [
  {
    author: "Omar H.",
    item: "No. 4 Cast Iron Skillet",
    rating: 5,
    quote:
      "Three winters of daily eggs and it still looks new. The handle stays cool and the seasoning has never flaked.",
  },
  {
    author: "Nadia S.",
    item: "Stoneware Pour-Over Set",
    rating: 4,
    quote:
      "Thick walls hold heat through a slow pour. The carafe is heavier than it looks, which I have come to like.",
  },
  {
    author: "Yusuf K.",
    item: "Waxed Canvas Rucksack",
    rating: 5,
    quote:
      "Carried it through a week of rain in Alexandria. Everything inside stayed dry, and the straps softened in a month.",
  },
];

export function Home() {
  useRevealAll();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [category, setCategory] = useState("");
  const [hero, setHero] = useState<Product | null>(null);
  const [all, setAll] = useState<Product[]>([]);
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [categories, setCategories] = useState<string[]>([]);
  const [data, setData] = useState<ProductList | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setCategory(searchParams.get("category") ?? "");
    setSubmitted(searchParams.get("search") ?? "");
    setQuery(searchParams.get("search") ?? "");
    setPage(1);
  }, [searchParams]);

  useEffect(() => {
    api
      .getProduct("no-4-cast-iron-skillet")
      .then((result) => setHero(result.product))
      .catch(() => setHero(null));
    api
      .listProducts({ limit: 50, sort: "newest" })
      .then((result) => setAll(result.items))
      .catch(() => setAll([]));
    api
      .listCategories()
      .then((result) => setCategories(result.categories))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .listProducts({
        q: submitted || undefined,
        category: category || undefined,
        sort,
        page,
        limit: PAGE_SIZE,
      })
      .then((result) => {
        if (cancelled) return;
        setData(result);
        setError(null);
      })
      .catch((cause: Error) => {
        if (cancelled) return;
        setError(cause.message || "The catalogue could not be loaded.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [submitted, category, sort, page, attempt]);

  const filtered = Boolean(submitted || category);
  const fresh = all.slice(0, 6);
  const bestsellers = all.filter((item) => item.badge === "bestseller");
  const deals = all.filter((item) => item.compareAtPrice && item.compareAtPrice > item.price);

  function clearFilters() {
    setQuery("");
    setSubmitted("");
    setCategory("");
    setPage(1);
  }

  return (
    <>
      <HeroCarousel hero={hero} />

      <ul className="trust-strip" aria-label="What the shop promises">
        <li>
          <TruckIcon />
          <span>
            <strong>Free shipping over $75</strong>
            Ships within two days
          </span>
        </li>
        <li>
          <ReturnIcon />
          <span>
            <strong>30-day returns</strong>
            No questions, no restocking fee
          </span>
        </li>
        <li>
          <ShieldIcon />
          <span>
            <strong>Repairs for life</strong>
            Send it back, we fix it free
          </span>
        </li>
      </ul>

      <CategoryStrip />

      <DealBand items={deals} />

      <ProductCarousel title="New this month" items={fresh} linkLabel="All eighteen pieces" />

      <section className="band editorial reveal" aria-labelledby="editorial-title">
        <div className="editorial-media">
          {hero?.art ? <ProductStage art={hero.art} colour="#3a3a3f" spin={0.16} interactive /> : null}
        </div>
        <div className="editorial-copy">
          <p className="eyebrow">In the workshop</p>
          <h2 id="editorial-title">One pan, seasoned for a lifetime</h2>
          <p>
            The No. 4 is cast in one piece, machined flat and seasoned with flaxseed oil before it leaves
            the bench. It takes a sear at 250°C, goes straight into the oven, and gets better every time
            you wash it.
          </p>
          <dl className="editorial-facts">
            <div>
              <dt>Cooking surface</dt>
              <dd>10 in</dd>
            </div>
            <div>
              <dt>Weight</dt>
              <dd>1.8 kg</dd>
            </div>
            <div>
              <dt>Oven safe</dt>
              <dd>To 260°C</dd>
            </div>
          </dl>
          <Link className="btn btn-primary" to="/product/no-4-cast-iron-skillet">
            See the No. 4 skillet
          </Link>
        </div>
      </section>

      <ProductCarousel title="Bestsellers" items={bestsellers} linkLabel="See all bestsellers" />

      <section className="band story reveal" aria-labelledby="story-title">
        <div className="story-copy">
          <p className="eyebrow">Why it lasts</p>
          <h2 id="story-title">Made to be mended</h2>
          <p>
            Every piece is built around a repair: a handle that unscrews, a seam that can be restitched, a
            blade that can be ground back. Send anything back and it comes home fixed, free, for as long
            as you own it.
          </p>
          <p>
            Halden is a fictional brand written for this project. The catalogue, the reviews and the
            workshop notes are all sample text, and the shop runs on data in your browser.
          </p>
          <Link className="btn" to="/product/carbon-steel-chef-knife">
            Read about the chef knife
          </Link>
        </div>
        <ul className="story-steps">
          <li>
            <span className="story-number mono">01</span>
            <h3>Made in batches</h3>
            <p>Small runs, so a piece can be checked by the person who made it.</p>
          </li>
          <li>
            <span className="story-number mono">02</span>
            <h3>Repaired, not replaced</h3>
            <p>Free repairs for life on every item in the catalogue.</p>
          </li>
          <li>
            <span className="story-number mono">03</span>
            <h3>Shipped in two days</h3>
            <p>Packed in paper and card, with no plastic in the box.</p>
          </li>
        </ul>
      </section>

      <section className="band band-tint testimonials reveal" aria-labelledby="testimonials-title">
        <div className="section-head">
          <h2 id="testimonials-title">What people say</h2>
          <p className="section-note">Sample reviews written for the demo catalogue</p>
        </div>
        <ul className="testimonial-list">
          {TESTIMONIALS.map((entry) => (
            <li className="testimonial" key={entry.author}>
              <p className="review-stars" aria-label={`${entry.rating} out of 5`}>
                {"★".repeat(entry.rating)}
                <span className="review-dim">{"★".repeat(5 - entry.rating)}</span>
              </p>
              <blockquote>{entry.quote}</blockquote>
              <p className="review-meta">
                {entry.author} · {entry.item}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="band newsletter reveal" aria-labelledby="newsletter-title">
        <div>
          <h2 id="newsletter-title">Notes from the workshop</h2>
          <p>
            One letter a month: what came off the bench, what is being repaired, and what is nearly gone.
            This demo keeps the address in the page and sends nothing.
          </p>
        </div>
        <NewsletterForm />
      </section>

      <section className="listing reveal" id="shop" aria-labelledby="listing-title">
        {category ? (
          <div className="category-head">
            <p className="eyebrow">Shelf</p>
            <h1>{category}</h1>
            <p className="category-head-blurb">{CATEGORY_BLURB[category] ?? "Selected pieces."}</p>
          </div>
        ) : null}

        <div className="listing-head">
          <h1 id="listing-title">{category ? "In this shelf" : "Catalogue"}</h1>
          <p className="listing-note">
            {data ? `${data.total} ${data.total === 1 ? "item" : "items"}` : "Loading items"}
            {category ? ` in ${category}` : ""}
            {submitted ? ` matching “${submitted}”` : ""}
          </p>
        </div>

        <form
          className="filters"
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            setPage(1);
            setSubmitted(query.trim());
          }}
        >
          <div className="filter filter-search">
            <label className="label" htmlFor="search">
              Search
            </label>
            <input
              id="search"
              type="search"
              placeholder="Knife, walnut, enamel"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>

          <div className="filter">
            <label className="label" htmlFor="category">
              Category
            </label>
            <select
              id="category"
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                setPage(1);
              }}
            >
              <option value="">All categories</option>
              {categories.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div className="filter">
            <label className="label" htmlFor="sort">
              Sort
            </label>
            <select id="sort" value={sort} onChange={(event) => setSort(event.target.value)}>
              {SORTS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="filter filter-actions">
            <button type="submit" className="btn btn-primary">
              Search
            </button>
            {filtered ? (
              <button type="button" className="btn btn-quiet" onClick={clearFilters}>
                Clear
              </button>
            ) : null}
          </div>
        </form>

        <div className="results" aria-busy={loading}>
          {error ? (
            <div className="state state-error" role="alert">
              <p>{error}</p>
              <button type="button" className="btn" onClick={() => setAttempt((value) => value + 1)}>
                Try again
              </button>
            </div>
          ) : null}

          {!error && loading && !data ? <p className="notice">Loading the catalogue…</p> : null}

          {!error && data && data.items.length === 0 ? (
            <div className="state">
              <p>Nothing matches {submitted ? `“${submitted}”` : "those filters"}.</p>
              <button type="button" className="btn" onClick={clearFilters}>
                Show everything
              </button>
            </div>
          ) : null}

          {!error && data && data.items.length > 0 ? (
            <div className="grid">
              {data.items.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          ) : null}
        </div>

        {data && data.pages > 1 && !error ? (
          <nav className="pager" aria-label="Catalogue pages">
            <button
              type="button"
              className="btn"
              disabled={data.page <= 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              Previous
            </button>
            <p className="pager-status">
              Page {data.page} of {data.pages}
            </p>
            <button
              type="button"
              className="btn"
              disabled={data.page >= data.pages}
              onClick={() => setPage((current) => current + 1)}
            >
              Next
            </button>
          </nav>
        ) : null}
      </section>
    </>
  );
}

function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);

  if (joined) {
    return (
      <p className="newsletter-done" role="status">
        Thank you. Nothing was sent anywhere, because this demo has no server.
      </p>
    );
  }

  return (
    <form
      className="newsletter-form"
      onSubmit={(event) => {
        event.preventDefault();
        if (email.trim()) setJoined(true);
      }}
    >
      <label className="label" htmlFor="newsletter-email">
        Email
      </label>
      <div className="newsletter-row">
        <input
          id="newsletter-email"
          type="email"
          required
          placeholder="you@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <button type="submit" className="btn btn-primary">
          Join the list
        </button>
      </div>
    </form>
  );
}
