// README görsellerini, README'deki proje listesini ve sitenin projects.json dosyasını canlı GitHub verisinden üretir.
// Sürüm yayımlamış her herkese açık depo listeye kendiliğinden girer; kapak ve metinler scripts/projects.json içindedir.
// Çizim scripts/card.mjs içinde; veri assets/card-data.json olarak da kaydedilir, böylece
// `node scripts/build-card.mjs` GitHub'a bağlanmadan görselleri yeniden çizebilir.
// Kullanım: node scripts/generate.mjs   (GitHub CLI ile giriş gerekir: `gh auth login`)
// Yalnızca herkese açık depolar okunur; özel depolar sayılara, dillere ve grafiklere de girmez.
import { execFile } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { writeAll } from "./card.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const WEEKS = 52;
const DAY = 86400000;
const UTC3 = 3 * 3600000;
const OWN_COMMIT = "chore: update profile statistics"; // bu betiğin kendi commitleri sayılmaz

const run = promisify(execFile);

async function gql(query, vars = {}) {
  const args = ["api", "graphql", "-f", `query=${query}`];
  for (const [k, v] of Object.entries(vars)) if (v != null) args.push("-f", `${k}=${v}`);
  return JSON.parse((await run("gh", args, { encoding: "utf8", maxBuffer: 64 << 20 })).stdout).data;
}

// Zaman günün sonuna sabitlenir: aynı gün içinde yeni commit yoksa çıktı değişmez, boş commit oluşmaz.
const now = (Math.floor((Date.now() + UTC3) / DAY) + 1) * DAY - UTC3;
function perWeek(dates) {
  const weeks = Array(WEEKS).fill(0);
  for (const t of dates) {
    const i = WEEKS - 1 - Math.floor((now - t) / (7 * DAY));
    if (i >= 0 && i < WEEKS) weeks[i]++;
  }
  return weeks;
}

// Takvim yılı 52 haftaya bölünür (son hafta bir iki gün uzundur); yeni yılda grafik kendiliğinden o yıla geçer.
const year = new Date(now - 1 + UTC3).getUTCFullYear();
function perWeekOfYear(dates, y) {
  const list = Array(52).fill(0);
  const start = Date.UTC(y, 0, 1) - UTC3;
  const end = Date.UTC(y + 1, 0, 1) - UTC3;
  for (const t of dates) if (t >= start && t < end) list[Math.min(51, Math.floor((t - start) / (7 * DAY)))]++;
  return list;
}

// ---- veri ---------------------------------------------------------------
const owner = process.env.PROFILE_OWNER || "0x10e";
const repos = [];
let repoCursor = null;
do {
  const { user } = await gql(`query($owner:String!,$cursor:String){ user(login:$owner) {
    repositories(first:100, after:$cursor, ownerAffiliations:OWNER, isFork:false, privacy:PUBLIC) {
      pageInfo { hasNextPage endCursor }
      nodes {
        name description owner { login }
        releases(first:100, orderBy:{field:CREATED_AT,direction:DESC}) { nodes { isDraft isPrerelease tagName publishedAt releaseAssets(first:20) { nodes { downloadCount } } } }
        newest: releases(first:4, orderBy:{field:CREATED_AT,direction:DESC}) { nodes { isDraft tagName publishedAt url description } }
        languages(first:20, orderBy:{field:SIZE,direction:DESC}) { edges { size node { name } } }
        defaultBranchRef { name } } } } }`, { owner, cursor: repoCursor });
  if (!user) throw new Error(`GitHub kullanıcısı bulunamadı: ${owner}`);
  repos.push(...user.repositories.nodes);
  repoCursor = user.repositories.pageInfo.hasNextPage ? user.repositories.pageInfo.endCursor : null;
} while (repoCursor);
const langBytes = {};
const commitDates = [];
const projects = [];
async function readRepo(r) {
  for (const e of r.languages.edges) langBytes[e.node.name] = (langBytes[e.node.name] || 0) + e.size;
  if (!r.defaultBranchRef) return;
  const dates = [];
  let cursor = null;
  do {
    const h = (await gql(
      `query($owner:String!,$name:String!,$cursor:String){ repository(owner:$owner,name:$name){
        defaultBranchRef{ target{ ... on Commit{ history(first:100, after:$cursor){
          pageInfo{ hasNextPage endCursor } nodes{ committedDate messageHeadline } } } } } } }`,
      { owner: r.owner.login, name: r.name, cursor }
    )).repository.defaultBranchRef.target.history;
    for (const n of h.nodes) if (n.messageHeadline !== OWN_COMMIT) dates.push(Date.parse(n.committedDate));
    cursor = h.pageInfo.hasNextPage ? h.pageInfo.endCursor : null;
  } while (cursor);
  commitDates.push(...dates);
  const latest = r.releases.nodes.find((x) => !x.isDraft && !x.isPrerelease);
  if (r.name === owner || !latest) return;
  projects.push({
    name: r.name,
    description: r.description || "",
    version: latest.tagName,
    released: latest.publishedAt,
    releases: r.newest.nodes.filter((x) => !x.isDraft).slice(0, 2).map((x) => ({ tag_name: x.tagName, published_at: x.publishedAt, html_url: x.url, body: x.description?.slice(0, 1500) ?? "" })),
    downloads: r.releases.nodes.flatMap((x) => x.releaseAssets.nodes).reduce((sum, a) => sum + a.downloadCount, 0),
    commits: dates.length,
    weeks: perWeek(dates),
    days: Array.from({ length: 30 }, (_, i) => dates.filter((t) => Math.floor((now - t) / DAY) === 29 - i).length),
  });
}
// Altı depo aynı anda okunur.
const queue = [...repos];
await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) await readRepo(queue.shift()); }));
projects.sort((a, b) => a.released < b.released ? 1 : -1);

const weeks = perWeek(commitDates);
const recent = commitDates.filter((t) => now - t <= 30 * DAY).length;
const totalBytes = Object.values(langBytes).reduce((a, b) => a + b, 0);
const sorted = Object.entries(langBytes).sort((a, b) => b[1] - a[1]);
const top = sorted.slice(0, 4).map(([name, size]) => ({ name, share: size / totalBytes }));

// ---- çizim --------------------------------------------------------------
const languages = top.map((l) => ({ name: l.name, share: l.share }));
const rest = 1 - top.reduce((sum, l) => sum + l.share, 0);
if (rest > 0.005) languages.push({ name: "Other", share: rest });

const data = {
  commits: commitDates.length,
  recent,
  repos: repos.length,
  languageCount: sorted.length,
  weeks,
  year: { year, now: perWeekOfYear(commitDates, year), before: perWeekOfYear(commitDates, year - 1) },
  languages,
  projects,
  updatedAt: new Date(now).toISOString(),
};

writeFileSync(join(root, "assets/card-data.json"), JSON.stringify(data, null, 2) + "\n");
writeAll(data);
console.log(`herkese açık depo ${repos.length} · commit ${commitDates.length} · 30 gün ${recent} · dil ${sorted.length}`);
