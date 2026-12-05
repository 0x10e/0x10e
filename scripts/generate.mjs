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
const W = 840, H = 540;
const n = (v) => +v.toFixed(1);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const num = (v) => v.toLocaleString("tr-TR");
const delay = (s) => `style="animation-delay:${s.toFixed(2)}s"`;
const line = (y) => `<path d="M40 ${y}H800" stroke="#fff" stroke-opacity=".1"/>`;

// GitHub README görselleri dış dosya yükleyemez, hareketli arka plan görselin içine gömülür.
const background = readFileSync(join(root, "assets/background.webp")).toString("base64");

const stats = [
  ["COMMIT", num(commitDates.length)],
  ["SON 30 GÜN", num(recent)],
  [`DEPO · ${priv} ÖZEL`, num(repos.length)],
  ["DİL", num(sorted.length)],
].map(([title, value], i) => {
  const x = 40 + i * 190;
  return `${i ? `<path d="M${x - 22} 270v58" stroke="#fff" stroke-opacity=".1"/>` : ""}
  <g class="rise" ${delay(0.15 + i * 0.1)}><text class="value" x="${x}" y="300">${value}</text><text class="label" x="${x}" y="324">${title}</text></g>`;
}).join("\n  ");

const step = 760 / WEEKS;
const bars = weeks.map((c, i) => {
  const h = c ? Math.max(6, (c / peak) * 52) : 3;
  const x = n(40 + i * step + (step - 9) / 2), y = n(450 - h);
  return `<g class="wave" ${delay(i * 0.07 - 4)}><rect class="bar" x="${n(40 + i * step + (step - 9) / 2)}" y="${n(450 - h)}" width="9" height="${n(h)}" rx="1.5" fill="#fff" fill-opacity="${c ? 0.9 : 0.1}" ${delay(0.4 + i * 0.012)}/></g>`;
}).join("");

const monthName = new Intl.DateTimeFormat("tr-TR", { month: "short", timeZone: "Europe/Istanbul" });
let months = "", lastMonth = null, lastX = -100;
weeks.forEach((_, i) => {
  const start = new Date(now - (WEEKS - i) * 7 * DAY);
  const month = start.getMonth(), x = 40 + i * step;
  if (lastMonth !== null && month !== lastMonth && x - lastX > 40 && x < 770) {
    months += `<text class="month" x="${n(x)}" y="466">${monthName.format(start)}</text>`;
    lastX = x;
  }
  lastMonth = month;
});

const shades = ["#f4f4f7", "#a9adb9", "#737886", "#4a4e5a"];
const rest = 1 - top.reduce((sum, l) => sum + l.share, 0);
if (rest > 0.005) top.push({ name: "Diğer", share: rest });
shades.push("#30333c");
let lx = 40, segments = "", legend = "";
top.forEach((l, i) => {
  const w = Math.max(4, l.share * 760);
  segments += `<rect x="${n(lx)}" y="494" width="${n(Math.max(1, Math.min(w - 2, 800 - lx)))}" height="4" fill="${shades[i]}"/>`;
  lx += w;
  const x = 40 + i * 156;
  legend += `<rect x="${x}" y="512" width="8" height="8" rx="1.5" fill="${shades[i]}"/><text class="small" x="${x + 16}" y="520">${esc(l.name)}  ${l.share.toLocaleString("tr-TR", { style: "percent", maximumFractionDigits: 1 })}</text>`;
});

const updated = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Istanbul" }).format(now);
const label = `0x10e: ${num(commitDates.length)} commit, son 30 günde ${num(recent)} commit, ${repos.length} depo, ${sorted.length} dil. Kişisel siteyi aç.`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">
  <defs>
    <clipPath id="card"><rect width="${W}" height="${H}" rx="14"/></clipPath>
    <linearGradient id="fadeX"><stop stop-color="#000"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".72" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000"/></linearGradient>
    <linearGradient id="fadeY" x2="0" y2="1"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000"/></linearGradient>
    <linearGradient id="fadeTop" x2="0" y2="1"><stop stop-color="#000"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
    <clipPath id="inner"><rect x="40" width="760" height="${H}"/></clipPath>
    <linearGradient id="beam"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <radialGradient id="mist"><stop stop-color="#c7cbd3" stop-opacity=".16"/><stop offset="1" stop-color="#c7cbd3" stop-opacity="0"/></radialGradient>
  </defs>
  <style>
    text { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI Variable Display', 'Segoe UI', Helvetica, Arial, sans-serif; fill: #f4f4f7; }
    .mono { font-family: 'JetBrains Mono', 'Cascadia Mono', Consolas, monospace; }
    .value { font-size: 34px; font-weight: 600; letter-spacing: -.5px; }
    .label { font-size: 11px; font-weight: 600; letter-spacing: 1.6px; fill: #858a97; }
    .small { font-size: 12px; fill: #a9adb9; }
    .month { font-size: 10px; fill: #6d717d; }
    .rise { animation: rise .9s cubic-bezier(.16,1,.3,1) both; }
    @keyframes rise { from { opacity: 0; transform: translateY(8px); } }
    .bar { transform-box: fill-box; transform-origin: center bottom; animation: grow .8s cubic-bezier(.16,1,.3,1) both; }
    @keyframes grow { from { transform: scaleY(0); } }
    .fog { animation: drift 13s ease-in-out infinite alternate; }
    @keyframes drift { from { transform: translateX(-110px); } to { transform: translateX(140px); } }
    .beam { animation: sweep 6s ease-in-out infinite; }
    @keyframes sweep { from { transform: translateX(-220px); } to { transform: translateX(840px); } }
    .wave { animation: wave 4s ease-in-out infinite; }
    @keyframes wave { 0%, 28%, 100% { opacity: .75; } 12% { opacity: 1; } }
    .back { animation-direction: reverse; animation-duration: 7s; }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } .beam { display: none; } .wave { opacity: 1; } }
  </style>
  <g clip-path="url(#card)">
    <rect width="${W}" height="${H}" fill="#000"/>
    <image x="346" width="454" height="246" href="data:image/webp;base64,${background}"/>
    <rect x="345" width="456" height="247" fill="url(#fadeX)"/><rect width="${W}" height="40" fill="url(#fadeTop)"/>
    <rect width="${W}" height="247" fill="url(#fadeY)"/>
    <ellipse class="fog" cx="300" cy="200" rx="300" ry="70" fill="url(#mist)"/>
  </g>
  <g clip-path="url(#inner)"><rect class="beam" y="246.5" width="220" height="1" fill="url(#beam)"/></g>
  <rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="#fff" stroke-opacity=".14"/>

  <g class="rise">
    <text class="mono" x="40" y="136" font-size="60" font-weight="700" letter-spacing="2">0x10e</text>
    <text class="mono small" x="42" y="176">0x10e.github.io/0x10e ↗</text>
  </g>
  ${line(247)}

  ${stats}
  ${line(352)}

  <text class="label" x="40" y="378">SON 52 HAFTA</text>
  <text class="small" x="800" y="378" text-anchor="end">${updated}</text>
  ${bars}
  ${months}
  ${line(478)}

  ${segments}
  ${legend}
  <g clip-path="url(#inner)">
    <rect class="beam back" y="351.5" width="220" height="1" fill="url(#beam)"/>
    <rect class="beam" y="477.5" width="220" height="1" fill="url(#beam)"/>
  </g>
</svg>
`;

writeFileSync(join(root, "assets/profile-card.svg"), svg);
console.log(`depo ${repos.length} (${priv} özel) · commit ${commitDates.length} · 30 gün ${recent} · dil ${sorted.length}`);
