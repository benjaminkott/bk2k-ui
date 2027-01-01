/**
 * Positions a popover element next to an anchor element, and small helpers every overlay shares.
 *
 * Two strategies:
 *  - CSS anchor positioning (`anchor-name` / `position-anchor` / `position-area`) when the browser
 *    supports it AND anchor and popover live in the same tree (document or one shadow root).
 *    Anchor names are tree-scoped, so another shadow root can't see a name set in one;
 *    components therefore wrap their trigger slot in an element of their own shadow root and use
 *    that as the anchor. The browser flips the popover when it would overflow the viewport.
 *  - A JS fallback otherwise: measures once on open, flips to the opposite side when there is no
 *    room, shifts along the cross axis to stay inside the viewport, and follows scroll/resize
 *    (passive listeners, rAF-throttled) until you call the returned cleanup function.
 *
 *   const stop = anchorPopover(panel, trigger, { placement: "bottom-start", offset: 4 });
 *   panel.addEventListener("toggle", (e) => e.newState === "closed" && stop(), { once: true });
 *
 * Call it right after `showPopover()`, so the function can measure the popover.
 */
export type Side = "top" | "bottom" | "left" | "right";
export type Align = "start" | "center" | "end";
/** A side that follows the writing direction: `start` is the left side in a left-to-right page. */
export type LogicalSide = "start" | "end";
/**
 * `side` or `side-align`, for example `bottom-start` or `end`. The sides `start` and `end` follow the
 * writing direction; `left` and `right` do not. The alignments `-start` and `-end` follow it on top and bottom.
 */
export type Placement = Side | LogicalSide | `${Side | LogicalSide}-start` | `${Side | LogicalSide}-end`;
export interface AnchorOptions {
    /** Preferred placement (default `bottom-start`). Flips to the opposite side when there is no room. */
    placement?: Placement;
    /** Gap between anchor and popover, in px or as a CSS length (default `POPUP_OFFSET`). */
    offset?: number | string;
    /** Force a strategy; `auto` (default) uses CSS anchor positioning where it works. */
    strategy?: "auto" | "css" | "js";
}
/** The gap of a popup with the styles `popupSurface`: its hook `--_bk-popup-offset`, else `--bk-space-1`. */
export declare const POPUP_OFFSET = "var(--_bk-popup-offset, var(--bk-space-1))";
export declare const anchorSupported: boolean;
/** Reads a placement. With `rtl` the sides `start` and `end` are the right and the left side. */
export declare function parsePlacement(p: Placement | string | undefined, rtl?: boolean): {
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
/** Shows a popover, with the element that opened it as its source where the browser takes one. */
export declare function showPopup(popover: HTMLElement, source?: HTMLElement | null): void;
/**
 * Shows `popover` at `anchor` (see `anchorPopover()`). All styles are there before the popover shows, so the browser
 * calculates the page once. Only the JS fallback needs the size of the popover, and so it comes after the show.
 */
export declare function showAnchored(popover: HTMLElement, anchor: Element, options?: AnchorOptions, source?: HTMLElement | null): () => void;
/** The width of `anchor` as a CSS length for a size of `popover`. Only the JS fallback reads the layout. */
export declare function widthOf(popover: HTMLElement, anchor: Element): string;
/** Makes `popover` at least as wide as `anchor`. Call it before `showAnchored()`. */
export declare function atLeastAsWide(popover: HTMLElement, anchor: Element): void;
/**
 * Anchors `popover` to `anchor`. Writes inline styles on both, sets `data-side` on the popover
 * (the side it is on, for arrows or enter animations) and returns a cleanup function that stops
 * following scroll/resize. Positioning styles stay in place so exit transitions don't jump.
 */
export declare function anchorPopover(popover: HTMLElement, anchor: Element, options?: AnchorOptions): () => void;
/**
 * Whether a popup opens as a bottom sheet now: `mode` is `always`, or `auto` while the viewport is
 * narrower than the token `--bk-sheet-below` (default 40rem; 0 = never). Call it on open, not while it shows.
 */
export declare function sheetActive(panel: HTMLElement, mode: "auto" | "never" | "always" | string | undefined): boolean;
/**
 * The element that actually takes focus for `el`: the first focusable inside an open shadow root
 * with `delegatesFocus` (for example the native `<button>` of a `<bk-button>`), else `el` itself. ARIA state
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
    /** The element the trigger controls (`aria-controls`), a light-DOM element the trigger can reach. */
    controls?: Element | readonly Element[] | null;
    description?: string | null;
    /** Elements with more detail (`aria-details`): a hover card, for a trigger that keeps its own role (a link). */
    details?: Element | readonly Element[] | null;
    /** Suppress the trigger's native `title` (a tooltip replaces it). */
    hideTitle?: boolean;
}
/** The `controls` of a TriggerAria as the array that `ariaControlsElements` takes (`null` removes it). */
export declare function controlsList(controls: Element | readonly Element[] | null | undefined): Element[] | null;
/** Components that render trigger ARIA onto their own inner control (bk-button). */
export interface AriaForwarding {
    forwardAria(aria: TriggerAria): void;
}
/**
 * Sets trigger ARIA where assistive tech reads it. Components implementing `forwardAria` (for example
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