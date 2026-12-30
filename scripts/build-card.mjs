// Rebuilds the README images, its project list and docs/assets/projects.json from assets/card-data.json,
// without calling GitHub. Usage: node scripts/build-card.mjs
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { writeAll } from "./card.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
writeAll(JSON.parse(readFileSync(join(root, "assets/card-data.json"), "utf8")));
console.log("görseller, README.md ve projects.json yazıldı");
