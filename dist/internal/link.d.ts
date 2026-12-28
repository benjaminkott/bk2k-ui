import type { ReactiveController, ReactiveControllerHost } from "lit";
/** The detail of the event `navigate`: the resolved `href` of the link that the user follows. */
export interface NavigateDetail {
    href: string;
}
/** A function that turns the `href` of an element into the `href` of its `<a>`. */
export type LinkResolver = (href: string) => string;
/** The host name of a link without `www.`, or "". A source shows it as the short name of its address. */
export declare function sourceHost(href: string | undefined): string;
/**
 * Sets the function that resolves the `href` of every element of the library, for example to add the
 * locale of the app (`/models` → `/de/models`). `undefined` removes it. The connected elements render again.
 * The module has no DOM, so a server sets the resolver in the same way before it renders.
 */
export declare function setLinkResolver(resolve: LinkResolver | undefined): void;
/**
 * The `href` that an element renders in its `<a>`: the result of the resolver, or `href` without one. An app renders
 * the `href` of its own links with it, for example `<a data-bk-link href=${resolveHref("/models")}>`.
 */
export declare function resolveHref(href: string): string;
export declare function resolveHref(href: string | undefined): string | undefined;
/**
 * Resolves the `href` of `<a>` elements of the app (light DOM) in place. The raw value stays in `data-bk-href`, so a
 * new resolver always starts from it. When the app writes a new `href` (it differs from the value written here), that
 * value is the new raw value.
 */
export declare function resolveAnchors(anchors: Iterable<HTMLAnchorElement>): void;
/**
 * Fires the cancelable event `navigate` on `target` for a plain click on the link `a`. The event fires only for the
 * primary button, with no modifier key, no `target` other than `_self` and no `download`. `detail.href` is the `href`
 * of `a` as it stands. When a listener cancels the event, the browser does not follow the link.
 */
export declare function navigateAnchor(a: HTMLAnchorElement, e: MouseEvent, target?: HTMLElement): void;
/** The first `<a>` on the path of an event, also inside open shadow roots. */
export declare function anchorOf(e: Event): HTMLAnchorElement | undefined;
/**
 * Fires the cancelable event `navigate` on `host` for a click on its link (the rule of `navigateAnchor`). When a
 * listener cancels the event, the browser does not follow the link (the router of the app takes over).
 */
export declare function navigateClick(host: HTMLElement, e: MouseEvent): void;
/**
 * Fires `navigate` for the own links of the app: a plain click (or Enter) on an `<a data-bk-link>` anywhere in the
 * document, also inside open shadow roots, fires it on the `<a>`. The rule is the same as for the elements. The app
 * renders the `href` of such a link with `resolveHref()`. Returns a function that removes the delegation.
 */
export declare function installLinkDelegation(): () => void;
/**
 * The links of an element: `href()` resolves an `href` for the `<a>`, `click` is the listener of the `<a>` that
 * fires `navigate`. The host renders again when the resolver changes.
 */
export declare class LinkController implements ReactiveController {
    private readonly host;
    constructor(host: ReactiveControllerHost & HTMLElement);
    hostConnected(): void;
    hostDisconnected(): void;
    /** The resolved `href` for the `<a>`. */
    href(href: string): string;
    href(href: string | undefined): string | undefined;
    /** The click listener of the `<a>`: fires `navigate`. */
    readonly click: (e: MouseEvent) => void;
}
//# sourceMappingURL=link.d.ts.map