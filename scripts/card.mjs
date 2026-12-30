// Draws the README images as SVG, each in a light and a dark version, and writes the project
// list into README.md and docs/assets/projects.json.
//
//   header-*    the name decodes from random hex digits; nested hexagons (0x = hex) twist beside it
//   stats-*     one strip per project: version, downloads, commits, last release, commits per day for 30 days
//   activity-*  commits per week for a year, coloured by project, and the languages
//
// All images are transparent. The first frame of each is already complete, so a paused image never
// looks empty; motion loops on top of it and stops with prefers-reduced-motion.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const W = 840;
const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";
const THEMES = {
  light: { text: "#1f2328", muted: "#59636e", empty: "#d1d9e0", other: "#afb8c1", shades: ["#1f2328", "#59636e", "#8c959f", "#b7bfc8", "#d8dee4"] },
  dark: { text: "#f0f6fc", muted: "#9198a1", empty: "#2a313c", other: "#59626d", shades: ["#f0f6fc", "#a9b1bb", "#767e89", "#4e5661", "#333a44"] },
};
const REDUCED = "@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }";

const n = (v) => +v.toFixed(1);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const num = (v) => Number(v).toLocaleString("tr-TR");
const day = (iso) => new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short", timeZone: "Europe/Istanbul" }).format(new Date(iso));
const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const projectConfig = () => JSON.parse(readFileSync(join(root, "scripts/projects.json"), "utf8"));

// ── header ────────────────────────────────────────────────────────────────────
const ADVANCE = { 0: 665, x: 569, 1: 346, e: 581 }; // glyph widths of the font, per 1000 units
const PALETTE = ["#d3352c", "#e0703a", "#3f74e8", "#0f9468"];

function mix(t) { // colour along the palette, t from 0 to 1
  const at = Math.min(PALETTE.length - 1.001, t * (PALETTE.length - 1));
  const [a, b] = [PALETTE[Math.floor(at)], PALETTE[Math.floor(at) + 1]].map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
  return `#${a.map((v, i) => Math.round(v + (b[i] - v) * (at % 1)).toString(16).padStart(2, "0")).join("")}`;
}

function renderHeader(theme) {
  const H = 300;
  const SIZE = 150;
  const c = THEMES[theme];
  const font = readFileSync(join(root, "assets/fonts/BricolageGrotesque-700-name.ttf")).toString("base64");

  // Every letter runs through random digits and settles one after the other, once per 12 s.
  const STEP = 0.6; // percent of the cycle one digit stays
  const DIGITS = "3a7d59c2b84e6";
  let css = "";
  let letters = "";
  let x = -5;
  [..."0x10e"].forEach((letter, k) => {
    const width = (ADVANCE[letter] / 1000) * SIZE;
    const steps = 5 + k * 3;
    for (let a = 0; a < 4; a++) {
      const shown = Array.from({ length: steps }, (_, s) => s).filter((s) => s % 4 === a);
      css += `@keyframes s${k}${a} { 0% { opacity: ${a ? 0 : 1}; } ${shown.map((s) => `${n(s * STEP)}% { opacity: 1; } ${n((s + 1) * STEP)}% { opacity: 0; }`).join(" ")} 100% { opacity: 0; } }\n    `;
      letters += `<text class="digit" x="${n(x)}" y="190" textLength="${n(width - 6)}" lengthAdjust="spacingAndGlyphs" fill="${mix(k / 4)}" style="animation-name:s${k}${a}">${DIGITS[(k * 5 + a * 3) % DIGITS.length]}</text>`;
    }
    css += `@keyframes l${k} { 0% { opacity: 0; } ${n(steps * STEP)}%, 100% { opacity: 1; } }\n    `;
    letters += `<text class="letter" x="${n(x)}" y="190" style="animation-name:l${k}">${letter}</text>`;
    x += width - 6;
  });

  const COUNT = 17;
  const hexagon = (r) => Array.from({ length: 6 }, (_, i) => `${n(r * Math.sin((i * Math.PI) / 3))},${n(-r * Math.cos((i * Math.PI) / 3))}`).join(" ");
  const hexagons = Array.from({ length: COUNT }, (_, i) => {
    const t = i / (COUNT - 1);
    return `<polygon class="hex" points="${hexagon(8 + t * 134)}" stroke="${mix(t)}" stroke-opacity="${n(1 - t * 0.55)}" transform="rotate(${n(i * 3.5)})" style="animation-delay:${(-14 + i * 0.32).toFixed(2)}s"/>`;
  }).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="0x10e">
  <style>
    @font-face { font-family: 'BricolageEmbedded'; font-weight: 700; src: url(data:font/ttf;base64,${font}) format('truetype'); }
    text { font: 700 ${SIZE}px 'BricolageEmbedded', ${SANS}; }
    .letter { fill: ${c.text}; animation: 12s steps(1, end) -10.8s infinite; }
    .digit { opacity: 0; animation: 12s steps(1, end) -10.8s infinite; }
    .hex { fill: none; stroke-width: 2; animation: twist 14s ease-in-out infinite; }
    @keyframes twist { 0%, 100% { transform: rotate(-60deg); } 50% { transform: rotate(60deg); } }
    ${css}${REDUCED}
  </style>
  <g transform="translate(684 150)">${hexagons}</g>
  ${letters}
</svg>
`;
}

// ── one strip per project ─────────────────────────────────────────────────────
function renderStats(project, color, theme) {
  const H = 84;
  const c = THEMES[theme];
  const facts = [
    [project.version, "sürüm"],
    [num(project.downloads), "indirme"],
    [num(project.commits), "commit"],
    [day(project.released), "son sürüm"],
  ].map(([value, label], i) => `<g><text class="value" x="${[0, 150, 270, 400][i]}" y="36">${esc(value)}</text><text class="label" x="${[0, 150, 270, 400][i]}" y="62">${label}</text></g>`).join("");

  const peak = Math.max(...project.days, 1);
  const bars = project.days.map((v, i) => {
    const h = v ? Math.max(5, (v / peak) * 38) : 3;
    return `<rect class="day" style="animation-delay:${(i * 0.05).toFixed(2)}s" x="${570 + i * 9}" y="${n(40 - h)}" width="6" height="${n(h)}" rx="${v ? 2 : 1.5}" fill="${v ? color : c.empty}"/>`;
  }).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(statsText(project))}">
  <style>
    text { font-family: ${SANS}; }
    .value { font-size: 30px; font-weight: 600; fill: ${c.text}; }
    .label { font-size: 16px; fill: ${c.muted}; }
    .day { transform-box: fill-box; transform-origin: bottom; animation: wave 5s ease-in-out infinite; }
    @keyframes wave { 0%, 18%, 100% { transform: scaleY(1); } 9% { transform: scaleY(.35); } }
    ${REDUCED}
  </style>
  ${facts}
  ${bars}
  <text class="label" x="837" y="62" text-anchor="end">son 30 günde ${num(project.days.reduce((a, b) => a + b, 0))} commit</text>
</svg>
`;
}

const statsText = (p) => `${p.name} ${p.version}: ${num(p.downloads)} indirme, ${num(p.commits)} commit, son sürüm ${day(p.released)}`;

// ── activity ──────────────────────────────────────────────────────────────────
function renderActivity(data, config, theme) {
  const H = 300;
  const BASE = 166;
  const c = THEMES[theme];
  const weeks = data.weeks;
  const peak = Math.max(...weeks, 1);
  const step = W / weeks.length;
  // Projects keep their own colour; everything else, private repositories included, is one grey part.
  const series = data.projects.filter((p) => config[p.name]).map((p) => ({ name: config[p.name].name ?? p.name, weeks: p.weeks, color: config[p.name].color }));
  const rest = weeks.map((count, i) => Math.max(0, count - series.reduce((sum, s) => sum + s.weeks[i], 0)));
  series.push({ name: "Diğer depolar", weeks: rest, color: c.other });

  const bars = weeks.map((count, i) => {
    const x = n(i * step + (step - 11) / 2);
    if (!count) return `<rect x="${x}" y="${BASE - 3}" width="11" height="3" rx="1.5" fill="${c.empty}"/>`;
    let y = BASE;
    const parts = series.filter((s) => s.weeks[i]).map((s) => {
      const h = Math.max(4, (s.weeks[i] / peak) * 110);
      y -= h;
      return `<rect x="${x}" y="${n(y)}" width="11" height="${n(Math.max(2, h - 2))}" rx="2" fill="${s.color}"/>`;
    }).join("");
    return `<g class="week" style="animation-delay:${(i * 0.045).toFixed(2)}s">${parts}</g>`;
  }).join("");

  const monthName = new Intl.DateTimeFormat("tr-TR", { month: "short", timeZone: "Europe/Istanbul" });
  const now = Date.parse(data.updatedAt);
  let months = "";
  let lastMonth = null;
  let lastX = -100;
  weeks.forEach((_, i) => {
    const start = new Date(now - (weeks.length - i) * 7 * 86400000);
    const month = start.getMonth();
    const x = i * step;
    if (lastMonth !== null && month !== lastMonth && x - lastX > 44 && x < W - 30) {
      months += `<text class="muted" x="${n(x + 3)}" y="190">${monthName.format(start)}</text>`;
      lastX = x;
    }
    lastMonth = month;
  });

  let keyX = 0;
  const key = series.map((s) => {
    const total = num(s.weeks.reduce((a, b) => a + b, 0));
    const out = `<rect x="${n(keyX)}" y="211" width="10" height="10" rx="2" fill="${s.color}"/><text x="${n(keyX + 18)}" y="221">${esc(s.name)} <tspan class="muted">${total}</tspan></text>`;
    keyX += 18 + (s.name.length + total.length + 1) * 8 + 26;
    return out;
  }).join("");

  let segmentX = 0;
  let legendX = 0;
  let languages = "";
  data.languages.forEach((l, i) => {
    const w = l.share * W;
    const share = l.share.toLocaleString("tr-TR", { style: "percent", maximumFractionDigits: 0 });
    languages += `<rect x="${n(segmentX)}" y="250" width="${n(Math.max(1, w - 3))}" height="8" rx="2" fill="${c.shades[i]}"/>`;
    languages += `<rect x="${n(legendX)}" y="277" width="10" height="10" rx="2" fill="${c.shades[i]}"/><text x="${n(legendX + 18)}" y="287">${esc(l.name)} <tspan class="muted">${share}</tspan></text>`;
    segmentX += w;
    legendX += 18 + (l.name.length + share.length + 1) * 8 + 26;
  });

  const summary = `Son 30 günde ${num(data.recent)} commit, toplam ${num(data.commits)}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(summary)}">
  <style>
    text { font: 15px ${SANS}; fill: ${c.text}; }
    .summary { font-size: 18px; font-weight: 600; }
    .muted { fill: ${c.muted}; }
    .week { transform-origin: 0 ${BASE}px; animation: wave 7s ease-in-out infinite; }
    @keyframes wave { 0%, 16%, 100% { transform: scaleY(1); } 8% { transform: scaleY(.45); } }
    ${REDUCED}
  </style>
  <text class="summary" x="0" y="20">${esc(summary)}</text>
  <text class="muted" x="${W}" y="20" text-anchor="end">${num(data.repos)} depo, ${num(data.languageCount)} dil</text>
  ${bars}
  ${months}
  ${key}
  ${languages}
</svg>
`;
}

// ── README and site ───────────────────────────────────────────────────────────
function readmeSection(project, config) {
  const link = `https://github.com/0x10e/${project.name}`;
  const image = (path) => existsSync(join(root, path));
  const top = config && image(`assets/${config.cover}-anim.webp`)
    ? `<a href="${link}"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/${config.cover}.webp"><img src="assets/${config.cover}-anim.webp" width="100%" alt="${esc(config.alt)}"></picture></a>`
    : `### [${project.name}](${link})`;
  const text = config ? `**${config.title.tr}** ${config.text.tr}` : project.description;
  const stats = `assets/stats-${slug(project.name)}`;
  return `${top}

${text}

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="${stats}-dark.svg">
  <img src="${stats}-light.svg" width="100%" alt="${esc(statsText(project))}">
</picture>

[${project.version} sürümünü indir](${link}/releases/latest) &nbsp;&nbsp; [Kaynak kodu](${link})
`;
}

export function writeAll(data) {
  const config = projectConfig();
  const order = Object.keys(config);
  const rank = (p) => (order.includes(p.name) ? order.indexOf(p.name) : order.length);
  const projects = [...data.projects].sort((a, b) => rank(a) - rank(b));

  for (const theme of Object.keys(THEMES)) {
    writeFileSync(join(root, `assets/header-${theme}.svg`), renderHeader(theme));
    writeFileSync(join(root, `assets/activity-${theme}.svg`), renderActivity({ ...data, projects }, config, theme));
    for (const p of projects) writeFileSync(join(root, `assets/stats-${slug(p.name)}-${theme}.svg`), renderStats(p, config[p.name]?.color ?? THEMES[theme].text, theme));
  }

  const path = join(root, "README.md");
  const readme = readFileSync(path, "utf8").replace(/\r\n/g, "\n");
  const marked = /(<!-- projeler: scripts\/card\.mjs yazar -->\n)[\s\S]*(\n<!-- \/projeler -->)/;
  if (!marked.test(readme)) throw new Error("README.md içinde proje bölümü işaretleri bulunamadı");
  const sections = projects.map((p) => readmeSection(p, config[p.name])).join("\n<br>\n\n");
  writeFileSync(path, readme.replace(marked, (_, start, end) => `${start}\n${sections}${end}`));

  writeFileSync(join(root, "docs/assets/projects.json"), JSON.stringify(projects.map((p) => ({
    id: slug(p.name),
    name: config[p.name]?.name ?? p.name,
    url: `https://github.com/0x10e/${p.name}`,
    title: config[p.name]?.title ?? { tr: p.description, en: p.description },
    text: config[p.name]?.text ?? null,
    panel: config[p.name]?.panel ?? null,
    icon: config[p.name]?.icon ?? null,
    version: p.version,
    downloads: p.downloads,
    commits: p.commits,
    released: p.released,
  })), null, 2) + "\n");
}
