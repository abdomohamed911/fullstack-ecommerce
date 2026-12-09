import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api, type Product, type ProductList } from "../api/client";
import { ProductCard } from "../components/ProductCard";
import { ProductStage } from "../components/three/ProductStage";
import { useReveal } from "../hooks/useReveal";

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

export function Home() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [category, setCategory] = useState(searchParams.get("category") ?? "");
  const [hero, setHero] = useState<Product | null>(null);
  const [fresh, setFresh] = useState<Product[]>([]);
  const heroRef = useReveal<HTMLDivElement>();
  const freshRef = useReveal<HTMLDivElement>();
  const shopRef = useReveal<HTMLDivElement>();
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [categories, setCategories] = useState<string[]>([]);
  const [data, setData] = useState<ProductList | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getProduct("no-4-cast-iron-skillet")
      .then((result) => setHero(result.product))
      .catch(() => setHero(null));
    api
      .listProducts({ limit: 4, sort: "newest" })
      .then((result) => setFresh(result.items))
      .catch(() => setFresh([]));
  }, []);

  useEffect(() => {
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

  function clearFilters() {
    setQuery("");
    setSubmitted("");
    setCategory("");
    setPage(1);
  }

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy reveal" ref={heroRef}>
          <p className="eyebrow">Halden · small-batch goods</p>
          <h1 id="hero-title">
            Things you keep
            <br />
            for twenty years.
          </h1>
          <p className="hero-lede">
            Cast iron, waxed canvas, wool and brass. Eighteen pieces for the kitchen, the desk and the
            trail, made to be repaired rather than replaced.
          </p>
          <div className="hero-actions">
            <a className="btn btn-primary" href="#shop">
              Shop the catalogue
            </a>
            <Link className="btn" to="/product/no-4-cast-iron-skillet">
              Look at the No. 4 skillet
            </Link>
          </div>
          <dl className="hero-facts">
            <div>
              <dt>Made in</dt>
              <dd>Small batches</dd>
            </div>
            <div>
              <dt>Repairs</dt>
              <dd>Free, for life</dd>
            </div>
            <div>
              <dt>Ships</dt>
              <dd>Within 2 days</dd>
            </div>
          </dl>
        </div>
        <div className="hero-stage">
          {hero?.art ? <ProductStage art={hero.art} colour="#26262a" spin={0.22} interactive /> : null}
          <p className="hero-caption">
            <span>No. 4 Cast Iron Skillet</span>
            <span className="mono">$68.00</span>
          </p>
        </div>
      </section>

      <section className="fresh reveal" aria-labelledby="fresh-title" ref={freshRef}>
        <div className="section-head">
          <h2 id="fresh-title">New this month</h2>
          <a href="#shop">All eighteen pieces</a>
        </div>
        <div className="grid">
          {fresh.map((item) => (
            <ProductCard key={item._id} product={item} />
          ))}
        </div>
      </section>

      <section className="category-strip" aria-label="Categories">
        {["Kitchen", "Desk", "Bags", "Outdoors"].map((name) => (
          <button
            key={name}
            type="button"
            className="category-tile"
            onClick={() => {
              setCategory(name);
              setPage(1);
              document.getElementById("shop")?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          >
            <span className="category-name">{name}</span>
            <span className="category-blurb">{CATEGORY_BLURB[name]}</span>
          </button>
        ))}
      </section>

      <section className="listing reveal" id="shop" ref={shopRef}>
      <div className="listing-head">
        <h1>Catalogue</h1>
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
