import { Link } from "react-router-dom";
import { categoryName, useI18n } from "../i18n";
import { CURRENCIES, LOCALES } from "../i18n/currency";
import { PaymentMarks } from "./icons";

const REPO = "https://github.com/abdomohamed911/fullstack-ecommerce";

export function SiteFooter() {
  const { t, locale, currency, setLocale, setCurrency } = useI18n();

  const columns = [
    {
      title: t("Shop"),
      links: [
        { label: t("Catalogue"), to: "/#shop" },
        { label: categoryName("Kitchen", locale), to: "/?category=Kitchen#shop" },
        { label: categoryName("Desk", locale), to: "/?category=Desk#shop" },
        { label: categoryName("Bags", locale), to: "/?category=Bags#shop" },
        { label: categoryName("Outdoors", locale), to: "/?category=Outdoors#shop" },
      ],
    },
    {
      title: t("Help"),
      links: [
        { label: t("Saved items"), to: "/wishlist" },
        { label: t("Cart"), to: "/cart" },
        { label: t("Orders"), to: "/orders" },
        { label: t("Sign in"), to: "/login" },
      ],
    },
    {
      title: t("About"),
      links: [
        { label: t("Why it lasts"), to: "/#story-title" },
        { label: t("Reviews"), to: "/#testimonials-title" },
        { label: t("Notes from the workshop"), to: "/#newsletter-title" },
      ],
    },
    {
      title: t("The project"),
      links: [
        { label: t("Source on GitHub"), to: REPO },
        { label: "README", to: `${REPO}/blob/main/README.md` },
        { label: t("API notes"), to: `${REPO}/blob/main/api/README.md` },
      ],
    },
  ];

  const accordions = [
    {
      title: t("Help"),
      links: [
        { label: t("Saved items"), to: "/wishlist" },
        { label: t("Cart"), to: "/cart" },
        { label: t("Orders"), to: "/orders" },
        { label: t("Repairs for life"), to: "/#story-title" },
      ],
    },
    {
      title: t("My Account"),
      links: [
        { label: t("Sign in"), to: "/login" },
        { label: t("Orders"), to: "/orders" },
        { label: t("Saved items"), to: "/wishlist" },
      ],
    },
    {
      title: t("Pages"),
      links: [
        { label: t("Catalogue"), to: "/#shop" },
        { label: t("Reviews"), to: "/#testimonials-title" },
        { label: t("Notes from the workshop"), to: "/#newsletter-title" },
      ],
    },
    {
      title: t("More about Ironmonger"),
      links: [
        { label: t("Why it lasts"), to: "/#story-title" },
        { label: t("Source on GitHub"), to: REPO },
        { label: t("Known limits"), to: `${REPO}/blob/main/README.md#known-limits` },
      ],
    },
  ];

  const cards = [
    { title: t("Notes from the workshop"), to: "/#newsletter-title" },
    { title: t("Repairs for life"), to: "/#story-title" },
    { title: t("Source on GitHub"), to: REPO },
  ];

  const legal = [
    { label: "README", to: `${REPO}/blob/main/README.md` },
    { label: t("Known limits"), to: `${REPO}/blob/main/README.md#known-limits` },
    { label: t("API notes"), to: `${REPO}/blob/main/api/README.md` },
  ];

  function renderLink(link: { label: string; to: string }, className = "foot-link") {
    return link.to.startsWith("http") ? (
      <a className={className} href={link.to} key={link.label}>
        {link.label}
      </a>
    ) : (
      <Link className={className} to={link.to} key={link.label}>
        {link.label}
      </Link>
    );
  }

  return (
    <footer className="site-footer">
      <div className="foot-inner">
        <div className="foot-columns">
          {columns.map((column) => (
            <nav className="foot-col" key={column.title} aria-label={column.title}>
              <h2 className="foot-head">{column.title}</h2>
              {column.links.map((link) => renderLink(link))}
            </nav>
          ))}
        </div>

        <section className="foot-about" aria-labelledby="foot-about-title">
          <h2 className="foot-head" id="foot-about-title">
            {t("About Ironmonger")}
          </h2>
          <p>
            {t(
              "Kitchen, desk and outdoors, made in small batches from cast iron, oak, canvas and wool. Every piece can be repaired, and repairs are free for as long as you own it.",
            )}
          </p>
          <p>
            {t(
              "This is a demonstration shop: a React storefront over an Express API with a seeded catalogue. Prices, stock and orders are sample data.",
            )}
          </p>
        </section>

        <p className="foot-top">
          <a href="#top">{t("Back to top")}</a>
        </p>

        <div className="foot-accordions">
          {accordions.map((panel) => (
            <details className="foot-acc" key={panel.title}>
              <summary>
                <span>{panel.title}</span>
                <span className="foot-acc-mark" aria-hidden="true" />
              </summary>
              <div className="foot-acc-body">{panel.links.map((link) => renderLink(link))}</div>
            </details>
          ))}
        </div>

        <div className="foot-cards">
          {cards.map((card) => renderLink({ ...card, label: card.title }, "foot-card"))}
        </div>

        <div className="foot-legal">
          <nav className="foot-legal-links" aria-label={t("Small print")}>
            {legal.map((link) => renderLink(link))}
          </nav>
          <a className="foot-social" href="https://github.com/abdomohamed911" aria-label="GitHub">
            GH
          </a>
        </div>

        <div className="foot-meta">
          <div className="foot-selects">
            <label className="sr-only" htmlFor="locale">
              {t("Language")}
            </label>
            <select id="locale" value={locale} onChange={(event) => setLocale(event.target.value === "ar" ? "ar" : "en")}>
              {LOCALES.map((entry) => (
                <option key={entry.code} value={entry.code}>
                  {entry.label[entry.code]}
                </option>
              ))}
            </select>
            <label className="sr-only" htmlFor="currency">
              {t("Currency")}
            </label>
            <select id="currency" value={currency} onChange={(event) => setCurrency(event.target.value as typeof currency)}>
              {CURRENCIES.map((entry) => (
                <option key={entry.code} value={entry.code}>
                  {entry.label[locale]}
                </option>
              ))}
            </select>
          </div>
          <PaymentMarks />
        </div>

        <p className="foot-copy">{t("© 2026 Ironmonger. Prices in {currency}.", { currency })}</p>
      </div>
    </footer>
  );
}
