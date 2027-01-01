// Draws the README images as SVG and writes the project
// list into README.md and docs/assets/projects.json and the year of commits into docs/assets/activity.json.
//
//   header.svg  the name next to the icons of the apps, like the first screen of the site
//   button-*    the links with their icons, shaped like the buttons of the site
//   stats-*     one strip per project: version, downloads, commits, last release, commits per day for 30 days
//   activity-*  commits per week of this year in front of last year, and the languages
//
// Header and buttons bring their own background; the others are transparent and come in a light and a
// dark version. The first frame of each is already complete, so a paused image never
// looks empty; motion loops on top of it and stops with prefers-reduced-motion.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const W = 840;
const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";
const THEMES = {
  light: { text: "#1f2328", muted: "#59636e", empty: "#d1d9e0", shades: ["#1f2328", "#59636e", "#8c959f", "#b7bfc8", "#d8dee4"] },
  dark: { text: "#f0f6fc", muted: "#9198a1", empty: "#2a313c", shades: ["#f0f6fc", "#a9b1bb", "#767e89", "#4e5661", "#333a44"] },
};
const REDUCED = "@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }";

const n = (v) => +v.toFixed(1);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const num = (v) => Number(v).toLocaleString("en-US");
const yearOf = (time) => Number(new Intl.DateTimeFormat("en-GB", { year: "numeric", timeZone: "Europe/Istanbul" }).format(new Date(time)));
let thisYear = yearOf(Date.now()); // writeAll sets it to the year of the data
const day = (iso) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: yearOf(iso) === thisYear ? undefined : "numeric", timeZone: "Europe/Istanbul" }).format(new Date(iso));
const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const projectConfig = () => JSON.parse(readFileSync(join(root, "scripts/projects.json"), "utf8"));

// ── header ────────────────────────────────────────────────────────────────────
const PAPER = "#f3f5f8";
const INK = "#111215";
const GRAPHITE = "#2c303a";
const ACCENT = "#3f63f0";
const fontData = (file) => readFileSync(join(root, "assets/fonts", file)).toString("base64");
// A rectangle whose corners are quarters of |x|⁴ + |y|⁴ = 1, the shape between a circle and a square.
function squircle(x, y, w, h, r = Math.min(w, h) / 2) {
  const STEPS = 12;
  const quarter = Array.from({ length: STEPS + 1 }, (_, i) => { const a = (i / STEPS) * (Math.PI / 2); return [Math.sqrt(Math.sin(a)) * r, Math.sqrt(Math.cos(a)) * r]; });
  const back = [...quarter].reverse();
  const points = [
    ...quarter.map(([a, b]) => [x + w - r + a, y + r - b]),
    ...back.map(([a, b]) => [x + w - r + a, y + h - r + b]),
    ...quarter.map(([a, b]) => [x + r - a, y + h - r + b]),
    ...back.map(([a, b]) => [x + r - a, y + r - b]),
  ];
  return `M${points.map(([a, b]) => `${+a.toFixed(2)} ${+b.toFixed(2)}`).join("L")}z`;
}

function renderHeader(icons) {
  const H = 320;
  const SIZE = 168;
  const STEP = 188; // from one icon to the next
  // Two columns that glide past each other. Each one is repeated until it is long enough to loop.
  const columns = [0, 1].map((side) => {
    const own = icons.length > 1 ? icons.filter((_, i) => i % 2 === side) : icons;
    if (!own.length) return "";
    const period = own.length * STEP;
    const count = Math.ceil((H + STEP) / period) * own.length + own.length;
    const images = Array.from({ length: count }, (_, i) => `<use href="#i${icons.indexOf(own[i % own.length])}" y="${i * STEP}"/>`).join("");
    const [from, to] = side ? [-period, 0] : [0, -period];
    return `<g transform="translate(${side ? 652 : 464} ${side ? 28 : -24})"><g class="column" style="--from:${from}px;--to:${to}px;animation-duration:${own.length * 14}s">${images}</g></g>`;
  }).join("\n    ");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="0x10e. I build apps for Android and Windows.">
  <style>
    @font-face { font-family: 'BricolageEmbedded'; font-weight: 700; src: url(data:font/ttf;base64,${fontData("BricolageGrotesque-700-name.ttf")}) format('truetype'); }
    @font-face { font-family: 'BricolageText'; font-weight: 700; src: url(data:font/ttf;base64,${fontData("BricolageGrotesque-700-button.ttf")}) format('truetype'); }
    text { font: 700 124px 'BricolageEmbedded', ${SANS}; letter-spacing: -5px; fill: ${INK}; }
    .intro { font: 700 25px 'BricolageText', ${SANS}; letter-spacing: -.3px; fill: #4a4f5b; }
    .column { animation: glide linear infinite; }
    @keyframes glide { from { transform: translateY(var(--from)); } to { transform: translateY(var(--to)); } }
    ${REDUCED}
  </style>
  <defs>
    <clipPath id="edge"><path d="${squircle(0, 0, W, H, 44)}"/></clipPath>
    ${icons.map((href, i) => `<image id="i${i}" href="${href}" width="${SIZE}" height="${SIZE}"/>`).join("\n    ")}
  </defs>
  <g clip-path="url(#edge)">
    <rect width="${W}" height="${H}" fill="#e9ebf0"/>
    ${columns}
    <text x="52" y="176">0x10e</text>
    <text class="intro" x="57" y="228">I build apps for</text>
    <text class="intro" x="57" y="259">Android and Windows.</text>
  </g>
</svg>
`;
}

// ── buttons ───────────────────────────────────────────────────────────────────
// Brand icons: Simple Icons (CC0). 24 × 24 each.
const ICON = {
  youtube: 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z',
  discord: 'M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z',
  steam: 'M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658c.545-.371 1.203-.59 1.912-.59.063 0 .125.004.188.006l2.861-4.142V8.91c0-2.495 2.028-4.524 4.524-4.524 2.494 0 4.524 2.031 4.524 4.527s-2.03 4.525-4.524 4.525h-.105l-4.076 2.911c0 .052.004.105.004.159 0 1.875-1.515 3.396-3.39 3.396-1.635 0-3.016-1.173-3.331-2.727L.436 15.27C1.862 20.307 6.486 24 11.979 24c6.627 0 11.999-5.373 11.999-12S18.605 0 11.979 0zM7.54 18.21l-1.473-.61c.262.543.714.999 1.314 1.25 1.297.539 2.793-.076 3.332-1.375.263-.63.264-1.319.005-1.949s-.75-1.121-1.377-1.383c-.624-.26-1.29-.249-1.878-.03l1.523.63c.956.4 1.409 1.5 1.009 2.455-.397.957-1.497 1.41-2.454 1.012H7.54zm11.415-9.303c0-1.662-1.353-3.015-3.015-3.015-1.665 0-3.015 1.353-3.015 3.015 0 1.665 1.35 3.015 3.015 3.015 1.663 0 3.015-1.35 3.015-3.015zm-5.273-.005c0-1.252 1.013-2.266 2.265-2.266 1.249 0 2.266 1.014 2.266 2.266 0 1.251-1.017 2.265-2.266 2.265-1.253 0-2.265-1.014-2.265-2.265z',
  github: 'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12',
  site: 'M12 0a12 12 0 1 0 0 24 12 12 0 0 0 0-24Zm0 2.400c1.300 0 2.900 2.800 3.300 7.200H8.700C9.100 5.200 10.700 2.400 12 2.400ZM8.100 3.200C7.200 4.900 6.500 7.100 6.300 9.600H2.700a9.700 9.700 0 0 1 5.400-6.400Zm7.800 0a9.700 9.700 0 0 1 5.400 6.400h-3.600c-.2-2.500-.9-4.700-1.800-6.400ZM2.400 12h3.800c0 2.100.2 4.100.7 5.800.3 1.100.7 2.100 1.200 3A9.600 9.600 0 0 1 2.400 12Zm6.200 0h6.800c0 5.800-1.900 9.600-3.400 9.600S8.600 17.800 8.600 12Zm9.200 0h3.800a9.600 9.600 0 0 1-5.700 8.800c1.200-2.200 1.900-5.300 1.900-8.800Z',
  download: 'M10.400 2h3.200v10.200l3.900-3.900 2.300 2.300L12 18.400l-7.800-7.800 2.300-2.300 3.900 3.900ZM3 20h18v3H3Z',
};
const LINKS = { site: ["Site", ACCENT], discord: ["Discord", GRAPHITE], youtube: ["YouTube", GRAPHITE], steam: ["Steam", GRAPHITE], github: ["Source code", GRAPHITE] };

function renderButton(text, icon, background, color = PAPER) {
  const H = 44;
  const letters = [...text].reduce((sum, l) => sum + (/[1it. ]/.test(l) ? 6 : /[Dmw]/.test(l) ? 13 : 10), 0);
  const width = letters + 72;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${H}" viewBox="0 0 ${width} ${H}" role="img" aria-label="${esc(text)}">
  <style>
    @font-face { font-family: 'BricolageEmbedded'; font-weight: 700; src: url(data:font/ttf;base64,${fontData("BricolageGrotesque-700-button.ttf")}) format('truetype'); }
    text { font: 700 18px 'BricolageEmbedded', ${SANS}; }
  </style>
  <path d="${squircle(0, 0, width, H)}" fill="${background}"/>
  <path d="${ICON[icon]}" fill="${color}" transform="translate(20 12) scale(.8333)"/>
  <text x="${50 + letters / 2}" y="28" text-anchor="middle" fill="${color}">${esc(text)}</text>
</svg>
`;
}

// ── one strip per project ─────────────────────────────────────────────────────
function renderStats(project, color, theme) {
  const H = 84;
  const c = THEMES[theme];
  const facts = [
    [project.version, "version"],
    [num(project.downloads), "downloads"],
    [num(project.commits), "commits"],
    [day(project.released), "last release"],
  ].map(([value, label], i) => `<g><text class="value" x="${[0, 138, 250, 368][i]}" y="36">${esc(value)}</text><text class="label" x="${[0, 138, 250, 368][i]}" y="62">${label}</text></g>`).join("");

  const peak = Math.max(...project.days, 1);
  const bars = project.days.map((v, i) => {
    const h = v ? Math.max(5, (v / peak) * 38) : 3;
    return `<rect x="${570 + i * 9}" y="${n(40 - h)}" width="6" height="${n(h)}" rx="${v ? 2 : 1.5}" fill="${v ? color : c.empty}"/>`;
  }).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(statsText(project))}">
  <style>
    text { font-family: ${SANS}; }
    .value { font-size: 30px; font-weight: 600; fill: ${c.text}; }
    .label { font-size: 16px; fill: ${c.muted}; }
  </style>
  ${facts}
  ${bars}
  <text class="label" x="837" y="62" text-anchor="end">${num(project.days.reduce((a, b) => a + b, 0))} commits in 30 days</text>
</svg>
`;
}

const statsText = (p) => `${p.name} ${p.version}: ${num(p.downloads)} downloads, ${num(p.commits)} commits, last release ${day(p.released)}`;

// ── activity ──────────────────────────────────────────────────────────────────
function renderActivity(data, theme) {
  const H = 272;
  const BASE = 176;
  const c = THEMES[theme];
  const { year, now, before } = data.year;
  const peak = Math.max(...now, ...before, 1);
  const step = W / now.length;
  const height = (count) => Math.max(4, (count / peak) * 112);
  const bar = (count, i, fill, width) => `<rect x="${n(i * step + (step - width) / 2)}" y="${n(BASE - height(count))}" width="${width}" height="${n(height(count))}" rx="2.5" fill="${fill}"/>`;
  const bars = now.map((count, i) => (before[i] ? bar(before[i], i, c.empty, 12) : `<rect x="${n(i * step + (step - 12) / 2)}" y="${BASE - 3}" width="12" height="3" rx="1.5" fill="${c.empty}"/>`) + (count ? bar(count, i, ACCENT, 12 - 6 * (before[i] > 0)) : "")).join("");

  const monthName = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" });
  const months = Array.from({ length: 12 }, (_, m) => {
    const start = Date.UTC(year, m, 1);
    return `<text class="muted" x="${n(((start - Date.UTC(year, 0, 1)) / 86400000 / 365) * W + 2)}" y="200">${monthName.format(start)}</text>`;
  }).join("");

  let segmentX = 0;
  let legendX = 0;
  let languages = "";
  data.languages.forEach((l, i) => {
    const w = l.share * W;
    const share = l.share.toLocaleString("en-US", { style: "percent", maximumFractionDigits: 0 });
    languages += `<rect x="${n(segmentX)}" y="222" width="${n(Math.max(1, w - 3))}" height="8" rx="2" fill="${c.shades[i]}"/>`;
    languages += `<rect x="${n(legendX)}" y="249" width="10" height="10" rx="2" fill="${c.shades[i]}"/><text x="${n(legendX + 18)}" y="259">${esc(l.name)} <tspan class="muted">${share}</tspan></text>`;
    segmentX += w;
    legendX += 18 + (l.name.length + share.length + 1) * 8 + 26;
  });

  const count = (list) => list.reduce((a, b) => a + b, 0);
  const commits = (v) => `${num(v)} ${v === 1 ? "commit" : "commits"}`;
  const summary = `${year}: ${commits(count(now))} so far. ${year - 1}: ${commits(count(before))}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(summary)}">
  <style>
    text { font: 15px ${SANS}; fill: ${c.text}; }
    .year { font-size: 34px; font-weight: 600; }
    .muted { fill: ${c.muted}; }
  </style>
  <text class="year" x="0" y="28">${year}</text>
  <rect x="92" y="17" width="10" height="10" rx="3" fill="${ACCENT}"/><text x="109" y="27">${commits(count(now))} so far</text>
  <rect x="262" y="17" width="10" height="10" rx="3" fill="${c.empty}"/><text class="muted" x="279" y="27">${commits(count(before))} in ${year - 1}</text>
  <text class="muted" x="${W}" y="27" text-anchor="end">${num(data.repos)} public repositories, ${num(data.languageCount)} languages</text>
  ${bars}
  ${months}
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
  const text = config ? `**${config.title.en}** ${config.text.en}` : project.description;
  const stats = `assets/stats-${slug(project.name)}`;
  return `${top}

${text}

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="${stats}-dark.svg">
  <img src="${stats}-light.svg" width="100%" alt="${esc(statsText(project))}">
</picture>

<a href="${link}/releases/latest"><img src="assets/button-${slug(project.name)}.svg" height="44" align="middle" alt="Download ${esc(project.version)}"></a> &nbsp;&nbsp; <a href="${link}"><img src="assets/button-github.svg" height="44" align="middle" alt="Source code"></a>
`;
}

export function writeAll(data) {
  const config = projectConfig();
  thisYear = data.year.year;
  const order = Object.keys(config);
  const rank = (p) => (order.includes(p.name) ? order.indexOf(p.name) : order.length);
  const projects = [...data.projects].sort((a, b) => rank(a) - rank(b));

  for (const theme of Object.keys(THEMES)) {
    writeFileSync(join(root, `assets/activity-${theme}.svg`), renderActivity(data, theme));
    for (const p of projects) writeFileSync(join(root, `assets/stats-${slug(p.name)}-${theme}.svg`), renderStats(p, config[p.name]?.color ?? THEMES[theme].text, theme));
  }

  const icons = projects.map((p) => config[p.name]?.icon).filter(Boolean).map((file) => `data:image/${file.endsWith(".svg") ? "svg+xml" : "webp"};base64,${readFileSync(join(root, "docs/assets/img/projects", file)).toString("base64")}`);
  writeFileSync(join(root, "assets/header.svg"), renderHeader(icons));
  for (const [id, [text, background]] of Object.entries(LINKS)) writeFileSync(join(root, `assets/button-${id}.svg`), renderButton(text, id, background));
  for (const p of projects) {
    const c = config[p.name];
    writeFileSync(join(root, `assets/button-${slug(p.name)}.svg`), renderButton(`Download ${p.version}`, "download", c?.button ?? c?.panel?.background ?? GRAPHITE, c?.panel?.text));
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
    releases: p.releases, // named like in GitHub's REST API, which the site asks for newer ones
  })), null, 2) + "\n");

  // Public repositories without a release appear as the difference between all commits and those of the projects.
  writeFileSync(join(root, "docs/assets/activity.json"), JSON.stringify({
    until: data.updatedAt,
    weeks: data.weeks,
    projects: projects.map((p) => ({ name: config[p.name]?.name ?? p.name, color: config[p.name]?.button ?? config[p.name]?.panel?.background ?? null, weeks: p.weeks })),
    languages: data.languages,
  }) + "\n");
}
