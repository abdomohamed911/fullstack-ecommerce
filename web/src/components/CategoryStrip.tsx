import { Link } from "react-router-dom";
import { categoryName, useI18n } from "../i18n";
import { BagIcon, MountainIcon, PanIcon, PenIcon } from "./icons";

const SHELVES = [
  { name: "Kitchen", blurb: "Cast iron, carbon steel", Icon: PanIcon },
  { name: "Desk", blurb: "Oak, felt, brass", Icon: PenIcon },
  { name: "Bags", blurb: "Waxed canvas, leather", Icon: BagIcon },
  { name: "Outdoors", blurb: "Wool, ash, enamel", Icon: MountainIcon },
];

export function CategoryStrip() {
  const { t, locale } = useI18n();

  return (
    <section className="category-strip" aria-labelledby="shelves-title">
      <div className="section-head">
        <h2 id="shelves-title">{t("Shop by shelf")}</h2>
        <Link className="section-link" to="/#shop">
          {t("All eighteen pieces")}
        </Link>
      </div>
      <ul className="shelf-grid">
        {SHELVES.map(({ name, blurb, Icon }) => (
          <li key={name}>
            <Link className="shelf-card" to={`/?category=${name}#shop`}>
              <span className="shelf-icon" aria-hidden="true">
                <Icon />
              </span>
              <span className="shelf-name">{categoryName(name, locale)}</span>
              <span className="shelf-blurb">{t(blurb)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
