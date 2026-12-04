// Writes dist/tokens.css from the compiled tokens module, so CSS and JS share one source.
import { readdirSync, writeFileSync } from "node:fs";
const { tokensCss } = await import("../dist/tokens.js");
const { chartTokensCss } = await import("../dist/charts/chart-tokens.js");
// The cloak: the elements of the library stay hidden until their module defines them. A page that links tokens.css
// before its scripts never shows them as plain text. Only the tags of the library, so other undefined elements are
// not touched.
//
// A page must never stay blank, so the cloak has two limits. Both need no CSS of the app:
// - A timeout. After --bk-cloak-timeout (default 3s) an animation sets the elements visible again: a page whose
//   scripts load slowly or fail shows its server HTML. The animation has no duration: it only ends the cloak.
//   --bk-cloak-timeout: 0s switches the cloak off for a scope.
// - An opt-out. data-bk-cloak="off" on an element (usually <html>) switches the cloak off for it and for all elements in it.
//   An app that renders its own markup on a server (React, any framework without Declarative Shadow DOM) sets it,
//   so the page shows that markup at once.
// The token stays undeclared: the rule reads it with a fallback, so a value on any ancestor applies.
const tags = readdirSync("dist/components").filter((f) => /^bk-[a-z0-9-]+\.js$/.test(f)).map((f) => f.slice(0, -3)).sort();
const cloak = `@layer bk.tokens {
  :is(${tags.join(", ")}):not(:defined):not([data-bk-cloak="off"], [data-bk-cloak="off"] *) {
    visibility: hidden;
    animation: bk-cloak-timeout 0s var(--bk-cloak-timeout, 3s) forwards;
  }
  @keyframes bk-cloak-timeout { to { visibility: visible; } }
}`;
writeFileSync("dist/tokens.css", `/* @bk2k/ui design tokens. Link first: <link rel="stylesheet" href="tokens.css" data-bk-tokens> */\n${tokensCss.trim()}\n${chartTokensCss.trim()}\n${cloak}\n`);
console.log("wrote dist/tokens.css");
