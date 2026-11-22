/**
 * Positions a popover element next to an anchor element, and small helpers every overlay shares.
 *
 * Two strategies:
 *  - CSS anchor positioning (`anchor-name` / `position-anchor` / `position-area`) when the browser
 *    supports it AND anchor and popover live in the same tree (document or one shadow root).
 *    Anchor names are tree-scoped, so a name set in one shadow root can't be seen from another;
 *    components therefore wrap their trigger slot in an element of their own shadow root and use
 *    that as the anchor. The browser flips the popover when it would overflow the viewport.
 *  - A JS fallback otherwise: measures once on open, flips to the opposite side when there is no
 *    room, shifts along the cross axis to stay inside the viewport, and follows scroll/resize
 *    (passive listeners, rAF-throttled) until the returned cleanup function is called.
 *
 *   const stop = anchorPopover(panel, trigger, { placement: "bottom-start", offset: 4 });
 *   panel.addEventListener("toggle", (e) => e.newState === "closed" && stop(), { once: true });
 *
 * Call it right after `showPopover()`, so the popover can be measured.
 */
export type Side = "top" | "bottom" | "left" | "right";
export type Align = "start" | "center" | "end";
/** `side` or `side-align`, e.g. `bottom-start`. `start`/`end` follow the text direction on top/bottom. */
export type Placement = Side | `${Side}-start` | `${Side}-end`;
export interface AnchorOptions {
    /** Preferred placement (default `bottom-start`). Flips to the opposite side when there is no room. */
    placement?: Placement;
    /** Gap between anchor and popover in px (default 4). */
    offset?: number;
    /** Force a strategy; `auto` (default) uses CSS anchor positioning where it works. */
    strategy?: "auto" | "css" | "js";
}
export declare const anchorSupported: boolean;
export declare function parsePlacement(p: Placement | string | undefined): {
    side: Side;
    align: Align;
};
/**
 * Pure placement maths of the JS fallback, exported for tests. Returns viewport coordinates of the
 * popover's top-left corner and the side it ended up on.
 */
export declare function computePosition(a: {
    top: number;
    left: number;
    right: number;
    bottom: number;
    width: number;
    height: number;
}, size: {
    width: number;
    height: number;
}, opts: {
    side: Side;
    align: Align;
    offset: number;
    viewport: {
        width: number;
        height: number;
    };
    rtl?: boolean;
}): {
    x: number;
    y: number;
    side: Side;
};
/**
 * Anchors `popover` to `anchor`. Writes inline styles on both, sets `data-side` on the popover
 * (the side it is on, for arrows or enter animations) and returns a cleanup function that stops
 * following scroll/resize. Positioning styles stay in place so exit transitions don't jump.
 */
export declare function anchorPopover(popover: HTMLElement, anchor: Element, options?: AnchorOptions): () => void;
/**
 * The gap of a popup styled with `popupSurface` (its `--_popup-offset` hook, default
 * --bk-space-1) in px, for the `offset` of anchorPopover(). Call it on open, before anchorPopover().
 */
export declare function popupOffset(popover: HTMLElement): number;
/**
 * The element that really takes focus for `el`: the first focusable inside an open shadow root
 * with `delegatesFocus` (e.g. the native `<button>` of a `<bk-button>`), else `el` itself. ARIA state
 * such as aria-expanded has to go there, because the host of a delegating component is not what
 * assistive tech announces.
 */
export declare function focusTarget(el: Element): HTMLElement;
/** Whether a trigger is off: disabled, or focusable but `aria-disabled` (a button with `disabled-reason`, loading). */
export declare function triggerInactive(el: Element): boolean;
/** ARIA a popup or tooltip puts on its trigger. `null` removes the value. */
export interface TriggerAria {
    haspopup?: string | null;
    expanded?: boolean | null;
    description?: string | null;
    /** Suppress the trigger's native `title` (a tooltip replaces it). */
    hideTitle?: boolean;
}
/** Components that render trigger ARIA onto their own inner control (bk-button). */
export interface AriaForwarding {
    forwardAria(aria: TriggerAria): void;
}
/**
 * Sets trigger ARIA where assistive tech reads it. Components implementing `forwardAria` (e.g.
 * `<bk-button>`) render it themselves, so it survives their re-renders; for anything else it is
 * written onto `focusTarget(el)`.
 */
export declare function setTriggerAria(el: Element, aria: TriggerAria): void;
/** The deepest focused element, looking through open shadow roots. */
export declare function deepActiveElement(root?: Document | ShadowRoot): Element | null;
/** Whether `node` is `container` or inside it, crossing shadow roots (not slots). */
export declare function containsDeep(container: Node | null | undefined, node: Node | null | undefined): boolean;
/** Waits for a Lit element (or anything with `updateComplete`) to render; resolves at once otherwise. */
export declare function rendered(el: Element | null | undefined): Promise<unknown>;
//# sourceMappingURL=anchor.d.ts.map