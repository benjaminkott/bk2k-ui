// Makes the poster of each example for the home page: `node site/posters.mjs [base URL] [app …]`.
// It needs the built page (`npx vite build site`) on a server, and ffmpeg for WebP. It writes site/public/examples/<app>.webp.
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";

const APPS = ["studio", "tilewick", "metrics", "pages-editor", "workbench", "library", "site", "thimbleoak", "harbour", "commons", "marketing", "launch", "solution", "household", "records"];
const [base = "http://localhost:6032/", ...only] = process.argv.slice(2);
const out = fileURLToPath(new URL("public/examples/", import.meta.url));
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
for (const app of only.length ? only : APPS) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await page.goto(new URL(`example.html?app=${app}`, base).href, { waitUntil: "networkidle" });
  await page.addStyleTag({ content: "#bar, #customize { display: none !important; }" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(800);
  const png = `${out}${app}.png`;
  await page.screenshot({ path: png });
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", png, "-vf", "scale=800:-1", "-quality", "72", `${out}${app}.webp`]);
  rmSync(png);
  console.log(app);
  await page.close();
}
await browser.close();
