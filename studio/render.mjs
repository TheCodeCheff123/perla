// Renders the 3D artwork in scene.html to public/art. Run with: npm run art
import { spawn } from "node:child_process";
import { createReadStream } from "node:fs";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join, normalize } from "node:path";

const root = join(import.meta.dirname, "..");
const chrome = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const profile = await mkdtemp(join(tmpdir(), "perla-art-"));
let browser;

async function stop(code) {
  clearTimeout(limit);
  server.close();
  browser.once("exit", async () => { await rm(profile, { recursive: true, force: true, maxRetries: 5 }); process.exit(code); });
  browser.kill();
}

const server = createServer(async (req, res) => {
  const path = normalize(new URL(req.url, "http://x").pathname);
  if (req.method === "POST") {
    const name = path.match(/^\/save\/([a-z0-9-]+)$/)?.[1];
    if (name) {
      const parts = [];
      for await (const p of req) parts.push(p);
      await writeFile(join(root, "public/art", `${name}.webp`), Buffer.concat(parts));
      console.log("rendered", name);
    }
    res.end();
    if (path === "/done") stop(0);
    return;
  }
  const file = path === "/" ? join(root, "studio/scene.html") : path.startsWith("/three/") ? join(root, "node_modules", path) : null;
  if (!file) return res.writeHead(404).end();
  res.setHeader("content-type", file.endsWith("html") ? "text/html" : "text/javascript");
  createReadStream(file).on("error", () => res.writeHead(404).end()).pipe(res);
});

const limit = setTimeout(() => { console.error("Rendering timed out"); stop(1); }, 120_000);
server.listen(0, "127.0.0.1", () => {
  browser = spawn(chrome, ["--headless=new", `--user-data-dir=${profile}`, "--no-first-run", "--use-angle=metal", "--enable-logging=stderr", `http://127.0.0.1:${server.address().port}/`]);
  browser.stderr.on("data", (d) => { if (/CONSOLE/.test(d)) process.stderr.write(d); });
});
