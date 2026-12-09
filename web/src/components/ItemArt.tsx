import type { ReactElement } from "react";
import type { ArtKey } from "../data/catalogue";

/**
 * One illustration style for the whole catalogue: single-weight line art on a
 * warm panel, with one flat fill. Drawing the goods beats stock photography,
 * which never matches across a catalogue this size.
 */
const SHAPES: Record<ArtKey, ReactElement> = {
  skillet: (
    <>
      <circle cx="102" cy="94" r="48" className="art-fill" />
      <circle cx="102" cy="94" r="48" />
      <circle cx="102" cy="94" r="38" />
      <path d="M148 82c14-3 30-6 40-4" className="art-handle" />
      <circle cx="196" cy="76" r="3.5" className="art-fill" />
    </>
  ),
  knife: (
    <>
      <path className="art-fill" d="M32 98c34-14 74-20 116-20v26c-42 0-82 2-116-6z" />
      <path d="M32 98c34-14 74-20 116-20v26c-42 0-82 2-116-6z" />
      <rect x="148" y="78" width="10" height="26" className="art-ink" />
      <rect x="158" y="80" width="58" height="22" rx="11" />
      <circle cx="172" cy="91" r="2" className="art-ink" />
      <circle cx="186" cy="91" r="2" className="art-ink" />
    </>
  ),
  pourOver: (
    <>
      <path className="art-fill" d="M90 50h60l-18 44h-24z" />
      <path d="M90 50h60l-18 44h-24z" />
      <path d="M94 96h52v44c0 8-8 12-26 12s-26-4-26-12z" />
      <path d="M146 106c22 0 22 28 0 28" />
      <path d="M100 62h40" className="art-thin" />
    </>
  ),
  board: (
    <>
      <rect x="42" y="58" width="156" height="88" rx="12" className="art-fill" />
      <rect x="42" y="58" width="156" height="88" rx="12" />
      <circle cx="176" cy="78" r="5" />
      <path d="M58 92c34-6 84 6 130 0" className="art-thin" />
      <path d="M58 116c34-6 84 6 130 0" className="art-thin" />
    </>
  ),
  mug: (
    <>
      <path className="art-fill" d="M78 72h76l-4 74c0 4-14 6-34 6s-34-2-34-6z" />
      <path d="M78 72h76l-4 74c0 4-14 6-34 6s-34-2-34-6z" />
      <ellipse cx="116" cy="72" rx="38" ry="7" />
      <path d="M154 90c24 0 24 36 0 36" className="art-handle" />
    </>
  ),
  towel: (
    <>
      <rect x="56" y="58" width="128" height="30" rx="4" className="art-fill" />
      <rect x="56" y="58" width="128" height="30" rx="4" />
      <rect x="56" y="92" width="128" height="30" rx="4" className="art-fill" />
      <rect x="56" y="92" width="128" height="30" rx="4" />
      <rect x="56" y="126" width="128" height="26" rx="4" className="art-fill" />
      <rect x="56" y="126" width="128" height="26" rx="4" />
      <path d="M56 68h128M56 102h128M56 136h128" className="art-accent art-thin" />
    </>
  ),
  riser: (
    <>
      <rect x="44" y="66" width="152" height="18" rx="5" className="art-fill" />
      <rect x="44" y="66" width="152" height="18" rx="5" />
      <rect x="60" y="84" width="12" height="44" rx="3" className="art-fill" />
      <rect x="60" y="84" width="12" height="44" rx="3" />
      <rect x="168" y="84" width="12" height="44" rx="3" className="art-fill" />
      <rect x="168" y="84" width="12" height="44" rx="3" />
      <rect x="72" y="112" width="96" height="8" rx="3" className="art-thin" />
    </>
  ),
  lamp: (
    <>
      <ellipse cx="120" cy="146" rx="40" ry="8" className="art-fill" />
      <ellipse cx="120" cy="146" rx="40" ry="8" />
      <path d="M120 146V86" className="art-handle" />
      <path className="art-fill" d="M86 86h68l-14-40h-40z" />
      <path d="M86 86h68l-14-40h-40z" />
      <path d="M104 100h32" className="art-accent" />
    </>
  ),
  notebook: (
    <>
      <rect x="72" y="40" width="100" height="110" rx="6" className="art-fill" />
      <rect x="72" y="40" width="100" height="110" rx="6" />
      <path d="M90 40v110" />
      <path d="M82 58h16M82 80h16M82 102h16M82 124h16" className="art-thin" />
      <rect x="102" y="64" width="52" height="16" rx="2" className="art-thin" />
    </>
  ),
  mat: (
    <>
      <rect x="34" y="62" width="172" height="94" rx="14" className="art-fill" />
      <rect x="34" y="62" width="172" height="94" rx="14" />
      <rect x="46" y="74" width="148" height="70" rx="8" strokeDasharray="7 7" className="art-thin" />
    </>
  ),
  pencil: (
    <>
      <rect x="42" y="78" width="16" height="26" rx="5" className="art-fill" />
      <rect x="58" y="78" width="14" height="26" className="art-ink" />
      <rect x="72" y="78" width="90" height="26" className="art-fill" />
      <rect x="72" y="78" width="90" height="26" />
      <path d="M162 78l34 13-34 13z" className="art-fill" />
      <path d="M162 78l34 13-34 13z" />
      <path d="M186 87l10 4-10 4z" className="art-ink" />
    </>
  ),
  tote: (
    <>
      <path className="art-fill" d="M62 76h116l-10 72H72z" />
      <path d="M62 76h116l-10 72H72z" />
      <path d="M96 76c0-26 48-26 48 0" className="art-handle" />
      <rect x="98" y="104" width="44" height="28" rx="3" className="art-thin" />
    </>
  ),
  wallet: (
    <>
      <rect x="76" y="52" width="52" height="30" rx="4" className="art-fill" />
      <rect x="76" y="52" width="52" height="30" rx="4" />
      <rect x="58" y="70" width="124" height="80" rx="10" className="art-fill" />
      <rect x="58" y="70" width="124" height="80" rx="10" />
      <path d="M120 70v80" strokeDasharray="6 6" className="art-thin" />
    </>
  ),
  duffel: (
    <>
      <path
        className="art-fill"
        d="M48 94c0-18 26-26 72-26s72 8 72 26v22c0 14-24 20-72 20s-72-6-72-20z"
      />
      <path d="M48 94c0-18 26-26 72-26s72 8 72 26v22c0 14-24 20-72 20s-72-6-72-20z" />
      <path d="M88 68c0-24 64-24 64 0" className="art-handle" />
      <path d="M58 106c40-8 84-8 124 0" className="art-thin" />
    </>
  ),
  blanket: (
    <>
      <rect x="48" y="52" width="144" height="106" rx="4" className="art-fill" />
      <rect x="48" y="52" width="144" height="106" rx="4" />
      <rect x="48" y="76" width="144" height="12" className="art-band" />
      <rect x="48" y="112" width="144" height="12" className="art-band" />
      <path
        d="M52 158v10M70 158v10M88 158v10M106 158v10M124 158v10M142 158v10M160 158v10M178 158v10"
        className="art-thin"
      />
    </>
  ),
  rucksack: (
    <>
      <rect x="70" y="52" width="100" height="102" rx="20" className="art-fill" />
      <rect x="70" y="52" width="100" height="102" rx="20" />
      <path d="M70 96c0-30 100-30 100 0" />
      <rect x="112" y="92" width="16" height="14" rx="3" className="art-ink" />
      <path d="M94 154c0 14 52 14 52 0" className="art-thin" />
    </>
  ),
  stool: (
    <>
      <path className="art-fill" d="M58 92h124l-12 20H70z" />
      <path d="M58 92h124l-12 20H70z" />
      <path d="M78 112l-14 44" className="art-handle" />
      <path d="M162 112l14 44" className="art-handle" />
      <path d="M72 138h96" className="art-thin" />
    </>
  ),
  cup: (
    <>
      <path className="art-fill" d="M84 70h72l-8 76H92z" />
      <path d="M84 70h72l-8 76H92z" />
      <ellipse cx="120" cy="70" rx="36" ry="7" />
      <path d="M156 92c22 0 22 30 0 30" className="art-handle" />
    </>
  ),
};

export function ItemArt({ art }: { art: ArtKey }) {
  return (
    <svg className="item-art" viewBox="0 0 240 180" aria-hidden="true" focusable="false">
      {SHAPES[art]}
    </svg>
  );
}
