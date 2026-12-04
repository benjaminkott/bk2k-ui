import { emitDetail } from "./events.js";
let resolver;
const hosts = new Set();
/**
 * Sets the function that resolves the `href` of every element of the library, for example to add the
 * locale of the app (`/models` → `/de/models`). `undefined` removes it. The connected elements render again.
 * The module has no DOM, so a server sets the resolver in the same way before it renders.
 */
export function setLinkResolver(resolve) {
    resolver = resolve;
    for (const host of hosts)
        host.requestUpdate();
}
export function resolveHref(href) {
    return href === undefined || !resolver ? href : resolver(href);
}
/**
 * Fires the cancelable event `navigate` on `host` for a click on its link. The event fires only for a plain
 * click of the primary button: no modifier key, no `target` other than `_self`, no `download`. When a listener
 * cancels the event, the browser does not follow the link (the router of the app takes over).
 */
export function navigateClick(host, e) {
    if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)
        return;
    const a = e.currentTarget instanceof HTMLAnchorElement ? e.currentTarget
        : e.composedPath().find((n) => n instanceof HTMLAnchorElement);
    const href = a?.getAttribute("href");
    if (!a || href === null || href === undefined || a.hasAttribute("download"))
        return;
    const target = a.getAttribute("target");
    if (target && target.toLowerCase() !== "_self")
        return;
    if (!emitDetail(host, "navigate", { href }, true))
        e.preventDefault();
}
/**
 * The links of an element: `href()` resolves an `href` for the `<a>`, `click` is the listener of the `<a>` that
 * fires `navigate`. The host renders again when the resolver changes.
 */
export class LinkController {
    host;
    constructor(host) {
        this.host = host;
        host.addController(this);
    }
    hostConnected() {
        hosts.add(this.host);
    }
    hostDisconnected() {
        hosts.delete(this.host);
    }
    href(href) {
        return resolveHref(href);
    }
    /** The click listener of the `<a>`: fires `navigate`. */
    click = (e) => navigateClick(this.host, e);
}
//# sourceMappingURL=link.js.map