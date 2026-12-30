/**
 * `npm run start`: serves the static export in `out/` the way Vercel does, for the e2e tests and a local look. URLs have
 * no `.html` (one with it is a 404), redirects and rewrites come from `vercel.json`, and an unknown URL gets `404.html`
 * with status 404. Byte ranges work too: without them a browser keeps the connection of an audio or video file open, and
 * the page never gets quiet.
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const flag = process.argv.findIndex((arg) => arg === "-p" || arg === "--port");
const port = Number(flag > 0 ? process.argv[flag + 1] : (process.env.PORT ?? 3000));
const root = path.resolve("out");
if (!fs.existsSync(root)) throw new Error("No out/ folder. Run `npm run build` first.");

const { redirects = [], rewrites = [] } = JSON.parse(fs.readFileSync("vercel.json", "utf8"));
/**
 * `:name(a|b)` in a source is one path segment out of a list, `/:path*` is the rest, and `:name` in the destination is
 * what it was. `has` asks for a cookie and names a part of it.
 */
const patterns = redirects.map((one) => ({
  ...one,
  match: new RegExp(`^${one.source.replace(/:(\w+)\(([^)]+)\)/g, "(?<$1>$2)").replace(/\/:(\w+)\*/g, "(?:/(?<$1>.*))?")}$`),
  cookie: one.has && { key: one.has[0].key, value: new RegExp(`^${one.has[0].value}$`) },
}));
const rewriteTo = new Map(rewrites.map((one) => [one.source, one.destination]));

const TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mp3": "audio/mpeg",
  ".mp4": "video/mp4",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".woff2": "font/woff2",
  ".xml": "application/xml",
  ".zip": "application/zip",
};

const isFile = (file) => fs.statSync(file, { throwIfNoEntry: false })?.isFile();

http
  .createServer((request, response) => {
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    } catch {
      response.writeHead(400).end();
      return;
    }
    const cookies = Object.fromEntries((request.headers.cookie ?? "").split("; ").map((one) => one.split("=")));
    const redirect = patterns.find((one) => one.match.test(pathname) && (!one.cookie || one.cookie.value.test(cookies[one.cookie.key] ?? "")));
    if (redirect) {
      const parts = { ...redirect.match.exec(pathname).groups, ...redirect.cookie?.value.exec(cookies[redirect.cookie.key]).groups };
      const location = redirect.destination.replace(/:(\w+)/g, (_, name) => parts[name]);
      response.writeHead(redirect.permanent ? 308 : 307, { Location: location }).end();
      return;
    }
    const wanted = path.join(root, pathname === "/" ? "index" : (rewriteTo.get(pathname) ?? pathname));
    const candidates = wanted.endsWith(".html") ? [] : [wanted, `${wanted}.html`];
    const found = wanted.startsWith(root + path.sep) && candidates.find(isFile);
    const file = found || path.join(root, "404.html");
    const { size } = fs.statSync(file);
    const range = found && /^bytes=(\d+)-(\d*)$/.exec(request.headers.range ?? "");
    const start = range ? Number(range[1]) : 0;
    const end = range && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    if (range && start > end) {
      response.writeHead(416, { "Content-Range": `bytes */${size}` }).end();
      return;
    }
    response.writeHead(found ? (range ? 206 : 200) : 404, {
      "Accept-Ranges": "bytes",
      "Content-Length": end - start + 1,
      ...(range && { "Content-Range": `bytes ${start}-${end}/${size}` }),
      "Content-Type": TYPES[path.extname(file)] ?? "application/octet-stream",
      "Cache-Control": pathname.startsWith("/_next/static/") ? "public, max-age=31536000, immutable" : "public, max-age=0, must-revalidate",
    });
    if (request.method === "HEAD" || size === 0) response.end();
    else fs.createReadStream(file, { start, end }).on("error", () => response.destroy()).pipe(response);
  })
  .listen(port, () => console.log(`Serving out/ on http://localhost:${port}`));
