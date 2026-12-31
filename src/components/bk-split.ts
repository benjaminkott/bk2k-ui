import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { breakpointStep, isBreakpointStep, isWidthStep, widthStep, type WidthStep } from "../internal/resolve-length.js";
import { handleMenu, handleMenuStyles, openHandleMenu, type HandleAction } from "../internal/handle-menu.js";
// The handle menu loads its elements late. This element imports them: its menu is there at once.
import "./bk-menu-context.js";
import "./bk-menu-divider.js";
import "./bk-menu-item.js";
import { LocalizeController } from "../i18n.js";
import { deepActiveElement } from "../internal/anchor.js";
import { hasAutofocus } from "../internal/first-focus.js";
import { StateController } from "../internal/state.js";
import { base, grip } from "../internal/styles.js";
import "./bk-button.js";
import { mutationObserver, resizeObserver, lightDom } from "../internal/server.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/arrows-outward.js";
import "../icons/set/chevron-left.js";
import "../icons/set/dock-to-bottom.js";
import "../icons/set/dock-to-left.js";
import "../icons/set/dock-to-right.js";
import "../icons/set/dock-to-top.js";
import "../icons/set/grid.js";
import "../icons/set/horizontal-align-center.js";
import "../icons/set/restart-alt.js";
import "../icons/set/splitscreen-landscape.js";
import "../icons/set/splitscreen-portrait.js";
import "../icons/set/unfold-less.js";
import "../icons/set/unfold-more.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-split.js";
import "#bk/i18n/parts/de/components/bk-split.js";
import "#bk/i18n/parts/load/components/bk-split.js";
// end of texts

export type SplitOrientation = "horizontal" | "vertical" | "auto";

/** Detail of the `resize` and `change` events. */
export interface SplitEventDetail {
  /** Size of every pane as a fraction of the room the panes share (they add up to 1). */
  sizes: number[];
  /** `change` only: the pane that shows now, when `show` is set. */
  show?: SplitShow;
}

/** The pane a stacked split shows: the first (`list`) or the last (`detail`). */
export type SplitShow = "list" | "detail";

const SKIP = new Set(["TEMPLATE", "SCRIPT", "STYLE"]);
const ANIMATE_MS = 220;
/** A dragged divider within this many px of a snap point jumps to it. */
const SNAP_PX = 12;
const EASE = "cubic-bezier(0.2, 0, 0, 1)";
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const total = (list: number[], from = 0, to = list.length) => list.slice(from, to).reduce((a, b) => a + b, 0);
const even = (n: number) => Array<number>(n).fill(1 / n);
const clamp = (x: number, lo: number, hi: number) => Math.min(Math.max(x, lo), hi);
const same = (a: number[], b: number[]) => a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) < 1e-6);
/** A stored value that fits `n` panes. */
const valid = (v: unknown, n: number): v is number[] => Array.isArray(v) && v.length === n && v.every((x) => typeof x === "number");

/** Scales positive numbers so they add up to 1; empty when there is nothing to scale. */
function normalize(list: number[]): number[] {
  const sum = total(list);
  return sum > 0 && list.every((x) => Number.isFinite(x) && x >= 0) ? list.map((x) => x / sum) : [];
}

/**
 * Parses the `sizes` attribute: numbers separated by spaces or commas, each optionally with a
 * `%` or `fr` unit ("30 70", "30% 70%", "1fr 2fr", "0.25, 0.75"). Only the ratio counts.
 */
export function parseSizes(value: string | null): number[] {
  if (!value?.trim()) return [];
  const parts = value.trim().split(/[\s,]+/).map((p) => (/^\d*\.?\d+(%|fr)?$/.test(p) ? parseFloat(p) : NaN));
  return parts.some(Number.isNaN) ? [] : normalize(parts);
}

/**
 * Resizable panes: the children of `<bk-split>` are side by side (or stacked with
 * `orientation="vertical"`), with a draggable divider between each pair.
 *
 * ```html
 * <bk-split sizes="25 50 25" persist-key="editor-layout" stack-below="md">
 *   <aside data-min="xs" data-collapsible>Files</aside>
 *   <main data-min="30%">Editor</main>
 *   <section data-min="xs">Preview</section>
 * </bk-split>
 * ```
 *
 * - **Sizes** are fractions of the room the panes share. Set them with `sizes` (attribute: any
 *   numbers, `%` or `fr`; only the ratio counts) or the `sizes` property (an array). After the
 *   user resizes, `sizes` contains the current fractions (adding up to 1).
 * - **Minimum size** per pane: `data-min`, a step of the width scale (`2xs`, `xs`, `sm`, `md`, `lg`, `xl`: `--bk-width-*`)
 *   or a percent of the room (`"20%"`).
 *   Dragging only moves the border between the two neighbouring panes; all others keep their size.
 * - **Maximum size** per pane: `data-max`, a step of the width scale or a percent, like `data-min`.
 * - **Panes that keep their size** (`data-keep-size`): while the split grows or shrinks, the pane
 *   keeps its size in px and the other panes absorb the change (a sidebar or a terminal beside a
 *   conversation). With `persist-key` the split saves its size in px too, one for each direction.
 *   `data-size` (a step of the width scale) is the start size while no size is known.
 * - **Collapsible** panes (`data-collapsible`) snap to 0 when dragged below half their minimum;
 *   double-click or Enter on the divider restores them. A collapsed pane has `inert` and
 *   `data-collapsed` (a hook for your own styles).
 *   `toggle(pane)` does the same from a button (a side pane that a header button shows or hides).
 *   With `data-collapsible="toggle"` a collapsed pane at an end opens only through `toggle()`:
 *   its divider is hidden while the pane is closed, so nothing remains at the edge.
 * - **Snap points**: a dragged divider jumps to its start position (`sizes`) and to half and half
 *   when it is within 12px; hold Alt to place it freely.
 * - **Double-click** a divider to restore a collapsed neighbour, otherwise to reset all panes to
 *   `sizes` (animated unless the user prefers reduced motion).
 * - **Keyboard** (WAI-ARIA window splitter): dividers are focusable `role="separator"` with
 *   `aria-valuenow` (the size of the pane before them in percent) and `aria-controls` (that pane). ←/→ (↑/↓ when vertical) move by
 *   1%, with Shift by 10%. Home/End move to the minimum/maximum. Enter collapses or restores a
 *   collapsible neighbour. Escape cancels a drag.
 * - **Menu (no dragging needed).** A click or tap on a divider (no movement, one click: a double click still resets),
 *   or the ContextMenu key or Shift+F10 on a focused divider, opens a menu. It offers 25 %,
 *   50 % or 75 % of the room of the two panes for the pane before the divider, Collapse or Restore (when a pane
 *   beside it is collapsible), and Reset size. The component disables sizes that the minimums or maximums do not allow. The component saves the choice like a drag.
 * - `persist-key` saves the sizes in the app state (entry `split:<persist-key>`, see `<bk-app-state>`;
 *   localStorage by default). A change of the stored sizes from elsewhere applies at once.
 * - Below `stack-below` px of width the panes stack in one column without dividers.
 * - **One pane at a time (list and detail)**: with `show="list"` or `show="detail"`, the stacked split shows only
 *   the first pane (the list) or the last one (the detail) instead of all of them. A "Back" button above the
 *   detail shows the list: it sets `show="list"`, fires `change` (`detail.show`) and moves the focus to the list.
 *   The app sets `show="detail"` when the user opens an entry (and the focus moves to the detail). When the split is wide, both panes
 *   show and `show` changes nothing. With `persist-key`, the split saves `show` too.
 *   The shown pane fills the height of the split and scrolls inside, like the panes side by side: in a workspace
 *   of `<bk-shell-app>` it fills the screen. A split without a fixed height has the height of the pane.
 *
 *   ```html
 *   <bk-split stack-below="md" show="detail">
 *     <nav aria-label="Messages">…list…</nav>
 *     <article>…detail…</article>
 *   </bk-split>
 *   ```
 * - `orientation="auto"` puts the panes side by side or on top of each other, whichever leaves more
 *   area for the panes after the first while every pane keeps its minimum: a terminal beside a
 *   conversation in a wide pane, under it in a tall one. Set the minimums per direction with
 *   `data-min-inline` and `data-min-block` (steps of the width scale; `data-min` for both). The property `axis` shows the
 *   direction in use. The split sets the attribute `axis="vertical"` when the panes are on top of each other.
 * - Below the width of `float-below` (a step of the breakpoint scale) (side by side only) a collapsible pane at either end floats:
 *   it releases its room to its neighbour and is over the neighbour at the edge, like the aside of an app
 *   shell (a details column beside a conversation). It starts closed there and opens again as a
 *   column when the split is wide again, unless the app called `toggle()` for it: then it keeps that state, also when
 *   `toggle(pane, force)` changed nothing (`release(pane)` makes it follow the width again). An open floating pane closes on Escape and
 *   on a press in the rest of the split, like an overlay. If the focus was in it, the focus returns
 *   to the element that opened it with `toggle()`.
 *
 * Panes scroll (`overflow: auto`) and can shrink to 0 by default; style them as you like. A pane
 * that scrolls but contains nothing focusable needs `tabindex="0"` and a name (`role="region"`
 * `aria-label="…"`) so keyboard users can scroll it; it then shows the focus ring inside its edge.
 *
 * i18n keys: `resizePane` (divider name, `{index}` = number of the pane before it); override per
 * instance with `resize-label`. `splitBack` (name of the back button; `back-label` overrides it).
 *
 * @slot - The panes: two or more elements (assigned automatically, no `slot` attribute needed).
 * @csspart divider - Each divider (the focusable separator).
 * @csspart back - The back button above the detail pane of a stacked split with `show`.
 * @csspart back-row - The row that contains the back button.
 * @cssprop --bk-split-divider-size - Grab area of a divider, across it (default 8px; it overlaps the panes). The keyboard focus ring outlines it.
 * @cssprop --bk-split-divider-width - Thickness of the visible line (default 1px).
 * @cssprop --bk-split-divider-active-width - Thickness of the line while hovered, focused or dragged (default 3px).
 * @cssprop --bk-split-divider-color - Line colour (default --bk-line).
 * @cssprop --bk-split-divider-hover - Line colour while hovered, focused or dragged (default --bk-accent-solid).
 * @cssprop --bk-split-gap - Space between two panes; the line is in its middle (default 0, at least the line).
 * @cssprop --bk-split-stack-gap - Space between the panes when stacked below `stack-below` (default --bk-space-4).
 * @cssprop --bk-split-back-padding - Space above the back button of a stacked split with `show` (default --bk-space-2).
 * @cssprop --bk-split-back-padding-inline - Space before the icon of that button (default --bk-space-3). Give it the padding of the detail pane, so the icon is in line with the content of the pane.
 * @cssprop --bk-split-float-width - Width of a floating pane (default --bk-width-panel; at most the split minus --bk-split-float-gap).
 * @cssprop --bk-split-float-gap - Room a floating pane leaves free beside it (default --bk-space-8).
 * @cssprop --bk-split-float-bg - Background of a floating pane (default --bk-layer-overlay-bg).
 * @cssprop --bk-split-float-border - Border colour of a floating pane on its open side (default --bk-layer-overlay-border).
 * @cssprop --bk-split-float-shadow - Shadow of a floating pane (default --bk-layer-overlay-shadow).
 * @fires {CustomEvent<SplitEventDetail>} resize - While the user drags a divider (once per frame) or moves it by keyboard, and when the split
 *   starts or stops floating (a pane can close or open by itself then); `detail.sizes`.
 * @fires {CustomEvent<SplitEventDetail>} change - When the user finishes resizing, collapsing, restoring or resetting (`detail.sizes`), and when the back button shows the list (`detail.show`).
 *
 * @tag bk-split
 * @keyboard ←, → - On a divider: move it by 1% (with Shift: 10%); ↑ and ↓ in a vertical split. The arrows follow the writing direction.
 * @keyboard Home, End - On a divider: move it to the minimum or the maximum.
 * @keyboard Enter - On a divider: collapse or restore a collapsible neighbour.
 * @keyboard ContextMenu, Shift + F10 - On a divider: open the menu of sizes.
 * @keyboard Escape - Cancel a drag; close an open floating pane.
 * @a11y WAI-ARIA APG window splitter: each divider is a focusable `separator` with `aria-valuenow` (the size of the pane before it in percent) and `aria-controls`.
 */
export class BkSplit extends LitElement {
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, slotAssignment: "manual" };

  static properties = {
    orientation: { reflect: true, useDefault: true },
    sizes: { converter: { fromAttribute: parseSizes, toAttribute: (v: number[]) => v.join(" ") } },
    persistKey: { attribute: "persist-key" },
    stackBelow: { attribute: "stack-below" },
    floatBelow: { attribute: "float-below" },
    resizeLabel: { attribute: "resize-label" },
    show: { reflect: true },
    backLabel: { attribute: "back-label" },
    moves: { state: true },
  };

  /** `horizontal` (default: panes side by side), `vertical` (panes on top of each other) or `auto` (the one with more room). */
  declare orientation: SplitOrientation;
  /** Pane sizes as fractions. The attribute takes any ratio ("30 70", "1fr 2fr"). Missing: equal sizes. */
  declare sizes: number[];
  /** Saves the sizes in the app state (entry `split:<persist-key>`, see `<bk-app-state>`) and restores them. */
  declare persistKey: string | undefined;
  /** The panes stack in one column without dividers below this width, a step of the breakpoint scale: `sm`, `md`, `lg`, `xl` (`--bk-breakpoint-*`). */
  declare stackBelow: "sm" | "md" | "lg" | "xl" | undefined;
  /** A collapsible pane at an end floats over its neighbour below this width, a step of the breakpoint scale. */
  declare floatBelow: "sm" | "md" | "lg" | "xl" | undefined;
  /** Accessible name of the dividers; `{index}` is replaced with the number of the pane before it. */
  declare resizeLabel: string | undefined;
  /** In a stacked split: the pane to show, `list` (the first) or `detail` (the last). Unset: all panes. */
  declare show: SplitShow | undefined;
  /** Name of the back button (default: i18n `splitBack`). */
  declare backLabel: string | undefined;
  /** The entries of the divider menu, set when it opens. */
  private declare moves: HandleAction[];
  private menuName = "";
  /** Where the last press on a divider started: a click that moved is the end of a drag. */
  private pressAt = { x: 0, y: 0 };

  private i18n = new LocalizeController(this);
  /** Direction `auto` chose from the measured size. */
  private autoAxis: "horizontal" | "vertical" = "vertical";
  private panes: HTMLElement[] = [];
  /** Live sizes; written to the grid directly while dragging, without a Lit update. */
  private fr: number[] = [];
  /** Sizes a double-click resets to: the `sizes` the page set, else equal. */
  private defaults: number[] = [];
  /** Size a collapsed pane had before, to restore to. */
  private restore = new WeakMap<Element, number>();
  /** Panes the user opened or closed with `toggle()`: they keep that state when they start or stop floating. */
  private chosen = new WeakSet<Element>();
  /** The element that had the focus when `toggle()` opened a pane: it gets the focus back when the user dismisses the pane. */
  private openers = new WeakMap<Element, Element>();
  /** The px size of each `data-keep-size` pane, per direction, while it was open. */
  private kept = new Map<number, { horizontal?: number; vertical?: number }>();
  /** The direction the room was measured in last. */
  private measuredAxis: "horizontal" | "vertical" | "" = "";
  /** The panes that floated last, to open them again when the split gets wide. */
  private lastFloats = new Set<number>();
  /** Panes this element made inert (so a page's own `inert` stays untouched). */
  private inerted = new WeakSet<Element>();
  /** Main-axis px the panes share and the px of one divider track, from the ResizeObserver. */
  private room = 0;
  private track = 0;
  private width = 0;
  private dragging = false;
  /** The grid is under the ResizeObserver. */
  private observed = false;
  private ownSizes = false;
  /** The sizes the page gave, kept apart from the read-back `sizes`: panes that come later still get them. */
  private authored: number[] = [];
  private loaded = false;
  /** The sizes in the app state; the component applies sizes stored from elsewhere like a new `sizes`. */
  private stored = new StateController<number[]>(this, () => this.persistKey && `split:${this.persistKey}`, {
    onChange: (v) => {
      if (!this.loaded) return;
      // Removed: back to the sizes of the markup. Applied like the user's own change, so the markup sizes stay the defaults.
      const next = v === undefined ? this.defaults : valid(v, this.panes.length) ? normalize(v) : null;
      if (!next?.length || same(next, this.fr)) return;
      this.fr = this.fit(next);
      this.ownSizes = true;
      this.sizes = [...this.fr];
    },
  });

  /** The `show` value that the markup sets: the split goes back to it when the stored entry goes away. */
  private authoredShow?: SplitShow;
  private showSeen = false;
  private storedShow = new StateController<SplitShow>(this, () => this.persistKey && `split:${this.persistKey}:show`, {
    onChange: (v) => {
      this.authoredShow ??= this.show;
      this.show = v === "list" || v === "detail" ? v : this.authoredShow;
    },
  });

  /** The px sizes of the `data-keep-size` panes in the app state (entry `split:<persist-key>:px`). */
  private storedPx = new StateController<Record<string, (number | null)[]>>(this, () => this.persistKey && `split:${this.persistKey}:px`);

  private mutations = mutationObserver((records) => {
    if (records.some((r) => r.type === "childList" || (r.target as Element).parentElement === this)) this.requestUpdate();
  });

  private sizer = resizeObserver(([entry]) => {
    const box = entry.contentRect;
    this.width = box.width;
    this.readScale();
    this.updateAxis(box.width, box.height);
    this.updateStacked();
    this.updateFloating();
    if (this.stacked) return;
    const divider = this.renderRoot.querySelector<HTMLElement>(".divider");
    const vertical = this.axis === "vertical";
    this.track = divider ? (vertical ? divider.offsetHeight : divider.offsetWidth) : 0;
    const before = this.room;
    this.room = Math.max(0, (vertical ? box.height : box.width) - this.track * (this.panes.length - 1));
    // Panes that keep their size take their px back: across a resize, or once the room of a direction is first known.
    const kept = this.room > 0 ? this.keepSizes(this.fr, this.measuredAxis === this.axis ? before : 0) : this.fr;
    this.measuredAxis = this.axis;
    const fitted = this.fit(kept);
    if (!same(fitted, this.fr)) {
      this.fr = fitted;
      this.applyTemplate();
    }
    this.syncDividers();
  });

  constructor() {
    super();
    this.orientation = "horizontal";
    this.sizes = [];
    this.moves = [];
  }

  connectedCallback() {
    super.connectedCallback();
    this.mutations.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-min", "data-max", "data-collapsible", "data-keep-size", "data-size"] });
    this.addEventListener("pointerdown", this.onPress);
    this.addEventListener("keydown", this.onEscape);
    if (this.hasUpdated) this.observeGrid();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.mutations.disconnect();
    this.sizer.disconnect();
    this.removeEventListener("pointerdown", this.onPress);
    this.removeEventListener("keydown", this.onEscape);
  }

  /** The floating pane that is open, if any. */
  private openFloat() {
    for (const k of this.floats()) if (this.fr[k] > 0) return this.panes[k];
    return null;
  }

  /** A press in the rest of the split closes an open floating pane. */
  private onPress = (e: PointerEvent) => {
    const pane = this.openFloat();
    if (pane && !e.composedPath().includes(pane)) this.dismiss(pane);
  };

  /** Escape closes an open floating pane, unless something inside handled it (a menu, a dialog). */
  private onEscape = (e: KeyboardEvent) => {
    if (e.key !== "Escape" || e.defaultPrevented || this.dragging) return;
    const pane = this.openFloat();
    if (pane) this.dismiss(pane);
  };

  private dismiss(pane: HTMLElement) {
    const had = pane.contains(deepActiveElement());
    this.toggle(pane, false);
    const opener = this.openers.get(pane) as HTMLElement | undefined;
    if (had && opener?.isConnected) opener.focus();
  }

  static styles = [base, grip, handleMenuStyles, css`
    :host {
      display: block; min-width: 0; min-height: 0;
      --_bk-split-line: var(--bk-split-divider-width, var(--bk-border-width));
      --_bk-split-track: max(var(--bk-split-gap, 0px), var(--_bk-split-line));
      --_bk-split-grab: var(--bk-split-divider-size, 8px);
    }
    .grid {
      display: grid; inline-size: 100%; block-size: 100%;
      grid-template-columns: var(--_bk-split-tpl, auto); grid-template-rows: minmax(0, 1fr);
    }
    :host([axis="vertical"]) .grid { grid-template-columns: minmax(0, 1fr); grid-template-rows: var(--_bk-split-tpl, auto); }
    ::slotted(*) { min-width: 0; min-height: 0; overflow: auto; }
    /* A collapsed pane's padding would still poke out of its 0 track: hide it once the track has closed. */
    ::slotted([data-collapsed]) { visibility: hidden; transition: visibility 0s ${ANIMATE_MS}ms; }
    /* One pane at a time: a stacked split with \`show\` leaves the other panes out. */
    ::slotted([data-unshown]) { display: none !important; }
    .back { display: none; }
    :host([stacked][show="detail"]) .back { display: flex; justify-content: flex-start; padding-block-start: var(--bk-split-back-padding, var(--bk-space-2)); padding-inline: var(--bk-split-back-padding-inline, var(--bk-space-3)); }
    ::slotted(:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    :host([resizing]) { cursor: col-resize; user-select: none; -webkit-user-select: none; }
    :host([resizing][axis="vertical"]) { cursor: row-resize; }
    :host([resizing]) ::slotted(*) { pointer-events: none; }

    /* Over the sticky parts of the panes (the header of a pane or a table), which touch the line. */
    .divider { position: relative; z-index: 4; cursor: col-resize; touch-action: none; outline: none; --_bk-grip-color: var(--bk-split-divider-hover, var(--bk-accent-solid)); }
    :host([axis="vertical"]) .divider { cursor: row-resize; }
    /* Grab area: wider than the line and the track, overlapping the panes a little. */
    .divider::before {
      content: ""; position: absolute; inset-block: 0; left: 50%; width: max(var(--_bk-split-grab), 100%); translate: -50% 0;
      border-radius: var(--bk-radius-sm);
    }
    /* The visible line. */
    .divider::after {
      content: ""; position: absolute; inset-block: 0; left: 50%; width: var(--_bk-split-line); translate: -50% 0;
      background: var(--bk-split-divider-color, var(--bk-line));
      transition: background-color var(--bk-duration-fast) var(--bk-ease), width var(--bk-duration-fast) var(--bk-ease);
    }
    :host([axis="vertical"]) .divider::before { inset-block: auto; inset-inline: 0; top: 50%; left: 0; width: auto; height: max(var(--_bk-split-grab), 100%); translate: 0 -50%; }
    :host([axis="vertical"]) .divider::after { inset-block: auto; inset-inline: 0; top: 50%; left: 0; width: auto; height: var(--_bk-split-line); translate: 0 -50%; }
    /* Hover lights up after a short delay, so moving the pointer across does not flicker. */
    @media (hover: hover) {
      .divider:hover::after { transition-delay: 150ms; background: var(--bk-split-divider-hover, var(--bk-accent-solid)); width: var(--bk-split-divider-active-width, 3px); }
      :host([axis="vertical"]) .divider:hover::after { width: auto; height: var(--bk-split-divider-active-width, 3px); }
    }
    .divider:focus-visible::after, .divider.active::after {
      background: var(--bk-split-divider-hover, var(--bk-accent-solid)); width: var(--bk-split-divider-active-width, 3px);
    }
    :host([axis="vertical"]) .divider:focus-visible::after,
    :host([axis="vertical"]) .divider.active::after { width: auto; height: var(--bk-split-divider-active-width, 3px); }

    .grid { position: relative; }
    /* A floating pane lies over its neighbour at the edge, on the overlay layer. */
    ::slotted([data-floating]) {
      position: absolute; inset-block: 0; z-index: 5;
      inline-size: min(var(--bk-split-float-width, var(--bk-width-panel)), 100% - var(--bk-split-float-gap, var(--bk-space-8)));
      background: var(--bk-split-float-bg, var(--bk-layer-overlay-bg));
      box-shadow: var(--bk-split-float-shadow, var(--bk-layer-overlay-shadow));
    }
    ::slotted([data-floating="end"]) { inset-inline-end: 0; border-inline-start: var(--bk-border-width) solid var(--bk-split-float-border, var(--bk-layer-overlay-border)); }
    ::slotted([data-floating="start"]) { inset-inline-start: 0; border-inline-end: var(--bk-border-width) solid var(--bk-split-float-border, var(--bk-layer-overlay-border)); }
    /* Closed, it has no track to shrink into: it goes away entirely, whatever display the app gives the pane. */
    ::slotted([data-floating][data-collapsed]) { display: none !important; }
    /* It stays in the grid: without it, the panes after it would move into its track. */
    .divider[hidden] { display: block !important; visibility: hidden; }

    :host([stacked]) .grid {
      grid-template-columns: minmax(0, 1fr); grid-template-rows: none; grid-auto-rows: auto; block-size: auto;
      gap: var(--bk-split-stack-gap, var(--bk-space-4));
    }
    :host([stacked]) .divider { display: none; }
    /* One pane at a time: the shown pane fills the block size of the split, like the panes side by side, and scrolls
       inside. In a split without a fixed height the 1fr row takes the height of its content. */
    :host([stacked]:is([show="list"], [show="detail"])) .grid { block-size: 100%; grid-template-rows: minmax(0, 1fr); }
    :host([stacked][show="detail"]) .grid { grid-template-rows: auto minmax(0, 1fr); }

    @media (prefers-reduced-motion: reduce) {
      .divider::after, ::slotted([data-collapsed]) { transition: none; }
    }
    @media (forced-colors: active) {
      .divider::after { background: CanvasText; }
      .divider:hover::after, .divider:focus-visible::after, .divider.active::after { background: Highlight; }
    }
  `];

  /** The direction the panes run in: `orientation`, or with `auto` the one that has more room. */
  get axis(): "horizontal" | "vertical" {
    return this.orientation === "auto" ? this.autoAxis : this.orientation === "vertical" ? "vertical" : "horizontal";
  }

  /**
   * A size of a pane: a step of the width scale in px, or a percent as a fraction of the room. `undefined` for no value.
   * A component in a pane (a collapsed `bk-panel`) can set the property `splitMin` (px): the split reads it before `data-min`.
   */
  private paneSize(raw: string | undefined): { px: number } | { frac: number } | undefined {
    const v = raw?.trim();
    if (!v) return undefined;
    if (v.endsWith("%")) {
      const n = parseFloat(v);
      return Number.isFinite(n) && n > 0 ? { frac: Math.min(n / 100, 1) } : undefined;
    }
    if (!isWidthStep(v)) return undefined;
    // Before the first size, a length has no use: the observer reads it with the size.
    if (!this.width) return { px: 0 };
    this.stepPx[v] ??= widthStep(this, v);
    return { px: this.stepPx[v] };
  }

  /** The minimum of pane i across a direction: `splitMin`, data-min-inline / data-min-block, else data-min. */
  private paneMin(i: number, axis: "horizontal" | "vertical") {
    const pane = this.panes[i] as (HTMLElement & { splitMin?: number }) | undefined;
    if (pane?.splitMin) return { px: pane.splitMin };
    const d = pane?.dataset;
    return this.paneSize((axis === "vertical" ? d?.minBlock : d?.minInline) ?? d?.min);
  }

  /** Minimum of pane i in px across a direction (a percent counts as 0 here). */
  private minPx(i: number, axis: "horizontal" | "vertical") {
    const min = this.paneMin(i, axis);
    return min && "px" in min ? min.px : 0;
  }

  /** `stack-below` and `float-below` in px, resolved from the tokens of the breakpoint scale. */
  private stackPx = 0;
  private floatPx = 0;

  /** The steps of the width scale in px, read once for each resize (a drag reads the minimums often). */
  private stepPx: Partial<Record<WidthStep, number>> = {};

  private readScale() {
    this.stepPx = {};
    this.stackPx = isBreakpointStep(this.stackBelow) ? breakpointStep(this, this.stackBelow) : 0;
    this.floatPx = isBreakpointStep(this.floatBelow) ? breakpointStep(this, this.floatBelow) : 0;
  }

  /** With `auto`: side by side when the panes after the first get more area that way, else on top of each other. */
  private updateAxis(width: number, height: number) {
    if (this.orientation !== "auto" || !width || !height) return this.reflectAxis();
    const rest = (axis: "horizontal" | "vertical") => this.panes.slice(1).reduce((sum, _, j) => sum + this.minPx(j + 1, axis), 0);
    const beside = width - this.minPx(0, "horizontal");
    const below = height - this.minPx(0, "vertical");
    const fitsBeside = this.panes.length > 1 && beside >= rest("horizontal");
    const fitsBelow = below >= rest("vertical");
    const next = fitsBeside && (!fitsBelow || beside * height > width * below) ? "horizontal" : "vertical";
    if (next === this.autoAxis) return this.reflectAxis();
    this.autoAxis = next;
    this.reflectAxis();
    this.applyTemplate();
    this.requestUpdate();
  }

  private reflectAxis() {
    // Only the vertical axis shows as an attribute: a fresh split has no attributes that the app did not write.
    const want = this.axis === "vertical" ? "vertical" : null;
    if (this.getAttribute("axis") === want) return;
    if (want) this.setAttribute("axis", want);
    else this.removeAttribute("axis");
  }

  /** True while the panes are stacked because the element is narrower than `stack-below`. */
  get stacked() {
    return this.hasAttribute("stacked");
  }

  protected willUpdate(changed: PropertyValues<this>) {
    super.willUpdate(changed);
    this.panes = [...(lightDom(this)?.children ?? [])].filter((el): el is HTMLElement => el instanceof HTMLElement && !SKIP.has(el.tagName));
    const n = this.panes.length;
    const countChanged = n !== this.fr.length;
    const own = this.ownSizes;
    this.ownSizes = false;
    if (changed.has("sizes") && !own) this.authored = [...(this.sizes ?? [])];
    if (!countChanged && !changed.has("persistKey") && (!changed.has("sizes") || own)) return;
    const given = this.authored.length === n ? normalize(this.authored) : [];
    if (!own || countChanged) this.defaults = given.length ? given : even(n);
    let next = given.length ? given : even(n);
    if (this.persistKey && (!this.loaded || countChanged || changed.has("persistKey"))) next = this.load(n) ?? next;
    this.loaded = true;
    // A pane that comes while the split floats starts closed too, as if it was there when the floating started.
    if (this.floating) {
      this.closeFloats(next);
      this.lastFloats = this.floats();
    }
    // A pane that keeps its size and comes after the first measure takes its px now: no resize follows to do it.
    this.fr = this.fit(this.room > 0 ? this.keepSizes(next, 0) : next);
    // `sizes` always reads back what is shown (for example restored from storage); set here, no extra update.
    if (!same(this.sizes ?? [], this.fr)) this.sizes = [...this.fr];
  }

  protected updated(changed: PropertyValues<this>) {
    super.updated(changed);
    const slots = this.renderRoot.querySelectorAll<HTMLSlotElement>("slot");
    this.panes.forEach((pane, i) => slots[i]?.assign(pane));
    this.syncFloating();
    this.applyTemplate();
    this.syncDividers();
    this.syncInert();
    if ((changed.has("stackBelow") || changed.has("floatBelow")) && this.width) this.readScale();
    if (changed.has("stackBelow")) this.updateStacked();
    if (changed.has("show")) this.onShow(changed.get("show") as SplitShow | undefined);
    if (changed.has("orientation")) this.reflectAxis();
    if (changed.has("floatBelow") || changed.has("orientation")) this.updateFloating();
    if (!changed.has("orientation") && this.observed) return;
    this.observeGrid();
  }

  private observeGrid() {
    const grid = this.grid;
    if (!grid) return;
    this.sizer.disconnect();
    this.sizer.observe(grid);
    this.observed = true;
  }

  private get grid() {
    return this.renderRoot.querySelector<HTMLElement>(".grid");
  }

  /** `show` changed: keep it in the app state and move focus to the pane that shows now (stacked only). */
  private onShow(before: SplitShow | undefined) {
    // The first value is the markup's: only later changes are the user's, and the split keeps them.
    if (this.showSeen && this.show) this.storedShow.set(this.show);
    this.showSeen = true;
    if (!this.stacked || !this.show || !before || before === this.show) return;
    const pane = this.panes[this.show === "detail" ? this.panes.length - 1 : 0];
    if (!pane) return;
    const target = [...pane.querySelectorAll<HTMLElement>("*")].find((el) => hasAutofocus(el) || el.matches("h1, h2, h3, [role='heading']")) ?? pane;
    target.focus();
    // A heading and the pane take no focus on their own. A field does: a tab index would take it out of the tab order.
    if (target.matches(":focus-within") || target.hasAttribute("tabindex")) return;
    target.tabIndex = -1;
    target.focus();
  }

  private onBack = () => {
    this.show = "list";
    this.updateComplete.then(() => emitDetail<SplitEventDetail>(this, "change", { sizes: [...this.fr], show: "list" }));
  };

  private updateStacked() {
    const stacked = this.stackPx > 0 && this.width > 0 && this.width < this.stackPx;
    if (stacked === this.stacked) return;
    this.toggleAttribute("stacked", stacked);
    this.syncInert();
    this.requestUpdate();
  }

  // --- sizes --------------------------------------------------------------------------------

  /** Minimum size of pane i as a fraction of the room (px need the room measured first). */
  private minOf(i: number) {
    const min = this.paneMin(i, this.axis);
    if (!min) return 0;
    if ("frac" in min) return min.frac;
    return this.room > 0 && min.px > 0 ? Math.min(min.px / this.room, 1) : 0;
  }

  /** Maximum size of pane i as a fraction of the room: data-max, a step of the width scale or a percent (none: 1). */
  private maxOf(i: number) {
    const max = this.paneSize(this.panes[i]?.dataset.max);
    if (!max) return 1;
    if ("frac" in max) return max.frac;
    return this.room > 0 && max.px > 0 ? Math.min(max.px / this.room, 1) : 1;
  }

  private collapsible(i: number) {
    return !!this.panes[i]?.hasAttribute("data-collapsible");
  }

  /** A collapsible pane that opens only through `toggle()`: no divider while it is closed. */
  private toggleOnly(i: number) {
    return this.panes[i]?.getAttribute("data-collapsible") === "toggle";
  }

  private keepsSize(i: number) {
    return !!this.panes[i]?.hasAttribute("data-keep-size");
  }

  /** The px a `data-keep-size` pane had in the current direction: measured here, else from the app state. */
  private keptPx(i: number) {
    const axis = this.axis;
    const size = this.paneSize(this.panes[i]?.dataset.size);
    const start = size && "px" in size ? size.px : 0;
    return this.kept.get(i)?.[axis] ?? this.storedPx.value?.[axis]?.[i] ?? (start > 0 ? start : undefined);
  }

  /** Remembers the px of the open `data-keep-size` panes in the current direction. */
  private rememberSizes(save = false) {
    if (this.room <= 0) return;
    const axis = this.axis;
    this.fr.forEach((f, i) => {
      if (!this.keepsSize(i) || f <= 0) return;
      this.kept.set(i, { ...this.kept.get(i), [axis]: Math.round(f * this.room) });
    });
    if (!save || !this.persistKey || ![...this.fr.keys()].some((i) => this.keepsSize(i))) return;
    const out: Record<string, (number | null)[]> = { ...this.storedPx.value };
    for (const a of ["horizontal", "vertical"] as const) {
      const list = this.panes.map((_, i) => this.kept.get(i)?.[a] ?? this.storedPx.value?.[a]?.[i] ?? null);
      if (list.some((x) => x !== null)) out[a] = list;
    }
    this.storedPx.set(out);
  }

  /**
   * The open `data-keep-size` panes keep their px: from the room `from` to the current one, or (from 0) the px they had
   * in this direction. The other panes share the rest in their ratio.
   */
  private keepSizes(list: number[], from: number) {
    const keep = list.map((_, i) => i).filter((i) => this.keepsSize(i) && list[i] > 0);
    if (!keep.length) return list;
    const out = [...list];
    let kept = 0;
    for (const i of keep) {
      const px = from > 0 ? list[i] * from : this.keptPx(i);
      if (px === undefined) continue;
      out[i] = Math.min(1, px / this.room);
      kept += out[i] - list[i];
    }
    if (kept === 0) return list;
    const others = out.map((_, j) => j).filter((j) => !keep.includes(j) && out[j] > 0);
    const sum = total(others.map((j) => out[j]));
    if (sum <= 0) return list;
    const rest = sum - kept;
    if (rest <= 0) return list;
    for (const j of others) out[j] = (out[j] / sum) * rest;
    return out;
  }

  /** Raises panes below their minimum, taking the room from the panes with the most to spare; lowers panes above their maximum. */
  private fit(list: number[]) {
    const out = [...list];
    const mins = out.map((x, i) => (x > 0 || !this.collapsible(i) ? this.minOf(i) : 0));
    if (total(mins) >= 1) return out;
    out.forEach((x, i) => {
      const extra = x - Math.max(this.maxOf(i), mins[i]);
      if (extra <= 1e-9) return;
      const takers = out.map((_, j) => j).filter((j) => j !== i && out[j] > 0 && out[j] < this.maxOf(j));
      if (!takers.length) return;
      out[i] -= extra;
      takers.forEach((j) => { out[j] += extra / takers.length; });
    });
    out.forEach((x, i) => {
      let need = mins[i] - x;
      if (need <= 1e-9) return;
      out[i] = mins[i];
      const donors = out.map((_, j) => j).filter((j) => j !== i).sort((a, b) => out[b] - mins[b] - (out[a] - mins[a]));
      for (const j of donors) {
        const take = Math.min(need, Math.max(0, out[j] - mins[j]));
        out[j] -= take;
        need -= take;
        if (need <= 1e-9) break;
      }
    });
    return out;
  }

  /** The bounds of the border after pane i, as the size of pane i: [min, max] within the pair. */
  private pairBounds(i: number) {
    const pair = this.fr[i] + this.fr[i + 1];
    let a = this.minOf(i);
    let b = this.minOf(i + 1);
    if (a + b > pair) [a, b] = [(a * pair) / (a + b || 1), (b * pair) / (a + b || 1)];
    const lo = Math.max(a, pair - this.maxOf(i + 1));
    const hi = Math.min(pair - b, this.maxOf(i));
    return { pair, lo: Math.min(lo, hi), hi: Math.max(lo, hi), minA: a, minB: b };
  }

  /** Puts the border after pane i so pane i gets `size` (clamped); the other panes keep theirs. */
  private setBorder(i: number, size: number, snap: boolean, magnet = false) {
    const { pair, lo, hi, minA, minB } = this.pairBounds(i);
    if (magnet) size = this.magnet(i, size, pair);
    let left = clamp(size, lo, hi);
    if (snap && this.collapsible(i) && size < minA / 2) left = 0;
    if (snap && this.collapsible(i + 1) && pair - size < minB / 2) left = pair;
    const next = [...this.fr];
    next[i] = left;
    next[i + 1] = pair - left;
    this.fr = next;
  }

  /**
   * Snap points of a dragged divider: where the pair started out (the `sizes` of the markup) and
   * half and half. Near one (SNAP_PX), the border jumps to it.
   */
  private magnet(i: number, size: number, pair: number) {
    if (!this.room) return size;
    const [a, b] = [this.defaults[i] ?? 0, this.defaults[i + 1] ?? 0];
    const points = [pair / 2, a + b > 0 ? (pair * a) / (a + b) : pair / 2];
    const reach = SNAP_PX / this.room;
    const hit = points.find((p) => Math.abs(p - size) <= reach);
    return hit ?? size;
  }

  private template(fr: number[], track = "var(--_bk-split-track)") {
    const floats = this.floats();
    // A floating pane is not in the grid, so it has no track. The divider beside it keeps an empty one.
    return fr.map((f, i) => (floats.has(i) ? "" : `minmax(0, ${(f * 100).toFixed(4)}fr)`)
      + (i < fr.length - 1 ? ` ${floats.has(i) || floats.has(i + 1) ? "0px" : track} ` : "")).join("");
  }

  /** True while a collapsible end pane floats because the element is narrower than `float-below`. */
  get floating() {
    return this.hasAttribute("floating");
  }

  /** Indexes of the panes that float: collapsible panes at either end, while floating. */
  private floats() {
    const n = this.panes.length;
    const out = new Set<number>();
    if (!this.floating || n < 2) return out;
    if (this.collapsible(0)) out.add(0);
    if (this.collapsible(n - 1)) out.add(n - 1);
    return out;
  }

  private updateFloating() {
    const floating = this.floatPx > 0 && this.axis !== "vertical" && !this.stacked && this.width > 0 && this.width < this.floatPx;
    if (floating === this.floating) return;
    this.toggleAttribute("floating", floating);
    // A pane nobody opened or closed starts closed when it floats, and open again as a column.
    if (floating) this.closeFloats(this.fr);
    else this.lastFloats.forEach((k) => {
      const pane = this.panes[k];
      if (!pane || this.chosen.has(pane) || this.fr[k] !== 0) return;
      const other = k > 0 ? k - 1 : k + 1;
      const back = Math.min(this.openSize(k), this.fr[other]);
      this.fr[k] = back;
      this.fr[other] -= back;
    });
    this.lastFloats = floating ? this.floats() : new Set();
    this.syncFloating();
    this.syncInert();
    this.applyTemplate();
    this.requestUpdate();
    // Starting or stopping to float changes the layout even when no size changes.
    this.emitResize();
  }

  /** Closes the floating panes nobody opened or closed with `toggle()` in `list`, into their neighbour. */
  private closeFloats(list: number[]) {
    this.floats().forEach((k) => {
      const pane = this.panes[k];
      if (!pane || this.chosen.has(pane) || !(list[k] > 0)) return;
      const other = k > 0 ? k - 1 : k + 1;
      this.restore.set(pane, list[k]);
      list[other] += list[k];
      list[k] = 0;
    });
  }

  /** Marks floating panes (`data-floating="start|end"`) for their styles. */
  private syncFloating() {
    const floats = this.floats();
    const last = this.panes.length - 1;
    this.panes.forEach((pane, i) => {
      const want = floats.has(i) ? (i === 0 && last > 0 ? "start" : "end") : null;
      if (pane.getAttribute("data-floating") === want) return;
      if (want) pane.setAttribute("data-floating", want);
      else pane.removeAttribute("data-floating");
    });
  }

  /** The only per-frame DOM write: the grid tracks as a custom property on the inner grid. */
  private applyTemplate() {
    this.grid?.style.setProperty("--_bk-split-tpl", this.template(this.fr));
  }

  /** Moves to `next` with a short track animation (none with reduced motion). */
  private animateTo(next: number[]) {
    const from = this.template(this.fr, `${this.track}px`);
    this.fr = next;
    this.applyTemplate();
    const grid = this.grid;
    // Not measured yet (state applied before the first layout): no animation to show.
    if (!grid || calm() || this.stacked || !this.room) return;
    const prop = this.axis === "vertical" ? "gridTemplateRows" : "gridTemplateColumns";
    grid.animate({ [prop]: [from, this.template(next, `${this.track}px`)] }, { duration: ANIMATE_MS, easing: EASE });
  }

  /** The split hides divider i beside a floating pane and beside a closed pane that opens only through `toggle()`. */
  private dividerHidden(i: number, floats = this.floats()) {
    if (floats.has(i) || floats.has(i + 1)) return true;
    return (this.toggleOnly(i) && this.fr[i] === 0) || (this.toggleOnly(i + 1) && this.fr[i + 1] === 0);
  }

  private syncDividers() {
    const floats = this.floats();
    this.renderRoot.querySelectorAll<HTMLElement>(".divider").forEach((d, i) => {
      if (i >= this.fr.length - 1) return;
      const hidden = this.dividerHidden(i, floats);
      if (d.hidden !== hidden) d.hidden = hidden;
      const { lo, hi } = this.pairBounds(i);
      const pct = (x: number) => String(Math.round(x * 100));
      d.ariaControlsElements = this.panes[i] ? [this.panes[i]] : null;
      d.setAttribute("aria-valuenow", pct(this.fr[i]));
      d.setAttribute("aria-valuemin", pct(this.collapsible(i) ? 0 : lo));
      d.setAttribute("aria-valuemax", pct(this.collapsible(i + 1) ? this.fr[i] + this.fr[i + 1] : hi));
    });
  }

  /** Collapsed panes (size 0) are inert and marked data-collapsed, so focus and screen readers skip them; all show when stacked. */
  private syncInert() {
    const stacked = this.stacked;
    const shown = this.show === "detail" ? this.panes.length - 1 : this.show === "list" ? 0 : -1;
    this.panes.forEach((pane, i) => {
      const unshown = stacked && shown >= 0 && this.panes.length > 1 && i !== shown;
      if (unshown !== pane.hasAttribute("data-unshown")) pane.toggleAttribute("data-unshown", unshown);
      const hide = (!stacked && this.fr[i] === 0) || unshown;
      const collapsed = !stacked && this.fr[i] === 0;
      if (collapsed !== pane.hasAttribute("data-collapsed")) pane.toggleAttribute("data-collapsed", collapsed);
      if (hide && !pane.inert) {
        pane.inert = true;
        this.inerted.add(pane);
      } else if (!hide && this.inerted.has(pane)) {
        pane.inert = false;
        this.inerted.delete(pane);
      }
    });
  }

  /** Stored sizes for `n` panes, if there are any. */
  private load(n: number): number[] | null {
    const raw = this.stored.value;
    if (!valid(raw, n)) return null;
    const list = normalize(raw);
    return list.length ? list : null;
  }

  private save() {
    this.stored.set(this.fr.map((x) => Math.round(x * 1e5) / 1e5));
  }

  private emitResize() {
    emitDetail<SplitEventDetail>(this, "resize", { sizes: [...this.fr] });
  }

  /** Ends a user change: remember collapsed sizes, persist, reflect into `sizes`, fire `change`. */
  private commit(before: number[]) {
    this.panes.forEach((pane, i) => {
      if (before[i] > 0 && this.fr[i] === 0) this.restore.set(pane, before[i]);
    });
    this.syncInert();
    this.syncDividers();
    this.rememberSizes(true);
    this.save();
    this.ownSizes = true;
    this.sizes = [...this.fr];
    emitDetail<SplitEventDetail>(this, "change", { sizes: [...this.fr] });
  }

  // --- interaction --------------------------------------------------------------------------

  private onPointerDown(e: PointerEvent) {
    if (e.button !== 0 || this.dragging || this.stacked) return;
    const handle = e.currentTarget as HTMLElement;
    const i = Number(handle.dataset.index);
    e.preventDefault(); // no text selection, no focus ring for a mouse drag
    this.pressAt = { x: e.clientX, y: e.clientY };
    const vertical = this.axis === "vertical";
    const rtl = !vertical && this.matches(":dir(rtl)");
    // One layout read per drag; every pointermove after that is arithmetic.
    const box = this.grid!.getBoundingClientRect();
    this.track = vertical ? handle.offsetHeight : handle.offsetWidth;
    this.room = Math.max(1, (vertical ? box.height : box.width) - this.track * (this.panes.length - 1));
    const offsetOf = (ev: PointerEvent) => (vertical ? ev.clientY - box.top : rtl ? box.right - ev.clientX : ev.clientX - box.left);
    const before = [...this.fr];
    const start = total(before, 0, i);
    const centre = (start + before[i]) * this.room + i * this.track + this.track / 2;
    const grab = offsetOf(e) - centre;

    let captured = true;
    try {
      handle.setPointerCapture(e.pointerId);
    } catch {
      captured = false; // synthetic pointer (tests): follow it on the window instead
    }
    const target: EventTarget = captured ? handle : window;
    this.dragging = true;
    this.toggleAttribute("resizing", true);
    handle.classList.add("active");

    let pending: number | null = null;
    let free = false; // Alt held: no snap points
    let frame = 0;
    let cancelled = false;
    const flush = () => {
      frame = 0;
      if (pending === null || cancelled) return;
      this.setBorder(i, pending, true, !free);
      pending = null;
      this.applyTemplate();
      this.syncDividers();
      this.syncInert();
      this.emitResize();
    };
    const move = (ev: Event) => {
      const pe = ev as PointerEvent;
      if (pe.pointerId !== e.pointerId) return;
      pending = (offsetOf(pe) - grab - i * this.track - this.track / 2) / this.room - start;
      free = pe.altKey;
      if (!frame) frame = requestAnimationFrame(flush);
    };
    const end = () => {
      if (!this.dragging) return;
      target.removeEventListener("pointermove", move);
      target.removeEventListener("pointerup", end);
      target.removeEventListener("pointercancel", end);
      handle.removeEventListener("lostpointercapture", end);
      window.removeEventListener("keydown", key, true);
      if (frame) cancelAnimationFrame(frame);
      if (!cancelled) flush();
      this.dragging = false;
      this.toggleAttribute("resizing", false);
      handle.classList.remove("active");
      if (!cancelled && !same(before, this.fr)) this.commit(before);
    };
    const key = (ev: KeyboardEvent) => {
      if (ev.key !== "Escape") return;
      ev.preventDefault();
      ev.stopPropagation();
      cancelled = true;
      this.fr = before;
      this.applyTemplate();
      this.syncDividers();
      this.syncInert();
      this.emitResize();
      end(); // lostpointercapture would only follow with the next pointer event
      if (captured && handle.hasPointerCapture(e.pointerId)) handle.releasePointerCapture(e.pointerId);
    };
    target.addEventListener("pointermove", move, { passive: true });
    target.addEventListener("pointerup", end, { passive: true });
    target.addEventListener("pointercancel", end, { passive: true });
    if (captured) handle.addEventListener("lostpointercapture", end, { once: true });
    window.addEventListener("keydown", key, true);
  }

  private onKeydown(e: KeyboardEvent) {
    if (this.dragging) return;
    const i = Number((e.currentTarget as HTMLElement).dataset.index);
    const vertical = this.axis === "vertical";
    const rtl = !vertical && this.matches(":dir(rtl)");
    const dec = vertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
    const inc = vertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
    const step = e.shiftKey ? 0.1 : 0.01;
    const before = [...this.fr];
    const { pair, lo, hi } = this.pairBounds(i);
    const size = this.fr[i];
    const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;
    if (e.key === "ContextMenu" || (e.key === "F10" && e.shiftKey)) {
      e.preventDefault();
      this.openMenu(i, e.currentTarget as HTMLElement);
      return;
    }
    switch (e.key) {
      case dec:
        if (this.collapsible(i + 1) && near(size, pair)) this.setBorder(i, hi, false);
        else if (this.collapsible(i) && size <= lo + 1e-6) this.setBorder(i, 0, true);
        else this.setBorder(i, size - step, false);
        break;
      case inc:
        if (this.collapsible(i) && size === 0) this.setBorder(i, lo, false);
        else if (this.collapsible(i + 1) && size >= hi - 1e-6) this.setBorder(i, pair, true);
        else this.setBorder(i, size + step, false);
        break;
      case "Home": this.setBorder(i, lo, false); break;
      case "End": this.setBorder(i, hi, false); break;
      case "Enter":
        e.preventDefault();
        this.toggleAt(i);
        return;
      default: return;
    }
    e.preventDefault();
    if (same(before, this.fr)) return;
    this.applyTemplate();
    this.emitResize();
    this.commit(before);
  }

  /**
   * Collapses a collapsible pane (`data-collapsible`), or restores it when collapsed, like the
   * divider does; `force` only opens (true) or only closes (false). For a button that shows or hides
   * a side pane. Returns whether the pane is open. Stacked panes always show.
   * With `float-below`, the pane keeps this state when the split starts or stops floating, until `release(pane)`.
   * This applies also when `force` is the state that the pane already has: then no size changes and no `change` fires.
   */
  toggle(pane: Element, force?: boolean): boolean {
    const k = this.panes.indexOf(pane as HTMLElement);
    if (k < 0) return false;
    const open = this.fr[k] > 0;
    if (!this.collapsible(k) || this.stacked) return open;
    // The choice counts also when the pane already has the wanted state: the width must not change it later.
    this.chosen.add(pane);
    if (force === open) return open;
    if (!open) {
      const opener = deepActiveElement();
      if (opener && !pane.contains(opener)) this.openers.set(pane, opener);
    }
    this.flip(k, k > 0 ? k - 1 : k + 1);
    return this.fr[k] > 0;
  }

  /**
   * Forgets that `toggle()` opened or closed the pane: it follows the width again (open as a column, closed while it
   * floats), as if nobody had toggled it. Fires no `change`, because the user did not do it.
   */
  release(pane: Element) {
    const k = this.panes.indexOf(pane as HTMLElement);
    if (k < 0) return;
    this.chosen.delete(pane);
    if (!this.collapsible(k) || this.stacked) return;
    const open = this.fr[k] > 0;
    const want = !this.floats().has(k);
    if (open !== want) this.flip(k, k > 0 ? k - 1 : k + 1, true);
  }

  /** Collapses the collapsible neighbour of divider i, or restores it when collapsed. */
  private toggleAt(i: number) {
    const k = this.collapsible(i) ? i : this.collapsible(i + 1) ? i + 1 : -1;
    if (k >= 0) this.flip(k, k === i ? i + 1 : i);
  }

  /** The size pane k opens to: its px for a `data-keep-size` pane, else the size it had, else its default. */
  private openSize(k: number) {
    const px = this.keepsSize(k) && this.room > 0 ? this.keptPx(k) : undefined;
    return px !== undefined ? Math.min(1, px / this.room) : this.restore.get(this.panes[k]) ?? this.defaults[k] ?? 0;
  }

  /** Collapses pane k into its neighbour `other`, or restores it from there. */
  private flip(k: number, other: number, quiet = false) {
    const before = [...this.fr];
    const next = [...this.fr];
    if (next[k] > 0) {
      next[other] += next[k];
      next[k] = 0;
    } else {
      const want = Math.max(this.openSize(k), this.minOf(k));
      const give = Math.min(want, next[other] - this.minOf(other));
      if (give <= 0) return;
      next[k] = give;
      next[other] -= give;
    }
    this.animateTo(next);
    if (!quiet) return this.commit(before);
    this.syncInert();
    this.syncDividers();
    this.requestUpdate();
    this.emitResize();
  }

  private onDblclick(e: MouseEvent) {
    const i = Number((e.currentTarget as HTMLElement).dataset.index);
    const collapsed = [i, i + 1].find((k) => this.collapsible(k) && this.fr[k] === 0);
    if (collapsed !== undefined) {
      this.toggleAt(i);
      return;
    }
    const before = [...this.fr];
    const next = this.fit(this.defaults);
    if (same(before, next)) return;
    this.animateTo(next);
    this.commit(before);
  }

  // --- menu ---------------------------------------------------------------------------------

  /** Pane i gets the share `p` of the two panes beside divider i. */
  private setShare(i: number, p: number) {
    const before = [...this.fr];
    this.setBorder(i, this.pairBounds(i).pair * p, false);
    const next = [...this.fr];
    this.fr = before;
    if (same(before, next)) return;
    this.animateTo(next);
    this.commit(before);
  }

  /** Back to `sizes`. */
  private resetSizes() {
    const before = [...this.fr];
    const next = this.fit(this.defaults);
    if (same(before, next)) return;
    this.animateTo(next);
    this.commit(before);
  }

  private movesOf(i: number): HandleAction[] {
    const { pair, lo, hi } = this.pairBounds(i);
    const percent = new Intl.NumberFormat(this.i18n.locale, { style: "percent", maximumFractionDigits: 0 });
    const eps = 1e-4;
    const vertical = this.axis === "vertical";
    // The icon shows the two panes with the divider at its new place.
    const icons = vertical ? ["dock-to-top", "splitscreen-portrait", "dock-to-bottom"] : ["dock-to-right", "splitscreen-landscape", "dock-to-left"];
    if (!vertical && this.matches(":dir(rtl)")) icons.reverse();
    const actions: HandleAction[] = [0.25, 0.5, 0.75].map((p, k) => ({
      key: `share-${p}`, icon: icons[k], label: percent.format(p),
      disabled: pair * p < lo - eps || pair * p > hi + eps || Math.abs(this.fr[i] - pair * p) < eps,
      run: () => this.setShare(i, p),
    }));
    const k = [i, i + 1].find((x) => this.collapsible(x));
    if (k !== undefined) {
      const collapsed = [i, i + 1].some((x) => this.collapsible(x) && this.fr[x] === 0);
      const icon = collapsed ? (vertical ? "unfold-more" : "arrows-outward") : vertical ? "unfold-less" : "horizontal-align-center";
      actions.push({ key: "collapse", icon, label: this.i18n.t(collapsed ? "sizeRestore" : "sizeCollapse"), run: () => this.toggleAt(i) });
    }
    actions.push({ key: "reset", icon: "restart-alt", label: this.i18n.t("sizeReset"), divider: true, disabled: same(this.fr, this.fit(this.defaults)), run: () => this.resetSizes() });
    return actions;
  }

  private openMenu(i: number, divider: HTMLElement, point?: { x: number; y: number }) {
    if (this.dragging || this.stacked) return;
    this.menuName = this.label(i + 1);
    this.moves = this.movesOf(i);
    void openHandleMenu(this, divider, point);
  }

  /** A click on a divider that did not move (one click: a double click resets) opens the menu. Keyboard clicks have `detail` 0. */
  private onClick(e: MouseEvent) {
    if (e.detail !== 1 || e.button !== 0 || this.dragging) return;
    if (Math.hypot(e.clientX - this.pressAt.x, e.clientY - this.pressAt.y) > 4) return;
    const divider = e.currentTarget as HTMLElement;
    this.openMenu(Number(divider.dataset.index), divider, { x: e.clientX, y: e.clientY });
  }

  private label(index: number) {
    return this.resizeLabel ? this.resizeLabel.replace("{index}", String(index)) : this.i18n.t("resizePane", { index });
  }

  render() {
    const n = this.panes.length;
    const orientation = this.axis === "vertical" ? "horizontal" : "vertical";
    const floats = this.floats();
    const back = html`<div class="back" part="back-row"><bk-button variant="ghost" flush="start" part="back" icon="chevron-left" @click=${this.onBack}>${this.backLabel || this.i18n.t("splitBack")}</bk-button></div>`;
    return html`<div class="grid">${this.panes.map((_, i) => html`${i === n - 1 && n > 1 ? back : nothing}<slot></slot>${i < n - 1
      ? html`<div class="divider" part="divider" role="separator" tabindex="0" data-index=${i} ?hidden=${this.dividerHidden(i, floats)}
          aria-orientation=${orientation} aria-label=${this.label(i + 1)}
          @pointerdown=${this.onPointerDown} @keydown=${this.onKeydown} @click=${this.onClick} @dblclick=${this.onDblclick}><span class="bk-grip" aria-hidden="true"></span></div>`
      : nothing}`)}</div>${this.moves.length ? handleMenu(this.menuName, this.moves) : nothing}`;
  }
}

define("bk-split", BkSplit);

declare global {
  interface HTMLElementTagNameMap { "bk-split": BkSplit; }
}
