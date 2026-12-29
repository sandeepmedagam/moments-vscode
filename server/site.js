import { weather } from "./weather.js";
import { createHmac, timingSafeEqual, randomBytes } from "node:crypto";
import { createReadStream } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { lockPage } from "./lock.js";

const base = path.join(process.cwd(), "private-build");
const lifetime = 3600;
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".gif": "image/gif",
  ".avif": "image/avif",
  ".mp3": "audio/mpeg",
  ".m4a": "audio/mp4",
  ".wav": "audio/wav",
  ".ico": "image/x-icon",
};

// The counter is local to this Node process. Use Vercel Firewall for a shared edge limit.
const attempts = new Map();
function allowed(ip) {
  const now = Date.now();
  for (const [key, value] of attempts)
    if (now >= value.until) attempts.delete(key);
  if (!attempts.has(ip)) {
    if (attempts.size >= 2000) return false;
    attempts.set(ip, { count: 0, until: now + 600000 });
  }
  return ++attempts.get(ip).count <= 5;
}

async function submittedCode(req) {
  if (
    !req.headers["content-type"]?.startsWith(
      "application/x-www-form-urlencoded",
    )
  )
    return "";
  if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body))
    return typeof req.body.passcode === "string" ? req.body.passcode : "";
  let form = req.body?.toString() ?? "";
  if (!form)
    for await (const buf of req) {
      form += buf;
      if (form.length > 1024) return "";
    }
  return new URLSearchParams(form).get("passcode") || "";
}

export async function serve(req, res, pathname, { secure = true } = {}) {
  const secret = process.env.SESSION_SECRET;
  const pass = process.env.SITE_PASSCODE;
  const cookie = secure ? "__Host-scrapbook" : "scrapbook-local";
  const flags =
    "; HttpOnly; SameSite=Strict; Path=/" + (secure ? "; Secure" : "");
  const send = (status, body = "", type = "text/plain; charset=utf-8") => {
    res.writeHead(status, { "Content-Type": type });
    res.end(req.method === "HEAD" ? undefined : body);
  };
  res.setHeader("Cache-Control", "private, no-store, max-age=0");
  res.setHeader("Vercel-CDN-Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
  res.setHeader("Referrer-Policy", "same-origin");
  res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self' data:; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
  );
  if (!pass || !secret || secret.length < 32)
    return send(503, "Private site is not configured.");
  const mac = (value) => createHmac("sha256", secret).update(value).digest();
  const sign = (value) => mac("session:" + value + ":" + pass);
  const now = Math.floor(Date.now() / 1000);
  try {
    if (req.method === "POST") {
      if (
        req.headers["sec-fetch-site"] &&
        req.headers["sec-fetch-site"] !== "same-origin"
      )
        return send(403);
      if (
        req.headers.origin &&
        req.headers.origin !==
          (secure ? "https://" : "http://") + req.headers.host
      )
        return send(403);
      if (pathname === "/logout") {
        res.setHeader("Set-Cookie", cookie + "=; Max-Age=0" + flags);
        res.setHeader("Location", "/");
        return send(303);
      }
      if (pathname !== "/unlock") return send(405);
      const ip = secure
        ? req.headers["x-vercel-forwarded-for"] || req.socket.remoteAddress
        : req.socket.remoteAddress;
      if (!allowed(ip)) {
        res.setHeader("Retry-After", "600");
        return send(
          429,
          lockPage("Too many attempts. Try again in 10 minutes."),
          types[".html"],
        );
      }
      const code = await submittedCode(req);
      if (!timingSafeEqual(mac("code:" + code), mac("code:" + pass)))
        return send(
          401,
          lockPage("Incorrect passcode. Please try again."),
          types[".html"],
        );
      attempts.delete(ip);
      const payload = now + lifetime + "." + randomBytes(16).toString("hex");
      res.setHeader(
        "Set-Cookie",
        cookie +
          "=" +
          payload +
          "." +
          sign(payload).toString("hex") +
          "; Max-Age=" +
          lifetime +
          flags,
      );
      res.setHeader("Location", "/");
      return send(303);
    }
    if (!["GET", "HEAD"].includes(req.method)) return send(405);
    const token =
      req.headers.cookie
        ?.split(/;\s*/)
        .find((v) => v.startsWith(cookie + "="))
        ?.slice(cookie.length + 1) || "";
    const [expires, nonce, sig] = token.split(".");
    const valid =
      /^\d{10}\.[a-f0-9]{32}\.[a-f0-9]{64}$/.test(token) &&
      Number(expires) > now &&
      timingSafeEqual(sign(expires + "." + nonce), Buffer.from(sig, "hex"));
    if (!valid) {
      if (pathname === "/" || pathname === "/index.html")
        return send(200, lockPage(), types[".html"]);
      return send(401, "Passcode required.");
    }
    if (pathname === "/weather") {
      return send(
        200,
        JSON.stringify(await weather(req.headers, secure)),
        types[".json"],
      );
    }
    const name =
      pathname === "/"
        ? "index.html"
        : pathname === "/404"
          ? "404.html"
          : pathname.slice(1);
    if (
      /^(?:index\.html|404\.html|(?:app|styles|vendor|motion|assets)\/(?:[A-Za-z0-9_-]+\/)*[a-zA-Z0-9_.-]+)$/.test(
        name,
      )
    ) {
      const type = types[path.extname(name)];
      if (type) {
        try {
          if (type.startsWith("audio/")) {
            const file = path.join(base, name);
            const { size } = await stat(file);
            res.setHeader("Accept-Ranges", "bytes");
            const range = req.headers.range;
            let start = 0,
              end = size - 1;
            if (range) {
              const match = /^bytes=(\d*)-(\d*)$/.exec(range);
              if (match) {
                start = match[1]
                  ? Number(match[1])
                  : Math.max(0, size - Number(match[2]));
                if (match[1] && match[2]) end = Math.min(end, Number(match[2]));
              }
              if (!match || start > end) {
                res.setHeader("Content-Range", "bytes */" + size);
                return send(416);
              }
              res.setHeader("Content-Range", `bytes ${start}-${end}/${size}`);
            }
            res.writeHead(range ? 206 : 200, {
              "Content-Type": type,
              "Content-Length": end - start + 1,
            });
            if (req.method === "HEAD") return res.end();
            const stream = createReadStream(file, { start, end });
            res.on("close", () => stream.destroy());
            return stream.on("error", () => res.destroy()).pipe(res);
          }
          return send(200, await readFile(path.join(base, name)), type);
        } catch (error) {
          if (error.code !== "ENOENT") throw error;
        }
      }
    }
    return send(
      404,
      await readFile(path.join(base, "404.html")),
      types[".html"],
    );
  } catch {
    return send(500, "Unable to complete this request.");
  }
}
