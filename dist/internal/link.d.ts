import type { ReactiveController, ReactiveControllerHost } from "lit";
/** The detail of the event `navigate`: the resolved `href` of the link that the user follows. */
export interface NavigateDetail {
    href: string;
}
/** A function that turns the `href` of an element into the `href` of its `<a>`. */
export type LinkResolver = (href: string) => string;
/**
 * Sets the function that resolves the `href` of every element of the library, for example to add the
 * locale of the app (`/models` → `/de/models`). `undefined` removes it. The connected elements render again.
 * The module has no DOM, so a server sets the resolver in the same way before it renders.
 */
export declare function setLinkResolver(resolve: LinkResolver | undefined): void;
/** The `href` that an element renders in its `<a>`: the result of the resolver, or `href` without one. */
export declare function resolveHref(href: string): string;
export declare function resolveHref(href: string | undefined): string | undefined;
/**
 * Fires the cancelable event `navigate` on `host` for a click on its link. The event fires only for a plain
 * click of the primary button: no modifier key, no `target` other than `_self`, no `download`. When a listener
 * cancels the event, the browser does not follow the link (the router of the app takes over).
 */
export declare function navigateClick(host: HTMLElement, e: MouseEvent): void;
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