import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
export const root = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "..",
  ),
  src = path.join(root, "src");
export const routes = () =>
  JSON.parse(fs.readFileSync(path.join(src, "routes.json"), "utf8"));
export const output = (r, directory = path.join(root, "private-build")) =>
  path.join(
    directory,
    r.path === "/404" ? "404.html" : path.join(r.path.slice(1), "index.html"),
  );
export const render = (r) => fs.readFileSync(output(r), "utf8");
