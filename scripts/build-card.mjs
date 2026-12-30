// Rebuilds the README header and activity chart from assets/card-data.json,
// without calling GitHub. Usage: node scripts/build-card.mjs
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { writeImages } from "./card.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
writeImages(JSON.parse(readFileSync(join(root, "assets/card-data.json"), "utf8")));
console.log("header-*.svg ve activity-*.svg yazıldı");
