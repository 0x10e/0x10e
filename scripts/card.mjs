// Header and activity chart for the README, drawn as SVG in a light and a dark version.
//
// Both are transparent, so they sit directly on the GitHub page. The header has the name in
// Bricolage Grotesque (embedded, GitHub images cannot load fonts) and the Anarky mark in hex
// characters, like on the site. A bright band crosses the mark; it stops with prefers-reduced-motion.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const W = 840;
const MONO = "'JetBrains Mono', 'Cascadia Mono', Consolas, 'DejaVu Sans Mono', Menlo, monospace";
const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";
const THEMES = {
  light: { text: "#1f2328", muted: "#59636e", empty: "#d1d9e0", art: "#818b98", shades: ["#1f2328", "#59636e", "#8c959f", "#b7bfc8", "#d8dee4"] },
  dark: { text: "#f0f6fc", muted: "#9198a1", empty: "#2a313c", art: "#6e7681", shades: ["#f0f6fc", "#a9b1bb", "#767e89", "#4e5661", "#333a44"] },
};

const n = (v) => +v.toFixed(1);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const num = (v) => Number(v).toLocaleString("tr-TR");

// ── the Anarky mark in characters ──────────────────────────────────────────────
const COLS = 48;
const ROWS = 21;
const CW = 7.2; // cell width in px
const CH = 11; // cell height in px
const ART_X = 494;
const ART_Y = 4;

function hash(x, y) {
  let h = (x * 73856093) ^ (y * 19349663);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

// distance to the mark: negative inside the strokes
function markDistance(px, py, R, stroke) {
  const ring = Math.abs(Math.hypot(px, py) - R) - stroke;
  const left = distToSegment(px, py, 0, -R, -0.58 * R, 0.85 * R) - stroke;
  const right = distToSegment(px, py, 0, -R, 0.58 * R, 0.85 * R) - stroke;
  const bar = distToSegment(px, py, -1.18 * R, 0.1 * R, 1.18 * R, 0.1 * R) - stroke;
  return Math.min(ring, left, right, bar);
}

function art() {
  const FILL = ["e", "0", "x", "8", "e", "1", "e", "x"];
  const R = 96;
  const rows = [];
  for (let r = 0; r < ROWS; r++) {
    let text = "";
    for (let c = 0; c < COLS; c++) {
      const px = (c + 0.5) * CW - (COLS * CW) / 2;
      const py = (r + 0.5) * CH - (ROWS * CH) / 2;
      const front = markDistance(px, py, R, 6.8);
      // a dimmer copy behind and below gives the mark a thick edge
      const back = markDistance(px - 7, py - 8, R, 6.8);
      const h = hash(c, r);
      if (front < 0) text += FILL[h % FILL.length];
      else if (back < 0) text += h % 3 === 0 ? ":" : ".";
      else text += " ";
    }
    rows.push(text);
  }
  return rows;
}

// ── the header ────────────────────────────────────────────────────────────────
function renderHeader(theme) {
  const H = 240;
  const c = THEMES[theme];
  const font = readFileSync(join(root, "assets/fonts/BricolageGrotesque-700-name.ttf")).toString("base64");
  const textW = COLS * CW;
  const rows = art().map((t, r) => `<text x="${ART_X}" y="${ART_Y + r * CH + 9}" textLength="${textW}" lengthAdjust="spacing" xml:space="preserve">${esc(t)}</text>`).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="0x10e">
  <defs><clipPath id="band"><rect class="band" x="${ART_X}" y="-50" width="${textW}" height="44"/></clipPath></defs>
  <style>
    @font-face { font-family: 'BricolageEmbedded'; font-weight: 700; src: url(data:font/ttf;base64,${font}) format('truetype'); }
    .name { font: 700 156px 'BricolageEmbedded', ${SANS}; letter-spacing: -7px; fill: ${c.text}; }
    .art text { font: 11px ${MONO}; fill: ${c.art}; }
    .bright text { fill: ${c.text}; }
    .band { animation: scan 8s cubic-bezier(.4,0,.2,1) infinite; }
    @keyframes scan { 0% { transform: translateY(0); } 50%, 100% { transform: translateY(${H + 60}px); } }
    @media (prefers-reduced-motion: reduce) { .band { animation: none; } }
  </style>
  <text class="name" x="-6" y="172">0x10e</text>
  <g class="art">${rows}</g>
  <g class="art bright" clip-path="url(#band)">${rows}</g>
</svg>
`;
}

// ── activity: commits per week for a year, and the languages ──────────────────
function renderActivity(data, theme) {
  const H = 232;
  const BASE = 132;
  const c = THEMES[theme];
  const weeks = data.weeks;
  const peak = Math.max(...weeks, 1);
  const step = W / weeks.length;

  const bars = weeks.map((count, i) => {
    const h = count ? Math.max(6, (count / peak) * 84) : 3;
    return `<rect x="${n(i * step + (step - 10) / 2)}" y="${n(BASE - h)}" width="10" height="${n(h)}" rx="${count ? 2 : 1.5}" fill="${count ? c.text : c.empty}"/>`;
  }).join("");

  const monthName = new Intl.DateTimeFormat("tr-TR", { month: "short", timeZone: "Europe/Istanbul" });
  const now = data.updatedAt ? Date.parse(data.updatedAt) : Date.now();
  let months = "";
  let lastMonth = null;
  let lastX = -100;
  weeks.forEach((_, i) => {
    const start = new Date(now - (weeks.length - i) * 7 * 86400000);
    const month = start.getMonth();
    const x = i * step;
    if (lastMonth !== null && month !== lastMonth && x - lastX > 44 && x < W - 30) {
      months += `<text class="muted" x="${n(x + 3)}" y="156">${monthName.format(start)}</text>`;
      lastX = x;
    }
    lastMonth = month;
  });

  let segmentX = 0;
  let legendX = 0;
  let languages = "";
  data.languages.forEach((l, i) => {
    const w = l.share * W;
    const share = l.share.toLocaleString("tr-TR", { style: "percent", maximumFractionDigits: 0 });
    languages += `<rect x="${n(segmentX)}" y="184" width="${n(Math.max(1, w - 3))}" height="8" rx="2" fill="${c.shades[i]}"/>`;
    languages += `<rect x="${n(legendX)}" y="211" width="10" height="10" rx="2" fill="${c.shades[i]}"/><text x="${n(legendX + 18)}" y="221">${esc(l.name)} <tspan class="muted">${share}</tspan></text>`;
    segmentX += w;
    legendX += 18 + (l.name.length + share.length + 1) * 8 + 26;
  });

  const summary = `Son 30 günde ${num(data.recent)} commit, toplam ${num(data.commits)}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(summary)}">
  <style>
    text { font: 15px ${SANS}; fill: ${c.text}; }
    .summary { font-size: 18px; font-weight: 600; }
    .muted { fill: ${c.muted}; }
  </style>
  <text class="summary" x="0" y="20">${esc(summary)}</text>
  <text class="muted" x="${W}" y="20" text-anchor="end">${num(data.repos)} depo, ${num(data.languageCount)} dil</text>
  ${bars}
  ${months}
  ${languages}
</svg>
`;
}

export function writeImages(data) {
  for (const theme of Object.keys(THEMES)) {
    writeFileSync(join(root, `assets/header-${theme}.svg`), renderHeader(theme));
    writeFileSync(join(root, `assets/activity-${theme}.svg`), renderActivity(data, theme));
  }
}
