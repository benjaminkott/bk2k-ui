import { notePopup } from "./popups.js";
import { isServer } from "lit";
import { currentLength } from "./resolve-length.js";
import { resizeObserver } from "./server.js";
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
export const POPUP_OFFSET = "var(--_bk-popup-offset, var(--bk-space-1))";

/** Space kept between a JS-positioned popover and the viewport edge. */
const VIEWPORT_PADDING = 8;

export const anchorSupported = typeof CSS !== "undefined" && !!CSS.supports?.("anchor-name: --a");

let uid = 0;
const names = new WeakMap<Element, string>();

/** Reads a placement. With `rtl` the sides `start` and `end` are the right and the left side. */
export function parsePlacement(p: Placement | string | undefined, rtl = false): { side: Side; align: Align } {
  const [s, a] = String(p || "bottom-start").split("-");
  const side: Side = s === "start" ? (rtl ? "right" : "left") : s === "end" ? (rtl ? "left" : "right")
    : s === "top" || s === "left" || s === "right" ? s : "bottom";
  const align: Align = a === "start" || a === "end" ? a : "center";
  return { side, align };
}

const opposite: Record<Side, Side> = { top: "bottom", bottom: "top", left: "right", right: "left" };

/** position-area value for a placement. x-start/x-end follow the writing direction, so start/end flip in RTL. */
function positionArea(side: Side, align: Align) {
  if (side === "top" || side === "bottom") {
    const x = align === "start" ? "span-x-end" : align === "end" ? "span-x-start" : "center";
    return `${side} ${x}`;
  }
  const y = align === "start" ? "span-bottom" : align === "end" ? "span-top" : "center";
  return `${side} ${y}`;
}

const marginProp: Record<Side, "marginTop" | "marginBottom" | "marginLeft" | "marginRight"> = {
  bottom: "marginTop", top: "marginBottom", right: "marginLeft", left: "marginRight",
};

/**
 * Pure placement maths of the JS fallback, exported for tests. Returns viewport coordinates of the
 * popover's top-left corner and the side it ended up on.
 */
export function computePosition(
  a: { top: number; left: number; right: number; bottom: number; width: number; height: number },
  size: { width: number; height: number },
  opts: { side: Side; align: Align; offset: number; viewport: { width: number; height: number }; rtl?: boolean },
) {
  const { width: w, height: h } = size;
  const { width: vw, height: vh } = opts.viewport;
  const off = opts.offset;
  let side = opts.side;
  const room: Record<Side, number> = { top: a.top, bottom: vh - a.bottom, left: a.left, right: vw - a.right };
  const need = side === "top" || side === "bottom" ? h + off : w + off;
  if (room[side] < need + VIEWPORT_PADDING && room[opposite[side]] > room[side]) side = opposite[side];

  let x: number;
  let y: number;
  const clamp = (v: number, size: number, max: number) => Math.max(VIEWPORT_PADDING, Math.min(v, max - size - VIEWPORT_PADDING));
  if (side === "top" || side === "bottom") {
    y = side === "bottom" ? a.bottom + off : a.top - off - h;
    const start = opts.rtl ? a.right - w : a.left;
    const end = opts.rtl ? a.left : a.right - w;
    x = opts.align === "start" ? start : opts.align === "end" ? end : a.left + (a.width - w) / 2;
    x = clamp(x, w, vw);
  } else {
    x = side === "right" ? a.right + off : a.left - off - w;
    y = opts.align === "start" ? a.top : opts.align === "end" ? a.bottom - h : a.top + (a.height - h) / 2;
    y = clamp(y, h, vh);
  }
  return { x: Math.round(x), y: Math.round(y), side };
}

/** Whether CSS places the popover: the browser can do it, and both are in one tree. */
function anchorsWithCss(popover: HTMLElement, anchor: Element, options: AnchorOptions) {
  return options.strategy === "css" || (options.strategy !== "js" && anchorSupported && anchor.getRootNode() === popover.getRootNode());
}

/** Shows a popover, with the element that opened it as its source where the browser takes one. */
export function showPopup(popover: HTMLElement, source?: HTMLElement | null) {
  try { popover.showPopover(source ? { source } : undefined); } catch { popover.showPopover(); }
  notePopup(popover);
}

/**
 * Shows `popover` at `anchor` (see `anchorPopover()`). All styles are there before the popover shows, so the browser
 * calculates the page once. Only the JS fallback needs the size of the popover, and so it comes after the show.
 */
export function showAnchored(popover: HTMLElement, anchor: Element, options: AnchorOptions = {}, source?: HTMLElement | null): () => void {
  const stop = anchorsWithCss(popover, anchor, options) ? anchorPopover(popover, anchor, options) : undefined;
  if (!popover.matches(":popover-open")) showPopup(popover, source);
  return stop ?? anchorPopover(popover, anchor, options);
}

/** The width of `anchor` as a CSS length for a size of `popover`. Only the JS fallback reads the layout. */
export function widthOf(popover: HTMLElement, anchor: Element) {
  return anchorsWithCss(popover, anchor, {}) ? "anchor-size(width)" : `${anchor.getBoundingClientRect().width}px`;
}

/** Makes `popover` at least as wide as `anchor`. Call it before `showAnchored()`. */
export function atLeastAsWide(popover: HTMLElement, anchor: Element) {
  popover.style.minWidth = widthOf(popover, anchor);
}

/**
 * Anchors `popover` to `anchor`. Writes inline styles on both, sets `data-side` on the popover
 * (the side it is on, for arrows or enter animations) and returns a cleanup function that stops
 * following scroll/resize. Positioning styles stay in place so exit transitions don't jump.
 */
export function anchorPopover(popover: HTMLElement, anchor: Element, options: AnchorOptions = {}): () => void {
  const rtl = anchor.matches(":dir(rtl)");
  const { side, align } = parsePlacement(options.placement, rtl);
  const gap = options.offset ?? POPUP_OFFSET;
  const useCss = anchorsWithCss(popover, anchor, options);
  const s = popover.style;
  s.position = "fixed";
  s.inset = "auto";
  s.margin = "0";
  popover.dataset.side = side;

  if (useCss) {
    let name = names.get(anchor);
    if (!name) names.set(anchor, (name = `--bk-anchor-${++uid}`));
    (anchor as HTMLElement).style.setProperty("anchor-name", name);
    s.setProperty("position-anchor", name);
    s.setProperty("position-area", positionArea(side, align));
    s.setProperty("position-try-fallbacks", side === "top" || side === "bottom"
      ? "flip-block, flip-inline, flip-block flip-inline"
      : "flip-inline, flip-block, flip-inline flip-block");
    s[marginProp[side]] = typeof gap === "number" ? `${gap}px` : gap;
    return () => {};
  }

  for (const p of ["position-anchor", "position-area", "position-try-fallbacks"]) s.removeProperty(p);
  const offset = typeof gap === "number" ? gap : lengthOf(popover, gap);
  const place = () => {
    if (!anchor.isConnected || !popover.isConnected) return;
    const r = anchor.getBoundingClientRect();
    // offsetWidth/Height ignore transforms, so an enter animation doesn't skew the measurement.
    const pos = computePosition(r, { width: popover.offsetWidth, height: popover.offsetHeight }, {
      side, align, offset, rtl, viewport: { width: document.documentElement.clientWidth, height: window.innerHeight },
    });
    s.left = `${pos.x}px`;
    s.top = `${pos.y}px`;
    if (popover.dataset.side !== pos.side) popover.dataset.side = pos.side;
  };
  let frame = 0;
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(() => {
      frame = 0;
      place();
    });
  };
  place();
  const listen = { capture: true, passive: true } as const;
  window.addEventListener("scroll", schedule, listen);
  window.addEventListener("resize", schedule, { passive: true });
  const ro = typeof ResizeObserver !== "undefined" ? resizeObserver(schedule) : undefined;
  ro?.observe(popover);
  ro?.observe(anchor);
  return () => {
    cancelAnimationFrame(frame);
    frame = 0;
    window.removeEventListener("scroll", schedule, listen);
    window.removeEventListener("resize", schedule);
    ro?.disconnect();
  };
}

/** A CSS length in px, read through the margin of `el`. */
function lengthOf(el: HTMLElement, value: string): number {
  const s = el.style, before = s.marginTop;
  s.marginTop = value;
  const px = parseFloat(getComputedStyle(el).marginTop);
  s.marginTop = before;
  return Number.isFinite(px) ? px : 0;
}

/**
 * Whether a popup opens as a bottom sheet now: `mode` is `always`, or `auto` while the viewport is
 * narrower than the token `--bk-sheet-below` (default 40rem; 0 = never). Call it on open, not while it shows.
 */
export function sheetActive(panel: HTMLElement, mode: "auto" | "never" | "always" | string | undefined): boolean {
  if (mode === "always") return true;
  if (mode === "never") return false;
  const root = panel.getRootNode(), px = currentLength(root instanceof ShadowRoot ? root.host : panel, "var(--bk-sheet-below, 40rem)");
  // A media query, not the width of the document: that forces the layout of the page.
  return px > 0 && window.matchMedia(`(width < ${px}px)`).matches;
}

/**
 * The element that actually takes focus for `el`: the first focusable inside an open shadow root
 * with `delegatesFocus` (for example the native `<button>` of a `<bk-button>`), else `el` itself. ARIA state
 * such as aria-expanded has to go there, because the host of a delegating component is not what
 * assistive tech announces.
 */
export function focusTarget(el: Element): HTMLElement {
  const root = (el as HTMLElement).shadowRoot;
  if (root?.delegatesFocus) {
    const inner = root.querySelector<HTMLElement>("button, a[href], input, select, textarea, [tabindex]");
    if (inner) return inner;
  }
  return el as HTMLElement;
}

/** Whether a trigger is off: disabled, or focusable but `aria-disabled` (a button with `disabled-reason`, loading). */
export function triggerInactive(el: Element): boolean {
  const control = focusTarget(el);
  return el.hasAttribute("disabled") || control.matches(":disabled") || control.getAttribute("aria-disabled") === "true";
}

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
export function controlsList(controls: Element | readonly Element[] | null | undefined): Element[] | null {
  if (isServer) return null;
  const list = controls instanceof Element ? [controls] : controls ? [...controls] : [];
  return list.length ? list : null;
}

/** Components that render trigger ARIA onto their own inner control (bk-button). */
export interface AriaForwarding {
  forwardAria(aria: TriggerAria): void;
}

/**
 * Sets trigger ARIA where assistive tech reads it. Components implementing `forwardAria` (for example
 * `<bk-button>`) render it themselves, so it survives their re-renders; for anything else it is
 * written onto `focusTarget(el)`.
 */
export function setTriggerAria(el: Element, aria: TriggerAria) {
  if (typeof (el as Partial<AriaForwarding>).forwardAria === "function") {
    (el as unknown as AriaForwarding).forwardAria(aria);
    return;
  }
  const c = focusTarget(el);
  const set = (name: string, v: string | null | undefined) => {
    if (v === undefined) return;
    v === null ? c.removeAttribute(name) : c.setAttribute(name, v);
  };
  set("aria-haspopup", aria.haspopup);
  set("aria-expanded", aria.expanded === undefined ? undefined : aria.expanded === null ? null : String(aria.expanded));
  if (aria.controls !== undefined) {
    if ("ariaControlsElements" in c) c.ariaControlsElements = controlsList(aria.controls);
  }
  if (aria.details !== undefined && "ariaDetailsElements" in c) c.ariaDetailsElements = controlsList(aria.details);
  if (aria.description !== undefined) c.ariaDescription = aria.description;
}

/** The deepest focused element, looking through open shadow roots. */
export function deepActiveElement(root: Document | ShadowRoot = document): Element | null {
  let a = root.activeElement;
  while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement;
  return a;
}

/** Whether `node` is `container` or inside it, crossing shadow roots (not slots). */
export function containsDeep(container: Node | null | undefined, node: Node | null | undefined): boolean {
  for (let n = node ?? null; n; n = n.parentNode ?? (n instanceof ShadowRoot ? n.host : null)) if (n === container) return true;
  return false;
}

/** Waits for a Lit element (or anything with `updateComplete`) to render; resolves at once otherwise. */
export function rendered(el: Element | null | undefined) {
  return (el as unknown as { updateComplete?: Promise<unknown> } | null)?.updateComplete ?? Promise.resolve();
}
