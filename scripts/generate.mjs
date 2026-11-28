// Regenerates the profile artwork in assets/ (hero, bento; dark + light) from live GitHub data.
// Usage: node scripts/generate.mjs   (needs the GitHub CLI, signed in: `gh auth login`)
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const WEEKS = 52;
const DAY = 86400000;

function gql(query, vars = {}) {
  const args = ["api", "graphql", "-f", `query=${query}`];
  for (const [k, v] of Object.entries(vars)) if (v != null) args.push("-f", `${k}=${v}`);
  return JSON.parse(execFileSync("gh", args, { encoding: "utf8", maxBuffer: 64 << 20 })).data;
}

// ---- data ---------------------------------------------------------------
const { viewer } = gql(`{ viewer { login name createdAt
  repositories(first:100, ownerAffiliations:OWNER, isFork:false) { nodes {
    name isPrivate owner { login }
    languages(first:20, orderBy:{field:SIZE,direction:DESC}) { edges { size node { name } } }
    defaultBranchRef { name } } } } }`);

const repos = viewer.repositories.nodes;
const langBytes = {};
const commitDates = [];
for (const r of repos) {
  for (const e of r.languages.edges) langBytes[e.node.name] = (langBytes[e.node.name] || 0) + e.size;
  if (!r.defaultBranchRef) continue;
  let cursor = null;
  do {
    const h = gql(
      `query($owner:String!,$name:String!,$cursor:String){ repository(owner:$owner,name:$name){
        defaultBranchRef{ target{ ... on Commit{ history(first:100, after:$cursor){
          pageInfo{ hasNextPage endCursor } nodes{ committedDate } } } } } } }`,
      { owner: r.owner.login, name: r.name, cursor }
    ).repository.defaultBranchRef.target.history;
    for (const n of h.nodes) commitDates.push(Date.parse(n.committedDate));
    cursor = h.pageInfo.hasNextPage ? h.pageInfo.endCursor : null;
  } while (cursor);
}

const now = Date.now();
const weeks = Array(WEEKS).fill(0);
for (const t of commitDates) {
  const i = WEEKS - 1 - Math.floor((now - t) / (7 * DAY));
  if (i >= 0 && i < WEEKS) weeks[i]++;
}
const recent = commitDates.filter((t) => now - t <= 30 * DAY).length;
const peak = Math.max(...weeks, 1);

const totalBytes = Object.values(langBytes).reduce((a, b) => a + b, 0);
const sorted = Object.entries(langBytes).sort((a, b) => b[1] - a[1]);
const top = sorted.slice(0, 3).map(([name, size]) => ({ name, share: size / totalBytes }));

const priv = repos.filter((r) => r.isPrivate).length;
const displayName = viewer.name || viewer.login;
const fmtDate = (d, o) => new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...o }).format(d);
const num = (v) => v.toLocaleString("en-US");

// ---- drawing ------------------------------------------------------------
const themes = {
  dark: {
    tile: "#161617", edge: "#2C2C2E", text: "#F5F5F7", muted: "#A1A1A6", dim: "#6E6E73",
    eyebrow: "#FF9F0A", idle: "#2C2C2E", glow: 0.42,
    grad: ["#2997FF", "#A66BFF", "#FF4D7D", "#FF9F0A"],
    rings: ["#FA114F", "#92E82A", "#1EEAEF"],
  },
  light: {
    tile: "#F5F5F7", edge: "#E8E8ED", text: "#1D1D1F", muted: "#6E6E73", dim: "#86868B",
    eyebrow: "#BF4800", idle: "#E0E0E5", glow: 0.22,
    grad: ["#0071E3", "#7D2AE8", "#E30B5C", "#D96A00"],
    rings: ["#D70047", "#2E7D00", "#00758C"],
  },
};

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const n = (v) => +v.toFixed(1);
const W = 840;
const SANS = "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI Variable Display', 'Segoe UI', 'Helvetica Neue', Helvetica, Arial, sans-serif";

const tile = (t, x, y, w, h) =>
  `<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" rx="18" fill="${t.tile}" stroke="${t.edge}"/>`;
const delay = (s) => `style="animation-delay:${s.toFixed(3)}s"`;

// Shared shell: gradient, type styles and motion. Everything is visible by default,
// so the artwork still reads if animations do not run.
function svg(t, height, label, body, extraCss = "") {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${height}" viewBox="0 0 ${W} ${height}" role="img" aria-label="${esc(label)}">
  <defs>
    <linearGradient id="grad" x1="0" y1="0" x2="1" y2="0.35">${t.grad.map((c, i) => `<stop offset="${n(i / (t.grad.length - 1))}" stop-color="${c}"/>`).join("")}</linearGradient>
    <linearGradient id="vgrad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W}" y2="0">${t.grad.map((c, i) => `<stop offset="${n(i / (t.grad.length - 1))}" stop-color="${c}"/>`).join("")}</linearGradient>
  </defs>
  <style>
    text { font-family: ${SANS}; fill: ${t.text}; }
    .eyebrow { fill: ${t.eyebrow}; font-size: 14px; font-weight: 600; }
    .title { font-size: 16px; font-weight: 600; letter-spacing: -0.1px; }
    .muted { fill: ${t.muted}; font-size: 14px; }
    .small { fill: ${t.dim}; font-size: 12px; }
    .grad { fill: url(#grad); }
    .rise { animation: rise .9s cubic-bezier(.16,1,.3,1) both; }
    @keyframes rise { from { opacity: 0; transform: translateY(10px); } }
    ${extraCss}
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  </style>
${body}
</svg>
`;
}

function hero(t) {
  const H = 200, cx = W / 2;
  const names = top.map((l) => l.name);
  const stack = names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0];
  const blobs = [[190, 210], [370, 235], [520, 230], [680, 200]];
  const body = `  <defs>
    <clipPath id="clip"><rect width="${W}" height="${H}" rx="18"/></clipPath>
    ${blobs.map((_, i) => `<radialGradient id="b${i}"><stop offset="0" stop-color="${t.grad[i]}" stop-opacity="${t.glow}"/><stop offset="1" stop-color="${t.grad[i]}" stop-opacity="0"/></radialGradient>`).join("\n    ")}
  </defs>
  ${tile(t, 0, 0, W, H)}
  <g clip-path="url(#clip)">
    ${blobs.map(([x, y], i) => `<ellipse class="blob" cx="${x}" cy="${y}" rx="220" ry="125" fill="url(#b${i})" style="animation-delay:-${i * 3}s"/>`).join("\n    ")}
  </g>
  <text class="eyebrow rise" x="${cx}" y="36" text-anchor="middle">@${esc(viewer.login)}</text>
  <text class="name grad rise" x="${cx}" y="108" text-anchor="middle" ${delay(0.1)}>${esc(displayName)}.</text>
  <text class="tagline rise" x="${cx}" y="146" text-anchor="middle" ${delay(0.25)}>Code, beautifully.</text>
  <text class="muted rise" x="${cx}" y="176" text-anchor="middle" ${delay(0.4)}>Building with ${esc(stack)} · on GitHub since ${fmtDate(new Date(viewer.createdAt), { month: "long", year: "numeric" })}</text>`;
  return svg(t, H, `${displayName} — Code, beautifully.`, body, `
    .name { font-size: 76px; font-weight: 700; letter-spacing: -2.8px; }
    .tagline { font-size: 22px; font-weight: 600; letter-spacing: -0.3px; }
    .blob { animation: drift 14s ease-in-out infinite alternate; }
    @keyframes drift { from { transform: translate(-30px, 8px); } to { transform: translate(30px, -16px); } }`);
}

function bento(t) {
  const G = 12, half = (W - G) / 2, H = 342, rowH = 180, y2 = rowH + G;

  // activity rings: the three largest languages by code size
  const rx = 96, ry = rowH / 2;
  const rings = top
    .map((l, i) => {
      const r = 66 - i * 18, c = 2 * Math.PI * r;
      const len = Math.max(0.5, Math.min(l.share, 0.999) * c);
      const ly = 90 + i * 32;
      return `<circle cx="${rx}" cy="${ry}" r="${r}" fill="none" stroke="${t.rings[i]}" stroke-opacity="0.18" stroke-width="15"/>
  <circle class="ring" cx="${rx}" cy="${ry}" r="${r}" fill="none" stroke="${t.rings[i]}" stroke-width="15" stroke-linecap="round" stroke-dasharray="${n(len)} ${n(c)}" transform="rotate(-90 ${rx} ${ry})" ${delay(0.4 + i * 0.15)}/>
  <g class="rise" ${delay(0.5 + i * 0.12)}>
    <text class="muted" x="200" y="${ly}">${esc(l.name)}</text>
    <text class="lpct" x="${half - 28}" y="${ly}" text-anchor="end" style="fill:${t.rings[i]}">${(l.share * 100).toFixed(1)}%</text>
  </g>`;
    })
    .join("\n  ");

  // 2 x 2 stat tiles on the right
  const sw = (half - G) / 2, sh = (rowH - G) / 2;
  const stats = [
    { title: "Commits", value: num(commitDates.length), sub: "all repositories" },
    { title: "Repositories", value: num(repos.length), sub: `${priv} private · ${repos.length - priv} public` },
    { title: "Languages", value: num(sorted.length), sub: "and counting" },
    { title: "Last 30 days", value: num(recent), sub: recent === 1 ? "commit" : "commits" },
  ]
    .map((s, i) => {
      const x = n(half + G + (i % 2) * (sw + G)), y = Math.floor(i / 2) * (sh + G);
      return `${tile(t, x, y, sw, sh)}
  <g class="rise" ${delay(0.2 + i * 0.08)}>
    <text class="title" x="${n(x + 18)}" y="${y + 27}">${s.title}</text>
    <text class="value grad" x="${n(x + 18)}" y="${y + 66}">${s.value}</text>
    <text class="small" x="${n(x + sw - 16)}" y="${y + 64}" text-anchor="end">${esc(s.sub)}</text>
  </g>`;
    })
    .join("\n  ");

  // weekly commit capsules
  const X0 = 28, INNER = W - 2 * X0, step = INNER / WEEKS, bw = 9, base = y2 + 112, maxH = 60;
  let bars = "", months = "", prevMonth = null;
  weeks.forEach((c, i) => {
    const x = X0 + i * step + (step - bw) / 2;
    const h = c ? Math.max(bw, (c / peak) * maxH) : bw;
    bars += `<rect class="bar" x="${n(x)}" y="${n(base - h)}" width="${bw}" height="${n(h)}" rx="${bw / 2}" fill="${c ? "url(#vgrad)" : t.idle}" ${delay(0.5 + i * 0.012)}/>`;
    const start = new Date(now - (WEEKS - i) * 7 * DAY + DAY);
    const m = start.getUTCMonth();
    if (prevMonth !== null && m !== prevMonth && x < W - X0 - 22)
      months += `<text class="small" x="${n(x)}" y="${base + 24}">${fmtDate(start, { month: "short" })}</text>`;
    prevMonth = m;
  });

  const body = `  ${tile(t, 0, 0, half, rowH)}
  <text class="title rise" x="200" y="52">Top languages</text>
  ${rings}
  ${stats}
  ${tile(t, 0, y2, W, H - y2)}
  <g class="rise" ${delay(0.4)}>
    <text class="title" x="${X0}" y="${y2 + 30}">A year in motion</text>
    <text class="small" x="${W - X0}" y="${y2 + 30}" text-anchor="end">Peak ${peak} / week · updated ${fmtDate(new Date(now), { month: "short", day: "numeric", year: "numeric" })}</text>
  </g>
  ${bars}
  ${months}`;

  const label = `${num(commitDates.length)} commits, ${repos.length} repositories, ${sorted.length} languages, ${recent} commits in the last 30 days. Top languages: ${top.map((l) => `${l.name} ${(l.share * 100).toFixed(1)}%`).join(", ")}.`;
  return svg(t, H, label, body, `
    .value { font-size: 34px; font-weight: 700; letter-spacing: -1px; }
    .lpct { font-size: 16px; font-weight: 700; }
    .ring { animation: draw 1.4s cubic-bezier(.16,1,.3,1) both; }
    @keyframes draw { from { stroke-dasharray: 0.1px 1000px; } }
    .bar { transform-box: fill-box; transform-origin: center bottom; animation: grow .8s cubic-bezier(.16,1,.3,1) both; }
    @keyframes grow { from { transform: scaleY(0); } }`);
}

mkdirSync(join(root, "assets"), { recursive: true });
for (const [theme, t] of Object.entries(themes))
  for (const [name, draw] of Object.entries({ hero, bento }))
    writeFileSync(join(root, "assets", `${name}-${theme}.svg`), draw(t));
console.log(`repos ${repos.length} (${priv} private) · commits ${commitDates.length} · recent ${recent} · peak ${peak}/wk`);
console.log(`weeks ${weeks.join(",")}`);
console.log(`languages ${sorted.length}: ${top.map((l) => `${l.name} ${(l.share * 100).toFixed(1)}%`).join(" · ")}`);
