import type { ReactiveController, ReactiveControllerHost } from "lit";
import { emitDetail } from "./events.js";

/** The detail of the event `navigate`: the resolved `href` of the link that the user follows. */
export interface NavigateDetail {
  href: string;
}

/** A function that turns the `href` of an element into the `href` of its `<a>`. */
export type LinkResolver = (href: string) => string;

let resolver: LinkResolver | undefined;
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

/** The `href` that an element renders in its `<a>`: the result of the resolver, or `href` without one. */
export function resolveHref(href: string): string;
export function resolveHref(href: string | undefined): string | undefined;
export function resolveHref(href: string | undefined): string | undefined {
  return href === undefined || !resolver ? href : resolver(href);
}

/**
 * Fires the cancelable event `navigate` on `host` for a click on its link. The event fires only for a plain
 * click of the primary button: no modifier key, no `target` other than `_self`, no `download`. When a listener
 * cancels the event, the browser does not follow the link (the router of the app takes over).
 */
export function navigateClick(host: HTMLElement, e: MouseEvent): void {
  if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  const a = e.currentTarget instanceof HTMLAnchorElement ? e.currentTarget
    : e.composedPath().find((n): n is HTMLAnchorElement => n instanceof HTMLAnchorElement);
  const href = a?.getAttribute("href");
  if (!a || href === null || href === undefined || a.hasAttribute("download")) return;
  const target = a.getAttribute("target");
  if (target && target.toLowerCase() !== "_self") return;
  if (!emitDetail<NavigateDetail>(host, "navigate", { href }, true)) e.preventDefault();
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
