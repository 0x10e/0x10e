// Profil kartını (assets/profile-card.svg) canlı GitHub verisinden üretir.
// Kullanım: node scripts/generate.mjs   (GitHub CLI ile giriş gerekir: `gh auth login`)
// Karta yalnızca toplam sayılar yazılır; özel depo adı veya commit mesajı yazılmaz.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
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

// ---- veri ---------------------------------------------------------------
const { viewer } = gql(`{ viewer {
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
const top = sorted.slice(0, 4).map(([name, size]) => ({ name, share: size / totalBytes }));
const priv = repos.filter((r) => r.isPrivate).length;

// ---- çizim --------------------------------------------------------------
const W = 840, H = 600;
const n = (v) => +v.toFixed(1);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const num = (v) => v.toLocaleString("en-US");
const delay = (s) => `style="animation-delay:${s.toFixed(2)}s"`;
const panel = (x, y, w, h) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#101116" fill-opacity=".72" stroke="#ffffff" stroke-opacity=".13"/>`;

// GitHub README görselleri dış dosya yükleyemez, arka plan görseli içine gömülür.
const star = readFileSync(join(root, "docs/assets/img/nolyric.jpg")).toString("base64");

const points = [[47,68],[116,28],[82,138],[168,176],[34,206],[214,92],[626,52],[702,118],[782,44],[804,172],[668,198],[590,128],[744,226],[128,232]];
const links = [[0,1],[0,2],[1,5],[2,3],[2,4],[3,5],[3,13],[4,13],[6,7],[6,11],[7,8],[7,10],[8,9],[9,12],[10,11],[10,12]];
const constellation =
  `<g class="net">${links.map(([a, b]) => `<path d="M${points[a]} L${points[b]}" stroke="#d0d4dd" stroke-opacity=".2" stroke-width=".8"/>`).join("")}` +
  points.map(([x, y], i) => `<circle class="dot" cx="${x}" cy="${y}" r="${1.4 + (i % 3) * 0.4}" fill="#e6e8ee" ${delay(-i * 0.37)}/>`).join("") + `</g>`;

const stats = [
  ["Commit", num(commitDates.length)],
  ["Son 30 gün", num(recent)],
  ["Depo", num(repos.length), `${priv} özel · ${repos.length - priv} açık`],
  ["Dil", num(sorted.length)],
];
const tiles = stats.map(([title, value, sub], i) => {
  const x = 24 + i * 201;
  return `${panel(x, 262, 189, 98)}
  <g class="rise" ${delay(0.2 + i * 0.1)}>
    <text class="label" x="${x + 18}" y="289">${title}</text>
    <text class="value" x="${x + 18}" y="328">${value}</text>
    ${sub ? `<text class="small" x="${x + 18}" y="348">${sub}</text>` : ""}
  </g>`;
}).join("\n  ");

const step = 744 / WEEKS;
const bars = weeks.map((c, i) => {
  const h = c ? Math.max(8, (c / peak) * 62) : 4;
  return `<rect class="bar" x="${n(48 + i * step + (step - 8) / 2)}" y="${n(474 - h)}" width="8" height="${n(h)}" rx="${h < 8 ? 2 : 4}" fill="${c ? "#eef0f5" : "#ffffff"}" fill-opacity="${c ? 0.92 : 0.12}" ${delay(0.5 + i * 0.015)}/>`;
}).join("");

const shades = ["#ffffff", "#b9bdc8", "#838896", "#565a66"];
let lx = 48, segments = "", legend = "";
top.forEach((l, i) => {
  const w = Math.max(4, l.share * 744);
  segments += `<rect x="${n(lx)}" y="544" width="${n(Math.min(w, 792 - lx))}" height="8" fill="${shades[i]}"/>`;
  lx += w;
  const x = 48 + i * 186;
  legend += `<circle cx="${x + 4}" cy="570" r="4" fill="${shades[i]}"/><text class="small" x="${x + 14}" y="574">${esc(l.name)} ${(l.share * 100).toFixed(1)}%</text>`;
});

const updated = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Istanbul" }).format(now);
const label = `0x10e: ${num(commitDates.length)} commit, son 30 günde ${num(recent)} commit, ${repos.length} depo, ${sorted.length} dil. Kişisel siteyi aç.`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">
  <defs>
    <clipPath id="card"><rect width="${W}" height="${H}" rx="18"/></clipPath>
    <radialGradient id="mist"><stop stop-color="#c7cbd3" stop-opacity=".3"/><stop offset="1" stop-color="#aeb3bf" stop-opacity="0"/></radialGradient>
  </defs>
  <style>
    text { font-family: 'JetBrains Mono', 'Cascadia Mono', Consolas, monospace; fill: #f4f4f7; }
    .label { font-size: 13px; fill: #a9adb9; }
    .small { font-size: 12px; fill: #8d919d; }
    .value { font-size: 32px; font-weight: 700; }
    .star { transform-origin: ${W / 2}px 140px; animation: sway 9s ease-in-out infinite alternate, glow 4s ease-in-out infinite alternate; }
    @keyframes sway { from { transform: rotate(-7deg) scale(.96); } to { transform: rotate(7deg) scale(1.08); } }
    @keyframes glow { from { opacity: .22; } to { opacity: .5; } }
    .fog { animation: drift 14s ease-in-out infinite alternate; }
    @keyframes drift { from { transform: translate(-90px, 14px); } to { transform: translate(90px, -14px); } }
    .net { animation: float 11s ease-in-out infinite alternate; }
    @keyframes float { from { transform: translate(-6px, 4px); } to { transform: translate(6px, -6px); } }
    .dot { animation: twinkle 3s ease-in-out infinite alternate; }
    @keyframes twinkle { from { opacity: .25; } to { opacity: .95; } }
    .rise { animation: rise .9s cubic-bezier(.16,1,.3,1) both; }
    @keyframes rise { from { opacity: 0; transform: translateY(10px); } }
    .bar { transform-box: fill-box; transform-origin: center bottom; animation: grow .8s cubic-bezier(.16,1,.3,1) both; }
    @keyframes grow { from { transform: scaleY(0); } }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } .star { opacity: .35; } }
  </style>
  <g clip-path="url(#card)">
    <rect width="${W}" height="${H}" fill="#000"/>
    <image class="star" x="220" y="-60" width="400" height="400" href="data:image/jpeg;base64,${star}" style="mix-blend-mode:screen"/>
    <ellipse class="fog" cx="230" cy="190" rx="360" ry="90" fill="url(#mist)"/>
    <ellipse class="fog" cx="640" cy="100" rx="300" ry="80" fill="url(#mist)" style="animation-delay:-7s"/>
    <ellipse class="fog" cx="430" cy="520" rx="420" ry="110" fill="url(#mist)" opacity=".5" style="animation-delay:-3s"/>
    ${constellation}
  </g>
  <rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="18" fill="none" stroke="#ffffff" stroke-opacity=".2"/>

  <g text-anchor="middle" class="rise">
    <text x="420" y="162" font-size="68" font-weight="700" letter-spacing="5" style="paint-order:stroke;stroke:#000;stroke-opacity:.45;stroke-width:6px">0x10e</text>
    <text x="420" y="204" font-size="19" style="paint-order:stroke;stroke:#000;stroke-opacity:.6;stroke-width:4px">Kişisel site ↗</text>
  </g>

  ${tiles}

  ${panel(24, 372, 792, 130)}
  <text class="label" x="48" y="397">Son 52 haftanın commit'leri</text>
  <text class="small" x="792" y="397" text-anchor="end">en yoğun hafta ${num(peak)} · ${updated}</text>
  ${bars}
  <text class="small" x="48" y="492">52 hafta önce</text>
  <text class="small" x="792" y="492" text-anchor="end">bu hafta</text>

  ${panel(24, 514, 792, 72)}
  <text class="label" x="48" y="535">En çok kullanılan diller</text>
  ${segments}
  ${legend}
</svg>
`;

writeFileSync(join(root, "assets/profile-card.svg"), svg);
console.log(`depo ${repos.length} (${priv} özel) · commit ${commitDates.length} · 30 gün ${recent} · dil ${sorted.length}`);
