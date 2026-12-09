import { Link } from "react-router-dom";
import { PaymentMarks } from "./icons";

const COLUMNS = [
  {
    title: "Shop",
    links: [
      { label: "Catalogue", to: "/#shop" },
      { label: "Kitchen", to: "/?category=Kitchen#shop" },
      { label: "Desk", to: "/?category=Desk#shop" },
      { label: "Bags", to: "/?category=Bags#shop" },
      { label: "Outdoors", to: "/?category=Outdoors#shop" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Saved items", to: "/wishlist" },
      { label: "Cart", to: "/cart" },
      { label: "Orders", to: "/orders" },
      { label: "Sign in", to: "/login" },
    ],
  },
  {
    title: "About",
    links: [
      { label: "Why it lasts", to: "/#story-title" },
      { label: "Reviews", to: "/#testimonials-title" },
      { label: "Notes from the workshop", to: "/#newsletter-title" },
    ],
  },
  {
    title: "The project",
    links: [
      { label: "Source on GitHub", to: "https://github.com/abdomohamed911/fullstack-ecommerce" },
      { label: "README", to: "https://github.com/abdomohamed911/fullstack-ecommerce/blob/main/README.md" },
      { label: "API notes", to: "https://github.com/abdomohamed911/fullstack-ecommerce/blob/main/api/README.md" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="footer-brand">
          <p className="wordmark footer-mark">HALDEN</p>
          <p>
            Kitchen, desk and outdoors, made in small batches from cast iron, oak, canvas and wool. Every
            piece can be repaired, and repairs are free for as long as you own it.
          </p>
          <PaymentMarks />
        </div>

        {COLUMNS.map((column) => (
          <nav className="footer-col" key={column.title} aria-label={column.title}>
            <h2>{column.title}</h2>
            {column.links.map((link) =>
              link.to.startsWith("http") ? (
                <a key={link.label} href={link.to}>
                  {link.label}
                </a>
              ) : (
                <Link key={link.label} to={link.to}>
                  {link.label}
                </Link>
              ),
            )}
          </nav>
        ))}
      </div>

      <div className="footer-mid">
        <div className="footer-socials" aria-label="Social accounts">
          <a href="https://github.com/abdomohamed911" aria-label="GitHub">
            GH
          </a>
          <a href="https://github.com/abdomohamed911/fullstack-ecommerce" aria-label="Project source">
            Source
          </a>
        </div>

        <div className="footer-selects">
          <label className="sr-only" htmlFor="locale">
            Language
          </label>
          <select id="locale" defaultValue="en">
            <option value="en">English</option>
            <option value="ar">العربية</option>
          </select>
          <label className="sr-only" htmlFor="currency">
            Currency
          </label>
          <select id="currency" defaultValue="usd">
            <option value="usd">USD $</option>
            <option value="egp">EGP £E</option>
          </select>
        </div>
      </div>

      <div className="footer-base">
        <p>© 2026 Halden. Prices in USD.</p>
      </div>
    </footer>
  );
}
