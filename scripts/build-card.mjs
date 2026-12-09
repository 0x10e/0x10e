// Rebuilds assets/profile-card.svg and the link buttons from assets/card-data.json,
// without calling GitHub. Usage: node scripts/build-card.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { renderButton, renderCard } from "./card.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(readFileSync(join(root, "assets/card-data.json"), "utf8"));

writeFileSync(join(root, "assets/profile-card.svg"), renderCard(data));
[["site", "Site"], ["discord", "Discord"], ["youtube", "YouTube"], ["steam", "Steam"]].forEach(([file, label]) => {
  // every button starts at the same moment, so the lights run in sync
  writeFileSync(join(root, `assets/link-${file}.svg`), renderButton(label, 0));
});
console.log("profile-card.svg ve link-*.svg yazıldı");
