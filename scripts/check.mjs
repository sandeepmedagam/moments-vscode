import fs from "node:fs";
import path from "node:path";
import { root, src, routes, render } from "./render.mjs";
const rs = routes(),
  known = new Set(rs.map((r) => r.path)),
  files = new Set(),
  errors = [];
if (
  fs.readdirSync(path.join(root, "dist")).some((name) => name !== "robots.txt")
)
  errors.push("Unexpected public files in dist. Deployment stopped.");
function assets(text, where) {
  for (const m of text.matchAll(/\/assets\/(?:images|fonts)\/[^\s"'<>),;]+/g)) {
    const p = m[0].split(/[?#]/)[0];
    files.add(p);
    if (!fs.existsSync(path.join(root, "private-build", p)))
      errors.push("Missing asset " + p + " from " + where);
  }
}
for (const r of rs) {
  const t = render(r);
  for (const asset of [
    "/motion/" + r.id + ".json",
    "/motion/breakpoints.json",
    "/app/" + r.id + ".js",
    ...Array.from(
      t.matchAll(/(?:src|href)="(\/(?:app|styles|vendor)\/[^"]+)"/g),
      (m) => m[1],
    ),
  ]) {
    if (!fs.existsSync(path.join(root, "private-build", asset)))
      errors.push("Missing build file " + asset);
  }
  if (!t.includes('src="/app/' + r.id + '.js"'))
    errors.push("Missing React entry for " + r.path);
  if (
    /https?:\/\/(?:[^\s/]*\.)?framer\.(?:website|com)|https?:\/\/framerusercontent\.com/i.test(
      t,
    )
  )
    errors.push("Remote host in " + r.path);
  if (/id="(?:__framer-badge-container|__love-badge-container)"/.test(t))
    errors.push("Badge in " + r.path);
  if (/<!--\s*include:/.test(t)) errors.push("Unresolved include " + r.path);
  if (/<(?:audio|video)[^>]*src="https?:/i.test(t))
    errors.push("External media in " + r.path);
  assets(t, r.path);
  const c = fs.readFileSync(
    path.join(src, "styles/routes", r.id + ".css"),
    "utf8",
  );
  assets(c, r.path + " CSS");
  for (const m of t.matchAll(/\bhref="(\/[^"#?]*)(?:[?#][^"]*)?"/g)) {
    const p = m[1].replace(/\/$/, "") || "/";
    if (!p.startsWith("/assets/") && !p.startsWith("/styles/") && !known.has(p))
      errors.push("Unmapped route " + p + " at " + r.path);
  }
}
assets(
  fs.readFileSync(path.join(src, "styles/fonts.css"), "utf8"),
  "local fonts",
);
console.log(
  JSON.stringify(
    {
      routes: rs.length,
      referencedAssets: files.size,
      errors: [...new Set(errors)],
    },
    null,
    2,
  ),
);
if (errors.length) process.exit(1);
