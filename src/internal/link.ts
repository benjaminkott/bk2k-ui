import type { ReactiveController, ReactiveControllerHost } from "lit";
import { emitDetail } from "./events.js";

/** The detail of the event `navigate`: the resolved `href` of the link that the user follows. */
export interface NavigateDetail {
  href: string;
}

/** A function that turns the `href` of an element into the `href` of its `<a>`. */
export type LinkResolver = (href: string) => string;

let resolver: LinkResolver | undefined;

/** The host name of a link without `www.`, or "". A source shows it as the short name of its address. */
export function sourceHost(href: string | undefined): string {
  if (!href) return "";
  try {
    return new URL(href, globalThis.location?.href).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}
const hosts = new Set<ReactiveControllerHost>();

/**
 * Sets the function that resolves the `href` of every element of the library, for example to add the
 * locale of the app (`/models` → `/de/models`). `undefined` removes it. The connected elements render again.
 * The module has no DOM, so a server sets the resolver in the same way before it renders.
 */
export function setLinkResolver(resolve: LinkResolver | undefined): void {
  resolver = resolve;
  for (const host of hosts) host.requestUpdate();
}

/**
 * The `href` that an element renders in its `<a>`: the result of the resolver, or `href` without one. An app renders
 * the `href` of its own links with it, for example `<a data-bk-link href=${resolveHref("/models")}>`.
 */
export function resolveHref(href: string): string;
export function resolveHref(href: string | undefined): string | undefined;
export function resolveHref(href: string | undefined): string | undefined {
  return href === undefined || !resolver ? href : resolver(href);
}

const written = new WeakMap<Element, string>();

/**
 * Resolves the `href` of `<a>` elements of the app (light DOM) in place. The raw value stays in `data-bk-href`, so a
 * new resolver always starts from it. When the app writes a new `href` (it differs from the value written here), that
 * value is the new raw value.
 */
export function resolveAnchors(anchors: Iterable<HTMLAnchorElement>): void {
  for (const a of anchors) {
    const current = a.getAttribute("href");
    if (current === null) continue;
    const stored = a.getAttribute("data-bk-href");
    const raw = stored !== null && written.get(a) === current ? stored : current;
    const next = resolveHref(raw);
    if (next === raw) {
      a.removeAttribute("data-bk-href");
      written.delete(a);
    } else {
      if (stored !== raw) a.setAttribute("data-bk-href", raw);
      written.set(a, next);
    }
    if (current !== next) a.setAttribute("href", next);
  }
}

/** The clicks that already fired `navigate`: the delegation of the document does not fire it again. */
const handled = new WeakSet<Event>();

/**
 * Fires the cancelable event `navigate` on `target` for a plain click on the link `a`. The event fires only for the
 * primary button, with no modifier key, no `target` other than `_self` and no `download`. `detail.href` is the `href`
 * of `a` as it stands. When a listener cancels the event, the browser does not follow the link.
 */
export function navigateAnchor(a: HTMLAnchorElement, e: MouseEvent, target: HTMLElement = a): void {
  if (e.defaultPrevented || handled.has(e) || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  const href = a.getAttribute("href");
  if (href === null || a.hasAttribute("download")) return;
  const frame = a.getAttribute("target");
  if (frame && frame.toLowerCase() !== "_self") return;
  handled.add(e);
  if (!emitDetail<NavigateDetail>(target, "navigate", { href }, true)) e.preventDefault();
}

/** The first `<a>` on the path of an event, also inside open shadow roots. */
export function anchorOf(e: Event): HTMLAnchorElement | undefined {
  return e.composedPath().find((n): n is HTMLAnchorElement => n instanceof HTMLAnchorElement);
}

/**
 * Fires the cancelable event `navigate` on `host` for a click on its link (the rule of `navigateAnchor`). When a
 * listener cancels the event, the browser does not follow the link (the router of the app takes over).
 */
export function navigateClick(host: HTMLElement, e: MouseEvent): void {
  const a = e.currentTarget instanceof HTMLAnchorElement ? e.currentTarget : anchorOf(e);
  if (a) navigateAnchor(a, e, host);
}

let delegated: Document | undefined;

const onDelegatedClick = (e: MouseEvent) => {
  const a = anchorOf(e);
  if (a?.hasAttribute("data-bk-link")) navigateAnchor(a, e);
};

/**
 * Fires `navigate` for the own links of the app: a plain click (or Enter) on an `<a data-bk-link>` anywhere in the
 * document, also inside open shadow roots, fires it on the `<a>`. The rule is the same as for the elements. The app
 * renders the `href` of such a link with `resolveHref()`. Returns a function that removes the delegation.
 */
export function installLinkDelegation(): () => void {
  if (!delegated) {
    delegated = document;
    delegated.addEventListener("click", onDelegatedClick);
  }
  return () => {
    delegated?.removeEventListener("click", onDelegatedClick);
    delegated = undefined;
  };
}

/**
 * The links of an element: `href()` resolves an `href` for the `<a>`, `click` is the listener of the `<a>` that
 * fires `navigate`. The host renders again when the resolver changes.
 */
export class LinkController implements ReactiveController {
  private readonly host: ReactiveControllerHost & HTMLElement;

  constructor(host: ReactiveControllerHost & HTMLElement) {
    this.host = host;
    host.addController(this);
  }

  hostConnected() {
    hosts.add(this.host);
  }

  hostDisconnected() {
    hosts.delete(this.host);
  }

  /** The resolved `href` for the `<a>`. */
  href(href: string): string;
  href(href: string | undefined): string | undefined;
  href(href: string | undefined): string | undefined {
    return resolveHref(href);
  }

  /** The click listener of the `<a>`: fires `navigate`. */
  readonly click = (e: MouseEvent) => navigateClick(this.host, e);
}
