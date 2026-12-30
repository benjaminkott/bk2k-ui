import { LitElement, css, html, type PropertyValues } from "lit";
import { layoutItems } from "../internal/styles.js";
import { define } from "../internal/define.js";
import { FocusClear } from "../internal/focus-clear.js";
import { trackKeyboardInset } from "../internal/viewport.js";
import { SlotController } from "../internal/slots.js";
import { mutationObserver, resizeObserver } from "../internal/server.js";

/**
 * A row with a start and an end. Its content is at the start, anything in the `end` slot is at the end, and both wrap onto the next line when there is no room.
 *
 * Use it for section headers (title at the start, actions at the end), toolbars and split action rows. Container regions
 * (`header`, `actions`, `footer`) already lay out their content. Use a bar where there is no such region, or inside a footer that needs something at its start.
 *
 * ```html
 * <bk-bar>
 *   <h2>Projects</h2>
 *   <bk-button slot="end" variant="solid" tone="accent">New project</bk-button>
 * </bk-bar>
 * ```
 *
 * **Start.** Content of `slot="start"` stands at the start and keeps its own width. The default content then fills the space between `start` and `end`.
 * Use it for a row such as previous button, field, next button.
 *
 * ```html
 * <bk-bar>
 *   <bk-button slot="start" icon="chevron-left" label="Previous"></bk-button>
 *   <bk-input-number label="Time"></bk-input-number>
 *   <bk-button slot="end" icon="chevron-right" label="Next"></bk-button>
 * </bk-bar>
 * ```
 *
 * **Priority.** Nothing in a bar has to wrap while another element can hide. Elements in the bar with `data-bar-priority` hide before the end wraps under the start:
 * the bar sets `hidden` on them, the lowest number first (no value counts as 1; among equals the last one first), and removes it again when there is room.
 * The attribute works at any depth (the label of a chip, the words beside an icon). Make the hidden element reachable another way, for example in a menu.
 * An element whose CSS sets a `display` needs `[hidden] { display: none }` beside it, or `hidden` does not hide it.
 * An element that the app hid itself stays hidden. The start shrinks to its minimum first (--bk-bar-start-min), so a title that ends with an ellipsis keeps that much room.
 *
 * Text that must stay whole gets `data-bar-uncut`. While it must end in an ellipsis (its content is wider than its box), the priority items hide as if the bar wrapped.
 * An example is a name in a row whose path can be cut.
 * Content and priority changes are fitted again even when the bar keeps its size. Items hidden by
 * the app stay hidden; the bar only restores items that it hid itself.
 *
 * ```html
 * <bk-bar>
 *   <h2>Document</h2>
 *   <bk-button variant="ghost" slot="end" data-bar-priority icon="history" label="History"></bk-button>
 *   <bk-menu slot="end">…</bk-menu>
 * </bk-bar>
 * ```
 *
 * **Sticky.** `sticky` keeps the bar at the bottom of the visible area while its parent is there: the main action of a long
 * form. Put the bar last in the parent, in the same `<bk-stack>` as the fields. The bar stands above the status bar and the
 * bottom bar of `<bk-shell-app>` and above the on-screen keyboard. At the end of its parent it stands in the flow, so it
 * covers nothing for good. It has the background of the page or of its container, with a line at its top. A field that gets
 * the focus under the bar scrolls out from under it. For the actions of a selection use `<bk-action-bar sticky>`.
 *
 * ```html
 * <bk-stack>
 *   <bk-grid>…fields…</bk-grid>
 *   <bk-bar sticky>
 *     <bk-text muted>3 labels</bk-text>
 *     <bk-button slot="end" variant="solid" tone="accent">Print</bk-button>
 *   </bk-bar>
 * </bk-stack>
 * ```
 *
 * @slot - Start content. With a `start` slot, it fills the space between `start` and `end`.
 * @slot start - Leading content that keeps its own width, before the default content.
 * @slot end - Trailing content, at the end.
 * @csspart start - Wrapper of the start content.
 * @csspart start-slot - Wrapper of the content of the `start` slot.
 * @csspart end - Wrapper of the trailing content.
 * @cssprop --bk-bar-gap - Gap between items and between start and end (default --bk-space-cluster).
 * @cssprop --bk-bar-start-min - Narrowest width of the start before the end wraps below it (default --bk-measure-min).
 * @cssprop --bk-bar-sticky-bg - Background of a `sticky` bar (default --bk-ground, the background of the page or of the container).
 * @cssprop --bk-bar-sticky-border - Line at the top of a `sticky` bar (default 1px solid --bk-line).
 * @cssprop --bk-bar-sticky-padding - Space above and below the content of a `sticky` bar (default --bk-space-3).
 *
 * @tag bk-bar
 */
export class BkBar extends LitElement {
  static properties = { sticky: { type: Boolean, reflect: true } };

  /** Stays at the bottom of the visible area while its parent is there, above the bottom bars of `<bk-shell-app>`. */
  declare sticky: boolean;

  private slots = new SlotController(this);
  /** A field in the parent of a `sticky` bar that gets the focus under the bar scrolls out from under it. */
  private clearFocus = new FocusClear(() => ({ element: this, edge: "bottom", gap: parseFloat(getComputedStyle(this).paddingTop) || 0 }));
  private untrack?: () => void;
  /** Elements that gave way (the bar set `hidden` on them). */
  private gaveWay = new Set<HTMLElement>();
  private sizes = resizeObserver(() => this.scheduleFit());
  private observed = new Set<Element>();
  private fitComplete?: Promise<void>;
  private finishFit?: () => void;
  private content = mutationObserver((records) => {
    let changed = false;
    for (const record of records) {
      const owner = record.target.nodeType === 1 ? record.target as Element : record.target.parentElement;
      if (owner?.closest("bk-bar") !== this) continue;
      // These records are external: fit() drains the hidden writes that belong to the bar.
      if (record.type === "attributes" && record.attributeName === "hidden") this.gaveWay.delete(record.target as HTMLElement);
      changed = true;
    }
    if (changed) this.scheduleFit();
  });

  /** A font that arrives later changes how wide the text is, not the bar: it fits again. */
  private onFonts = () => this.scheduleFit();

  /** Coalesce content, slot, font and resize notifications into one fit before paint. */
  private scheduleFit = () => {
    if (this.finishFit || !this.isConnected) return;
    this.fitComplete = new Promise((resolve) => { this.finishFit = resolve; });
    if (!BkBar.queue.size) requestAnimationFrame(BkBar.fitAll);
    BkBar.queue.add(this);
  };

  /** The bars that fit in the next frame. */
  private static queue = new Set<BkBar>();

  /**
   * All bars of a frame fit together, in rounds: first each bar reads the layout, then each bar that is too narrow hides
   * an item. So the browser calculates the layout once for each round and not once for each bar.
   */
  private static fitAll = () => {
    const bars = [...BkBar.queue];
    BkBar.queue.clear();
    try {
      let open = bars.map((bar) => ({ bar, items: bar.showAll() })).filter(({ items }) => items.length);
      while (open.length) {
        open = open.filter(({ bar }) => bar.wrapped());
        for (const { bar, items } of open) bar.giveWay(items.shift()!);
        open = open.filter(({ items }) => items.length);
      }
    } finally {
      for (const bar of bars) bar.endFit();
    }
  };

  private endFit() {
    // Showing and hiding priority items must not start another mutation-driven fit.
    this.content.takeRecords();
    this.finishFit?.();
    this.finishFit = undefined;
    this.fitComplete = undefined;
  }

  constructor() {
    super();
    this.sticky = false;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stick();
    this.sizes.observe(this);
    this.content.observe(this, { childList: true, characterData: true, subtree: true, attributes: true,
      attributeFilter: ["data-bar-priority", "data-bar-uncut", "slot", "hidden"] });
    document.fonts?.addEventListener("loadingdone", this.onFonts);
    this.scheduleFit();
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    if (changed.has("sticky")) this.stick();
  }

  /** While it is sticky, the bar watches the focus in its parent and the on-screen keyboard. */
  private stick() {
    const on = this.sticky && this.isConnected;
    if (on) this.untrack ??= trackKeyboardInset();
    else {
      this.untrack?.();
      this.untrack = undefined;
    }
    this.clearFocus.observe(on ? this.parentElement : null);
  }

  protected firstUpdated() {
    // The slotted content has its final layout one frame later (components inside it render first).
    this.scheduleFit();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.stick();
    this.sizes.disconnect();
    this.observed.clear();
    this.content.disconnect();
    BkBar.queue.delete(this);
    this.finishFit?.();
    this.finishFit = undefined;
    this.fitComplete = undefined;
    document.fonts?.removeEventListener("loadingdone", this.onFonts);
    for (const el of this.gaveWay) el.hidden = false;
    this.gaveWay.clear();
  }

  /** `data-bar-priority` elements of this bar (not of a bar inside it), in the order they give way. */
  private get priorityItems() {
    return [...this.querySelectorAll<HTMLElement>("[data-bar-priority]")]
      .filter((el) => el.parentElement?.closest("bk-bar") === this)
      .map((el, i) => ({ el, i, p: Number(el.dataset.barPriority) || 1 }))
      .sort((a, b) => a.p - b.p || b.i - a.i)
      .map((x) => x.el);
  }

  /**
   * Whether the content runs onto a second line: an item starts below the bottom of the shortest
   * item (the items of one line share their centre). Absolutely positioned items do not count.
   * Layout read: only on resize and slot changes.
   */
  private wrapped() {
    if (this.cut()) return true;
    const rects = [...this.renderRoot.querySelectorAll("slot")]
      .flatMap((slot) => slot.assignedElements())
      .filter((el) => getComputedStyle(el).position !== "absolute")
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.height > 0);
    if (rects.length < 2) return false;
    const firstBottom = Math.min(...rects.map((r) => r.bottom));
    return rects.some((r) => r.top >= firstBottom);
  }

  /** Whether text marked `data-bar-uncut` is cut short now (its content is wider than its box). */
  private cut() {
    return [...this.querySelectorAll<HTMLElement>("[data-bar-uncut]")]
      .some((el) => el.parentElement?.closest("bk-bar") === this && el.offsetParent !== null && el.scrollWidth > el.clientWidth + 1);
  }

  /** Each fit starts with all items shown, so an item comes back as soon as there is room. Returns the items that can give way. */
  private showAll(): HTMLElement[] {
    const priorities = this.priorityItems;
    if (!this.gaveWay.size && !priorities.length) {
      for (const el of this.observed) this.sizes.unobserve(el);
      this.observed.clear();
      return [];
    }
    // Text that must stay whole can get cut without the bar changing size (its neighbours load, an icon arrives):
    // the bar watches its size too.
    const watched = new Set<Element>([
      ...[...this.renderRoot.querySelectorAll("slot")].flatMap((slot) => slot.assignedElements()),
      ...this.querySelectorAll("[data-bar-uncut], [data-bar-priority]"),
    ].filter((el) => el.parentElement?.closest("bk-bar") === this));
    for (const el of this.observed) if (!watched.has(el)) this.sizes.unobserve(el);
    for (const el of watched) if (!this.observed.has(el)) this.sizes.observe(el);
    this.observed = watched;
    for (const el of this.gaveWay) el.hidden = false;
    this.gaveWay.clear();
    return priorities.filter((el) => !el.hidden);
  }

  private giveWay(el: HTMLElement) {
    el.hidden = true;
    this.gaveWay.add(el);
  }

  protected async getUpdateComplete() {
    let result: boolean;
    do {
      result = await super.getUpdateComplete();
      await this.fitComplete;
    } while (this.isUpdatePending);
    return result;
  }

  static styles = [layoutItems, css`
    :host {
      display: flex; flex-wrap: wrap; align-items: center; flex: 1 1 auto; min-width: 0;
      gap: var(--bk-bar-gap, var(--bk-space-cluster));
      /* In a row the bar takes the rest of the line. In a column it keeps the height of its content. */
      max-block-size: max-content;
    }
    :host([hidden]) { display: none; }
    /* The safe area is inside the bar: its background goes to the edge of the screen. Above the bars of the shell, they have it. */
    :host([sticky]) {
      --_bk-bar-pad: var(--bk-bar-sticky-padding, var(--bk-space-3));
      position: sticky; z-index: calc(var(--bk-z-sticky) - 1);
      inset-block-end: calc(var(--bk-keyboard-inset) + var(--bk-shell-app-sticky-bottom, 0px));
      padding-block: var(--_bk-bar-pad) max(var(--_bk-bar-pad), calc(var(--_bk-bar-pad) + var(--bk-safe-bottom) - var(--bk-shell-app-sticky-bottom, 0px)));
      background: var(--bk-bar-sticky-bg, var(--bk-ground)); /* The shadow of a card reaches over the edge of the column: a shadow in the colour of the ground covers it and takes no space. */
      --_bk-bar-side: var(--bk-bar-sticky-bg, var(--bk-ground));
      box-shadow: calc(-1 * var(--bk-space-1)) 0 var(--_bk-bar-side), var(--bk-space-1) 0 var(--_bk-bar-side);
      border-block-start: var(--bk-bar-sticky-border, var(--bk-border-width) solid var(--bk-line));
    }
    @media (forced-colors: active) { :host([sticky]) { border-block-start-color: CanvasText; } }
    .lead { display: flex; flex: none; flex-wrap: wrap; align-items: center; gap: inherit; min-width: 0; }
    .lead[hidden] { display: none; }
    .start, .end { display: flex; flex-wrap: wrap; align-items: center; gap: inherit; min-width: 0; }
    /* The start shrinks (its text wraps) down to its content or the minimum, whichever is smaller,
       before the end moves to its own line. Without calc-size() it wraps by content width. */
    .start { flex: 1 1 auto; }
    @supports (flex-basis: calc-size(max-content, size)) {
      .start { flex-basis: calc-size(max-content, min(size, var(--bk-bar-start-min, var(--bk-measure-min)))); }
    }
    /* With a start slot the default content fills the space between start and end. */
    .start.filled ::slotted(*) { flex: 1 1 auto; min-width: 0; }
    .end { margin-inline-start: auto; }
  `];

  render() {
    return html`<div class="lead" part="start-slot" ?hidden=${!this.slots.has("start")}><slot name="start" @slotchange=${this.scheduleFit}></slot></div>
      <div class=${this.slots.has("start") ? "start filled" : "start"} part="start" ?hidden=${!this.slots.has("")}><slot @slotchange=${this.scheduleFit}></slot></div>
      <div class="end" part="end" ?hidden=${!this.slots.has("end")}><slot name="end" @slotchange=${this.scheduleFit}></slot></div>`;
  }
}

define("bk-bar", BkBar);

declare global {
  interface HTMLElementTagNameMap { "bk-bar": BkBar; }
}
