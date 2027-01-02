import { isBreakpointStep, isWidthStep, keptLength } from "../internal/resolve-length.js";
import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { styleMap } from "../internal/style-map.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { SlotController } from "../internal/slots.js";
import { stateFor } from "../internal/state.js";
import { base, containScroll } from "../internal/styles.js";
import { mutationObserver, resizeObserver } from "../internal/server.js";
import "#bk/i18n/parts/en/components/bk-columns.js";
import "#bk/i18n/parts/de/components/bk-columns.js";
const COLS = ["start", "main", "end", "frame"];
const INPUTS = ["wheel", "touchstart", "keydown", "pointerdown"];
const sameSet = (a, b) => a.size === b.size && [...a].every((s) => b.has(s));
const width = (v) => isWidthStep(v) ? `var(--bk-width-${v})` : void 0;
class BkColumns extends BkElement {
  static properties = {
    startWidth: { attribute: "start-width" },
    endWidth: { attribute: "end-width" },
    splitAbove: { attribute: "split-above" },
    stackAbove: { attribute: "stack-above" },
    scrollKey: { attribute: "scroll-key" },
    startLabel: { attribute: "start-label" },
    mainLabel: { attribute: "main-label" },
    endLabel: { attribute: "end-label" },
    mode: { reflect: true, useDefault: true },
    narrow: { type: Boolean, attribute: false },
    scrolling: { state: true },
    collapsedSides: { state: true },
    panelSides: { state: true },
    paneCols: { state: true }
  };
  i18n = new LocalizeController(this);
  slots = new SlotController(this);
  overflow = resizeObserver(() => this.measureOverflow());
  width = 0;
  sizer = resizeObserver(([entry]) => {
    this.width = entry.contentRect.width;
    this.readScale();
    this.updateMode();
  });
  watch = mutationObserver(() => this.readCollapsed());
  constructor() {
    super();
    this.mode = "flow";
    this.narrow = false;
    this.collapsedSides = /* @__PURE__ */ new Set();
    this.panelSides = /* @__PURE__ */ new Set();
    this.paneCols = /* @__PURE__ */ new Set();
    this.scrolling = /* @__PURE__ */ new Set();
  }
  static styles = [base, containScroll(':host([mode="stack"]) .frame, :host([mode="split"]) .col'), css`
    :host {
      display: block; min-width: 0;
      --_bk-columns-pad: var(--bk-columns-padding, var(--bk-space-6));
      --_bk-columns-gap: var(--bk-columns-gap, var(--bk-space-6));
      --_bk-columns-divider: var(--bk-columns-divider, var(--bk-border-width) solid var(--bk-line));
    }
    :host(:is([mode="flow"], :not([mode]))) { --_bk-columns-pad: var(--bk-columns-padding, var(--bk-space-4)); }
    .probe { block-size: 0; }

    /* flow: one column in the document; the page scrolls. */
    .frame { display: flex; flex-direction: column; gap: var(--_bk-columns-gap); padding: var(--_bk-columns-pad); }
    /* Scroll containers are also containing blocks: absolute content (sr-only text) must not escape them and scroll the page. */
    .frame, .col { position: relative; }
    .col { min-width: 0; display: flex; flex-direction: column; }
    .inner { display: flex; flex-direction: column; gap: var(--_bk-columns-gap); flex: 1 0 auto; min-height: 0; }
    .frame:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .content { inline-size: 100%; max-inline-size: var(--bk-columns-content-max-width, none); margin-inline: auto; display: flex; flex-direction: column; gap: var(--_bk-columns-gap); }

    /* stack: the columns stack and scroll together inside the element's height. */
    :host([mode="stack"]), :host([mode="split"]) { block-size: 100%; min-height: 0; }
    :host([mode="stack"]) .frame { block-size: 100%; overflow: hidden auto; scrollbar-gutter: stable; }

    /* split: one scroll container per column, each the element's height. */
    :host([mode="split"]) .frame {
      display: grid; grid-template-columns: auto minmax(0, 1fr) auto; grid-template-rows: minmax(0, 1fr);
      block-size: 100%; gap: 0; padding: 0; overflow: hidden;
    }
    :host([mode="split"]) .col {
      block-size: 100%; padding: var(--_bk-columns-pad); overflow: hidden auto; scrollbar-gutter: stable;
    }
    :host([mode="split"]) .main { overflow-x: auto; }
    :host([mode="split"]) .start {
      inline-size: var(--_bk-columns-sw); border-inline-end: var(--_bk-columns-divider); background: var(--bk-columns-side-bg, transparent);
    }
    :host([mode="split"]) .end {
      inline-size: var(--_bk-columns-ew); border-inline-start: var(--_bk-columns-divider); background: var(--bk-columns-side-bg, transparent);
    }
    /* A collapsed panel in a side column: the column shrinks to it. */
    :host([mode="split"]) .col.fit { inline-size: auto; }
    /* Fixed tracks: a hidden start column must not let the others slide into its track. */
    :host([mode="split"]) .col.start { grid-column: 1; }
    :host([mode="split"]) .col.main { grid-column: 2; }
    :host([mode="split"]) .col.end { grid-column: 3; }
    :host([mode="split"]) .col.flush { padding: 0; overflow: hidden; scrollbar-gutter: auto; }
    .col:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    ::slotted([slot="start"]), ::slotted([slot="end"]) { min-width: 0; }
    :host([mode="split"]) ::slotted(bk-panel) { flex: 1; }
    :host([mode="split"]) .flush > .inner { block-size: 100%; }
    /* A pane scrolls its own body: the column gives it its height and does not grow with it. */
    :host([mode="split"]) .pane > .inner { flex: 1 1 0; }
    @media (forced-colors: active) {
      :host([mode="split"]) .start { border-inline-end: var(--bk-border-width) solid CanvasText; }
      :host([mode="split"]) .end { border-inline-start: var(--bk-border-width) solid CanvasText; }
    }
  `];
  connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated)
      this.observeWidth();
    this.watch.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ["collapsed", "slot"] });
    window.addEventListener("scroll", this.onWindowScroll, { passive: true });
    for (const ev of INPUTS)
      window.addEventListener(ev, this.onInput, { capture: true, passive: true });
    window.addEventListener("pointerup", this.onInput, { capture: true, passive: true });
    window.addEventListener("pointercancel", this.onInput, { capture: true, passive: true });
    this.readCollapsed();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.sizer.disconnect();
    this.overflow.disconnect();
    this.watch.disconnect();
    window.removeEventListener("scroll", this.onWindowScroll);
    for (const ev of [...INPUTS, "pointerup", "pointercancel"])
      window.removeEventListener(ev, this.onInput, { capture: true });
    if (!this.restoring)
      this.write(this.scrollKey);
    this.stopRestore?.();
    cancelAnimationFrame(this.saveFrame);
    this.saveFrame = 0;
  }
  firstUpdated() {
    this.observeWidth();
  }
  /** Watches a zero-height probe, so height changes from a mode switch don't notify (no RO loop). */
  observeWidth() {
    const probe = this.renderRoot.querySelector(".probe");
    if (probe)
      this.sizer.observe(probe);
    for (const el of this.renderRoot.querySelectorAll(".frame, .col, .inner"))
      this.overflow.observe(el);
  }
  /** Columns that overflow get tabindex and a name, so the keyboard can scroll them. */
  measureOverflow() {
    const next = /* @__PURE__ */ new Set();
    for (const [c, el] of this.cols()) {
      const style = getComputedStyle(el).overflowY;
      if ((style === "auto" || style === "scroll") && el.scrollHeight > el.clientHeight + 1)
        next.add(c);
    }
    if (!sameSet(next, this.scrolling))
      this.scrolling = next;
  }
  t(key) {
    return this.i18n.t(key);
  }
  /** `split-above` and `stack-above` in px, resolved from the tokens. */
  splitPx = 1024;
  stackPx = 768;
  readScale() {
    const bp = (step, token, fallback) => keptLength(this, isBreakpointStep(step) ? `--bk-breakpoint-${step}` : `var(${token}, ${fallback}px)`, fallback);
    this.splitPx = bp(this.splitAbove, "--bk-columns-split-above", 1024);
    this.stackPx = bp(this.stackAbove, "--bk-columns-stack-above", 768);
  }
  updateMode() {
    const w = this.width;
    if (this.narrow) {
      if (this.mode !== "flow")
        this.mode = "flow";
      return;
    }
    if (w <= 0)
      return;
    const mode = w >= this.splitPx ? "split" : w >= this.stackPx ? "stack" : "flow";
    if (mode !== this.mode)
      this.mode = mode;
  }
  /**
   * A `<bk-panel>` as a side column fills it edge to edge (no column padding); a collapsed one
   * (any child with `collapsed`) makes its column fit it. A `<bk-pane>` alone in a column takes its height.
   */
  readCollapsed() {
    const collapsed = /* @__PURE__ */ new Set();
    const panels = /* @__PURE__ */ new Set();
    for (const el of this.children) {
      if (el.slot !== "start" && el.slot !== "end")
        continue;
      if (el.hasAttribute("collapsed"))
        collapsed.add(el.slot);
      if (el.localName === "bk-panel")
        panels.add(el.slot);
    }
    const only = /* @__PURE__ */ new Map();
    for (const el of this.children)
      only.set(el.slot || "main", only.has(el.slot || "main") ? null : el);
    const panes = new Set([...only].filter(([, el]) => el?.localName === "bk-pane").map(([col]) => col));
    if (!sameSet(panes, this.paneCols))
      this.paneCols = panes;
    if (!sameSet(collapsed, this.collapsedSides))
      this.collapsedSides = collapsed;
    if (!sameSet(panels, this.panelSides))
      this.panelSides = panels;
  }
  /**
   * The element that scrolls the content right now: the content column (`split`), the shared
   * scroll area (`stack`), or null in `flow`, where the document scrolls.
   */
  get scroller() {
    if (this.mode === "split")
      return this.renderRoot.querySelector(".main");
    if (this.mode === "stack")
      return this.renderRoot.querySelector(".frame");
    return null;
  }
  willUpdate(changed) {
    if (changed.has("splitAbove") || changed.has("stackAbove"))
      this.readScale();
    if (changed.has("splitAbove") || changed.has("stackAbove") || changed.has("narrow"))
      this.updateMode();
  }
  updated(changed) {
    if (changed.has("mode"))
      requestAnimationFrame(() => this.measureOverflow());
    if (!changed.has("scrollKey"))
      return;
    const prev = changed.get("scrollKey");
    cancelAnimationFrame(this.saveFrame);
    this.saveFrame = 0;
    if (prev && !this.restoring)
      this.write(prev);
    this.pos = null;
    this.heights = {};
    if (this.scrollKey)
      this.restore(this.scrollKey);
  }
  // --- scroll positions per key ---------------------------------------------------------------
  saveFrame = 0;
  restoring = false;
  stopRestore = null;
  /** Positions read while scrolling (written once per frame); kept because a detached element reads 0. */
  pos = null;
  heights = {};
  restored = {};
  lastInput = 0;
  pointerHeld = false;
  cols() {
    return COLS.map((c) => [c, this.renderRoot.querySelector(`.${c}`)]).filter((e) => !!e[1]);
  }
  onScroll = () => {
    this.dispatchEvent(new Event("scroll"));
    if (!this.restoring)
      this.queueSave();
  };
  onWindowScroll = () => {
    if (this.mode === "flow" && !this.restoring)
      this.queueSave();
  };
  onInput = (e) => {
    this.lastInput = performance.now();
    if (e.type === "pointerdown")
      this.pointerHeld = true;
    else if (e.type === "pointerup" || e.type === "pointercancel")
      this.pointerHeld = false;
  };
  queueSave() {
    if (!this.scrollKey || !this.isConnected)
      return;
    const els = [["doc", document.scrollingElement], ...this.cols()];
    const user = this.pointerHeld || performance.now() - this.lastInput < 500;
    const pos = {};
    for (const [c, el] of els) {
      if (!el)
        continue;
      const top = el.scrollTop;
      const height = el.scrollHeight;
      const before = this.pos?.[c] ?? this.restored[c];
      const clamped = !user && before !== void 0 && top < before && height < (this.heights[c] ?? 0) && Math.abs(top - (height - el.clientHeight)) <= 1;
      pos[c] = clamped ? before : top;
      this.heights[c] = height;
    }
    this.pos = pos;
    if (this.saveFrame)
      return;
    this.saveFrame = requestAnimationFrame(() => {
      this.saveFrame = 0;
      this.write(this.scrollKey);
    });
  }
  write(key) {
    if (!key || !this.pos)
      return;
    stateFor(this).set(`columns:${key}`, { ...this.pos }, "session");
  }
  /**
   * Back to the stored positions of `key`, or the top. Re-applied every frame until positions and
   * content heights held still for a few frames (late images), at most 2 s; user input ends it.
   */
  restore(key) {
    this.stopRestore?.();
    const stored = stateFor(this).get(`columns:${key}`, "session");
    const pos = stored && typeof stored === "object" ? stored : {};
    this.restored = pos;
    const cols = this.cols();
    for (const [, el] of cols)
      el.style.overflowAnchor = "none";
    const until = performance.now() + 2e3;
    let frame = 0;
    let still = 0;
    let lastHeights = "";
    const stop = () => {
      cancelAnimationFrame(frame);
      for (const [, el] of cols)
        el.style.overflowAnchor = "";
      for (const [c, el] of cols)
        this.heights[c] = el.scrollHeight;
      this.restoring = false;
      this.stopRestore = null;
      for (const ev of INPUTS)
        window.removeEventListener(ev, stop, true);
    };
    for (const ev of INPUTS)
      window.addEventListener(ev, stop, true);
    this.stopRestore = stop;
    this.restoring = true;
    const step = () => {
      let held = true;
      for (const [c, el] of cols) {
        const want = pos[c] ?? 0;
        if (Math.abs(el.scrollTop - want) > 1)
          el.scrollTop = want;
        if (Math.abs(el.scrollTop - want) > 1)
          held = false;
      }
      if (this.mode === "flow") {
        const doc = pos.doc ?? 0;
        if (Math.abs(window.scrollY - doc) > 1)
          window.scrollTo(0, doc);
        if (Math.abs(window.scrollY - doc) > 1)
          held = false;
      }
      const heights = cols.map(([, el]) => el.scrollHeight).join(",");
      still = held && heights === lastHeights ? still + 1 : 0;
      lastHeights = heights;
      if (still >= 8 || performance.now() > until)
        stop();
      else
        frame = requestAnimationFrame(step);
    };
    step();
  }
  // --- rendering ------------------------------------------------------------------------------
  render() {
    const s = this.slots;
    const pane = (col) => this.paneCols.has(col) ? "pane" : "";
    const fit = (side) => `${this.collapsedSides.has(side) ? "fit" : ""} ${this.panelSides.has(side) ? "flush" : ""} ${pane(side)}`;
    const widths = {
      "--_bk-columns-sw": width(this.startWidth) ?? "var(--bk-columns-start-width, 360px)",
      "--_bk-columns-ew": width(this.endWidth) ?? "var(--bk-columns-end-width, 320px)"
    };
    const sc = this.scrolling;
    const region = (c, name) => sc.has(c) ? { tabindex: "0", label: name } : { tabindex: nothing, label: nothing };
    const fr = region("frame", this.mainLabel || this.t("content"));
    const st = region("start", this.startLabel || this.t("options"));
    const mn = region("main", this.mainLabel || this.t("content"));
    const en = region("end", this.endLabel || this.t("details"));
    return html`<div class="probe"></div><section class="frame" part="frame" style=${styleMap(widths)} @scroll=${this.onScroll} tabindex=${fr.tabindex} aria-label=${fr.label}>
      <section class="col start ${fit("start")}" part="start" ?hidden=${!s.has("start")} @scroll=${this.onScroll} tabindex=${st.tabindex} aria-label=${st.label}>
        <div class="inner"><slot name="start"></slot></div>
      </section>
      <section class="col main ${pane("main")}" part="main" @scroll=${this.onScroll} tabindex=${mn.tabindex} aria-label=${mn.label}>
        <div class="content inner" part="content"><slot></slot></div>
      </section>
      <section class="col end ${fit("end")}" part="end" ?hidden=${!s.has("end")} @scroll=${this.onScroll} tabindex=${en.tabindex} aria-label=${en.label}>
        <div class="inner"><slot name="end"></slot></div>
      </section>
    </section>`;
  }
}
define("bk-columns", BkColumns);
export {
  BkColumns
};
//# sourceMappingURL=bk-columns.js.map
