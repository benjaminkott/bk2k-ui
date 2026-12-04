import { isServer } from "lit";
import { adoptTokens } from "../tokens.js";
import { renderOverServerHtml } from "./server.js";
/**
 * Registers a custom element once. Two copies of the library on one page (or HMR) must not throw,
 * so an existing definition wins. Also makes sure the design tokens are in the document, and that an
 * element renders over the HTML of the server (see `renderOverServerHtml`).
 */
export function define(tag, ctor) {
    adoptTokens();
    if (customElements.get(tag))
        return;
    if (!isServer)
        renderOverServerHtml(ctor);
    customElements.define(tag, ctor);
}
//# sourceMappingURL=define.js.map