import { unsafeCSS } from "lit";
import { tokensCss } from "../tokens.js";

const SCOPE = ":root, [data-theme], [data-bk-scope], :is(:state(bk-scope)) {";

/** The block of tokens.ts that derives every colour (and scaled size) from the base colours and knobs. */
function scopeBlock() {
  const start = tokensCss.indexOf(SCOPE);
  if (start < 0) return "";
  let depth = 0;
  for (let i = start + SCOPE.length - 1; i < tokensCss.length; i++) {
    if (tokensCss[i] === "{") depth++;
    else if (tokensCss[i] === "}" && --depth === 0) return tokensCss.slice(start, i + 1);
  }
  return "";
}

/**
 * Makes a component's host a scope root, like `data-bk-scope` on a light-DOM element: base colours
 * and knobs set on the host (inline, for example with applyPalette) re-derive every token inside its shadow
 * tree. Document styles can't reach into a shadow root, so a host there needs this. One shared
 * stylesheet.
 */
export const scopeRoot = unsafeCSS(scopeBlock().replace(SCOPE, ":host {"));

/** The declarations of the scope block whose value depends on `--bk-level`, also through other tokens. */
function levelDeclarations() {
  const block = scopeBlock();
  const body = block.slice(SCOPE.length, block.lastIndexOf("}")).replace(/\/\*[\s\S]*?\*\//g, "");
  // Custom properties and the one inherited property of the block (scrollbar-color).
  const decls = [...body.matchAll(/([\w-]+)\s*:([^;]*);/g)].map((m) => [m[1], m[2]] as const);
  const dependent = new Set(["--bk-level"]);
  for (let grew = true; grew; ) {
    grew = false;
    for (const [name, value] of decls) {
      if (dependent.has(name)) continue;
      const names = [...value.matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]);
      if (names.some((n) => dependent.has(n))) { dependent.add(name); grew = true; }
    }
  }
  return decls.filter(([name]) => dependent.has(name)).map(([name, value]) => `${name}:${value};`).join("\n");
}

/**
 * Makes the elements of a shadow tree that the selector matches the base of a new level. An overlay uses it on the
 * elements that contain its slots, with a higher `--bk-level` there: the content steps up from the colour of the
 * overlay. Only the tokens that depend on the level derive again (surfaces, lines, muted text, layers). All other
 * tokens and the knobs inherit, also a value that the app sets above the overlay.
 */
export function levelScope(selector: string) {
  return unsafeCSS(`${selector} {\n${levelDeclarations()}\n}`);
}
