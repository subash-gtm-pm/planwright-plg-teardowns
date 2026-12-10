/**
 * After `vite build`, confirm dist/index.html exists and that every local
 * src/href in it points at a file that was actually emitted. External and
 * hash links are ignored. Run from the repo root.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const dist = join(process.cwd(), "dist");
const indexPath = join(dist, "index.html");
if (!existsSync(indexPath)) {
  console.error("dist/index.html is missing. Run npm run build first.");
  process.exit(1);
}

const html = readFileSync(indexPath, "utf8");
const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((match) => match[1]);
const missing = [];
for (const ref of refs) {
  if (ref.startsWith("http") || ref.startsWith("#") || ref.startsWith("mailto:")) continue;
  const cleaned = ref.split("?")[0].split("#")[0];
  const relative = cleaned.startsWith("./") ? cleaned.slice(2) : cleaned.replace(/^\//, "");
  if (!relative) continue;
  const target = join(dist, relative);
  if (!existsSync(target)) missing.push(ref);
}
if (missing.length > 0) {
  console.error("Broken build references:\n" + missing.join("\n"));
  process.exit(1);
}

function walk(dir) {
  let count = 0;
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    const stat = statSync(path);
    if (stat.isDirectory()) count += walk(path);
    else count += 1;
  }
  return count;
}

if (walk(dist) < 2) {
  console.error("dist looks empty.");
  process.exit(1);
}

console.log(`dist ok (${refs.length} references checked)`);
