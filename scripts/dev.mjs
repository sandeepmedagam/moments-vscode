import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { root, src } from "./render.mjs";
import { serve } from "../server/site.js";
if (fs.existsSync(path.join(root, ".env.local")))
  process.loadEnvFile(path.join(root, ".env.local"));
const port = Number(process.env.PORT || 5173),
  distMode = process.argv.includes("--dist");
import { execFileSync } from "node:child_process";
if (!distMode) {
  const rebuild = () =>
    execFileSync(process.execPath, ["scripts/build.mjs"], {
      cwd: root,
      stdio: "inherit",
    });
  rebuild();
  let timer;
  for (const dir of [src, path.join(root, "resources")])
    fs.watch(dir, { recursive: true }, () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        try {
          rebuild();
        } catch {
          console.error("Build failed. Edit a source file to retry.");
        }
      }, 100);
    });
}
http
  .createServer((req, res) => {
    const pathname = new URL(req.url, "http://localhost").pathname;
    return serve(req, res, pathname, { secure: false });
  })
  .listen(port, "127.0.0.1", () =>
    console.log("Love Moments: http://localhost:" + port),
  );
