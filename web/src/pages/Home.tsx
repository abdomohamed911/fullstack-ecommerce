import { useEffect, useState } from "react";
import { api, type ProductList } from "../api/client";
import { ProductCard } from "../components/ProductCard";

const PAGE_SIZE = 12;

export function Home() {
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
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
      .listProducts({ q: submitted || undefined, category: category || undefined, sort, page, limit: PAGE_SIZE })
      .then((result) => {
        if (!cancelled) {
          setData(result);
          setError(null);
        }
      })
      .catch((cause: Error) => {
        if (!cancelled) setError(cause.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [submitted, category, sort, page]);

  return (
    <section>
      <div className="toolbar">
        <form
          className="search"
          onSubmit={(event) => {
            event.preventDefault();
            setPage(1);
            setSubmitted(query.trim());
          }}
        >
          <input
            type="search"
            placeholder="Search the catalogue"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Search products"
          />
          <button type="submit" className="primary">
            Search
          </button>
        </form>

        <label className="field inline">
          <span>Category</span>
          <select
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
        </label>

        <label className="field inline">
          <span>Sort</span>
          <select value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="newest">Newest</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
            <option value="rating">Best rated</option>
          </select>
        </label>
      </div>

      {error ? <p className="error">{error}</p> : null}
      {loading && !data ? <p className="muted">Loading products…</p> : null}

      {data ? (
        <>
          <p className="muted">
            {data.total} product{data.total === 1 ? "" : "s"}
            {submitted ? ` matching “${submitted}”` : ""} · page {data.page} of {data.pages}
          </p>
          {data.items.length === 0 ? (
            <p className="empty">Nothing matched that search.</p>
          ) : (
            <div className="grid">
              {data.items.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
          <div className="pager">
            <button
              type="button"
              disabled={data.page <= 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              Previous
            </button>
            <button
              type="button"
              disabled={data.page >= data.pages}
              onClick={() => setPage((current) => current + 1)}
            >
              Next
            </button>
          </div>
        </>
      ) : null}
    </section>
  );
}
