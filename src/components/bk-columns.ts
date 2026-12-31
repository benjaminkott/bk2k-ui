import { isBreakpointStep, isWidthStep, keptLength } from "../internal/resolve-length.js";
import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { styleMap } from "../internal/style-map.js";
import { define } from "../internal/define.js";
import { LocalizeController, type MessageKey } from "../i18n.js";
import { SlotController } from "../internal/slots.js";
import { stateFor } from "../internal/state.js";
import { base } from "../internal/styles.js";
import { mutationObserver, resizeObserver } from "../internal/server.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-columns.js";
import "#bk/i18n/parts/de/components/bk-columns.js";
import "#bk/i18n/parts/load/components/bk-columns.js";
// end of texts

export type ColumnsMode = "split" | "stack" | "flow";

const COLS = ["start", "main", "end", "frame"] as const;
const INPUTS = ["wheel", "touchstart", "keydown", "pointerdown"] as const;

const sameSet = (a: Set<string>, b: Set<string>) => a.size === b.size && [...a].every((s) => b.has(s));
/** A width attribute: a bare number means px, anything else is a CSS length. */
/** The width of a column of a step of the width scale, else undefined (the token applies). */
const width = (v: string | undefined) => (isWidthStep(v) ? `var(--bk-width-${v})` : undefined);

/**
 * A page of independently scrolling columns: an options or form column (`slot="start"`), the
 * content (default slot) and a details column (`slot="end"`). Empty columns take no space.
 *
 * ```html
 * <bk-columns start-width="xl" scroll-key=${location.key}>
 *   <form slot="start">…</form>
 *   <section>…results…</section>
 *   <aside slot="end">…details…</aside>
 * </bk-columns>
 * ```
 *
 * The layout follows the width of the element, not the viewport:
 * - from `split-above` (default `--bk-columns-split-above`, 1024px) every column fills the height of the element and scrolls on its own
 *   (`mode="split"`). Give the element a height: it fills its container with
 *   `block-size: 100%` (for example the main area of a workspace `<bk-shell-app>`);
 * - from `stack-above` (default `--bk-columns-stack-above`, 768px) the columns stack and scroll together in one area of the
 *   height of the element (`mode="stack"`);
 * - below that they stack in the normal document flow, and the page scrolls (`mode="flow"`).
 *
 * Directly in a `<bk-shell-app>`, the columns also flow while the shell is narrow (`:state(narrow)`, the shell shows
 * its navigation in a drawer). So the columns and the drawer change at the same width. While the columns flow, the
 * shell is a page, not a workspace: the document scrolls, the header stays in view, and `scroll-key` restores the
 * position of the document.
 *
 * With `scroll-key` the element saves the scroll position of every column per key in the app state (entry
 * `columns:<key>`, session scope, see `<bk-app-state>`; for example the history key of the router).
 * A key that the element saw before restores its positions. A new key starts at the top.
 *
 * A `<bk-panel>` as start or end column fills it edge to edge (no column padding) and scrolls its own
 * body; when it collapses, its column shrinks to the strip.
 *
 * A `<bk-pane>` as the only child of a column fills the height of that column while the columns scroll on their own
 * (`mode="split"`). Its header and its footer stay in view, and its body scrolls. The column keeps its padding. In the other modes
 * the pane is as high as its content.
 *
 * The columns are `<section>` elements (so a `<header>` inside one is not the page banner). While a
 * column (or the shared area in `stack`) overflows, it is focusable and named (a region) so
 * keyboard users can scroll it. i18n keys for their names: `options` (start), `content` (main),
 * `details` (end). Override them per instance with `start-label`, `main-label`, `end-label`.
 *
 * @slot - The content column.
 * @slot start - The options / form column (left in LTR).
 * @slot end - The details column (right in LTR).
 * @csspart frame - The grid around the columns (the shared scroll area in `stack` mode).
 * @csspart start - The start column.
 * @csspart main - The content column.
 * @csspart content - The max-width box inside the content column.
 * @csspart end - The end column.
 * @cssprop --bk-columns-split-above - Element width from which every column scrolls on its own (default 1024px). The `split-above` attribute has priority.
 * @cssprop --bk-columns-stack-above - Element width from which the columns stack in one scroll area (default 768px). The `stack-above` attribute has priority.
 * @cssprop --bk-columns-start-width - Width of the start column (default 360px; the `start-width` attribute has priority).
 * @cssprop --bk-columns-end-width - Width of the end column (default 320px; the `end-width` attribute has priority).
 * @cssprop --bk-columns-padding - Padding inside every column (default --bk-space-6; --bk-space-4 in `flow`).
 * @cssprop --bk-columns-gap - Space between the blocks inside a column and between stacked columns (default --bk-space-6).
 * @cssprop --bk-columns-divider - Line between split columns (default 1px solid --bk-line).
 * @cssprop --bk-columns-side-bg - Background of the start and end columns (default transparent).
 * @cssprop --bk-columns-content-max-width - Max width of the content, centred (default none).
 * @fires {Event} scroll - A column scrolled. The element fires it again on itself (it does not bubble), so window capture listeners such as popover anchoring receive it.
 *
 * @tag bk-columns
 * @a11y Each column is a `section`, so a `header` inside it is not the page banner. While a column overflows, it is a focusable region with a name (i18n `options`, `content`, `details`; `start-label`, `main-label` and `end-label` override them).
 */
export class BkColumns extends BkElement {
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
    paneCols: { state: true },
  };

  /** Width of the start column, a step of the width scale: `2xs`, `xs`, `sm`, `md`, `lg`, `xl` (`--bk-width-*`). Unset: --bk-columns-start-width. */
  declare startWidth: "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | undefined;
  /** Width of the end column, a step of the width scale. Unset: --bk-columns-end-width. */
  declare endWidth: "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | undefined;
  /** Element width from which every column scrolls on its own, a step of the breakpoint scale: `sm`, `md`, `lg`, `xl` (`--bk-breakpoint-*`). Unset: --bk-columns-split-above (1024px). */
  declare splitAbove: "sm" | "md" | "lg" | "xl" | undefined;
  /** Element width from which the columns stack in one scroll area, a step of the breakpoint scale. Unset: --bk-columns-stack-above (768px). Below: document flow. */
  declare stackAbove: "sm" | "md" | "lg" | "xl" | undefined;
  /** Key for the scroll positions; when it changes, the component saves the positions of the old key and restores those of the new key. */
  declare scrollKey: string | undefined;
  /** Name of the start column while it is a scrollable region (default: i18n `options`). */
  declare startLabel: string | undefined;
  /** Name of the content column / shared scroll area while it scrolls (default: i18n `content`). */
  declare mainLabel: string | undefined;
  /** Name of the end column while it is a scrollable region (default: i18n `details`). */
  declare endLabel: string | undefined;
  /** The current layout, set from the element's width (read-only; reflected for styling). */
  declare mode: ColumnsMode;
  /** Set by `<bk-shell-app>` while the shell around the element is narrow: the columns flow in the document. */
  declare narrow: boolean;
  private declare collapsedSides: Set<string>;
  private declare panelSides: Set<string>;
  /** Columns with a `<bk-pane>` as their only child: the pane has the height of the column. */
  private declare paneCols: Set<string>;
  /** Scroll containers whose content overflows right now (they become focusable regions). */
  private declare scrolling: Set<string>;

  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);
  private overflow = resizeObserver(() => this.measureOverflow());

  private width = 0;
  private sizer = resizeObserver(([entry]) => {
    this.width = entry.contentRect.width;
    this.readScale();
    this.updateMode();
  });
  private watch = mutationObserver(() => this.readCollapsed());

  constructor() {
    super();
    this.mode = "flow";
    this.narrow = false;
    this.collapsedSides = new Set();
    this.panelSides = new Set();
    this.paneCols = new Set();
    this.scrolling = new Set();
  }

  static styles = [base, css`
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
    :host([mode="stack"]) .frame { block-size: 100%; overflow: hidden auto; overscroll-behavior: contain; scrollbar-gutter: stable; }

    /* split: one scroll container per column, each the element's height. */
    :host([mode="split"]) .frame {
      display: grid; grid-template-columns: auto minmax(0, 1fr) auto; grid-template-rows: minmax(0, 1fr);
      block-size: 100%; gap: 0; padding: 0; overflow: hidden;
    }
    :host([mode="split"]) .col {
      block-size: 100%; padding: var(--_bk-columns-pad); overflow: hidden auto; overscroll-behavior: contain; scrollbar-gutter: stable;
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
    if (this.hasUpdated) this.observeWidth();
    this.watch.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ["collapsed", "slot"] });
    window.addEventListener("scroll", this.onWindowScroll, { passive: true });
    for (const ev of INPUTS) window.addEventListener(ev, this.onInput, { capture: true, passive: true });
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
    for (const ev of [...INPUTS, "pointerup", "pointercancel"]) window.removeEventListener(ev, this.onInput, { capture: true });
    if (!this.restoring) this.write(this.scrollKey);
    this.stopRestore?.();
    cancelAnimationFrame(this.saveFrame);
    this.saveFrame = 0;
  }

  protected firstUpdated() {
    this.observeWidth();
  }

  /** Watches a zero-height probe, so height changes from a mode switch don't notify (no RO loop). */
  private observeWidth() {
    const probe = this.renderRoot.querySelector(".probe");
    if (probe) this.sizer.observe(probe);
    for (const el of this.renderRoot.querySelectorAll(".frame, .col, .inner")) this.overflow.observe(el);
  }

  /** Columns that overflow get tabindex and a name, so the keyboard can scroll them. */
  private measureOverflow() {
    const next = new Set<string>();
    for (const [c, el] of this.cols()) {
      const style = getComputedStyle(el).overflowY;
      if ((style === "auto" || style === "scroll") && el.scrollHeight > el.clientHeight + 1) next.add(c);
    }
    if (!sameSet(next, this.scrolling)) this.scrolling = next;
  }

  private t(key: MessageKey) {
    return this.i18n.t(key);
  }

  /** `split-above` and `stack-above` in px, resolved from the tokens. */
  private splitPx = 1024;
  private stackPx = 768;

  private readScale() {
    const bp = (step: string | undefined, token: string, fallback: number) =>
      keptLength(this, isBreakpointStep(step) ? `--bk-breakpoint-${step}` : `var(${token}, ${fallback}px)`, fallback);
    this.splitPx = bp(this.splitAbove, "--bk-columns-split-above", 1024);
    this.stackPx = bp(this.stackAbove, "--bk-columns-stack-above", 768);
  }

  private updateMode() {
    const w = this.width;
    if (this.narrow) {
      if (this.mode !== "flow") this.mode = "flow";
      return;
    }
    if (w <= 0) return;
    const mode: ColumnsMode = w >= this.splitPx ? "split" : w >= this.stackPx ? "stack" : "flow";
    if (mode !== this.mode) this.mode = mode;
  }

  /**
   * A `<bk-panel>` as a side column fills it edge to edge (no column padding); a collapsed one
   * (any child with `collapsed`) makes its column fit it. A `<bk-pane>` alone in a column takes its height.
   */
  private readCollapsed() {
    const collapsed = new Set<string>();
    const panels = new Set<string>();
    for (const el of this.children) {
      if (el.slot !== "start" && el.slot !== "end") continue;
      if (el.hasAttribute("collapsed")) collapsed.add(el.slot);
      if (el.localName === "bk-panel") panels.add(el.slot);
    }
    const only = new Map<string, Element | null>();
    for (const el of this.children) only.set(el.slot || "main", only.has(el.slot || "main") ? null : el);
    const panes = new Set([...only].filter(([, el]) => el?.localName === "bk-pane").map(([col]) => col));
    if (!sameSet(panes, this.paneCols)) this.paneCols = panes;
    if (!sameSet(collapsed, this.collapsedSides)) this.collapsedSides = collapsed;
    if (!sameSet(panels, this.panelSides)) this.panelSides = panels;
  }

  /**
   * The element that scrolls the content right now: the content column (`split`), the shared
   * scroll area (`stack`), or null in `flow`, where the document scrolls.
   */
  get scroller(): HTMLElement | null {
    if (this.mode === "split") return this.renderRoot.querySelector<HTMLElement>(".main");
    if (this.mode === "stack") return this.renderRoot.querySelector<HTMLElement>(".frame");
    return null;
  }

  protected willUpdate(changed: PropertyValues<this>) {
    if (changed.has("splitAbove") || changed.has("stackAbove")) this.readScale();
    if (changed.has("splitAbove") || changed.has("stackAbove") || changed.has("narrow")) this.updateMode();
  }

  protected updated(changed: PropertyValues<this>) {
    // Next frame: reading layout here would force a reflow, and setting state inside updated() re-renders.
    if (changed.has("mode")) requestAnimationFrame(() => this.measureOverflow());
    if (!changed.has("scrollKey")) return;
    // Positions read so far belong to the previous key: store them there.
    const prev = changed.get("scrollKey") as string | undefined;
    cancelAnimationFrame(this.saveFrame);
    this.saveFrame = 0;
    if (prev && !this.restoring) this.write(prev);
    this.pos = null;
    this.heights = {};
    if (this.scrollKey) this.restore(this.scrollKey);
  }

  // --- scroll positions per key ---------------------------------------------------------------

  private saveFrame = 0;
  private restoring = false;
  private stopRestore: (() => void) | null = null;
  /** Positions read while scrolling (written once per frame); kept because a detached element reads 0. */
  private pos: Record<string, number> | null = null;
  private heights: Record<string, number> = {};
  private restored: Record<string, number> = {};
  private lastInput = 0;
  private pointerHeld = false;

  private cols(): [string, HTMLElement][] {
    return COLS.map((c) => [c, this.renderRoot.querySelector<HTMLElement>(`.${c}`)] as [string, HTMLElement | null])
      .filter((e): e is [string, HTMLElement] => !!e[1]);
  }

  private onScroll = () => {
    this.dispatchEvent(new Event("scroll"));
    if (!this.restoring) this.queueSave();
  };

  private onWindowScroll = () => {
    if (this.mode === "flow" && !this.restoring) this.queueSave();
  };

  private onInput = (e: Event) => {
    this.lastInput = performance.now();
    if (e.type === "pointerdown") this.pointerHeld = true;
    else if (e.type === "pointerup" || e.type === "pointercancel") this.pointerHeld = false;
  };

  private queueSave() {
    if (!this.scrollKey || !this.isConnected) return;
    const els: [string, Element | null][] = [["doc", document.scrollingElement], ...this.cols()];
    const user = this.pointerHeld || performance.now() - this.lastInput < 500;
    const pos: Record<string, number> = {};
    for (const [c, el] of els) {
      if (!el) continue;
      const top = el.scrollTop;
      const height = el.scrollHeight;
      const before = this.pos?.[c] ?? this.restored[c];
      // Content shrank and the browser pulled the position to the new end: not a place the user chose.
      const clamped = !user && before !== undefined && top < before && height < (this.heights[c] ?? 0)
        && Math.abs(top - (height - el.clientHeight)) <= 1;
      pos[c] = clamped ? before : top;
      this.heights[c] = height;
    }
    this.pos = pos;
    if (this.saveFrame) return;
    this.saveFrame = requestAnimationFrame(() => {
      this.saveFrame = 0;
      this.write(this.scrollKey);
    });
  }

  private write(key: string | undefined) {
    if (!key || !this.pos) return;
    stateFor(this).set(`columns:${key}`, { ...this.pos }, "session");
  }

  /**
   * Back to the stored positions of `key`, or the top. Re-applied every frame until positions and
   * content heights held still for a few frames (late images), at most 2 s; user input ends it.
   */
  private restore(key: string) {
    this.stopRestore?.();
    const stored = stateFor(this).get<Record<string, number>>(`columns:${key}`, "session");
    const pos: Record<string, number> = stored && typeof stored === "object" ? stored : {};
    this.restored = pos;
    const cols = this.cols();
    for (const [, el] of cols) el.style.overflowAnchor = "none";
    const until = performance.now() + 2000;
    let frame = 0;
    let still = 0;
    let lastHeights = "";
    const stop = () => {
      cancelAnimationFrame(frame);
      for (const [, el] of cols) el.style.overflowAnchor = "";
      for (const [c, el] of cols) this.heights[c] = el.scrollHeight;
      this.restoring = false;
      this.stopRestore = null;
      for (const ev of INPUTS) window.removeEventListener(ev, stop, true);
    };
    for (const ev of INPUTS) window.addEventListener(ev, stop, true);
    this.stopRestore = stop;
    this.restoring = true;
    const step = () => {
      let held = true;
      for (const [c, el] of cols) {
        const want = pos[c] ?? 0;
        if (Math.abs(el.scrollTop - want) > 1) el.scrollTop = want;
        if (Math.abs(el.scrollTop - want) > 1) held = false;
      }
      if (this.mode === "flow") {
        const doc = pos.doc ?? 0;
        if (Math.abs(window.scrollY - doc) > 1) window.scrollTo(0, doc);
        if (Math.abs(window.scrollY - doc) > 1) held = false;
      }
      const heights = cols.map(([, el]) => el.scrollHeight).join(",");
      still = held && heights === lastHeights ? still + 1 : 0;
      lastHeights = heights;
      if (still >= 8 || performance.now() > until) stop();
      else frame = requestAnimationFrame(step);
    };
    step();
  }

  // --- rendering ------------------------------------------------------------------------------

  render() {
    const s = this.slots;
    const pane = (col: string) => (this.paneCols.has(col) ? "pane" : "");
    const fit = (side: string) => `${this.collapsedSides.has(side) ? "fit" : ""} ${this.panelSides.has(side) ? "flush" : ""} ${pane(side)}`;
    const widths = {
      "--_bk-columns-sw": width(this.startWidth) ?? "var(--bk-columns-start-width, 360px)",
      "--_bk-columns-ew": width(this.endWidth) ?? "var(--bk-columns-end-width, 320px)",
    };
    const sc = this.scrolling;
    const region = (c: string, name: string) => sc.has(c)
      ? { tabindex: "0", label: name }
      : { tabindex: nothing, label: nothing };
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

declare global {
  interface HTMLElementTagNameMap { "bk-columns": BkColumns; }
}
