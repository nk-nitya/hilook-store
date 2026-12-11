// Original product illustrations, drawn in code. Every picture here is made
// from scratch by this script, so there are no copyright or licence issues.
// Run `node scripts/generate-catalogue.mjs` to redraw them.

const S = 800; // every picture is 800 x 800

// ---------- colour helpers ----------
function hexToRgb(hex) {
  const h = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}
function rgbToHex([r, g, b]) {
  return "#" + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
}
/** amt > 0 lightens, amt < 0 darkens (range -1..1) */
export function shade(hex, amt) {
  const rgb = hexToRgb(hex);
  return rgbToHex(rgb.map((v) => (amt >= 0 ? v + (255 - v) * amt : v * (1 + amt))));
}
export function mix(a, b, t) {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return rgbToHex(A.map((v, i) => v + (B[i] - v) * t));
}

const GOLD = "#c9a24a";
const GOLD_D = "#9a7429";
const r1 = (n) => Math.round(n * 10) / 10;

// ---------- shared pieces ----------
function frame(bgColor, body, defs = "") {
  const light = shade(bgColor, 0.45);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}">
<defs>
<radialGradient id="bg" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="${light}"/><stop offset="1" stop-color="${bgColor}"/></radialGradient>
<radialGradient id="floor" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1d58a"/><stop offset=".5" stop-color="${GOLD}"/><stop offset="1" stop-color="${GOLD_D}"/></linearGradient>
<linearGradient id="soft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>
${defs}
</defs>
<rect width="${S}" height="${S}" fill="url(#bg)"/>
${body}
</svg>
`;
}
const floor = (cx, cy, rx, ry = rx * 0.14) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${r1(ry)}" fill="url(#floor)"/>`;

// ---------- fabric patterns ----------
// Each returns a <pattern> definition with the given id.
const patterns = {
  buttis: (id, base, motif, size = 56) => `<pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse">
<rect width="${size}" height="${size}" fill="${base}"/>
<g fill="${motif}"><circle cx="${size / 4}" cy="${size / 4}" r="${size * 0.07}"/><circle cx="${(size * 3) / 4}" cy="${(size * 3) / 4}" r="${size * 0.07}"/>
<circle cx="${size / 4}" cy="${size / 4 - size * 0.12}" r="${size * 0.035}"/><circle cx="${size / 4 + size * 0.12}" cy="${size / 4}" r="${size * 0.035}"/><circle cx="${size / 4}" cy="${size / 4 + size * 0.12}" r="${size * 0.035}"/><circle cx="${size / 4 - size * 0.12}" cy="${size / 4}" r="${size * 0.035}"/></g></pattern>`,
  paisley: (id, base, motif, size = 90) => `<pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse">
<rect width="${size}" height="${size}" fill="${base}"/>
<g fill="none" stroke="${motif}" stroke-width="${size * 0.035}" stroke-linecap="round">
<path d="M${size * 0.3} ${size * 0.62} c${-size * 0.16} ${-size * 0.04} ${-size * 0.16} ${-size * 0.28} ${size * 0.02} ${-size * 0.3} c${size * 0.18} ${-size * 0.02} ${size * 0.24} ${size * 0.2} ${size * 0.1} ${size * 0.33} c${-size * 0.04} ${size * 0.04} ${-size * 0.06} ${size * 0.08} ${-size * 0.02} ${size * 0.14}"/>
<circle cx="${size * 0.33}" cy="${size * 0.45}" r="${size * 0.05}"/></g>
<circle cx="${size * 0.8}" cy="${size * 0.85}" r="${size * 0.04}" fill="${motif}"/></pattern>`,
  stripes: (id, colors, width = 24, angle = 0) => {
    const total = colors.length * width;
    return `<pattern id="${id}" width="${total}" height="${total}" patternUnits="userSpaceOnUse" patternTransform="rotate(${angle})">${colors
      .map((c, i) => `<rect x="${i * width}" width="${width}" height="${total}" fill="${c}"/>`)
      .join("")}</pattern>`;
  },
  checks: (id, base, line, size = 60) => `<pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse">
<rect width="${size}" height="${size}" fill="${base}"/>
<rect width="${size}" height="${size * 0.22}" fill="${line}" opacity=".55"/><rect width="${size * 0.22}" height="${size}" fill="${line}" opacity=".55"/>
<rect x="${size * 0.6}" width="${size * 0.05}" height="${size}" fill="${line}" opacity=".7"/><rect y="${size * 0.6}" width="${size}" height="${size * 0.05}" fill="${line}" opacity=".7"/></pattern>`,
  blockprint: (id, base, motif, accent, size = 80) => `<pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse">
<rect width="${size}" height="${size}" fill="${base}"/>
<g transform="translate(${size / 2} ${size / 2})">
${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse rx="${size * 0.07}" ry="${size * 0.17}" cy="${-size * 0.17}" fill="${motif}" transform="rotate(${a})"/>`).join("")}
<circle r="${size * 0.07}" fill="${accent}"/></g>
<g fill="${motif}" opacity=".8"><circle cx="0" cy="0" r="${size * 0.04}"/><circle cx="${size}" cy="0" r="${size * 0.04}"/><circle cx="0" cy="${size}" r="${size * 0.04}"/><circle cx="${size}" cy="${size}" r="${size * 0.04}"/></g></pattern>`,
  chevron: (id, base, line, size = 50) => `<pattern id="${id}" width="${size}" height="${size / 2}" patternUnits="userSpaceOnUse">
<rect width="${size}" height="${size / 2}" fill="${base}"/>
<path d="M0 ${size * 0.4} L${size / 2} ${size * 0.1} L${size} ${size * 0.4}" fill="none" stroke="${line}" stroke-width="${size * 0.12}"/></pattern>`,
  sequins: (id, base, dot, size = 22) => `<pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse">
<rect width="${size}" height="${size}" fill="${base}"/>
<circle cx="${size / 2}" cy="${size / 2}" r="${size * 0.34}" fill="${dot}"/><circle cx="${size * 0.42}" cy="${size * 0.42}" r="${size * 0.12}" fill="#fff" opacity=".55"/>
<circle cx="0" cy="0" r="${size * 0.34}" fill="${shade(dot, -0.15)}"/><circle cx="${size}" cy="0" r="${size * 0.34}" fill="${shade(dot, -0.15)}"/><circle cx="0" cy="${size}" r="${size * 0.34}" fill="${shade(dot, -0.15)}"/><circle cx="${size}" cy="${size}" r="${size * 0.34}" fill="${shade(dot, -0.15)}"/></pattern>`,
  stitch: (id, base, size = 26) => `<pattern id="${id}" width="${size}" height="${size * 0.8}" patternUnits="userSpaceOnUse">
<rect width="${size}" height="${size * 0.8}" fill="${base}"/>
<path d="M${size * 0.1} ${size * 0.1} L${size * 0.5} ${size * 0.65} L${size * 0.9} ${size * 0.1}" fill="none" stroke="${shade(base, -0.18)}" stroke-width="${size * 0.13}" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M${size * 0.18} ${size * 0.08} L${size * 0.5} ${size * 0.5} L${size * 0.82} ${size * 0.08}" fill="none" stroke="${shade(base, 0.25)}" stroke-width="${size * 0.05}" stroke-linecap="round"/></pattern>`,
  mesh: (id, base, size = 34) => `<pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
<rect width="${size}" height="${size}" fill="none"/>
<rect x="0" y="0" width="${size}" height="${size * 0.2}" fill="${base}"/><rect x="0" y="0" width="${size * 0.2}" height="${size}" fill="${base}"/></pattern>`,
  plain: (id, base) => `<pattern id="${id}" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="${base}"/></pattern>`,
};

/** Builds a fabric fill: { kind: "paisley", base, motif } -> pattern def */
function fabric(id, f) {
  switch (f.kind) {
    case "buttis": return patterns.buttis(id, f.base, f.motif, f.size);
    case "paisley": return patterns.paisley(id, f.base, f.motif, f.size);
    case "stripes": return patterns.stripes(id, f.colors, f.width, f.angle);
    case "checks": return patterns.checks(id, f.base, f.motif, f.size);
    case "blockprint": return patterns.blockprint(id, f.base, f.motif, f.accent ?? GOLD, f.size);
    case "chevron": return patterns.chevron(id, f.base, f.motif, f.size);
    case "sequins": return patterns.sequins(id, f.base, f.motif, f.size);
    case "stitch": return patterns.stitch(id, f.base, f.size);
    default: return patterns.plain(id, f.base);
  }
}

function zariBorder(x, y, w, h, color, accent = GOLD) {
  // a woven temple border: band, gold lines and a row of small triangles
  const tri = [];
  const step = h * 0.7;
  for (let i = x; i < x + w - step / 2; i += step) {
    tri.push(`M${r1(i)} ${r1(y + h * 0.62)} l${r1(step / 2)} ${r1(-h * 0.32)} l${r1(step / 2)} ${r1(h * 0.32)}Z`);
  }
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}"/>
<rect x="${x}" y="${r1(y + h * 0.12)}" width="${w}" height="${r1(h * 0.07)}" fill="${accent}"/>
<path d="${tri.join("")}" fill="${accent}"/>
<rect x="${x}" y="${r1(y + h * 0.78)}" width="${w}" height="${r1(h * 0.06)}" fill="${accent}"/>`;
}

// ---------- products ----------

/** Folded saree with pallu and zari border */
export function saree({ bg, body, border, zari = GOLD, pallu }) {
  const defs = fabric("body", body) + fabric("pallu", pallu ?? { kind: "stripes", colors: [border, zari, border, shade(border, 0.15)], width: 14, angle: 90 });
  const x = 150, y = 250, w = 500, h = 300;
  const layers = [0, 1, 2, 3]
    .map((i) => `<rect x="${x + 6 - i * 2}" y="${y + h - 6 + i * 13}" width="${w - 12 + i * 4}" height="16" rx="6" fill="${shade(body.base, -0.12 - i * 0.05)}"/>
<rect x="${x + 6 - i * 2}" y="${y + h + 2 + i * 13}" width="${w - 12 + i * 4}" height="4" fill="${zari}" opacity=".8"/>`)
    .reverse()
    .join("");
  return frame(
    bg,
    `${floor(400, 640, 300)}
${layers}
<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="url(#body)"/>
${zariBorder(x, y + h - 70, w, 62, border, zari)}
<path d="M${x + w * 0.52} ${y} L${x + w} ${y} L${x + w} ${y + h - 70} Z" fill="url(#pallu)"/>
<path d="M${x + w * 0.52} ${y} L${x + w} ${y + h - 70}" stroke="${shade(border, -0.3)}" stroke-width="3" opacity=".5"/>
<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="url(#soft)"/>
<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="none" stroke="${shade(body.base, -0.35)}" stroke-opacity=".35" stroke-width="2"/>`,
    defs,
  );
}

/** Pair of jhumka earrings */
export function jhumkas({ bg, metal = GOLD, gem = "#b0213a", pearl = "#f7efe2", oxidised = false }) {
  const m = oxidised ? "#8e9196" : metal;
  const md = shade(m, -0.35);
  const one = (cx) => {
    const pearls = Array.from({ length: 9 }, (_, i) => {
      const px = cx - 92 + i * 23;
      return `<line x1="${px}" y1="540" x2="${px}" y2="566" stroke="${md}" stroke-width="3"/><circle cx="${px}" cy="574" r="10" fill="${pearl}" stroke="${shade(pearl, -0.25)}" stroke-width="2"/>`;
    }).join("");
    const dots = Array.from({ length: 7 }, (_, i) => `<circle cx="${cx - 60 + i * 20}" cy="${r1(470 + Math.abs(i - 3) * -2)}" r="6" fill="${shade(m, 0.35)}"/>`).join("");
    return `<path d="M${cx} 150 c-34 0 -40 46 -6 56" fill="none" stroke="${md}" stroke-width="7" stroke-linecap="round"/>
<circle cx="${cx}" cy="245" r="46" fill="${m}"/><circle cx="${cx}" cy="245" r="46" fill="url(#soft)"/>
<circle cx="${cx}" cy="245" r="24" fill="${gem}"/><circle cx="${cx - 7}" cy="237" r="7" fill="#fff" opacity=".55"/>
${Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return `<circle cx="${r1(cx + Math.cos(a) * 36)}" cy="${r1(245 + Math.sin(a) * 36)}" r="5" fill="${shade(m, 0.4)}"/>`; }).join("")}
<rect x="${cx - 5}" y="290" width="10" height="34" fill="${md}"/>
<path d="M${cx} 322 C${cx - 60} 322 ${cx - 70} 400 ${cx - 110} 530 L${cx + 110} 530 C${cx + 70} 400 ${cx + 60} 322 ${cx} 322Z" fill="${m}"/>
<path d="M${cx} 322 C${cx - 60} 322 ${cx - 70} 400 ${cx - 110} 530 L${cx + 110} 530 C${cx + 70} 400 ${cx + 60} 322 ${cx} 322Z" fill="url(#soft)"/>
<path d="M${cx - 64} 420 Q${cx} 440 ${cx + 64} 420" fill="none" stroke="${md}" stroke-width="4"/>
${dots}
<circle cx="${cx}" cy="395" r="14" fill="${gem}"/>
<rect x="${cx - 114}" y="524" width="228" height="16" rx="8" fill="${md}"/>
${pearls}`;
  };
  return frame(bg, `${floor(400, 640, 280)}${one(270)}${one(530)}`);
}

/** Choker necklace with matching earrings */
export function necklace({ bg, metal = GOLD, gem = "#1f6b4f", stone = "#f3ece0" }) {
  const md = shade(metal, -0.35);
  const n = 15;
  const pieces = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const a = Math.PI * (0.08 + 0.84 * t);
    const cx = 400 - Math.cos(a) * 250;
    const cy = 230 + Math.sin(a) * 210;
    const big = i % 2 === 0;
    pieces.push(`<g transform="translate(${r1(cx)} ${r1(cy)}) rotate(${r1((a * 180) / Math.PI - 90)})">
<rect x="-17" y="-20" width="34" height="40" rx="7" fill="url(#gold)" stroke="${md}" stroke-width="2"/>
<rect x="-10" y="-12" width="20" height="24" rx="4" fill="${big ? gem : stone}"/>
${big ? `<line x1="0" y1="20" x2="0" y2="48" stroke="${md}" stroke-width="3"/><path d="M0 46 c-11 12 -11 24 0 30 c11 -6 11 -18 0 -30z" fill="${gem}" stroke="${md}" stroke-width="2"/><circle cx="0" cy="86" r="7" fill="${stone}"/>` : ""}
</g>`);
  }
  const ear = (cx) => `<circle cx="${cx}" cy="560" r="22" fill="url(#gold)" stroke="${md}" stroke-width="2"/><circle cx="${cx}" cy="560" r="11" fill="${gem}"/>
<path d="M${cx} 582 c-18 18 -18 44 0 54 c18 -10 18 -36 0 -54z" fill="${gem}" stroke="${md}" stroke-width="2"/><circle cx="${cx}" cy="648" r="8" fill="${stone}"/>`;
  return frame(
    bg,
    `${floor(400, 690, 260)}
<path d="M150 230 C 160 100 640 100 650 230" fill="none" stroke="${md}" stroke-width="4" stroke-dasharray="2 7" stroke-linecap="round"/>
${pieces.join("")}${ear(270)}${ear(530)}`,
  );
}

/** Stack of bangles */
export function bangles({ bg, colors }) {
  const rings = colors
    .map((c, i) => {
      const cy = 300 + i * 52;
      const gold = c === "gold";
      const col = gold ? "url(#gold)" : c;
      return `<ellipse cx="400" cy="${cy}" rx="200" ry="74" fill="none" stroke="${gold ? GOLD_D : shade(c, -0.35)}" stroke-width="${gold ? 16 : 30}"/>
<ellipse cx="400" cy="${cy - 3}" rx="200" ry="74" fill="none" stroke="${col}" stroke-width="${gold ? 12 : 24}"/>
<path d="M235 ${cy - 42} Q400 ${cy - 92} 565 ${cy - 42}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="5" stroke-linecap="round"/>
${gold ? "" : `<ellipse cx="400" cy="${cy - 3}" rx="200" ry="74" fill="none" stroke="${GOLD}" stroke-width="3" stroke-dasharray="3 12"/>`}`;
    })
    .join("");
  return frame(bg, `${floor(400, 300 + colors.length * 52 + 70, 250)}${rings}`);
}

/** Statement cocktail ring */
export function ring({ bg, metal = GOLD, gem = "#7b2a8f" }) {
  const md = shade(metal, -0.35);
  return frame(
    bg,
    `${floor(400, 630, 220)}
<ellipse cx="400" cy="470" rx="170" ry="150" fill="none" stroke="${md}" stroke-width="40"/>
<ellipse cx="400" cy="466" rx="170" ry="150" fill="none" stroke="url(#gold)" stroke-width="32"/>
<path d="M290 360 Q400 300 510 360" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="6" stroke-linecap="round"/>
${Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return `<circle cx="${r1(400 + Math.cos(a) * 112)}" cy="${r1(260 + Math.sin(a) * 92)}" r="16" fill="${i % 2 ? "#f3ece0" : shade(gem, 0.2)}" stroke="${md}" stroke-width="3"/>`; }).join("")}
<ellipse cx="400" cy="260" rx="96" ry="78" fill="url(#gold)" stroke="${md}" stroke-width="3"/>
<polygon points="400,196 458,236 440,312 360,312 342,236" fill="${gem}" stroke="${shade(gem, -0.4)}" stroke-width="3"/>
<polygon points="400,196 458,236 400,252 342,236" fill="${shade(gem, 0.3)}"/>
<polygon points="400,252 440,312 360,312" fill="${shade(gem, -0.2)}"/>
<circle cx="378" cy="226" r="9" fill="#fff" opacity=".7"/>`,
  );
}

/** Structured handbag with embroidered panel */
export function handbag({ bg, body, trim, panel }) {
  const defs = fabric("panel", panel);
  return frame(
    bg,
    `${floor(400, 650, 280)}
<path d="M290 300 C290 150 510 150 510 300" fill="none" stroke="${shade(trim, -0.3)}" stroke-width="26"/>
<path d="M290 300 C290 150 510 150 510 300" fill="none" stroke="${trim}" stroke-width="18"/>
<path d="M200 300 L600 300 L640 620 Q640 640 620 640 L180 640 Q160 640 160 620 Z" fill="${body}"/>
<path d="M226 360 L574 360 L600 590 L200 590 Z" fill="url(#panel)" stroke="${trim}" stroke-width="8"/>
<path d="M200 300 L600 300 L640 620 Q640 640 620 640 L180 640 Q160 640 160 620 Z" fill="url(#soft)"/>
<rect x="196" y="290" width="408" height="26" rx="8" fill="${trim}"/>
<rect x="372" y="300" width="56" height="44" rx="8" fill="url(#gold)" stroke="${GOLD_D}" stroke-width="2"/>
<rect x="290" y="282" width="20" height="40" rx="5" fill="url(#gold)"/><rect x="490" y="282" width="20" height="40" rx="5" fill="url(#gold)"/>`,
    defs,
  );
}

/** Envelope clutch with sequins */
export function clutch({ bg, body, flap, chain = true }) {
  const defs = fabric("body", body) + fabric("flap", flap);
  return frame(
    bg,
    `${floor(400, 600, 300)}
${chain ? `<path d="M170 330 C170 120 630 120 630 330" fill="none" stroke="${GOLD_D}" stroke-width="7" stroke-dasharray="14 6" stroke-linecap="round"/>` : ""}
<rect x="130" y="320" width="540" height="270" rx="22" fill="url(#body)"/>
<path d="M130 342 Q130 320 152 320 L648 320 Q670 320 670 342 L400 500 Z" fill="url(#flap)" stroke="${GOLD}" stroke-width="5"/>
<rect x="130" y="320" width="540" height="270" rx="22" fill="url(#soft)"/>
<circle cx="400" cy="492" r="24" fill="url(#gold)" stroke="${GOLD_D}" stroke-width="3"/><circle cx="400" cy="492" r="10" fill="#fff" opacity=".6"/>`,
    defs,
  );
}

/** Drawstring potli bag with tassels */
export function potli({ bg, body, trim = GOLD }) {
  const defs = fabric("body", body);
  const tassel = (x, y) => `<line x1="${x}" y1="${y - 60}" x2="${x}" y2="${y}" stroke="${trim}" stroke-width="4"/><circle cx="${x}" cy="${y}" r="12" fill="url(#gold)"/><path d="M${x - 10} ${y + 8} L${x - 14} ${y + 52} L${x + 14} ${y + 52} L${x + 10} ${y + 8}Z" fill="${shade(trim, -0.1)}"/>`;
  return frame(
    bg,
    `${floor(400, 680, 230)}
<path d="M300 330 C180 400 170 640 400 650 C630 640 620 400 500 330 Z" fill="url(#body)"/>
<path d="M300 330 C180 400 170 640 400 650 C630 640 620 400 500 330 Z" fill="url(#soft)"/>
<path d="M300 330 Q400 360 500 330" fill="none" stroke="${shade(body.base, -0.35)}" stroke-width="6"/>
<path d="M300 330 C280 240 330 200 330 200 L470 200 C470 200 520 240 500 330 Z" fill="${shade(body.base, 0.1)}"/>
${[330, 360, 390, 420, 450].map((x) => `<path d="M${x} 205 Q${x + 8} 270 ${x - 2} 330" fill="none" stroke="${shade(body.base, -0.25)}" stroke-width="4"/>`).join("")}
<path d="M310 210 Q300 160 340 160 Q400 150 460 160 Q500 160 490 210" fill="none" stroke="${trim}" stroke-width="8"/>
<rect x="280" y="320" width="240" height="22" rx="11" fill="url(#gold)"/>
<path d="M380 340 Q340 420 300 460" fill="none" stroke="${trim}" stroke-width="5"/><path d="M420 340 Q460 420 500 460" fill="none" stroke="${trim}" stroke-width="5"/>
${tassel(300, 520)}${tassel(500, 520)}`,
    defs,
  );
}

/** Small sling bag with long strap */
export function sling({ bg, body, strap }) {
  const defs = fabric("body", body);
  return frame(
    bg,
    `${floor(400, 660, 230)}
<path d="M250 420 C210 90 590 90 550 420" fill="none" stroke="${shade(strap, -0.3)}" stroke-width="22"/>
<path d="M250 420 C210 90 590 90 550 420" fill="none" stroke="${strap}" stroke-width="16"/>
<rect x="220" y="400" width="360" height="250" rx="40" fill="url(#body)"/>
<path d="M220 440 Q220 400 260 400 L540 400 Q580 400 580 440 L580 500 Q400 560 220 500 Z" fill="${strap}"/>
<rect x="220" y="400" width="360" height="250" rx="40" fill="url(#soft)"/>
<rect x="385" y="505" width="30" height="40" rx="6" fill="url(#gold)"/>`,
    defs,
  );
}

/** Crochet market tote with open mesh */
export function crochetTote({ bg, yarn, handle }) {
  const defs = `${patterns.mesh("mesh", yarn)}${patterns.stitch("rim", shade(yarn, -0.05))}`;
  return frame(
    bg,
    `${floor(400, 660, 260)}
<path d="M300 300 C300 140 500 140 500 300" fill="none" stroke="${handle}" stroke-width="26" stroke-linecap="round"/>
<path d="M300 300 C300 140 500 140 500 300" fill="none" stroke="${shade(handle, 0.25)}" stroke-width="6" stroke-dasharray="8 10"/>
<path d="M210 300 L590 300 L620 640 L180 640 Z" fill="${shade(yarn, -0.35)}" opacity=".35"/>
<path d="M210 300 L590 300 L620 640 L180 640 Z" fill="url(#mesh)"/>
<rect x="200" y="280" width="400" height="44" rx="10" fill="url(#rim)"/>
<rect x="176" y="620" width="448" height="30" rx="10" fill="url(#rim)"/>`,
    defs,
  );
}

/** Set of four crochet coasters */
export function coasters({ bg, colors }) {
  const one = (cx, cy, c) => {
    const rings = [118, 92, 66, 40]
      .map((r, i) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${i % 2 ? shade(c, 0.25) : c}"/><circle cx="${cx}" cy="${cy}" r="${r - 6}" fill="none" stroke="${shade(c, -0.25)}" stroke-width="5" stroke-dasharray="7 6"/>`)
      .join("");
    const scallops = Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2; return `<circle cx="${r1(cx + Math.cos(a) * 120)}" cy="${r1(cy + Math.sin(a) * 120)}" r="16" fill="${c}"/>`; }).join("");
    return `${scallops}${rings}<circle cx="${cx}" cy="${cy}" r="14" fill="${shade(c, -0.2)}"/>`;
  };
  return frame(
    bg,
    `${floor(400, 690, 300)}
${one(265, 300, colors[0])}${one(535, 300, colors[1])}${one(265, 540, colors[2])}${one(535, 540, colors[3])}`,
  );
}

/** Hand-crocheted teddy */
export function teddy({ bg, yarn, accent }) {
  const defs = patterns.stitch("yarn", yarn, 22) + patterns.stitch("light", shade(yarn, 0.35), 18) + patterns.stitch("acc", accent, 20);
  return frame(
    bg,
    `${floor(400, 690, 220)}
<ellipse cx="300" cy="620" rx="62" ry="48" fill="url(#yarn)"/><ellipse cx="500" cy="620" rx="62" ry="48" fill="url(#yarn)"/>
<ellipse cx="400" cy="520" rx="150" ry="150" fill="url(#acc)"/>
<ellipse cx="400" cy="560" rx="90" ry="80" fill="url(#light)"/>
<ellipse cx="250" cy="480" rx="44" ry="74" transform="rotate(30 250 480)" fill="url(#yarn)"/><ellipse cx="550" cy="480" rx="44" ry="74" transform="rotate(-30 550 480)" fill="url(#yarn)"/>
<circle cx="290" cy="170" r="58" fill="url(#yarn)"/><circle cx="510" cy="170" r="58" fill="url(#yarn)"/>
<circle cx="290" cy="170" r="30" fill="url(#light)"/><circle cx="510" cy="170" r="30" fill="url(#light)"/>
<circle cx="400" cy="280" r="150" fill="url(#yarn)"/>
<ellipse cx="400" cy="330" rx="66" ry="52" fill="url(#light)"/>
<ellipse cx="400" cy="310" rx="20" ry="14" fill="#3a2a24"/><path d="M400 324 Q400 350 380 352 M400 324 Q400 350 420 352" fill="none" stroke="#3a2a24" stroke-width="5" stroke-linecap="round"/>
<circle cx="345" cy="255" r="13" fill="#2a201c"/><circle cx="455" cy="255" r="13" fill="#2a201c"/><circle cx="349" cy="250" r="4" fill="#fff"/><circle cx="459" cy="250" r="4" fill="#fff"/>
<circle cx="320" cy="310" r="16" fill="#f2a3a8" opacity=".6"/><circle cx="480" cy="310" r="16" fill="#f2a3a8" opacity=".6"/>
<path d="M330 420 L400 450 L470 420 L470 470 L400 445 L330 470Z" fill="${shade(accent, -0.3)}"/><circle cx="400" cy="447" r="14" fill="${shade(accent, -0.4)}"/>`,
    defs,
  );
}

/** Crochet beanie with pompom */
export function beanie({ bg, yarn, band }) {
  const defs = patterns.stitch("yarn", yarn, 24) + patterns.stitch("band", band, 20);
  return frame(
    bg,
    `${floor(400, 640, 250)}
<path d="M180 520 C170 260 630 260 620 520 Z" fill="url(#yarn)"/>
<path d="M180 520 C170 260 630 260 620 520 Z" fill="url(#soft)"/>
${[240, 300, 360, 420, 480, 540].map((x) => `<path d="M${x} 520 Q${400 + (x - 400) * 0.6} 380 ${400 + (x - 400) * 0.2} 300" fill="none" stroke="${shade(yarn, -0.2)}" stroke-width="5" opacity=".6"/>`).join("")}
<rect x="160" y="500" width="480" height="110" rx="40" fill="url(#band)"/>
${Array.from({ length: 15 }, (_, i) => `<line x1="${190 + i * 30}" y1="512" x2="${190 + i * 30}" y2="598" stroke="${shade(band, -0.22)}" stroke-width="7" stroke-linecap="round"/>`).join("")}
<circle cx="400" cy="230" r="80" fill="${shade(band, 0.15)}"/>
${Array.from({ length: 40 }, (_, i) => { const a = i * 2.4; const rr = 20 + (i % 5) * 12; return `<circle cx="${r1(400 + Math.cos(a) * rr)}" cy="${r1(230 + Math.sin(a) * rr)}" r="14" fill="${i % 3 ? shade(band, 0.3) : shade(band, -0.1)}"/>`; }).join("")}`,
    defs,
  );
}

/** Granny square throw, folded */
export function grannyThrow({ bg, colors, edge }) {
  const squares = [];
  const size = 92;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 5; c++) {
      const x = 170 + c * size;
      const y = 230 + r * size;
      const k = (r * 5 + c) % colors.length;
      const a = colors[k];
      const b = colors[(k + 2) % colors.length];
      squares.push(`<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="${edge}"/>
<rect x="${x + 8}" y="${y + 8}" width="${size - 16}" height="${size - 16}" fill="${a}"/>
<rect x="${x + 22}" y="${y + 22}" width="${size - 44}" height="${size - 44}" fill="${b}"/>
<circle cx="${x + size / 2}" cy="${y + size / 2}" r="10" fill="${edge}"/>
<rect x="${x + 8}" y="${y + 8}" width="${size - 16}" height="${size - 16}" fill="none" stroke="${shade(a, -0.25)}" stroke-width="3" stroke-dasharray="6 5"/>`);
    }
  }
  return frame(
    bg,
    `${floor(400, 640, 280)}
<rect x="174" y="602" width="452" height="16" rx="6" fill="${shade(edge, -0.2)}"/><rect x="178" y="616" width="444" height="14" rx="6" fill="${shade(edge, -0.3)}"/>
${squares.join("")}
<rect x="170" y="230" width="460" height="368" fill="url(#soft)"/>
${Array.from({ length: 16 }, (_, i) => `<circle cx="${178 + i * 29.5}" cy="604" r="12" fill="${edge}"/>`).join("")}`,
  );
}

/** Puffy cushion */
export function cushion({ bg, face, piping, tassels = false }) {
  const defs = fabric("face", face);
  const d = "M190 230 Q400 190 610 230 Q650 400 610 570 Q400 610 190 570 Q150 400 190 230Z";
  const tassel = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})"><circle r="12" fill="${piping}"/><path d="M-10 6 L-16 56 L16 56 L10 6Z" fill="${shade(piping, 0.1)}"/></g>`;
  return frame(
    bg,
    `${floor(400, 640, 280)}
<path d="${d}" fill="url(#face)"/>
<path d="${d}" fill="none" stroke="${piping}" stroke-width="12"/>
<path d="${d}" fill="url(#soft)"/>
<path d="M240 260 Q400 290 560 260" fill="none" stroke="#000" stroke-opacity=".08" stroke-width="20"/>
<path d="M240 540 Q400 520 560 540" fill="none" stroke="#000" stroke-opacity=".08" stroke-width="20"/>
${tassels ? tassel(190, 232, 135) + tassel(610, 232, -135) + tassel(190, 568, 45) + tassel(610, 568, -45) : ""}`,
    defs,
  );
}

/** Folded blanket or throw stack */
export function blanket({ bg, layers, fringe = true }) {
  const defs = layers.map((f, i) => fabric(`l${i}`, f)).join("");
  const parts = layers
    .map((f, i) => {
      const y = 470 - i * 120;
      const x = 170 + (i % 2) * 14;
      const fr = fringe
        ? Array.from({ length: 22 }, (_, k) => `<line x1="${x + 8 + k * 20}" y1="${y + 110}" x2="${x + 8 + k * 20}" y2="${y + 132}" stroke="${shade(f.base ?? f.colors[0], -0.15)}" stroke-width="4" stroke-linecap="round"/>`).join("")
        : "";
      return `${fr}<rect x="${x}" y="${y}" width="${460}" height="${112}" rx="26" fill="url(#l${i})"/><rect x="${x}" y="${y}" width="460" height="112" rx="26" fill="url(#soft)"/>
<path d="M${x + 10} ${y + 56} Q${x + 230} ${y + 70} ${x + 450} ${y + 56}" fill="none" stroke="#000" stroke-opacity=".08" stroke-width="12"/>`;
    })
    .join("");
  return frame(bg, `${floor(400, 640, 280)}${parts}`, defs);
}

/** Folded bedsheet with two pillow covers */
export function bedsheet({ bg, sheet, pillow }) {
  const defs = fabric("sheet", sheet) + fabric("pillow", pillow ?? sheet);
  const pil = (x) => `<path d="M${x} 470 Q${x + 120} 455 ${x + 240} 470 Q${x + 255} 540 ${x + 240} 610 Q${x + 120} 625 ${x} 610 Q${x - 15} 540 ${x} 470Z" fill="url(#pillow)"/>
<path d="M${x} 470 Q${x + 120} 455 ${x + 240} 470 Q${x + 255} 540 ${x + 240} 610 Q${x + 120} 625 ${x} 610 Q${x - 15} 540 ${x} 470Z" fill="url(#soft)" stroke="${shade(sheet.base, -0.25)}" stroke-width="3"/>`;
  return frame(
    bg,
    `${floor(400, 650, 300)}
${[3, 2, 1].map((i) => `<rect x="${170 - i * 2}" y="${400 + i * 14}" width="${460 + i * 4}" height="20" rx="6" fill="${shade(sheet.base, -0.08 * i)}"/>`).join("")}
<rect x="170" y="170" width="460" height="250" rx="12" fill="url(#sheet)"/>
<rect x="170" y="170" width="460" height="46" rx="12" fill="${shade(sheet.base, -0.3)}"/>
<rect x="170" y="216" width="460" height="6" fill="${GOLD}" opacity=".7"/>
<rect x="170" y="170" width="460" height="250" rx="12" fill="url(#soft)"/>
${pil(140)}${pil(420)}`,
    defs,
  );
}

/** Table runner on a table edge */
export function runner({ bg, face, edge, table = "#8a5a3b" }) {
  const defs = fabric("face", face);
  const tassels = Array.from({ length: 9 }, (_, i) => `<g transform="translate(${282 + i * 30} 648)"><circle r="7" fill="${edge}"/><path d="M-5 4 L-7 30 L7 30 L5 4Z" fill="${edge}"/></g>`).join("");
  return frame(
    bg,
    `<path d="M80 420 L720 420 L800 800 L0 800Z" fill="${table}"/><path d="M80 420 L720 420 L800 800 L0 800Z" fill="url(#soft)"/>
<path d="M330 150 L470 150 L540 640 L260 640Z" fill="url(#face)"/>
<path d="M330 150 L470 150 L540 640 L260 640Z" fill="none" stroke="${edge}" stroke-width="14"/>
<path d="M342 168 L458 168 L520 620 L280 620Z" fill="none" stroke="${GOLD}" stroke-width="3" stroke-dasharray="10 8"/>
${tassels}`,
    defs,
  );
}

/** Brass diyas with flames */
export function diyas({ bg }) {
  const one = (cx, cy, s) => `<g transform="translate(${cx} ${cy}) scale(${s})">
<ellipse cx="0" cy="-130" rx="40" ry="60" fill="#ffd36a" opacity=".25"/>
<path d="M0 -150 C 18 -118 22 -92 0 -72 C -22 -92 -18 -118 0 -150Z" fill="#ffb02e"/>
<path d="M0 -128 C 9 -110 10 -96 0 -84 C -10 -96 -9 -110 0 -128Z" fill="#fff2b8"/>
<line x1="0" y1="-74" x2="0" y2="-56" stroke="#5a3a1a" stroke-width="5"/>
<path d="M-120 -60 Q0 -40 160 -70 Q150 30 0 40 Q-130 30 -120 -60Z" fill="url(#gold)"/>
<path d="M-120 -60 Q0 -40 160 -70 Q20 -80 -120 -60Z" fill="${GOLD_D}"/>
<path d="M-110 -30 Q0 -10 140 -40" fill="none" stroke="${shade(GOLD, 0.5)}" stroke-width="5" opacity=".7"/>
${Array.from({ length: 7 }, (_, i) => `<circle cx="${-84 + i * 30}" cy="${r1(-2 + Math.abs(i - 3) * -1)}" r="5" fill="${GOLD_D}"/>`).join("")}
<path d="M-50 36 L50 36 L70 70 L-70 70Z" fill="url(#gold)"/><rect x="-80" y="66" width="160" height="16" rx="6" fill="${GOLD_D}"/>
</g>`;
  return frame(bg, `${floor(400, 700, 320)}${one(250, 380, 0.85)}${one(550, 380, 0.85)}${one(250, 610, 0.85)}${one(550, 610, 0.85)}`);
}

/** Carved wooden elephant */
export function elephant({ bg, wood = "#8a5a35", cloth = "#b0213a" }) {
  const wd = shade(wood, -0.3);
  return frame(
    bg,
    `${floor(400, 690, 270)}
<rect x="250" y="500" width="60" height="180" rx="18" fill="${wd}"/><rect x="480" y="500" width="60" height="180" rx="18" fill="${wd}"/>
<ellipse cx="420" cy="430" rx="220" ry="150" fill="${wood}"/>
<rect x="300" y="510" width="62" height="175" rx="18" fill="${wood}"/><rect x="530" y="510" width="62" height="175" rx="18" fill="${wood}"/>
<path d="M630 400 Q690 420 670 500" fill="none" stroke="${wood}" stroke-width="14" stroke-linecap="round"/>
<circle cx="230" cy="330" r="110" fill="${wood}"/>
<path d="M150 360 C 110 460 120 560 170 620 C 186 640 214 626 200 604 C 170 550 170 480 210 410Z" fill="${wood}"/>
<path d="M240 260 C 330 230 370 300 350 380 C 340 430 290 440 260 420Z" fill="${shade(wood, 0.15)}"/>
<path d="M190 420 Q170 470 130 470" fill="none" stroke="#f3e9d8" stroke-width="16" stroke-linecap="round"/>
<circle cx="200" cy="320" r="10" fill="#2a1a10"/>
<path d="M330 300 L540 300 Q560 420 540 470 L330 470 Q310 420 330 300Z" fill="${cloth}"/>
<path d="M330 300 L540 300 Q560 420 540 470 L330 470 Q310 420 330 300Z" fill="none" stroke="${GOLD}" stroke-width="10"/>
${Array.from({ length: 6 }, (_, i) => `<circle cx="${350 + i * 34}" cy="482" r="8" fill="${GOLD}"/>`).join("")}
<path d="M380 340 l55 50 l55 -50 M380 420 l55 -40 l55 40" fill="none" stroke="${GOLD}" stroke-width="6"/>
${Array.from({ length: 8 }, (_, i) => `<path d="M${270 + i * 40} 590 q10 -10 20 0" fill="none" stroke="${wd}" stroke-width="5"/>`).join("")}
<ellipse cx="420" cy="430" rx="220" ry="150" fill="url(#soft)"/>`,
  );
}

/** Framed folk painting of fish (Madhubani style) */
export function fishArt({ bg, paper = "#f4e7cf", ink = "#b0213a", ink2 = "#1f4e79", frameCol = "#5a3a22" }) {
  const fish = (cx, cy, flip, col) => `<g transform="translate(${cx} ${cy}) scale(${flip} 1)">
<path d="M-130 0 C -80 -80 60 -80 100 0 C 60 80 -80 80 -130 0Z" fill="${col}"/>
<path d="M100 0 L160 -50 L150 0 L160 50Z" fill="${col}"/>
<path d="M-110 0 C -70 -56 50 -56 84 0 C 50 56 -70 56 -110 0Z" fill="none" stroke="${paper}" stroke-width="5"/>
${Array.from({ length: 5 }, (_, i) => `<path d="M${-60 + i * 28} -30 q14 30 0 60" fill="none" stroke="${paper}" stroke-width="5"/>`).join("")}
<circle cx="-92" cy="-10" r="12" fill="${paper}"/><circle cx="-92" cy="-10" r="5" fill="#222"/></g>`;
  const border = Array.from({ length: 12 }, (_, i) => `<path d="M${200 + i * 36} 200 l18 22 l18 -22" fill="none" stroke="${ink}" stroke-width="5"/><path d="M${200 + i * 36} 600 l18 -22 l18 22" fill="none" stroke="${ink}" stroke-width="5"/>`).join("");
  return frame(
    bg,
    `<rect x="130" y="130" width="540" height="540" rx="6" fill="${frameCol}"/><rect x="150" y="150" width="500" height="500" fill="${shade(frameCol, 0.25)}"/>
<rect x="180" y="180" width="440" height="440" fill="${paper}"/>
${border}
<rect x="196" y="196" width="408" height="408" fill="none" stroke="${ink2}" stroke-width="4"/>
${fish(400, 330, 1, ink)}${fish(400, 480, -1, ink2)}
<circle cx="250" cy="405" r="10" fill="${ink}"/><circle cx="550" cy="405" r="10" fill="${ink2}"/>
<rect x="130" y="130" width="540" height="540" rx="6" fill="url(#soft)" opacity=".6"/>`,
  );
}

/** Painted terracotta vase */
export function vase({ bg, clay = "#b5603a", paint = "#f3e6cc", accent = "#1f4e79" }) {
  const d = "M330 170 L470 170 Q470 200 455 220 Q600 320 590 470 Q580 620 460 660 L340 660 Q220 620 210 470 Q200 320 345 220 Q330 200 330 170Z";
  return frame(
    bg,
    `${floor(400, 670, 220)}
<path d="${d}" fill="${clay}"/>
<rect x="318" y="160" width="164" height="22" rx="10" fill="${shade(clay, -0.2)}"/>
<path d="M240 380 Q400 410 560 380" fill="none" stroke="${paint}" stroke-width="14"/>
<path d="M232 520 Q400 550 568 520" fill="none" stroke="${paint}" stroke-width="14"/>
${Array.from({ length: 7 }, (_, i) => `<circle cx="${280 + i * 40}" cy="${r1(452 + Math.abs(i - 3) * -2)}" r="14" fill="${accent}"/><circle cx="${280 + i * 40}" cy="${r1(452 + Math.abs(i - 3) * -2)}" r="5" fill="${paint}"/>`).join("")}
${Array.from({ length: 8 }, (_, i) => `<path d="M${270 + i * 37} 600 l18 -30 l18 30" fill="none" stroke="${paint}" stroke-width="6"/>`).join("")}
<path d="${d}" fill="url(#soft)"/>
<path d="M300 300 Q260 420 280 560" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="16" stroke-linecap="round"/>`,
  );
}

/** Stole draped over a rod, with fringe */
export function stole({ bg, face, fringeCol }) {
  const defs = fabric("face", face);
  const d = "M230 190 L570 190 Q590 420 560 600 L240 600 Q210 420 230 190Z";
  return frame(
    bg,
    `<rect x="150" y="170" width="500" height="22" rx="11" fill="#6b4a2f"/><circle cx="150" cy="181" r="20" fill="#6b4a2f"/><circle cx="650" cy="181" r="20" fill="#6b4a2f"/>
${floor(400, 700, 230)}
<path d="${d}" fill="url(#face)"/>
${[300, 370, 440, 510].map((x) => `<path d="M${x} 200 Q${x + 14} 400 ${x - 4} 600" fill="none" stroke="#000" stroke-opacity=".1" stroke-width="16"/>`).join("")}
<path d="${d}" fill="url(#soft)"/>
<rect x="240" y="560" width="320" height="40" fill="${fringeCol}" opacity=".85"/>
${Array.from({ length: 27 }, (_, i) => `<line x1="${246 + i * 12}" y1="600" x2="${244 + i * 12}" y2="${640 + (i % 3) * 6}" stroke="${fringeCol}" stroke-width="4" stroke-linecap="round"/>`).join("")}`,
    defs,
  );
}

/** Three silk scrunchies */
export function scrunchies({ bg, colors }) {
  const one = (cx, cy, c) => `<circle cx="${cx}" cy="${cy}" r="104" fill="none" stroke="${shade(c, -0.25)}" stroke-width="80"/>
<circle cx="${cx}" cy="${cy}" r="104" fill="none" stroke="${c}" stroke-width="66" stroke-dasharray="18 10"/>
<circle cx="${cx}" cy="${cy}" r="104" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="10" stroke-dasharray="10 18"/>`;
  return frame(bg, `${floor(400, 680, 300)}${one(270, 300, colors[0])}${one(530, 330, colors[1])}${one(400, 520, colors[2])}`);
}

/** Face serum bottle with dropper */
export function serum({ bg, liquid = "#e7a7a0", label = "#f7f0e6", cap = "#2b2024" }) {
  return frame(
    bg,
    `${floor(400, 690, 200)}
<rect x="370" y="110" width="60" height="120" rx="28" fill="${cap}"/>
<rect x="356" y="220" width="88" height="70" rx="8" fill="${shade(cap, 0.2)}"/>
<path d="M300 300 Q300 280 320 280 L480 280 Q500 280 500 300 L520 640 Q520 670 490 670 L310 670 Q280 670 280 640Z" fill="${shade(liquid, 0.35)}" opacity=".85"/>
<path d="M290 420 L510 420 L520 640 Q520 670 490 670 L310 670 Q280 670 280 640Z" fill="${liquid}"/>
<rect x="316" y="440" width="168" height="150" rx="8" fill="${label}"/>
<text x="400" y="505" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="30" font-weight="700" fill="${cap}" letter-spacing="2">HI-LOOK</text>
<text x="400" y="545" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="20" fill="${cap}" letter-spacing="1">FACE SERUM</text>
<text x="400" y="572" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="15" fill="${cap}">30 ml</text>
<path d="M320 300 L330 640" stroke="#fff" stroke-opacity=".5" stroke-width="12" stroke-linecap="round"/>`,
  );
}

/** Lipstick trio */
export function lipsticks({ bg, shades }) {
  const one = (cx, c, tall) => `<rect x="${cx - 46}" y="${470 - tall}" width="92" height="${tall}" rx="6" fill="url(#gold)"/>
<path d="M${cx - 34} ${470 - tall} L${cx - 34} ${380 - tall} Q${cx - 34} ${340 - tall} ${cx + 34} ${320 - tall} L${cx + 34} ${470 - tall}Z" fill="${c}"/>
<path d="M${cx - 22} ${460 - tall} L${cx - 22} ${380 - tall}" stroke="#fff" stroke-opacity=".35" stroke-width="8" stroke-linecap="round"/>
<rect x="${cx - 56}" y="470" width="112" height="180" rx="10" fill="#2b2024"/>
<rect x="${cx - 56}" y="470" width="112" height="16" fill="${GOLD}"/>
<rect x="${cx - 40}" y="500" width="10" height="130" rx="5" fill="#fff" opacity=".15"/>`;
  return frame(bg, `${floor(400, 660, 260)}${one(250, shades[0], 60)}${one(400, shades[1], 100)}${one(550, shades[2], 40)}`);
}

/** Kajal pencils */
export function kajal({ bg, body = "#2b2024", accent = GOLD }) {
  const one = (y, rot) => `<g transform="rotate(${rot} 400 ${y})">
<rect x="170" y="${y - 22}" width="420" height="44" rx="6" fill="${body}"/>
<rect x="560" y="${y - 22}" width="60" height="44" fill="${accent}"/>
<path d="M620 ${y - 22} L680 ${y - 6} L680 ${y + 6} L620 ${y + 22}Z" fill="#d9b88a"/>
<path d="M664 ${y - 10} L690 ${y} L664 ${y + 10}Z" fill="#111"/>
<rect x="170" y="${y - 22}" width="420" height="8" fill="#fff" opacity=".18"/>
<text x="260" y="${y + 8}" font-family="Helvetica, Arial, sans-serif" font-size="22" font-weight="700" fill="${accent}" letter-spacing="3">HI-LOOK KAJAL</text></g>`;
  return frame(bg, `${floor(400, 640, 280)}${one(330, -8)}${one(440, 0)}${one(550, 8)}`);
}

// ---------- non-product art ----------

/** Simple elevator illustration for the About page */
export function elevator({ bg = "#efe6da" }) {
  return frame(
    bg,
    `<rect x="190" y="120" width="420" height="580" rx="10" fill="#d9cfc2"/>
<rect x="220" y="150" width="360" height="520" fill="#c2b6a6"/>
<rect x="230" y="160" width="168" height="500" fill="#e9e2d6"/><rect x="402" y="160" width="168" height="500" fill="#e2d9cb"/>
<rect x="230" y="160" width="340" height="500" fill="url(#soft)"/>
<rect x="355" y="80" width="90" height="34" rx="6" fill="#2a2422"/><text x="400" y="105" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="22" font-weight="700" fill="#e8c15a">3 ▲</text>
<rect x="630" y="360" width="44" height="100" rx="8" fill="#2a2422"/><circle cx="652" cy="392" r="10" fill="#e8c15a"/><circle cx="652" cy="428" r="10" fill="#8b8077"/>
<line x1="400" y1="160" x2="400" y2="660" stroke="#a89c8c" stroke-width="4"/>
${floor(400, 720, 300)}`,
  );
}
