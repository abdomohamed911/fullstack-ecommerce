import { Link } from "react-router-dom";
import { BagIcon, MountainIcon, PanIcon, PenIcon } from "./icons";

const SHELVES = [
  { name: "Kitchen", blurb: "Cast iron, carbon steel", Icon: PanIcon },
  { name: "Desk", blurb: "Oak, felt, brass", Icon: PenIcon },
  { name: "Bags", blurb: "Waxed canvas, leather", Icon: BagIcon },
  { name: "Outdoors", blurb: "Wool, ash, enamel", Icon: MountainIcon },
];

export function CategoryStrip() {
  return (
    <section className="category-strip" aria-labelledby="shelves-title">
      <div className="section-head">
        <h2 id="shelves-title">Shop by shelf</h2>
        <Link className="section-link" to="/#shop">
          All eighteen pieces
        </Link>
      </div>
      <ul className="shelf-grid">
        {SHELVES.map(({ name, blurb, Icon }) => (
          <li key={name}>
            <Link className="shelf-card" to={`/?category=${name}#shop`}>
              <span className="shelf-icon" aria-hidden="true">
                <Icon />
              </span>
              <span className="shelf-name">{name}</span>
              <span className="shelf-blurb">{blurb}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
