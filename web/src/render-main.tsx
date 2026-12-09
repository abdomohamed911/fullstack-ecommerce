import { createRoot } from "react-dom/client";
import { ProductStage } from "./components/three/ProductStage";
import type { ArtKey } from "./data/catalogue";

// A single piece on the studio ground, used once to bake the still that the
// product cards show. Not part of the app bundle.
const q = new URLSearchParams(location.search);
const art = (q.get("art") ?? "skillet") as ArtKey;
const distance = Number(q.get("d") ?? 3.1);
const w = Number(q.get("w") ?? 800);
const h = Number(q.get("h") ?? 1000);
const colour = q.get("c") ?? "#26262a";
const bg = q.get("bg") ?? "#ece3d1";
createRoot(document.getElementById("root")!).render(
  <div style={{ width: w, height: h }}>
    <ProductStage art={art} colour={colour} spin={0} interactive={false} distance={distance} bg={bg} />
  </div>,
);
