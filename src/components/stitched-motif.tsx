import type { ReactNode } from "react";

// Small embroidery drawings for categories that are coming soon. They are
// plainly drawings, so nobody mistakes them for a product on sale.
// "a" is the main thread, "b" the second thread, "f" a soft filled patch.

const petals = (cx: number, cy: number, r: number, n = 6) =>
  Array.from({ length: n }, (_, i) => (
    <ellipse key={i} className="b" cx={cx} cy={cy - r} rx={r * 0.42} ry={r * 0.72} transform={`rotate(${(360 / n) * i} ${cx} ${cy})`} />
  ));

const MOTIFS: Record<string, ReactNode> = {
  // an oil lamp
  handicrafts: (
    <>
      <path className="f" d="M36 104c4 24 24 36 44 36s40-12 44-36c-14 8-74 8-88 0Z" />
      <path className="a" d="M34 102c4 26 24 38 46 38s42-12 46-38" />
      <path className="a" d="M34 102c16 11 76 11 92 0" />
      <path className="b" d="M46 116c18 9 50 9 68 0" />
      <path className="a" d="M66 141l-6 11h40l-6-11" />
      <path className="b" d="M80 98c-14-12-13-28 0-46 13 18 14 34 0 46Z" />
      <path className="a" d="M80 92c-5-6-5-13 0-21 5 8 5 15 0 21Z" />
      <path className="b" d="M80 40V30M56 52l-7-7M104 52l7-7M48 76H38M112 76h10" />
    </>
  ),
  // a ball of yarn and a hook
  crochet: (
    <>
      <circle className="f" cx="76" cy="84" r="38" />
      <circle className="a" cx="76" cy="84" r="39" />
      <path className="b" d="M44 66c22-4 48 10 58 44M40 80c20-2 40 10 48 40M54 54c26 0 48 16 58 40" />
      <path className="a" d="M100 56c-22 4-44 26-48 56M110 70c-20 4-38 22-42 50" />
      <path className="b" d="M92 119c12 14 26 4 38 12s2 20-10 14" />
      <path className="a" d="M34 136 124 36c5-6 12-1 9 5-2 4-7 4-9 1" />
    </>
  ),
  // a handbag
  purses: (
    <>
      <path className="f" d="M42 72h76l10 64H32Z" />
      <path className="a" d="M42 70h76l11 68H31Z" />
      <path className="a" d="M56 70c0-46 48-46 48 0" />
      <path className="b" d="M64 70c0-32 32-32 32 0" />
      <path className="b" d="M39 88h82" />
      <circle className="a" cx="80" cy="88" r="5" />
      {petals(80, 115, 10)}
      <circle className="a" cx="80" cy="115" r="3" />
      <path className="b" d="M50 124l5-7 5 7M100 124l5-7 5 7" />
    </>
  ),
  // a knotted stole
  accessories: (
    <>
      <path className="f" d="M42 42c18 22 58 22 76 0l8 14c-22 28-70 28-92 0Z" />
      <path className="a" d="M42 40c18 22 58 22 76 0l9 16c-22 29-72 29-94 0Z" />
      <path className="a" d="M70 74h20l4 14H66Z" />
      <path className="a" d="M68 88 48 132l22 8 11-46M92 88l20 42-21 10-10-46" />
      <path className="b" d="M58 124l15 6M103 122l-15 7M62 114l13 5M99 113l-13 5" />
      <path className="b" d="M48 134l-4 12M55 137l-4 12M63 139l-3 12M112 132l5 12M105 135l4 12M97 139l4 11" />
      <path className="b" d="M48 56c18 14 46 14 64 0" />
    </>
  ),
  // a cushion
  "home-furnishing": (
    <>
      <path className="f" d="M38 46c28 7 56 7 84 0-6 24-6 48 0 72-28-7-56-7-84 0 6-24 6-48 0-72Z" />
      <path className="a" d="M34 42c30 8 62 8 92 0-7 27-7 53 0 80-30-8-62-8-92 0 7-27 7-53 0-80Z" />
      <path className="b" d="M46 54c22 5 46 5 68 0-4 18-4 38 0 56-22-5-46-5-68 0 4-18 4-38 0-56Z" />
      {petals(80, 82, 15, 8)}
      <circle className="a" cx="80" cy="82" r="5" />
      <path className="a" d="M34 42l-7-7M126 42l7-7M34 122l-7 7M126 122l7 7" />
      <path className="b" d="M34 42l-10-1M126 42l10-1M34 122l-10 1M126 122l10 1" />
    </>
  ),
};

const FLOWER = (
  <>
    {petals(80, 82, 30, 8)}
    <circle className="a" cx="80" cy="82" r="10" />
    <circle className="a" cx="80" cy="82" r="52" />
  </>
);

/** Thread drawing for a category; a flower when it has no drawing of its own. */
export function StitchedMotif({ slug, className = "" }: { slug: string; className?: string }) {
  return (
    <svg viewBox="0 0 160 164" aria-hidden className={`stitched ${className}`}>
      {MOTIFS[slug] ?? FLOWER}
    </svg>
  );
}
