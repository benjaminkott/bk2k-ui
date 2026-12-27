import { unsafeCSS } from "lit";
import { tokensCss } from "../tokens.js";
const SCOPE = ":root, [data-theme], [data-bk-scope], :is(:state(bk-scope)) {";
function scopeBlock() {
  const start = tokensCss.indexOf(SCOPE);
  if (start < 0)
    return "";
  let depth = 0;
  for (let i = start + SCOPE.length - 1; i < tokensCss.length; i++) {
    if (tokensCss[i] === "{")
      depth++;
    else if (tokensCss[i] === "}" && --depth === 0)
      return tokensCss.slice(start, i + 1);
  }
  return "";
}
const scopeRoot = unsafeCSS(scopeBlock().replace(SCOPE, ":host {"));
function levelDeclarations() {
  const block = scopeBlock();
  const body = block.slice(SCOPE.length, block.lastIndexOf("}")).replace(/\/\*[\s\S]*?\*\//g, "");
  const decls = [...body.matchAll(/([\w-]+)\s*:([^;]*);/g)].map((m) => [m[1], m[2]]);
  const dependent = /* @__PURE__ */ new Set(["--bk-level"]);
  for (let grew = true; grew; ) {
    grew = false;
    for (const [name, value] of decls) {
      if (dependent.has(name))
        continue;
      const names = [...value.matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]);
      if (names.some((n) => dependent.has(n))) {
        dependent.add(name);
        grew = true;
      }
    }
  }
  return decls.filter(([name]) => dependent.has(name)).map(([name, value]) => `${name}:${value};`).join("\n");
}
function levelScope(selector) {
  return unsafeCSS(`${selector} {
${levelDeclarations()}
}`);
}
export {
  levelScope,
  scopeRoot
};
//# sourceMappingURL=scope.js.map
