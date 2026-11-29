import { adoptTokens } from "../tokens.js";
/**
 * Registers a custom element once. Two copies of the library on one page (or HMR) must not throw,
 * so an existing definition wins. Also makes sure the design tokens are in the document.
 */
export function define(tag, ctor) {
    adoptTokens();
    if (!customElements.get(tag))
        customElements.define(tag, ctor);
}
//# sourceMappingURL=define.js.map