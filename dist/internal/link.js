import { emitDetail } from "./events.js";
let resolver;
function sourceHost(href) {
  if (!href)
    return "";
  try {
    return new URL(href, globalThis.location?.href).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}
const hosts = /* @__PURE__ */ new Set();
function setLinkResolver(resolve) {
  resolver = resolve;
  for (const host of hosts)
    host.requestUpdate();
}
function resolveHref(href) {
  return href === void 0 || !resolver ? href : resolver(href);
}
const written = /* @__PURE__ */ new WeakMap();
function resolveAnchors(anchors) {
  for (const a of anchors) {
    const current = a.getAttribute("href");
    if (current === null)
      continue;
    const stored = a.getAttribute("data-bk-href");
    const raw = stored !== null && written.get(a) === current ? stored : current;
    const next = resolveHref(raw);
    if (next === raw) {
      a.removeAttribute("data-bk-href");
      written.delete(a);
    } else {
      if (stored !== raw)
        a.setAttribute("data-bk-href", raw);
      written.set(a, next);
    }
    if (current !== next)
      a.setAttribute("href", next);
  }
}
const handled = /* @__PURE__ */ new WeakSet();
function navigateAnchor(a, e, target = a) {
  if (e.defaultPrevented || handled.has(e) || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)
    return;
  const href = a.getAttribute("href");
  if (href === null || a.hasAttribute("download"))
    return;
  const frame = a.getAttribute("target");
  if (frame && frame.toLowerCase() !== "_self")
    return;
  handled.add(e);
  if (!emitDetail(target, "navigate", { href }, true))
    e.preventDefault();
}
function anchorOf(e) {
  return e.composedPath().find((n) => n instanceof HTMLAnchorElement);
}
function navigateClick(host, e) {
  const a = e.currentTarget instanceof HTMLAnchorElement ? e.currentTarget : anchorOf(e);
  if (a)
    navigateAnchor(a, e, host);
}
let delegated;
const onDelegatedClick = (e) => {
  const a = anchorOf(e);
  if (a?.hasAttribute("data-bk-link"))
    navigateAnchor(a, e);
};
function installLinkDelegation() {
  if (!delegated) {
    delegated = document;
    delegated.addEventListener("click", onDelegatedClick);
  }
  return () => {
    delegated?.removeEventListener("click", onDelegatedClick);
    delegated = void 0;
  };
}
class LinkController {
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
export {
  LinkController,
  anchorOf,
  installLinkDelegation,
  navigateAnchor,
  navigateClick,
  resolveAnchors,
  resolveHref,
  setLinkResolver,
  sourceHost
};
//# sourceMappingURL=link.js.map
