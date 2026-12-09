import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { api, formatMoney, type Product } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { CartIcon, HeartIcon, SearchIcon, UserIcon } from "./icons";
import { ItemArt } from "./ItemArt";

const OFFERS = [
  "Up to 30% off the winter shelf, ends Sunday",
  "Free shipping on orders over $75",
  "Free repairs for life on everything we make",
];

const CATEGORY_LINKS = [
  { name: "Kitchen", blurb: "Cast iron, carbon steel, stoneware" },
  { name: "Desk", blurb: "Oak, felt, brass" },
  { name: "Bags", blurb: "Waxed canvas and bridle leather" },
  { name: "Outdoors", blurb: "Wool, ash, enamel" },
];

export function SiteHeader() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const { count: saved } = useWishlist();
  const navigate = useNavigate();
  const [term, setTerm] = useState("");
  const [offer, setOffer] = useState(0);
  const [megaOpen, setMegaOpen] = useState(false);
  const [featured, setFeatured] = useState<Product[]>([]);
  const megaRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setOffer((current) => (current + 1) % OFFERS.length), 6000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    api
      .listProducts({ limit: 3, sort: "price_desc" })
      .then((result) => setFeatured(result.items.slice(0, 2)))
      .catch(() => setFeatured([]));
  }, []);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setMegaOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = term.trim();
    navigate(value ? `/?search=${encodeURIComponent(value)}#shop` : "/#shop");
    setMegaOpen(false);
  }

  return (
    <header className="shop-header">
      <div className="promo-bar">
        <p className="promo-offer" aria-live="polite">
          {OFFERS[offer]}
        </p>
        <p className="promo-ship">Free shipping over $75 · 30-day returns · Repairs for life</p>
      </div>

      <div className="masthead">
        <nav className="head-nav" aria-label="Main">
          <button
            type="button"
            className="head-nav-link nav-mega-toggle"
            aria-expanded={megaOpen}
            aria-controls="mega-menu"
            onClick={() => setMegaOpen((open) => !open)}
            onMouseEnter={() => setMegaOpen(true)}
          >
            Shop
            <span className="nav-caret" aria-hidden="true">
              ▾
            </span>
          </button>
          <NavLink className="head-nav-link" to="/?category=Kitchen#shop">
            Kitchen
          </NavLink>
          <NavLink className="head-nav-link" to="/?category=Desk#shop">
            Desk
          </NavLink>
          <NavLink className="head-nav-link" to="/?category=Bags#shop">
            Bags
          </NavLink>
          <NavLink className="head-nav-link" to="/?category=Outdoors#shop">
            Outdoors
          </NavLink>
          <Link className="head-nav-link head-nav-deal" to="/#deals">
            Sale
          </Link>
        </nav>

        <Link className="wordmark" to="/" aria-label="Halden home">
          HALDEN
        </Link>

        <form className="nav-search" role="search" onSubmit={submitSearch}>
          <label className="sr-only" htmlFor="site-search">
            Search the shop
          </label>
          <input
            id="site-search"
            type="search"
            placeholder="Search skillets, knives, canvas…"
            value={term}
            onChange={(event) => setTerm(event.target.value)}
          />
          <button type="submit" className="nav-search-go" aria-label="Search">
            <SearchIcon />
          </button>
        </form>

        <div className="masthead-actions">
          <NavLink className="head-action" to="/wishlist">
            <HeartIcon filled={saved > 0} />
            <span className="head-action-label">Saved</span>
            {saved > 0 ? <span className="head-badge">{saved}</span> : null}
          </NavLink>
          <NavLink className="head-action" to="/cart">
            <CartIcon />
            <span className="head-action-label">Cart</span>
            {count > 0 ? <span className="head-badge">{count}</span> : null}
          </NavLink>
          {user ? (
            <div className="head-account">
              <NavLink className="head-action" to="/orders">
                <UserIcon />
                <span className="head-action-label">{user.name.split(" ")[0]}</span>
              </NavLink>
              <button type="button" className="head-signout" onClick={logout}>
                Sign out
              </button>
            </div>
          ) : (
            <NavLink className="head-action" to="/login">
              <UserIcon />
              <span className="head-action-label">Sign in</span>
            </NavLink>
          )}
        </div>
      </div>

      <div className="mega-host" ref={megaRef}>
          <div
            id="mega-menu"
            className={megaOpen ? "mega is-open" : "mega"}
            onMouseLeave={() => setMegaOpen(false)}
          >
            <div className="mega-col">
              <p className="mega-title">Shop by shelf</p>
              <ul className="mega-list">
                {CATEGORY_LINKS.map((entry) => (
                  <li key={entry.name}>
                    <Link to={`/?category=${entry.name}#shop`} onClick={() => setMegaOpen(false)}>
                      <span className="mega-name">{entry.name}</span>
                      <span className="mega-blurb">{entry.blurb}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mega-col mega-featured">
              <p className="mega-title">Moving fastest</p>
              <ul className="mega-list">
                {featured.map((item) => (
                  <li key={item._id}>
                    <Link to={`/product/${item.slug}`} onClick={() => setMegaOpen(false)}>
                      <span className="mega-thumb" aria-hidden="true">
                        {item.art ? <ItemArt art={item.art} /> : null}
                      </span>
                      <span className="mega-name">{item.name}</span>
                      <span className="mega-blurb mono">{formatMoney(item.price, item.currency)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mega-promo">
              <p className="mega-promo-kicker">Winter shelf</p>
              <p className="mega-promo-title">Up to 30% off</p>
              <p className="mega-promo-copy">Cast iron, wool and canvas, while the batch lasts.</p>
              <Link className="btn btn-primary" to="/#deals" onClick={() => setMegaOpen(false)}>
                Shop the offers
              </Link>
            </div>
          </div>
      </div>
    </header>
  );
}
