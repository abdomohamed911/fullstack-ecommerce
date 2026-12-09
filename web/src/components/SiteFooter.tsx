import { Link } from "react-router-dom";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-cols">
        <div className="footer-brand">
          <p className="wordmark footer-mark">Halden</p>
          <p>
            A fictional shop for things made to be repaired rather than replaced. Eighteen pieces,
            drawn and written for this project.
          </p>
        </div>
        <nav className="footer-col" aria-label="Shop">
          <h2>Shop</h2>
          <Link to="/">Catalogue</Link>
          <Link to="/wishlist">Saved items</Link>
          <Link to="/cart">Cart</Link>
          <Link to="/orders">Orders</Link>
        </nav>
        <nav className="footer-col" aria-label="The project">
          <h2>The project</h2>
          <a href="https://github.com/abdomohamed911/fullstack-ecommerce">Source on GitHub</a>
          <a href="https://github.com/abdomohamed911/fullstack-ecommerce/blob/main/README.md">README</a>
          <a href="https://github.com/abdomohamed911/fullstack-ecommerce/blob/main/api/README.md">
            API notes
          </a>
          <Link to="/login">Demo sign-in</Link>
        </nav>
        <div className="footer-col">
          <h2>What this is</h2>
          <p>
            The storefront runs in your browser against sample data. No payment is taken, no order is
            sent, and nothing you type leaves the page.
          </p>
          <p className="footer-small">Built by Abdelrahman Mohamed as a personal project.</p>
        </div>
      </div>
      <div className="footer-base">
        <p>© 2026 Halden, a demo brand.</p>
        <p className="footer-small">Prices in USD. Payment simulated.</p>
      </div>
    </footer>
  );
}
