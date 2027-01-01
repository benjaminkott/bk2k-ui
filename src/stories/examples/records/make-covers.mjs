// Draws each cover and each sleeve of art.ts and saves them as WebP files in covers/: `node make-covers.mjs`.
// It needs Playwright and ffmpeg. Run it again after a change of art.ts.
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { cover, covers, sleeve } from "./art.ts";

const dir = fileURLToPath(new URL("covers/", import.meta.url));
mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ ignoreDefaultArgs: ["--hide-scrollbars"] });
const page = await browser.newPage();
const draw = async (src, width, height, file) => {
  await page.setViewportSize({ width, height });
  await page.setContent(`<style>body{margin:0}img{display:block;width:${width}px;height:${height}px}</style><img src="${src}">`);
  await page.locator("img").evaluate((img) => img.decode());
  const png = `${dir}${file}.png`;
  await page.screenshot({ path: png, omitBackground: true });
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", png, "-c:v", "libwebp", "-quality", "82", "-pix_fmt", "yuva420p", `${dir}${file}.webp`]);
  rmSync(png);
};
for (const name of covers) {
  await draw(cover(name), 800, 800, name);
  await draw(sleeve(name), 1200, 800, `${name}-sleeve`);
}
await browser.close();
console.log(`wrote ${covers.length * 2} pictures to covers/`);
