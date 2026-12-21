// After `next build`: the static export writes prefetch files as `<route>/__next.<route>/__PAGE__.txt`, but the browser
// asks for `<route>/__next.<route>.__PAGE__.txt`. Copy each one to the name the browser asks for, so there are no 404s.
import fs from "node:fs";
import path from "node:path";

const out = path.resolve("out");
let n = 0;
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (!e.isDirectory()) continue;
    if (e.name.startsWith("__next.")) {
      for (const f of fs.readdirSync(p)) {
        if (f.endsWith(".txt")) { fs.copyFileSync(path.join(p, f), path.join(dir, `${e.name}.${f}`)); n++; }
      }
    } else if (e.name !== "_next") walk(p);
  }
}
if (fs.existsSync(out)) walk(out);
console.log(`prefetch files fixed: ${n}`);
