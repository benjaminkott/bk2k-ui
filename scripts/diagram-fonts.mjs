// Copies the fonts of the library into dist/diagram/fonts/ for the bk-diagram CLI: a file that draws alone carries
// Inter and JetBrains Mono, in the subsets that its text needs. Both fonts are under the SIL Open Font License; their
// licenses lie beside them. Runs in `npm run build`, after tsc.
import { copyFileSync, mkdirSync } from "node:fs";

const out = "dist/diagram/fonts";
mkdirSync(out, { recursive: true });
const inter = "node_modules/@fontsource-variable/inter";
const mono = "node_modules/@fontsource-variable/jetbrains-mono";
for (const [from, to] of [
  [`${inter}/files/inter-latin-wght-normal.woff2`, "sans-latin.woff2"],
  [`${inter}/files/inter-latin-ext-wght-normal.woff2`, "sans-latin-ext.woff2"],
  [`${mono}/files/jetbrains-mono-latin-wght-normal.woff2`, "mono-latin.woff2"],
  [`${mono}/files/jetbrains-mono-latin-ext-wght-normal.woff2`, "mono-latin-ext.woff2"],
  [`${inter}/LICENSE`, "Inter-LICENSE.txt"],
  [`${mono}/LICENSE`, "JetBrainsMono-LICENSE.txt"],
]) copyFileSync(from, `${out}/${to}`);
console.log(`wrote ${out}/: Inter and JetBrains Mono (latin, latin-ext)`);
