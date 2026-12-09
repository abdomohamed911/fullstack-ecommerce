import { useEffect, useState } from "react";
import { api, type ProductList } from "../api/client";
import { ProductCard } from "../components/ProductCard";

const PAGE_SIZE = 12;

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price, low to high" },
  { value: "price_desc", label: "Price, high to low" },
  { value: "name", label: "Name, A to Z" },
];

export function Home() {
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [categories, setCategories] = useState<string[]>([]);
  const [data, setData] = useState<ProductList | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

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
    <section className="listing">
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
  );
}
