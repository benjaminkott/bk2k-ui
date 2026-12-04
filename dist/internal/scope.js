import { unsafeCSS } from "lit";
import { tokensCss } from "../tokens.js";
const SCOPE = ":root, [data-theme], [data-bk-scope] {";
/** The block of tokens.ts that derives every colour (and scaled size) from the base colours and knobs. */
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
/**
 * Makes a component's host a scope root, like `data-bk-scope` on a light-DOM element: base colours
 * and knobs set on the host (inline, for example with applyPalette) re-derive every token inside its shadow
 * tree. Document styles can't reach into a shadow root, so a host there needs this. One shared
 * stylesheet.
 */
export const scopeRoot = unsafeCSS(scopeBlock().replace(SCOPE, ":host {"));
//# sourceMappingURL=scope.js.map