import { Link } from "react-router-dom";
import { categoryName, useI18n } from "../i18n";
import { CURRENCIES, LOCALES } from "../i18n/currency";
import { PaymentMarks } from "./icons";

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
        { label: t("Source on GitHub"), to: "https://github.com/abdomohamed911/fullstack-ecommerce" },
        { label: "README", to: "https://github.com/abdomohamed911/fullstack-ecommerce/blob/main/README.md" },
        { label: t("API notes"), to: "https://github.com/abdomohamed911/fullstack-ecommerce/blob/main/api/README.md" },
      ],
    },
  ];

  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="footer-brand">
          <p className="wordmark footer-mark">IRONMONGER</p>
          <p>
            {t(
              "Kitchen, desk and outdoors, made in small batches from cast iron, oak, canvas and wool. Every piece can be repaired, and repairs are free for as long as you own it.",
            )}
          </p>
          <PaymentMarks />
        </div>

        {columns.map((column) => (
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
        <div className="footer-socials" aria-label={t("Social accounts")}>
          <a href="https://github.com/abdomohamed911" aria-label="GitHub">
            GH
          </a>
          <a href="https://github.com/abdomohamed911/fullstack-ecommerce" aria-label={t("Project source")}>
            {t("Source")}
          </a>
        </div>

        <div className="footer-selects">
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
      </div>

      <div className="footer-base">
        <p>{t("© 2026 Ironmonger. Prices in {currency}.", { currency })}</p>
      </div>
    </footer>
  );
}
