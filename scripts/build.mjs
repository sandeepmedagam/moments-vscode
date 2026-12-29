import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { root, src, routes, output } from "./render.mjs";

// The dev watcher and a manual build can run simultaneously.
const target = path.join(root, "private-build");
const dist = fs.mkdtempSync(path.join(root, ".build-"));
const previous = dist + "-previous";
process.on("exit", () => fs.rmSync(dist, { recursive: true, force: true }));

const pages = routes();

const soundtrack = ["mp3", "m4a", "wav"]
  .map((ext) => "/assets/audio/i-think-they-call-this-love." + ext)
  .find((file) => fs.existsSync(path.join(root, "resources", file)));
const common = {
  jsx: "automatic",
  define: {
    __SOUNDTRACK__: JSON.stringify(soundtrack || ""),
    "process.env.NODE_ENV": '"production"',
  },
  bundle: true,
  format: "esm",
  absWorkingDir: root,
};
const server = path.join(root, ".render-" + process.pid + ".mjs");
const imports = pages
  .map(
    ({ id }, i) =>
      `import Page${i} from './src/pages/${id}/layout.jsx'; import Sprites${i} from './src/pages/${id}/sprites.jsx';`,
  )
  .join("\n");
const entries = pages
  .map(({ id }, i) => `"${id}":{Page:Page${i},Sprites:Sprites${i}}`)
  .join(",");
await Promise.all([
  build({
    ...common,
    platform: "node",
    packages: "external",
    outfile: server,
    stdin: {
      resolveDir: root,
      loader: "jsx",
      contents: `
 import {renderToString} from 'react-dom/server'
 import Document from './src/Document.jsx'
 ${imports}
 const views={${entries}}
 export default route=>'<!doctype html>'+renderToString(<Document route={route} {...views[route.id]}/>)
 `,
    },
  }),
  build({
    ...common,
    entryPoints: pages.map(({ id }) => ({ in: "route:" + id, out: id })),
    entryNames: "[name]",
    splitting: true,
    minify: true,
    outdir: path.join(dist, "app"),
    plugins: [
      {
        name: "routes",
        setup(builder) {
          builder.onResolve({ filter: /^route:/ }, (args) => ({
            path: args.path.slice(6),
            namespace: "page",
          }));
          builder.onLoad({ filter: /.*/, namespace: "page" }, (args) => ({
            resolveDir: src,
            contents: `import {mount} from './client.jsx';import Page from './pages/${args.path}/layout.jsx';mount(Page)`,
          }));
        },
      },
    ],
  }),
]);
try {
  const { default: render } = await import(pathToFileURL(server));
  for (const route of pages) {
    const file = output(route, dist);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, render(route));
  }
} finally {
  fs.rmSync(server, { force: true });
}
for (const dir of ["styles", "motion", "data"])
  fs.cpSync(path.join(src, dir), path.join(dist, dir), { recursive: true });
// Keep photos from removed pages out of the published site.
const references =
  pages.map((r) => fs.readFileSync(output(r, dist), "utf8")).join("\n") +
  fs.readFileSync(path.join(src, "data/stories.json"), "utf8") +
  fs
    .readdirSync(path.join(src, "styles"), { recursive: true })
    .filter((f) => f.endsWith(".css"))
    .map((f) => fs.readFileSync(path.join(src, "styles", f), "utf8"))
    .join("\n");
const images = path.join(root, "resources/assets/images");
fs.cpSync(path.join(root, "resources"), dist, {
  recursive: true,
  filter: (file) =>
    path.dirname(file) !== images || references.includes(path.basename(file)),
});
if (fs.existsSync(target)) fs.renameSync(target, previous);
try {
  fs.renameSync(dist, target);
} catch (error) {
  if (!fs.existsSync(target) && fs.existsSync(previous))
    fs.renameSync(previous, target);
  throw error;
}
fs.rmSync(previous, { force: true, recursive: true });
console.log("Built " + pages.length + " React routes into private-build/");
// Only this directory is served statically on Vercel.
const staticRoot = path.join(root, "dist");
fs.mkdirSync(staticRoot, { recursive: true });
fs.writeFileSync(
  path.join(staticRoot, "robots.txt"),
  "User-agent: *\nDisallow: /\n",
);
