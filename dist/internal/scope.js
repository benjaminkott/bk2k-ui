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
export {
  scopeRoot
};
//# sourceMappingURL=scope.js.map
