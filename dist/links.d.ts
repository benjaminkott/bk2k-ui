/**
 * The links of the elements, for an app with a router or with the locale in the path.
 *
 * - `setLinkResolver(resolve)` sets the function that turns each `href` of an element into the `href` of
 *   its `<a>`. Middle click, "open in a new tab" and crawlers get the resolved address.
 * - `resolveHref(href)` gives the resolved address. The app renders the `href` of its own `<a>` with it.
 * - `bk-breadcrumbs` (the crumb links) and `bk-table` (the row links `a[data-row-link]`) resolve the `href` of the
 *   `<a>` elements of the app in place. The raw value stays in `data-bk-href`, so a new resolver starts from it.
 * - `installLinkDelegation()` fires `navigate` for a plain click on each `<a data-bk-link>` of the app.
 * - Each element with `href` fires `navigate` (`detail.href`, the resolved address) on a plain click of its
 *   link. The event bubbles, is composed and is cancelable: `preventDefault()` stops the browser, and the
 *   router of the app takes over. The event fires also for an external link (another origin): the app filters
 *   the addresses its router handles.
 *
 * ```ts
 * setLinkResolver((href) => (href.startsWith("/") ? `/${locale}${href}` : href));
 * document.addEventListener("navigate", (e) => { if ("href" in e.detail) { e.preventDefault(); router.go(e.detail.href); } });
 * ```
 */
export { setLinkResolver, resolveHref, installLinkDelegation, type LinkResolver, type NavigateDetail } from "./internal/link.js";
//# sourceMappingURL=links.d.ts.map