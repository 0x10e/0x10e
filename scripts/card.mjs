// Profile card and link buttons for the README, drawn as SVG.
//
// Design: ink background, the name in Bricolage Grotesque (embedded, GitHub images cannot load
// fonts), and the Anarky mark drawn in hex characters on the right, like on the site.
// Effects: a bright band scanning the mark, short glitches on a few rows, a blinking caret,
// staggered rise of the numbers and growing bars. All of it stops with prefers-reduced-motion.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const W = 840;
const H = 568;
const INK = "#0b0d14";
const TEXT = "#eef0f5";
const MUTED = "#7a8296";
const MONO = "'JetBrains Mono', 'Cascadia Mono', Consolas, 'DejaVu Sans Mono', Menlo, monospace";
const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI Variable Display', 'Segoe UI', Helvetica, Arial, sans-serif";

const n = (v) => +v.toFixed(1);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const num = (v) => Number(v).toLocaleString("tr-TR");
const delay = (s) => `style="animation-delay:${s.toFixed(2)}s"`;
const line = (y) => `<path d="M40 ${y}H800" stroke="#fff" stroke-opacity=".09"/>`;

// ── the Anarky mark in characters ──────────────────────────────────────────────
const COLS = 48;
const ROWS = 21;
const CW = 7.2; // cell width in px
const CH = 11; // cell height in px
const ART_X = 454;
const ART_Y = 22;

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

function scramble(text, seed) {
  const symbols = "0123456789!@#$%^&*<>~§±_";
  return [...text].map((ch, i) => (ch === " " ? " " : symbols[hash(i + seed, seed) % symbols.length])).join("");
}

// ── the card ──────────────────────────────────────────────────────────────────
export function renderCard(data) {
  const font = readFileSync(join(root, "assets/fonts/BricolageGrotesque-700.ttf")).toString("base64");
  const weeks = data.weeks;
  const peak = Math.max(...weeks, 1);
  const WEEKS = weeks.length;
  const step = 760 / WEEKS;

  const rows = art();
  const textW = COLS * CW;
  const rowY = (r) => ART_Y + r * CH + 9;
  const baseRows = rows.map((t, r) => `<text x="${ART_X}" y="${rowY(r)}" textLength="${textW}" lengthAdjust="spacing" xml:space="preserve">${esc(t)}</text>`).join("");
  const brightRows = baseRows;
  const glitchIdx = [3, 6, 8, 11, 13, 15];
  const glitchRows = glitchIdx.map((r, i) => `<text class="gl g${i}" x="${ART_X}" y="${rowY(r)}" textLength="${textW}" lengthAdjust="spacing" xml:space="preserve">${esc(scramble(rows[r], r * 7 + i))}</text>`).join("");

  const stats = [
    ["COMMIT", num(data.commits)],
    ["SON 30 GÜN", num(data.recent)],
    [`DEPO · ${data.privateRepos} ÖZEL`, num(data.repos)],
    ["DİL", num(data.languageCount)],
  ].map(([title, value], i) => {
    const x = 40 + i * 190;
    return `${i ? `<path d="M${x - 22} 292v64" stroke="#fff" stroke-opacity=".09"/>` : ""}
  <g class="rise" ${delay(0.2 + i * 0.1)}><text class="value" x="${x}" y="334">${value}</text><text class="label" x="${x}" y="358">${esc(title)}</text></g>`;
  }).join("\n  ");

  const bars = weeks.map((c, i) => {
    const h = c ? Math.max(6, (c / peak) * 52) : 3;
    const recent = i >= WEEKS - 8;
    const x = n(40 + i * step + (step - 9) / 2);
    return `<rect class="bar" x="${x}" y="${n(470 - h)}" width="9" height="${n(h)}" rx="3" fill="${c ? (recent ? TEXT : "#a3a9b8") : "#fff"}" fill-opacity="${c ? 1 : 0.1}" ${delay(0.5 + i * 0.014)}/>`;
  }).join("");

  const monthName = new Intl.DateTimeFormat("tr-TR", { month: "short", timeZone: "Europe/Istanbul" });
  const now = data.updatedAt ? Date.parse(data.updatedAt) : Date.now();
  let months = "";
  let lastMonth = null;
  let lastX = -100;
  weeks.forEach((_, i) => {
    const start = new Date(now - (WEEKS - i) * 7 * 86400000);
    const month = start.getMonth();
    const x = 40 + i * step;
    if (lastMonth !== null && month !== lastMonth && x - lastX > 40 && x < 770) {
      months += `<text class="month" x="${n(x)}" y="490">${monthName.format(start)}</text>`;
      lastX = x;
    }
    lastMonth = month;
  });

  const shades = ["#eef0f5", "#a3a9b8", "#737886", "#4a4e5a", "#30333c"];
  let lx = 40;
  let legendX = 40;
  let segments = "";
  let legend = "";
  data.languages.forEach((l, i) => {
    const w = Math.max(4, l.share * 760);
    segments += `<rect x="${n(lx)}" y="524" width="${n(Math.max(1, Math.min(w - 3, 800 - lx)))}" height="5" rx="2.5" fill="${shades[i]}"/>`;
    lx += w;
    const label = `${esc(l.name)}  ${l.share.toLocaleString("tr-TR", { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 })}`;
    legend += `<rect x="${n(legendX)}" y="540" width="8" height="8" rx="2.5" fill="${shades[i]}"/><text class="small" x="${n(legendX + 16)}" y="548">${label}</text>`;
    legendX += 16 + label.length * 6.4 + 28;
  });

  const label = `0x10e: ${num(data.commits)} commit, son 30 günde ${num(data.recent)} commit, ${data.repos} depo, ${data.languageCount} dil. Kişisel siteyi aç.`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">
  <defs>
    <clipPath id="card"><rect width="${W}" height="${H}" rx="22"/></clipPath>
    <clipPath id="band"><rect class="bandrect" x="${ART_X - 10}" y="${ART_Y - 40}" width="${textW + 20}" height="34"/></clipPath>
    <radialGradient id="glow"><stop stop-color="${TEXT}" stop-opacity=".1"/><stop offset="1" stop-color="${TEXT}" stop-opacity="0"/></radialGradient>
    <linearGradient id="beam"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <clipPath id="inner"><rect x="40" width="760" height="${H}"/></clipPath>
  </defs>
  <style>
    @font-face { font-family: 'BricolageEmbedded'; font-weight: 700; src: url(data:font/ttf;base64,${font}) format('truetype'); }
    text { font-family: ${SANS}; fill: ${TEXT}; }
    .name { font-family: 'BricolageEmbedded', ${SANS}; font-weight: 700; font-size: 92px; letter-spacing: -4px; }
    .value { font-family: 'BricolageEmbedded', ${SANS}; font-weight: 700; font-size: 44px; letter-spacing: -1.5px; }
    .mono { font-family: ${MONO}; }
    .label { font-size: 11px; font-weight: 600; letter-spacing: 1.6px; fill: ${MUTED}; }
    .small { font-size: 12px; fill: #a3a9b8; }
    .month { font-size: 10px; fill: #6d7384; }
    .art text { font-family: ${MONO}; font-size: 11px; fill: #7d869b; }
    .bright text { fill: ${TEXT}; }
    .gl { opacity: 0; fill: ${TEXT}; font-family: ${MONO}; font-size: 11px; }
    .rise { animation: rise .7s cubic-bezier(.22,1,.36,1) both; }
    @keyframes rise { from { opacity: 0; transform: translateY(10px); } }
    .bar { transform-box: fill-box; transform-origin: center bottom; animation: grow .9s cubic-bezier(.22,1,.36,1) both; }
    @keyframes grow { from { transform: scaleY(0); } }
    .bandrect { animation: scan 6s cubic-bezier(.4,0,.2,1) infinite; }
    @keyframes scan { 0% { transform: translateY(0); } 55%, 100% { transform: translateY(${ROWS * CH + 80}px); } }
    .gl { animation: glitch 5s steps(1) infinite; }
    .g0 { animation-duration: 4.3s; animation-delay: .4s; } .g1 { animation-duration: 6.1s; animation-delay: 1.9s; }
    .g2 { animation-duration: 5.2s; animation-delay: 3.1s; } .g3 { animation-duration: 7.3s; animation-delay: .9s; }
    .g4 { animation-duration: 4.8s; animation-delay: 2.6s; } .g5 { animation-duration: 6.7s; animation-delay: 4.2s; }
    @keyframes glitch { 0%, 90%, 100% { opacity: 0; } 91%, 94% { opacity: .95; } 95%, 97% { opacity: 0; } 98% { opacity: .6; } }
        .beamline { animation: sweep 9s cubic-bezier(.4,0,.2,1) infinite; }
    .back { animation-direction: reverse; animation-duration: 12s; }
    @keyframes sweep { 0% { transform: translateX(-220px); } 55%, 100% { transform: translateX(840px); } }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } .bandrect, .beamline { display: none; } }
  </style>
  <g clip-path="url(#card)">
    <rect width="${W}" height="${H}" fill="${INK}"/>
    <ellipse cx="${ART_X + textW / 2}" cy="${ART_Y + (ROWS * CH) / 2}" rx="230" ry="170" fill="url(#glow)"/>
  </g>
  <rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="22" fill="none" stroke="#fff" stroke-opacity=".12"/>

  <g class="art">${baseRows}</g>
  <g class="art bright" clip-path="url(#band)">${brightRows}</g>
  <g class="art">${glitchRows}</g>

  <g class="rise">
    <rect x="40" y="46" width="52" height="24" rx="7" fill="#fff" fill-opacity=".07" stroke="#fff" stroke-opacity=".12"/>
    <text x="66" y="63" text-anchor="middle" font-size="12" font-weight="700" letter-spacing=".6">ONLY</text>
    <text class="name" x="36" y="168">0x10e</text>
    <text class="mono small" x="40" y="204">Otomasyon</text>
    <text class="mono" x="40" y="232" font-size="12" fill="${MUTED}" style="fill:${MUTED}">0x10e.github.io/0x10e ↗</text>
  </g>
  ${line(268)}

  ${stats}
  ${line(380)}

  <text class="label" x="40" y="406">SON 52 HAFTA</text>
  <text class="small" x="800" y="406" text-anchor="end">${esc(data.updated)}</text>
  ${bars}
  ${months}
  ${line(504)}

  ${segments}
  ${legend}
  <g clip-path="url(#inner)">
    <rect class="beamline back" y="379.5" width="220" height="1" fill="url(#beam)"/>
    <rect class="beamline" y="503.5" width="220" height="1" fill="url(#beam)"/>
  </g>
</svg>
`;
}

// ── link buttons: a pill with a light that runs around its border ──────────────
export function renderButton(label, startAt) {
  const w = 168;
  const h = 46;
  const r = h / 2;
  const perimeter = 2 * (w - h) + 2 * Math.PI * r;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">
  <style>
    text { font: 600 14px ${SANS}; fill: ${TEXT}; letter-spacing: .2px; }
    .run { fill: none; stroke: #fff; stroke-width: 1.5; stroke-linecap: round; stroke-dasharray: 46 ${n(perimeter)}; stroke-dashoffset: 0; animation: run 4.5s linear ${startAt}s infinite; opacity: .85; }
    @keyframes run { to { stroke-dashoffset: -${n(perimeter + 46)}; } }
    .dot { animation: pulse 2.4s ease-in-out ${startAt}s infinite; }
    @keyframes pulse { 0%, 100% { opacity: .45; } 50% { opacity: 1; } }
    @media (prefers-reduced-motion: reduce) { .run, .dot { animation: none; } .run { display: none; } }
  </style>
  <rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="${r - 0.5}" fill="${INK}" stroke="#fff" stroke-opacity=".14"/>
  <rect class="run" x=".75" y=".75" width="${w - 1.5}" height="${h - 1.5}" rx="${r - 0.75}"/>
  <circle class="dot" cx="26" cy="${h / 2}" r="3" fill="${TEXT}"/>
  <text x="44" y="${h / 2 + 5}">${esc(label)}</text>
  <text x="${w - 26}" y="${h / 2 + 5}" text-anchor="end" style="fill:${MUTED}">↗</text>
</svg>
`;
}
