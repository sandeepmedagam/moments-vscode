import { serve } from "../server/site.js";
export default function handler(req, res) {
  const url = new URL(req.url, "https://localhost");
  const file = req.query?.file ?? url.searchParams.get("file");
  const pathname =
    typeof file === "string" ? "/" + file.replace(/^\/+/, "") : url.pathname;
  return serve(req, res, pathname);
}
