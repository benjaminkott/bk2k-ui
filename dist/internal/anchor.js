import { notePopup } from "./popups.js";
import { isServer } from "lit";
import { currentLength } from "./resolve-length.js";
import { resizeObserver } from "./server.js";
const POPUP_OFFSET = "var(--_bk-popup-offset, var(--bk-space-1))";
const VIEWPORT_PADDING = 8;
const anchorSupported = typeof CSS !== "undefined" && !!CSS.supports?.("anchor-name: --a");
let uid = 0;
const names = /* @__PURE__ */ new WeakMap();
function parsePlacement(p, rtl = false) {
  const [s, a] = String(p || "bottom-start").split("-");
  const side = s === "start" ? rtl ? "right" : "left" : s === "end" ? rtl ? "left" : "right" : s === "top" || s === "left" || s === "right" ? s : "bottom";
  const align = a === "start" || a === "end" ? a : "center";
  return { side, align };
}
const opposite = { top: "bottom", bottom: "top", left: "right", right: "left" };
function positionArea(side, align) {
  if (side === "top" || side === "bottom") {
    const x = align === "start" ? "span-x-end" : align === "end" ? "span-x-start" : "center";
    return `${side} ${x}`;
  }
  const y = align === "start" ? "span-bottom" : align === "end" ? "span-top" : "center";
  return `${side} ${y}`;
}
const marginProp = {
  bottom: "marginTop",
  top: "marginBottom",
  right: "marginLeft",
  left: "marginRight"
};
function computePosition(a, size, opts) {
  const { width: w, height: h } = size;
  const { width: vw, height: vh } = opts.viewport;
  const off = opts.offset;
  let side = opts.side;
  const room = { top: a.top, bottom: vh - a.bottom, left: a.left, right: vw - a.right };
  const need = side === "top" || side === "bottom" ? h + off : w + off;
  if (room[side] < need + VIEWPORT_PADDING && room[opposite[side]] > room[side])
    side = opposite[side];
  let x;
  let y;
  const clamp = (v, size2, max) => Math.max(VIEWPORT_PADDING, Math.min(v, max - size2 - VIEWPORT_PADDING));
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
function anchorsWithCss(popover, anchor, options) {
  return options.strategy === "css" || options.strategy !== "js" && anchorSupported && anchor.getRootNode() === popover.getRootNode();
}
function showPopup(popover, source) {
  try {
    popover.showPopover(source ? { source } : void 0);
  } catch {
    popover.showPopover();
  }
  notePopup(popover);
}
function showAnchored(popover, anchor, options = {}, source) {
  const stop = anchorsWithCss(popover, anchor, options) ? anchorPopover(popover, anchor, options) : void 0;
  if (!popover.matches(":popover-open"))
    showPopup(popover, source);
  return stop ?? anchorPopover(popover, anchor, options);
}
function widthOf(popover, anchor) {
  return anchorsWithCss(popover, anchor, {}) ? "anchor-size(width)" : `${anchor.getBoundingClientRect().width}px`;
}
function atLeastAsWide(popover, anchor) {
  popover.style.minWidth = widthOf(popover, anchor);
}
function anchorPopover(popover, anchor, options = {}) {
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
    if (!name)
      names.set(anchor, name = `--bk-anchor-${++uid}`);
    anchor.style.setProperty("anchor-name", name);
    s.setProperty("position-anchor", name);
    s.setProperty("position-area", positionArea(side, align));
    s.setProperty("position-try-fallbacks", side === "top" || side === "bottom" ? "flip-block, flip-inline, flip-block flip-inline" : "flip-inline, flip-block, flip-inline flip-block");
    s[marginProp[side]] = typeof gap === "number" ? `${gap}px` : gap;
    return () => {
    };
  }
  for (const p of ["position-anchor", "position-area", "position-try-fallbacks"])
    s.removeProperty(p);
  const offset = typeof gap === "number" ? gap : lengthOf(popover, gap);
  const place = () => {
    if (!anchor.isConnected || !popover.isConnected)
      return;
    const r = anchor.getBoundingClientRect();
    const pos = computePosition(r, { width: popover.offsetWidth, height: popover.offsetHeight }, {
      side,
      align,
      offset,
      rtl,
      viewport: { width: document.documentElement.clientWidth, height: window.innerHeight }
    });
    s.left = `${pos.x}px`;
    s.top = `${pos.y}px`;
    if (popover.dataset.side !== pos.side)
      popover.dataset.side = pos.side;
  };
  let frame = 0;
  const schedule = () => {
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0;
        place();
      });
  };
  place();
  const listen = { capture: true, passive: true };
  window.addEventListener("scroll", schedule, listen);
  window.addEventListener("resize", schedule, { passive: true });
  const ro = typeof ResizeObserver !== "undefined" ? resizeObserver(schedule) : void 0;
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
function lengthOf(el, value) {
  const s = el.style, before = s.marginTop;
  s.marginTop = value;
  const px = parseFloat(getComputedStyle(el).marginTop);
  s.marginTop = before;
  return Number.isFinite(px) ? px : 0;
}
function sheetActive(panel, mode) {
  if (mode === "always")
    return true;
  if (mode === "never")
    return false;
  const root = panel.getRootNode(), px = currentLength(root instanceof ShadowRoot ? root.host : panel, "var(--bk-sheet-below, 40rem)");
  return px > 0 && window.matchMedia(`(width < ${px}px)`).matches;
}
function focusTarget(el) {
  const root = el.shadowRoot;
  if (root?.delegatesFocus) {
    const inner = root.querySelector("button, a[href], input, select, textarea, [tabindex]");
    if (inner)
      return inner;
  }
  return el;
}
function triggerInactive(el) {
  const control = focusTarget(el);
  return el.hasAttribute("disabled") || control.matches(":disabled") || control.getAttribute("aria-disabled") === "true";
}
function controlsList(controls) {
  if (isServer)
    return null;
  const list = controls instanceof Element ? [controls] : controls ? [...controls] : [];
  return list.length ? list : null;
}
function setTriggerAria(el, aria) {
  if (typeof el.forwardAria === "function") {
    el.forwardAria(aria);
    return;
  }
  const c = focusTarget(el);
  const set = (name, v) => {
    if (v === void 0)
      return;
    v === null ? c.removeAttribute(name) : c.setAttribute(name, v);
  };
  set("aria-haspopup", aria.haspopup);
  set("aria-expanded", aria.expanded === void 0 ? void 0 : aria.expanded === null ? null : String(aria.expanded));
  if (aria.controls !== void 0) {
    if ("ariaControlsElements" in c)
      c.ariaControlsElements = controlsList(aria.controls);
  }
  if (aria.details !== void 0 && "ariaDetailsElements" in c)
    c.ariaDetailsElements = controlsList(aria.details);
  if (aria.description !== void 0)
    c.ariaDescription = aria.description;
}
function deepActiveElement(root = document) {
  let a = root.activeElement;
  while (a?.shadowRoot?.activeElement)
    a = a.shadowRoot.activeElement;
  return a;
}
function containsDeep(container, node) {
  for (let n = node ?? null; n; n = n.parentNode ?? (n instanceof ShadowRoot ? n.host : null))
    if (n === container)
      return true;
  return false;
}
function rendered(el) {
  return el?.updateComplete ?? Promise.resolve();
}
export {
  POPUP_OFFSET,
  anchorPopover,
  anchorSupported,
  atLeastAsWide,
  computePosition,
  containsDeep,
  controlsList,
  deepActiveElement,
  focusTarget,
  parsePlacement,
  rendered,
  setTriggerAria,
  sheetActive,
  showAnchored,
  showPopup,
  triggerInactive,
  widthOf
};
//# sourceMappingURL=anchor.js.map
