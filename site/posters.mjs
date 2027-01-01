// Makes the poster of each example for the home page: `node site/posters.mjs [base URL] [app …]`.
// It needs the site on a server (`make start`, or the built site), and ffmpeg for WebP. It writes site/public/examples/<app>.webp and
// <app>-dark.webp. It also writes site/public/share.png, the picture for a link to the site. The name `share` in the list makes only this picture.
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";

const APPS = ["studio", "tilewick", "metrics", "pages-editor", "workbench", "library", "site", "thimbleoak", "harbour", "commons", "marketing", "launch", "solution", "household", "records"];
const [base = "http://localhost:6032/", ...only] = process.argv.slice(2);
const out = fileURLToPath(new URL("public/examples/", import.meta.url));
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ ignoreDefaultArgs: ["--hide-scrollbars"] });
const shoot = async (app, theme) => {
  // A narrower window than a desktop, so the text of the example stays readable in a card. Two pixels for each one keep it sharp.
  const page = await browser.newPage({ viewport: { width: 1080, height: 675 }, deviceScaleFactor: 2, colorScheme: theme });
  await page.goto(new URL(`example.html?app=${app}`, base).href, { waitUntil: "networkidle" });
  await page.addStyleTag({ content: "#bar, #customize { display: none !important; }" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(800);
  const name = `${out}${app}${theme === "dark" ? "-dark" : ""}`;
  await page.screenshot({ path: `${name}.png` });
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", `${name}.png`, "-vf", "scale=800:-1:flags=lanczos", "-quality", "76", `${name}.webp`]);
  rmSync(`${name}.png`);
  await page.close();
};
for (const app of only.length ? only.filter((name) => name !== "share") : APPS) {
  await Promise.all([shoot(app, "light"), shoot(app, "dark")]);
  console.log(app);
}
if (!only.length || only.includes("share")) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: "light" });
  await page.goto(base, { waitUntil: "networkidle" });
  await page.addStyleTag({ content: "#customize { display: none !important; }" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: fileURLToPath(new URL("public/share.png", import.meta.url)) });
}
await browser.close();
