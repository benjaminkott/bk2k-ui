// Writes dist/tokens.css from the compiled tokens module, so CSS and JS share one source.
import { readdirSync, writeFileSync } from "node:fs";
const { tokensCss } = await import("../dist/tokens.js");
const { chartTokensCss } = await import("../dist/charts/chart-tokens.js");
// The elements of the library stay hidden until their module defines them: a page that links tokens.css before its
// scripts never shows them as plain text. Only the tags of the library, so other undefined elements are not touched.
const tags = readdirSync("dist/components").filter((f) => /^bk-[a-z0-9-]+\.js$/.test(f)).map((f) => f.slice(0, -3)).sort();
const cloak = `@layer bk.tokens {\n  :is(${tags.join(", ")}):not(:defined) { visibility: hidden; }\n}`;
writeFileSync("dist/tokens.css", `/* @bk2k/ui design tokens. Link first: <link rel="stylesheet" href="tokens.css" data-bk-tokens> */\n${tokensCss.trim()}\n${chartTokensCss.trim()}\n${cloak}\n`);
console.log("wrote dist/tokens.css");
