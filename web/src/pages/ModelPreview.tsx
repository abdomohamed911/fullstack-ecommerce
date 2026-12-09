import { CATALOGUE } from "../data/catalogue";
import { ProductStage } from "../components/three/ProductStage";

/** Scratch page: six product models at the default camera, for visual checking. */
export function ModelPreview() {
  const from = Number(new URLSearchParams(window.location.hash.split("?")[1] ?? "").get("from") ?? 0);
  const items = CATALOGUE.slice(from, from + 6);
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, padding: 8 }}>
      {items.map((item) => (
        <div key={item.slug} style={{ background: "#ece3d1" }}>
          <div style={{ height: 320 }}>
            <ProductStage art={item.art} colour={item.colours[0].hex} spin={0} interactive />
          </div>
          <p style={{ fontSize: 12, padding: "4px 6px", fontFamily: "monospace" }}>{item.slug}</p>
        </div>
      ))}
    </div>
  );
}
