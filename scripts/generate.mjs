// Profil kartını (assets/profile-card.svg) canlı GitHub verisinden üretir.
// Çizim scripts/card.mjs içinde; veri assets/card-data.json olarak da kaydedilir, böylece
// `node scripts/build-card.mjs` GitHub'a bağlanmadan kartı yeniden çizebilir.
// Kullanım: node scripts/generate.mjs   (GitHub CLI ile giriş gerekir: `gh auth login`)
// Karta yalnızca toplam sayılar yazılır; özel depo adı veya commit mesajı yazılmaz.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { renderButton, renderCard } from "./card.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const WEEKS = 52;
const DAY = 86400000;

function gql(query, vars = {}) {
  const args = ["api", "graphql", "-f", `query=${query}`];
  for (const [k, v] of Object.entries(vars)) if (v != null) args.push("-f", `${k}=${v}`);
  return JSON.parse(execFileSync("gh", args, { encoding: "utf8", maxBuffer: 64 << 20 })).data;
}

// ---- veri ---------------------------------------------------------------
const owner = process.env.PROFILE_OWNER || "0x10e";
const repos = [];
let repoCursor = null;
do {
  const { user } = gql(`query($owner:String!,$cursor:String){ user(login:$owner) {
    repositories(first:100, after:$cursor, ownerAffiliations:OWNER, isFork:false) {
      pageInfo { hasNextPage endCursor }
      nodes {
        name isPrivate owner { login }
        languages(first:20, orderBy:{field:SIZE,direction:DESC}) { edges { size node { name } } }
        defaultBranchRef { name } } } } }`, { owner, cursor: repoCursor });
  if (!user) throw new Error(`GitHub kullanıcısı bulunamadı: ${owner}`);
  repos.push(...user.repositories.nodes);
  repoCursor = user.repositories.pageInfo.hasNextPage ? user.repositories.pageInfo.endCursor : null;
} while (repoCursor);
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
const languages = top.map((l) => ({ name: l.name, share: l.share }));
const rest = 1 - top.reduce((sum, l) => sum + l.share, 0);
if (rest > 0.005) languages.push({ name: "Diğer", share: rest });

const updated = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Istanbul" }).format(now);
const data = {
  commits: commitDates.length,
  recent,
  repos: repos.length,
  privateRepos: priv,
  languageCount: sorted.length,
  weeks,
  languages,
  updated,
  updatedAt: new Date(now).toISOString(),
};

writeFileSync(join(root, "assets/card-data.json"), JSON.stringify(data, null, 2) + "\n");
writeFileSync(join(root, "assets/profile-card.svg"), renderCard(data));
[["site", "Site"], ["discord", "Discord"], ["youtube", "YouTube"], ["steam", "Steam"]].forEach(([file, label]) => {
  writeFileSync(join(root, `assets/link-${file}.svg`), renderButton(label, 0));
});
console.log(`depo ${repos.length} (${priv} özel) · commit ${commitDates.length} · 30 gün ${recent} · dil ${sorted.length}`);
