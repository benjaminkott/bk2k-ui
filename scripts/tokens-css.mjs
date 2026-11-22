// Writes dist/tokens.css from the compiled tokens module, so CSS and JS share one source.
import { writeFileSync } from "node:fs";
const { tokensCss } = await import("../dist/tokens.js");
const { chartTokensCss } = await import("../dist/charts/chart-tokens.js");
writeFileSync("dist/tokens.css", `/* @bk2k/ui design tokens. Link first: <link rel="stylesheet" href="tokens.css" data-bk-tokens> */\n${tokensCss.trim()}\n${chartTokensCss.trim()}\n`);
console.log("wrote dist/tokens.css");
