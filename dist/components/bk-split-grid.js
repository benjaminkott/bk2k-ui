import { LitElement, css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { LayoutController } from "../internal/layout.js";
import { styleMap } from "../internal/style-map.js";
import { repeat } from "lit/directives/repeat.js";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { LocalizeController } from "../i18n.js";
import { announce } from "../internal/announcer.js";
import { DRAG_THRESHOLD, INTERACTIVE, preventEvent, suppressClick } from "../internal/drag.js";
import { adoptLightStyles } from "../internal/light-styles.js";
import { StateController } from "../internal/state.js";
import { base, grip } from "../internal/styles.js";
import { mutationObserver, resizeObserver, lightDom } from "../internal/server.js";
import { breakpointStep, isBreakpointStep, isWidthStep, widthStep } from "../internal/resolve-length.js";
import "#bk/i18n/parts/en/components/bk-split-grid.js";
import "#bk/i18n/parts/de/components/bk-split-grid.js";
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const MOVE_MS = 260;
const ENTER_MS = 220;
const LEAVE_MS = 150;
const EASE = "cubic-bezier(0.2, 0, 0, 1)";
const handleStyles = css`
  @layer bk.components {
    bk-split-grid [data-split-grid-handle] { cursor: var(--bk-split-grid-handle-cursor, grab); touch-action: none; }
    bk-split-grid[dragging] [data-split-grid-handle] { cursor: var(--bk-split-grid-dragging-cursor, grabbing); }
  }
`;
const NATIVE_CONTROL = "a[href], button, summary, input, select, textarea";
const parseSizes = (v) => v ? v.split(/[\s,]+/).map((x) => parseFloat(x)).filter((x) => Number.isFinite(x)) : void 0;
const valid = (v, n) => Array.isArray(v) && v.length === n && v.every((x) => typeof x === "number" && x > 0);
const normalize = (v) => {
  const sum2 = v.reduce((a, b) => a + b, 0);
  return v.map((x) => x / sum2);
};
const even = (n) => Array(n).fill(1 / n);
const sum = (v, end) => v.slice(0, end).reduce((a, b) => a + b, 0);
const at = (e, k, count) => `calc(${e * 100}% + var(--_bk-split-grid-gap) * ${k - e * (count - 1)})`;
const trackStart = (fr, k, count = fr.length) => at(sum(fr, k), k, count);
const trackEnd = (fr, k, count = fr.length) => at(sum(fr, k + 1), k, count);
const gapMiddle = (fr, k) => at(sum(fr, k + 1), k + 0.5, fr.length);
class BkSplitGrid extends BkElement {
  static shadowRootOptions = { ...LitElement.shadowRootOptions, slotAssignment: "manual" };
  static properties = {
    min: { reflect: true, useDefault: true },
    cols: { type: Number, reflect: true, useDefault: true },
    rows: { type: Number, reflect: true, useDefault: true },
    areas: { reflect: true },
    sizes: { converter: { fromAttribute: parseSizes, toAttribute: (v) => v?.join(" ") } },
    defaultSizes: { attribute: "default-sizes", converter: { fromAttribute: parseSizes } },
    rowSizes: { attribute: "row-sizes", converter: { fromAttribute: parseSizes, toAttribute: (v) => v?.join(" ") } },
    defaultRowSizes: { attribute: "default-row-sizes", converter: { fromAttribute: parseSizes } },
    minRow: { attribute: "min-row", reflect: true, useDefault: true },
    stackBelow: { attribute: "stack-below", reflect: true },
    persistKey: { attribute: "persist-key" },
    resizeLabel: { attribute: "resize-label" },
    resizeRowLabel: { attribute: "resize-row-label" },
    label: {},
    scrolling: { state: true },
    fit: { state: true },
    fr: { state: true },
    rfr: { state: true }
  };
  i18n = new LocalizeController(this);
  stored = new StateController(this, () => this.persistKey && `split-grid:${this.persistKey}:${this.layoutKey}`);
  storedRows = new StateController(this, () => this.persistKey && `split-grid:${this.persistKey}:${this.layoutKey}:rows:${this.rowCount}`);
  /** Width of the element, measured by the resize observer. */
  width = 0;
  /** The gap between columns in px, measured with the width. */
  gapPx = 0;
  /** `min`, `min-row` and `stack-below` in px, resolved from the tokens of the scales. */
  minPx = 320;
  minRowPx = 160;
  stackPx = 0;
  /** Reads the steps of `min`, `min-row` and `stack-below` in px. Call it when the host resizes or a step changes. */
  readScale() {
    this.minPx = widthStep(this, isWidthStep(this.min) ? this.min : "lg", 320);
    this.minRowPx = widthStep(this, isWidthStep(this.minRow) ? this.minRow : "xs", 160);
    this.stackPx = isBreakpointStep(this.stackBelow) ? breakpointStep(this, this.stackBelow) : 0;
  }
  /** Where each pane's cell was before the panes changed; animations start there. */
  lastBoxes = null;
  /** The frame in which the layout follows a new width. The panes do not glide then: the room around them already has its new size. */
  widthFrame = 0;
  /** A divider drag, while it lasts. */
  resizing = false;
  constructor() {
    super();
    this.min = "lg";
    this.minRow = "xs";
    this.cols = 0;
    this.rows = 0;
    this.fit = 0;
    this.fr = [];
    this.rfr = [];
    this.scrolling = false;
    this.addEventListener("pointerdown", this.onPaneDown);
    this.addEventListener("keydown", this.onPaneKey);
    this.addEventListener("focusin", this.onPaneFocusIn);
    this.addEventListener("focusout", this.onPaneFocusOut);
    this.addEventListener("dragstart", this.onNativeDrag);
  }
  /** The panes: element children that are not hidden. */
  get panes() {
    return [...lightDom(this)?.children ?? []].filter((el) => el instanceof HTMLElement && !el.hidden && !["TEMPLATE", "SCRIPT", "STYLE"].includes(el.tagName));
  }
  get zoomedPane() {
    return this.panes.find((t) => t.hasAttribute("data-zoomed")) ?? null;
  }
  get stacked() {
    return this.stackPx > 0 && this.width > 0 && this.width < this.stackPx;
  }
  /** The template's rows, when it applies to the panes and the width. */
  get template() {
    const rows = (this.areas ?? "").split(",").map((r) => r.trim().replace(/\s+/g, " ")).filter(Boolean);
    if (!rows.length || this.zoomedPane || this.stacked)
      return null;
    const width = rows[0].split(" ").length;
    if (rows.some((r) => r.split(" ").length !== width))
      return null;
    if (this.letters(rows).length !== this.panes.length)
      return null;
    if (this.fit && width > this.fit)
      return null;
    return rows;
  }
  letters(rows) {
    return [...new Set(rows.join(" ").split(" "))];
  }
  /** The number of columns in use. */
  get columnCount() {
    const n = this.panes.length;
    if (!n || this.zoomedPane || this.stacked)
      return 1;
    const t = this.template;
    if (t)
      return t[0].split(" ").length;
    if (this.cols > 0)
      return Math.min(this.cols, n);
    if (this.rows > 0)
      return Math.ceil(n / Math.min(this.rows, n));
    return Math.max(1, this.fit ? Math.min(n, this.fit) : n);
  }
  /** The number of rows in use. */
  get rowCount() {
    const n = this.panes.length;
    if (!n || this.zoomedPane || this.stacked)
      return 1;
    return this.template?.length ?? Math.ceil(n / this.columnCount);
  }
  /** The rows share the height (and so can be resized): no `rows`, or `rows` equal to the rows in use. */
  get rowsShare() {
    const r = this.rowCount;
    return r > 1 && (this.rows <= 0 || this.rows === r);
  }
  /** The pane index in each cell of the layout (-1: empty), or null while one pane fills it. */
  get matrix() {
    if (this.zoomedPane || this.stacked || !this.panes.length)
      return null;
    const t = this.template;
    if (t) {
      const letters = this.letters(t);
      return t.map((r) => r.split(" ").map((l) => letters.indexOf(l)));
    }
    const c = this.columnCount, n = this.panes.length;
    return Array.from({ length: this.rowCount }, (_, r) => Array.from({ length: c }, (_2, k) => r * c + k < n ? r * c + k : -1));
  }
  /** The dividers: each boundary between two tracks, in runs where two different panes meet. */
  segments() {
    const m = this.matrix;
    if (!m)
      return [];
    const rows = m.length, cols = m[0].length;
    const out = [];
    const runs = (axis, index, length, meets) => {
      let from = -1;
      for (let k = 0; k <= length; k++) {
        if (k < length && meets(k)) {
          if (from < 0)
            from = k;
        } else if (from >= 0) {
          out.push({ axis, index, from, to: k - 1 });
          from = -1;
        }
      }
    };
    const differ = (a, b) => a !== b && (a >= 0 || b >= 0);
    for (let i = 0; i < cols - 1; i++)
      runs("col", i, rows, (r) => differ(m[r][i], m[r][i + 1]));
    if (this.rowsShare)
      for (let j = 0; j < rows - 1; j++)
        runs("row", j, cols, (c) => differ(m[j][c], m[j + 1][c]));
    return out;
  }
  get layoutKey() {
    return this.template?.join(",") ?? String(this.columnCount);
  }
  defaults(axis) {
    const n = axis === "col" ? this.columnCount : this.rowCount;
    const want = axis === "col" ? this.defaultSizes : this.defaultRowSizes;
    return valid(want, n) ? normalize(want) : even(n);
  }
  mutations = mutationObserver(() => this.requestUpdate());
  sizer = resizeObserver(([entry]) => {
    const { width } = entry.contentRect, gap = this.gapPx, wider = width !== this.width;
    if (wider) {
      cancelAnimationFrame(this.widthFrame);
      this.widthFrame = requestAnimationFrame(() => {
        this.widthFrame = 0;
      });
    }
    this.width = width;
    const grid = this.renderRoot.querySelector(".grid");
    this.gapPx = grid && parseFloat(getComputedStyle(grid).columnGap) || 0;
    this.readScale();
    const fit = Math.max(1, Math.floor((this.width + this.gapPx) / (this.minPx + this.gapPx)));
    if (fit !== this.fit) {
      this.fit = fit;
      this.updateComplete.then(() => this.emitSizes("resize"));
    } else if (wider || gap !== this.gapPx)
      this.requestUpdate();
    this.measure()();
  });
  /** Height of the grid, measured by its resize observer (the room of the rows). */
  gridHeight = 0;
  /** The grid changes size with its panes: that can start or end the scrolling. */
  gridSizer = resizeObserver(([entry]) => {
    const height = entry.contentRect.height;
    if (Math.abs(height - this.gridHeight) > 0.5) {
      this.gridHeight = height;
      this.requestUpdate();
    }
    this.measure()();
  });
  scrolls = new LayoutController(this, () => this.measure());
  measure() {
    const el = this.renderRoot.querySelector(".scroller");
    if (!el)
      return () => {
      };
    const scrolling = el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1;
    return () => {
      if (scrolling !== this.scrolling)
        this.scrolling = scrolling;
    };
  }
  firstUpdated() {
    this.gridSizer.observe(this.renderRoot.querySelector(".grid"));
  }
  connectedCallback() {
    super.connectedCallback();
    this.mutations.observe(this, { childList: true, attributes: true, subtree: false, attributeFilter: ["hidden"] });
    this.observePanes();
    this.sizer.observe(this);
    adoptLightStyles(this, handleStyles);
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.endDrag(false);
    this.mutations.disconnect();
    this.paneObserver.disconnect();
    this.sizer.disconnect();
    this.gridSizer.disconnect();
    cancelAnimationFrame(this.widthFrame);
    this.widthFrame = 0;
  }
  /** Watches `data-zoomed` and `hidden` on the panes themselves. */
  paneObserver = mutationObserver(() => this.requestUpdate());
  observePanes() {
    this.paneObserver.disconnect();
    for (const el of this.children)
      this.paneObserver.observe(el, { attributes: true, attributeFilter: ["data-zoomed", "hidden"] });
  }
  /** The order and the set of panes last rendered, to tell when they changed. */
  shown = [];
  shownZoom = null;
  shownCols = 0;
  shownRows = 0;
  willUpdate(changed) {
    if (this.width > 0 && (changed.has("min") || changed.has("minRow") || changed.has("stackBelow"))) {
      this.readScale();
      this.fit = Math.max(1, Math.floor((this.width + this.gapPx) / (this.minPx + this.gapPx)));
    }
    const panes = this.panes;
    const zoom = this.zoomedPane;
    const moved = panes.length !== this.shown.length || panes.some((t, i) => t !== this.shown[i]) || zoom !== this.shownZoom;
    if (moved)
      this.observePanes();
    if (moved && this.drag)
      this.panesChanged = true;
    const n = this.columnCount;
    const r = this.rowCount;
    if (!this.resizing) {
      const want = this.stored.value ?? this.sizes;
      this.fr = valid(want, n) ? normalize(want) : this.defaults("col");
      const wantRows = this.storedRows.value ?? this.rowSizes;
      this.rfr = valid(wantRows, r) ? normalize(wantRows) : this.defaults("row");
    }
    const laidOut = n !== this.shownCols || r !== this.shownRows || changed.has("areas") || changed.has("rows") || changed.has("cols");
    if (this.hasUpdated && (moved || laidOut && !this.widthFrame))
      this.lastBoxes = this.boxes();
    this.shown = panes;
    this.shownZoom = zoom;
    this.shownCols = n;
    this.shownRows = r;
  }
  updated() {
    if (this.panesChanged) {
      this.panesChanged = false;
      this.endDrag(false);
    }
    const cells = this.cells();
    cells.forEach(([pane, cell]) => {
      const slot = cell.querySelector("slot");
      if (slot.assignedElements()[0] !== pane)
        slot.assign(pane);
    });
    const before = this.lastBoxes;
    this.lastBoxes = null;
    this.scrolls.request();
    if (!before || calm())
      return;
    for (const [pane, cell] of cells) {
      if (cell.hidden)
        continue;
      const now = cell.getBoundingClientRect();
      const was = before.get(pane);
      if (!was) {
        cell.animate([{ opacity: 0, transform: "scale(0.96)" }, { opacity: 1, transform: "none" }], { duration: ENTER_MS, easing: EASE });
        continue;
      }
      const dx = was.left - now.left;
      const dy = was.top - now.top;
      const sx = now.width ? was.width / now.width : 1;
      const sy = now.height ? was.height / now.height : 1;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(sx - 1) < 0.01 && Math.abs(sy - 1) < 0.01)
        continue;
      cell.animate([
        { transformOrigin: "top left", transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
        { transformOrigin: "top left", transform: "none" }
      ], { duration: MOVE_MS, easing: EASE });
    }
    const motion = this.renderRoot.getAnimations();
    if (motion.length)
      Promise.all(motion.map((m) => m.finished.catch(() => void 0))).then(this.scrolls.request);
  }
  /** The rendered cells with their panes. */
  cells() {
    return [...this.renderRoot.querySelectorAll(".cell")].map((cell, i) => [this.shown[i], cell]);
  }
  boxes() {
    return new Map(this.cells().filter(([, c]) => !c.hidden).map(([t, c]) => [t, c.getBoundingClientRect()]));
  }
  /**
   * Fades the given panes out. Await it before you remove the panes, so they leave with motion. It resolves
   * at once with reduced motion. If a pane stays, it shows again after a moment.
   */
  async leave(panes) {
    if (calm())
      return;
    const going = this.cells().filter(([t]) => panes.includes(t));
    const anims = going.map(([, cell]) => cell.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(0.96)" }], { duration: LEAVE_MS, easing: "ease-in", fill: "forwards" }));
    await Promise.all(anims.map((a) => a.finished.catch(() => void 0)));
    setTimeout(() => anims.forEach((a) => a.cancel()), 500);
  }
  /* ---------------------------------------------------------------- moving panes */
  /** The move of a pane, while it lasts (also before the pointer passed the threshold). */
  drag = null;
  panesChanged = false;
  restoreFocus = 0;
  /** The pane that an event happened in: the child of the element on its path. */
  paneOf(e) {
    return e.composedPath().find((n) => n instanceof HTMLElement && n.parentElement === this && this.shown.includes(n)) ?? null;
  }
  /** The handle on the path of the event inside `pane`, unless a control lies between (it keeps its press). */
  handleOf(e, pane) {
    const path = e.composedPath();
    const end = path.indexOf(pane);
    const handle = path.slice(0, end < 0 ? path.length : end + 1).find((n) => n instanceof HTMLElement && n.hasAttribute("data-split-grid-handle"));
    if (!handle)
      return null;
    for (const n of path) {
      if (n === handle)
        break;
      if (n instanceof HTMLElement && n.matches(INTERACTIVE) && !handle.shadowRoot?.contains(n))
        return null;
    }
    return handle;
  }
  nameOf(pane, handle) {
    const text = pane.dataset.splitGridLabel || pane.getAttribute("aria-label") || (handle ?? pane.querySelector("[data-split-grid-handle]"))?.textContent || "";
    return text.replace(/\s+/g, " ").trim().slice(0, 80);
  }
  say(key, d, index) {
    announce(this.i18n.t(key, { item: this.nameOf(d.pane, d.handle), position: index + 1, total: this.shown.length }));
  }
  cellOf(index) {
    return this.renderRoot.querySelectorAll(".cell")[index] ?? null;
  }
  /** Moves the drop mark to the pane at `to` (`from`: no mark). */
  setTarget(d, to) {
    if (to === d.to)
      return;
    if (d.to !== d.from)
      this.cellOf(d.to)?.classList.remove("target");
    d.to = to;
    if (to !== d.from)
      this.cellOf(to)?.classList.add("target");
  }
  onPaneDown = (e) => {
    if (this.drag || e.button !== 0 || !e.isPrimary)
      return;
    const pane = this.paneOf(e);
    const handle = pane && this.handleOf(e, pane);
    if (!pane || !handle)
      return;
    const from = this.shown.indexOf(pane);
    this.drag = {
      keyboard: false,
      pane,
      handle,
      from,
      to: from,
      started: false,
      id: e.pointerId,
      x0: e.clientX,
      y0: e.clientY,
      x: e.clientX,
      y: e.clientY,
      offX: 0,
      offY: 0,
      raf: 0,
      rects: null,
      box: null,
      outside: false
    };
    window.addEventListener("pointermove", this.onDragMove, true);
    window.addEventListener("pointerup", this.onDragUp, true);
    window.addEventListener("pointercancel", this.onDragCancel, true);
  };
  /** Lifts the pane: the look, the ghost, the boxes of the cells. */
  startDrag(d) {
    d.started = true;
    try {
      d.handle.setPointerCapture(d.id);
    } catch {
    }
    this.setAttribute("dragging", "");
    this.cellOf(d.from)?.classList.add("dragging");
    getSelection()?.removeAllRanges();
    document.addEventListener("selectstart", preventEvent, true);
    window.addEventListener("touchmove", preventEvent, { passive: false });
    window.addEventListener("keydown", this.onDragKey, true);
    window.addEventListener("scroll", this.onDragScroll, true);
    d.handle.addEventListener("lostpointercapture", this.onDragCancel);
    this.measureDrag(d);
    const ghost = this.renderRoot.querySelector(".ghost");
    if (!ghost)
      return;
    const h = d.handle.getBoundingClientRect();
    ghost.textContent = this.nameOf(d.pane, d.handle);
    ghost.style.inlineSize = `${Math.round(h.width)}px`;
    ghost.style.minBlockSize = `${Math.round(h.height)}px`;
    ghost.style.transform = `translate(${Math.round(h.left)}px, ${Math.round(h.top)}px)`;
    ghost.showPopover?.();
    const g = ghost.getBoundingClientRect();
    d.offX = Math.min(Math.max(d.x0 - h.left, 0), g.width);
    d.offY = Math.min(Math.max(d.y0 - h.top, 0), g.height);
    d.ghostW = g.width;
    d.ghostH = g.height;
  }
  /** The boxes of the cells and of the visible area: once at the start and after a scroll, never per move. */
  measureDrag(d) {
    d.rects = [...this.renderRoot.querySelectorAll(".cell")].map((c) => c.hidden ? null : c.getBoundingClientRect());
    d.box = (this.renderRoot.querySelector(".scroller") ?? this).getBoundingClientRect();
  }
  onDragScroll = () => {
    if (this.drag)
      this.drag.rects = null;
  };
  onDragMove = (e) => {
    const d = this.drag;
    if (!d || d.keyboard || e.pointerId !== d.id)
      return;
    d.x = e.clientX;
    d.y = e.clientY;
    if (!d.started) {
      if (Math.hypot(d.x - d.x0, d.y - d.y0) < DRAG_THRESHOLD)
        return;
      this.startDrag(d);
    }
    e.preventDefault();
    d.raf ||= requestAnimationFrame(() => this.dragFrame(d));
  };
  /** One frame of a pointer drag: move the ghost, find the target, tell the app about the outside (unless `last`). */
  dragFrame(d, last = false) {
    d.raf = 0;
    if (this.drag !== d)
      return;
    if (!d.rects)
      this.measureDrag(d);
    const ghost = this.renderRoot.querySelector(".ghost");
    if (ghost) {
      const x = Math.min(Math.max(d.x - d.offX, 0), Math.max(0, window.innerWidth - (d.ghostW ?? 0)));
      const y = Math.min(Math.max(d.y - d.offY, 0), Math.max(0, window.innerHeight - (d.ghostH ?? 0)));
      ghost.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
    }
    const b = d.box;
    const inside = d.x >= b.left && d.x <= b.right && d.y >= b.top && d.y <= b.bottom;
    if (!inside) {
      this.setTarget(d, d.from);
      d.outside = true;
      if (!last)
        this.emitOutside("dragoutside", d, false);
      return;
    }
    const at2 = d.rects.findIndex((r) => !!r && d.x >= r.left && d.x <= r.right && d.y >= r.top && d.y <= r.bottom);
    this.setTarget(d, at2 < 0 ? d.from : at2);
    if (d.outside) {
      d.outside = false;
      this.emitOutside("dragoutside", d, true);
    }
  }
  emitOutside(type, d, inside) {
    const point = { pane: d.pane, clientX: d.x, clientY: d.y };
    if (type === "dropoutside")
      emitDetail(this, type, point);
    else
      emitDetail(this, type, { ...point, inside });
  }
  onDragUp = (e) => {
    const d = this.drag;
    if (!d || d.keyboard || e.pointerId !== d.id)
      return;
    if (!d.started) {
      this.endDrag(false);
      return;
    }
    d.x = e.clientX;
    d.y = e.clientY;
    cancelAnimationFrame(d.raf);
    this.dragFrame(d, true);
    suppressClick();
    this.endDrag(true);
  };
  onDragCancel = (e) => {
    const d = this.drag;
    if (!d || d.keyboard || e.pointerId !== d.id)
      return;
    this.endDrag(false);
  };
  /** Escape during a pointer drag. */
  onDragKey = (e) => {
    if (e.key !== "Escape" || !this.drag?.started || this.drag.keyboard)
      return;
    e.preventDefault();
    e.stopPropagation();
    this.endDrag(false);
  };
  /** A native drag of a link or an image in a handle conflicts with the pointer drag. */
  onNativeDrag = (e) => {
    if (this.drag && !this.drag.keyboard)
      e.preventDefault();
  };
  /** Ends a move. With `commit`, a drop on another pane fires `reorder` and a drop outside fires `dropoutside`. */
  endDrag(commit) {
    const d = this.drag;
    if (!d)
      return;
    this.drag = null;
    cancelAnimationFrame(d.raf);
    window.removeEventListener("pointermove", this.onDragMove, true);
    window.removeEventListener("pointerup", this.onDragUp, true);
    window.removeEventListener("pointercancel", this.onDragCancel, true);
    window.removeEventListener("keydown", this.onDragKey, true);
    window.removeEventListener("scroll", this.onDragScroll, true);
    window.removeEventListener("touchmove", preventEvent);
    document.removeEventListener("selectstart", preventEvent, true);
    d.handle.removeEventListener("lostpointercapture", this.onDragCancel);
    if (!d.started && !d.keyboard)
      return;
    if (d.handle.hasPointerCapture?.(d.id))
      d.handle.releasePointerCapture(d.id);
    this.removeAttribute("dragging");
    for (const c of this.renderRoot.querySelectorAll(".cell"))
      c.classList.remove("dragging", "target");
    const ghost = this.renderRoot.querySelector(".ghost");
    if (ghost?.matches(":popover-open"))
      ghost.hidePopover();
    if (d.outside) {
      if (commit)
        this.emitOutside("dropoutside", d, false);
      this.emitOutside("dragoutside", d, true);
      return;
    }
    if (!commit || d.to === d.from) {
      if (d.keyboard)
        this.say(commit ? "sortableDropped" : "sortableCancelled", d, d.from);
      return;
    }
    const order = this.shown.filter((p) => p !== d.pane);
    order.splice(d.to, 0, d.pane);
    if (!emitDetail(this, "reorder", { pane: d.pane, from: d.from, to: d.to, order }, true)) {
      this.say("sortableCancelled", d, d.from);
      return;
    }
    this.say("sortableDropped", d, d.to);
    if (d.keyboard) {
      const handle = d.handle;
      cancelAnimationFrame(this.restoreFocus);
      this.updateComplete.then(() => {
        this.restoreFocus = requestAnimationFrame(() => {
          if (handle.isConnected && !handle.matches(":focus-within"))
            handle.focus({ preventScroll: true });
        });
      });
    }
  }
  /* ---------------------------------------------------------------- moving panes with the keyboard */
  /** The handle that a key or focus event comes from: a focused handle that is not a native control (it keeps its keys). */
  keyHandle(e, pane) {
    const handle = this.handleOf(e, pane);
    return handle && e.composedPath()[0] === handle && !handle.matches(NATIVE_CONTROL) ? handle : null;
  }
  onPaneFocusIn = (e) => {
    const pane = this.paneOf(e);
    const handle = pane && this.keyHandle(e, pane);
    if (handle && !handle.hasAttribute("aria-description")) {
      handle.setAttribute("aria-description", this.i18n.t("sortableInstructions"));
    }
  };
  onPaneFocusOut = (e) => {
    const d = this.drag;
    if (!d?.keyboard)
      return;
    const to = e.relatedTarget;
    if (!to || !d.pane.contains(to))
      this.endDrag(false);
  };
  onPaneKey = (e) => {
    const d = this.drag;
    if (!d) {
      if (e.key !== " " && e.key !== "Enter" || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey)
        return;
      const pane = this.paneOf(e);
      const handle = pane && this.keyHandle(e, pane);
      if (!pane || !handle || this.zoomedPane || this.shown.length < 2)
        return;
      e.preventDefault();
      e.stopPropagation();
      const from = this.shown.indexOf(pane);
      this.drag = {
        keyboard: true,
        pane,
        handle,
        from,
        to: from,
        started: true,
        id: -1,
        x0: 0,
        y0: 0,
        x: 0,
        y: 0,
        offX: 0,
        offY: 0,
        raf: 0,
        rects: null,
        box: null,
        outside: false
      };
      this.cellOf(from)?.classList.add("dragging");
      this.say("sortablePickedUp", this.drag, from);
      return;
    }
    if (!d.keyboard)
      return;
    const last = this.shown.length - 1;
    const rtl = this.matches(":dir(rtl)");
    let to = d.to;
    switch (e.key) {
      case " ":
      case "Enter":
        e.preventDefault();
        e.stopPropagation();
        this.endDrag(true);
        return;
      case "Escape":
        e.preventDefault();
        e.stopPropagation();
        this.endDrag(false);
        return;
      case "Tab":
        this.endDrag(false);
        return;
      case (rtl ? "ArrowRight" : "ArrowLeft"):
        to = Math.max(0, to - 1);
        break;
      case (rtl ? "ArrowLeft" : "ArrowRight"):
        to = Math.min(last, to + 1);
        break;
      case "ArrowUp":
        to = this.vertical(to, -1);
        break;
      case "ArrowDown":
        to = this.vertical(to, 1);
        break;
      case "Home":
        to = 0;
        break;
      case "End":
        to = last;
        break;
      default:
        return;
    }
    e.preventDefault();
    e.stopPropagation();
    if (to === d.to)
      return;
    this.setTarget(d, to);
    this.cellOf(to)?.scrollIntoView({ block: "nearest", inline: "nearest" });
    this.say("sortableMoved", d, to);
  };
  /** The pane above (-1) or below (1) the one at index `at`: the nearest by the middle of its column. */
  vertical(at2, dir) {
    const boxes = [...this.renderRoot.querySelectorAll(".cell")].map((c) => c.getBoundingClientRect());
    const from = boxes[at2];
    if (!from)
      return at2;
    const mid = from.left + from.width / 2;
    let best = at2;
    let score = Infinity;
    boxes.forEach((b, i) => {
      if (i === at2 || b.width === 0)
        return;
      const ahead = dir < 0 ? b.bottom <= from.top + 1 : b.top >= from.bottom - 1;
      if (!ahead)
        return;
      const dist = Math.abs(dir < 0 ? from.top - b.bottom : b.top - from.bottom) * 4 + Math.abs(b.left + b.width / 2 - mid);
      if (dist < score) {
        score = dist;
        best = i;
      }
    });
    return best;
  }
  emitSizes(type) {
    emitDetail(this, type, { sizes: [...this.fr], rowSizes: [...this.rfr] });
  }
  /** Ends a change of the sizes by the user: keep them, reflect them into `sizes` or `row-sizes`, fire `change`. */
  commit(axis) {
    if (axis === "col") {
      this.sizes = [...this.fr];
      if (this.persistKey)
        this.stored.set([...this.fr]);
    } else {
      this.rowSizes = [...this.rfr];
      if (this.persistKey)
        this.storedRows.set([...this.rfr]);
    }
    this.emitSizes("change");
  }
  /* ---------------------------------------------------------------- dividers */
  tracks(axis) {
    return axis === "col" ? this.fr : this.rfr;
  }
  /** The room the tracks of `axis` share, in px. */
  room(axis) {
    const grid = this.renderRoot.querySelector(".grid");
    const box = grid?.getBoundingClientRect();
    const size = axis === "col" ? box?.width ?? this.width : box?.height ?? 0;
    return Math.max(1, size - this.gapPx * (this.tracks(axis).length - 1));
  }
  /** Bounds of the track before divider i, as fractions: each of the pair keeps its minimum (or half the pair). */
  bounds(axis, i, room) {
    const fr = this.tracks(axis);
    const pair = fr[i] + fr[i + 1];
    const min = Math.min((axis === "col" ? this.minPx : this.minRowPx) / room, pair / 2);
    return { pair, lo: min, hi: pair - min };
  }
  setBorder(axis, i, size, room) {
    const { pair, lo, hi } = this.bounds(axis, i, room);
    const first = Math.min(Math.max(size, lo), hi);
    const next = [...this.tracks(axis)];
    next[i] = first;
    next[i + 1] = pair - first;
    if (axis === "col")
      this.fr = next;
    else
      this.rfr = next;
  }
  dividerOf(e) {
    const el = e.currentTarget;
    return { el, axis: el.dataset.axis, i: Number(el.dataset.index) };
  }
  onDividerDown(e) {
    if (e.button !== 0)
      return;
    e.preventDefault();
    const { el: handle, axis, i } = this.dividerOf(e);
    const grid = this.renderRoot.querySelector(".grid");
    const box = grid.getBoundingClientRect();
    const rtl = this.matches(":dir(rtl)");
    const room = this.room(axis);
    const start = sum(this.tracks(axis), i);
    let captured = true;
    try {
      handle.setPointerCapture(e.pointerId);
    } catch {
      captured = false;
    }
    const target = captured ? handle : window;
    this.resizing = true;
    this.setAttribute("resizing", axis);
    handle.classList.add("active");
    let frame = 0;
    let pending = null;
    const flush = () => {
      frame = 0;
      if (pending === null)
        return;
      this.setBorder(axis, i, pending, room);
      pending = null;
      this.emitSizes("resize");
    };
    const move = (ev) => {
      const pe = ev;
      if (pe.pointerId !== e.pointerId)
        return;
      const at2 = axis === "row" ? pe.clientY - box.top : rtl ? box.right - pe.clientX : pe.clientX - box.left;
      pending = (at2 - this.gapPx * (i + 0.5)) / room - start;
      frame ||= requestAnimationFrame(flush);
    };
    const end = (ev) => {
      if (ev.pointerId !== void 0 && ev.pointerId !== e.pointerId)
        return;
      target.removeEventListener("pointermove", move);
      target.removeEventListener("pointerup", end);
      target.removeEventListener("pointercancel", end);
      handle.removeEventListener("lostpointercapture", end);
      if (frame)
        cancelAnimationFrame(frame);
      flush();
      this.resizing = false;
      this.removeAttribute("resizing");
      handle.classList.remove("active");
      this.commit(axis);
    };
    target.addEventListener("pointermove", move);
    target.addEventListener("pointerup", end);
    target.addEventListener("pointercancel", end);
    if (captured)
      handle.addEventListener("lostpointercapture", end, { once: true });
  }
  onDividerKey(e) {
    const { axis, i } = this.dividerOf(e);
    const rtl = this.matches(":dir(rtl)");
    const room = this.room(axis);
    const { lo, hi } = this.bounds(axis, i, room);
    const step = e.shiftKey ? 0.1 : 0.01;
    const fr = this.tracks(axis);
    const size = fr[i];
    const before = fr.join();
    const less = axis === "row" ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
    const more = axis === "row" ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
    switch (e.key) {
      case less:
        this.setBorder(axis, i, size - step, room);
        break;
      case more:
        this.setBorder(axis, i, size + step, room);
        break;
      case "Home":
        this.setBorder(axis, i, lo, room);
        break;
      case "End":
        this.setBorder(axis, i, hi, room);
        break;
      default:
        return;
    }
    e.preventDefault();
    if (this.tracks(axis).join() === before)
      return;
    this.emitSizes("resize");
    this.commit(axis);
  }
  onDividerReset(e) {
    const { axis } = this.dividerOf(e);
    const next = this.defaults(axis);
    if (next.join() === this.tracks(axis).join())
      return;
    if (axis === "col")
      this.fr = next;
    else
      this.rfr = next;
    this.commit(axis);
  }
  dividerLabel(axis, index) {
    const own = axis === "col" ? this.resizeLabel : this.resizeRowLabel;
    return own ? own.replace("{index}", String(index)) : this.i18n.t(axis === "col" ? "resizeColumn" : "resizeRow", { index });
  }
  static styles = [base, grip, css`
    :host {
      --_bk-split-grid-gap: var(--bk-split-grid-gap, var(--bk-space-components));
      display: flex; min-width: 0; min-height: 0;
    }
    .scroller {
      flex: 1; display: flex; min-width: 0; min-height: 0; overflow: auto; outline: none;
      padding: var(--bk-split-grid-inset, var(--bk-space-1));
    }
    .scroller:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    :host([resizing]) { cursor: col-resize; user-select: none; -webkit-user-select: none; }
    :host([resizing="row"]) { cursor: row-resize; }
    :host([resizing]) .cell { pointer-events: none; }
    .grid { position: relative; flex: 1; min-width: 0; min-height: 0; display: grid; gap: var(--_bk-split-grid-gap); grid-auto-rows: minmax(0, 1fr); }
    .grid.stacked { grid-auto-rows: minmax(var(--bk-split-grid-stack-min, 480px), 1fr); }
    .cell { position: relative; display: flex; flex-direction: column; min-width: 0; min-height: 0; }
    .cell[hidden] { display: none; }
    ::slotted(*) { flex: 1; min-width: 0; min-height: 0; }

    /* The gap between two panes is the grip; its line shows while hovered, focused or dragged. */
    .divider { position: absolute; z-index: 4; touch-action: none; outline: none; --_bk-grip-color: var(--bk-split-grid-divider-active, var(--bk-accent-solid)); }
    .divider.col { inline-size: var(--_bk-split-grid-gap); translate: -50% 0; cursor: col-resize; }
    :host(:dir(rtl)) .divider.col { translate: 50% 0; }
    .divider.row { block-size: var(--_bk-split-grid-gap); translate: 0 -50%; cursor: row-resize; }
    .divider::after {
      content: ""; position: absolute; border-radius: var(--bk-radius-full);
      background: transparent; transition: background-color var(--bk-duration-fast) var(--bk-ease);
    }
    .divider.col::after {
      inset-block: var(--bk-split-grid-divider-inset, var(--bk-space-5)); left: 50%;
      inline-size: var(--bk-split-grid-divider-width, 3px); translate: -50% 0;
    }
    .divider.row::after {
      inset-inline: var(--bk-split-grid-divider-inset, var(--bk-space-5)); top: 50%;
      block-size: var(--bk-split-grid-divider-width, 3px); translate: 0 -50%;
    }
    @media (hover: hover) { .divider:hover::after { background: var(--bk-split-grid-divider-color, var(--bk-line-hover)); } }
    .divider.active::after, .divider:focus-visible::after { background: var(--bk-split-grid-divider-active, var(--bk-accent-solid)); }
    @media (prefers-reduced-motion: reduce) { .divider::after { transition: none; } }

    /* Moving a pane: the lifted pane, the drop mark and the ghost that follows the pointer. */
    :host([dragging]) { user-select: none; -webkit-user-select: none; }
    .cell.dragging { opacity: var(--bk-split-grid-drag-opacity, 0.45); }
    .cell.target {
      outline: var(--bk-split-grid-drop-width, var(--bk-focus-width)) solid var(--bk-split-grid-drop-color, var(--bk-accent-solid));
      outline-offset: var(--bk-focus-offset);
      border-radius: var(--bk-split-grid-drop-radius, var(--bk-radius-container, var(--bk-radius-lg)));
    }
    .ghost {
      position: fixed; inset: 0 auto auto 0; margin: 0; pointer-events: none;
      max-inline-size: var(--bk-split-grid-ghost-max-width, var(--bk-measure-display));
      align-items: center; overflow: hidden; white-space: nowrap; text-overflow: ellipsis;
      padding: 0 var(--bk-split-grid-ghost-padding, var(--bk-space-3));
      color: var(--bk-split-grid-ghost-color, var(--bk-text)); font: inherit; font-size: var(--bk-type-small); font-weight: var(--bk-weight-medium);
      line-height: var(--bk-line-height-body);
      background: var(--bk-split-grid-ghost-bg, var(--bk-layer-overlay-bg));
      border: var(--bk-border-width) solid var(--bk-split-grid-ghost-border, var(--bk-layer-overlay-border));
      border-radius: var(--bk-split-grid-ghost-radius, var(--bk-radius-md));
      box-shadow: var(--bk-split-grid-ghost-shadow, var(--bk-layer-overlay-shadow), var(--bk-ring-focus));
      cursor: var(--bk-split-grid-dragging-cursor, grabbing);
    }
    .ghost:popover-open { display: flex; }
    @media (forced-colors: active) {
      .divider.active::after, .divider:focus-visible::after { background: Highlight; }
      .cell.target { outline-color: Highlight; }
    }
  `];
  render() {
    const panes = this.shown;
    const zoom = this.shownZoom;
    const stacked = this.stacked;
    const n = this.columnCount;
    const r = this.rowCount;
    const areas = this.template;
    const letters = areas ? this.letters(areas) : [];
    const fr = this.fr.length === n ? this.fr : even(n);
    const share = this.rowsShare;
    const shares = share || this.rows <= 0 ? r : Math.max(1, Math.min(this.rows, panes.length));
    const rfr = share && this.rfr.length === r ? this.rfr : Array(r).fill(1 / shares);
    const single = !!zoom || stacked;
    const columns = single ? "minmax(0, 1fr)" : fr.map((w) => `minmax(0, ${w}fr)`).join(" ");
    const gap = "var(--_bk-split-grid-gap)";
    const rows = single ? {} : share ? { gridTemplateRows: rfr.map((h) => `minmax(0, ${h}fr)`).join(" ") } : this.rows > 0 ? { gridAutoRows: `calc((100% - ${gap} * ${Math.min(this.rows, panes.length) - 1}) / ${Math.min(this.rows, panes.length)})` } : {};
    const minWidth = single || n < 2 ? "0" : `calc(${this.minPx / Math.min(...fr)}px + ${gap} * ${n - 1})`;
    const minHeight = share ? `calc(${this.minRowPx / Math.min(...rfr)}px + ${gap} * ${r - 1})` : "0";
    const template = areas ? { gridTemplateAreas: areas.map((row) => `"${row}"`).join(" ") } : {};
    const pct = (x) => String(Math.round(x * 100));
    const roomOf = (axis) => Math.max(1, (axis === "col" ? this.width : this.gridHeight) - this.gapPx * ((axis === "col" ? n : r) - 1));
    const startOf = (across, k, count) => k === 0 ? "0" : trackStart(across, k, count);
    const endOf = (across, k, count) => k === across.length - 1 && count === across.length ? "0" : `calc(100% - ${trackEnd(across, k, count)})`;
    return html`<div class="scroller" part="scroller" @scroll=${this.onDragScroll} role=${this.scrolling ? "region" : nothing} tabindex=${this.scrolling ? "0" : nothing}
        aria-label=${this.scrolling ? this.label || this.i18n.t("content") : nothing}><div class="grid ${stacked ? "stacked" : ""}" style=${styleMap({ gridTemplateColumns: columns, minWidth, minHeight, ...rows, ...template })}>
        ${repeat(panes, (t) => t, (t, i) => html`<div class="cell" part="cell" style=${styleMap({ gridArea: areas ? letters[i] : void 0 })} ?hidden=${!!zoom && zoom !== t}><slot></slot></div>`)}
        ${this.segments().map(({ axis, index: i, from, to }) => {
      const along = axis === "col" ? fr : rfr;
      const across = axis === "col" ? rfr : fr;
      const { lo, hi } = this.bounds(axis, i, roomOf(axis));
      const style = axis === "col" ? { insetInlineStart: gapMiddle(along, i), insetBlockStart: startOf(across, from, shares), insetBlockEnd: endOf(across, to, shares) } : { insetBlockStart: gapMiddle(along, i), insetInlineStart: startOf(across, from, n), insetInlineEnd: endOf(across, to, n) };
      return html`<div class="divider ${axis}" part="divider" role="separator" tabindex="0" aria-orientation=${axis === "col" ? "vertical" : "horizontal"}
            aria-label=${this.dividerLabel(axis, i + 1)} aria-valuenow=${pct(along[i])} aria-valuemin=${pct(lo)} aria-valuemax=${pct(hi)}
            data-axis=${axis} data-index=${i} style=${styleMap(style)}
            @pointerdown=${this.onDividerDown} @keydown=${this.onDividerKey} @dblclick=${this.onDividerReset}><span class="bk-grip" aria-hidden="true"></span></div>`;
    })}
      </div></div><div class="ghost" part="ghost" popover="manual" aria-hidden="true"></div>`;
  }
}
define("bk-split-grid", BkSplitGrid);
export {
  BkSplitGrid
};
//# sourceMappingURL=bk-split-grid.js.map
