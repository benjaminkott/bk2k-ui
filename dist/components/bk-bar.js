import { LitElement, css, html } from "lit";
import { layoutItems } from "../internal/styles.js";
import { define } from "../internal/define.js";
import { FocusClear } from "../internal/focus-clear.js";
import { trackKeyboardInset } from "../internal/viewport.js";
import { SlotController } from "../internal/slots.js";
import { mutationObserver, resizeObserver } from "../internal/server.js";
class BkBar extends LitElement {
  static properties = { sticky: { type: Boolean, reflect: true } };
  slots = new SlotController(this);
  /** A field in the parent of a `sticky` bar that gets the focus under the bar scrolls out from under it. */
  clearFocus = new FocusClear(() => ({ element: this, edge: "bottom", gap: parseFloat(getComputedStyle(this).paddingTop) || 0 }));
  untrack;
  /** Elements that gave way (the bar set `hidden` on them). */
  gaveWay = /* @__PURE__ */ new Set();
  sizes = resizeObserver(() => this.scheduleFit());
  observed = /* @__PURE__ */ new Set();
  fitComplete;
  finishFit;
  content = mutationObserver((records) => {
    let changed = false;
    for (const record of records) {
      const owner = record.target.nodeType === 1 ? record.target : record.target.parentElement;
      if (owner?.closest("bk-bar") !== this)
        continue;
      if (record.type === "attributes" && record.attributeName === "hidden")
        this.gaveWay.delete(record.target);
      changed = true;
    }
    if (changed)
      this.scheduleFit();
  });
  /** A font that arrives later changes how wide the text is, not the bar: it fits again. */
  onFonts = () => this.scheduleFit();
  /** Coalesce content, slot, font and resize notifications into one fit before paint. */
  scheduleFit = () => {
    if (this.finishFit || !this.isConnected)
      return;
    this.fitComplete = new Promise((resolve) => {
      this.finishFit = resolve;
    });
    if (!BkBar.queue.size)
      requestAnimationFrame(BkBar.fitAll);
    BkBar.queue.add(this);
  };
  /** The bars that fit in the next frame. */
  static queue = /* @__PURE__ */ new Set();
  /**
   * All bars of a frame fit together, in rounds: first each bar reads the layout, then each bar that is too narrow hides
   * an item. So the browser calculates the layout once for each round and not once for each bar.
   */
  static fitAll = () => {
    const bars = [...BkBar.queue];
    BkBar.queue.clear();
    try {
      let open = bars.map((bar) => ({ bar, items: bar.showAll() })).filter(({ items }) => items.length);
      while (open.length) {
        open = open.filter(({ bar }) => bar.wrapped());
        for (const { bar, items } of open)
          bar.giveWay(items.shift());
        open = open.filter(({ items }) => items.length);
      }
    } finally {
      for (const bar of bars)
        bar.endFit();
    }
  };
  endFit() {
    this.content.takeRecords();
    this.finishFit?.();
    this.finishFit = void 0;
    this.fitComplete = void 0;
  }
  constructor() {
    super();
    this.sticky = false;
  }
  connectedCallback() {
    super.connectedCallback();
    this.stick();
    this.sizes.observe(this);
    this.content.observe(this, {
      childList: true,
      characterData: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-bar-priority", "data-bar-uncut", "slot", "hidden"]
    });
    document.fonts?.addEventListener("loadingdone", this.onFonts);
    this.scheduleFit();
  }
  updated(changed) {
    super.updated(changed);
    if (changed.has("sticky"))
      this.stick();
  }
  /** While it is sticky, the bar watches the focus in its parent and the on-screen keyboard. */
  stick() {
    const on = this.sticky && this.isConnected;
    if (on)
      this.untrack ??= trackKeyboardInset();
    else {
      this.untrack?.();
      this.untrack = void 0;
    }
    this.clearFocus.observe(on ? this.parentElement : null);
  }
  firstUpdated() {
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
    this.finishFit = void 0;
    this.fitComplete = void 0;
    document.fonts?.removeEventListener("loadingdone", this.onFonts);
    for (const el of this.gaveWay)
      el.hidden = false;
    this.gaveWay.clear();
  }
  /** `data-bar-priority` elements of this bar (not of a bar inside it), in the order they give way. */
  get priorityItems() {
    return [...this.querySelectorAll("[data-bar-priority]")].filter((el) => el.parentElement?.closest("bk-bar") === this).map((el, i) => ({ el, i, p: Number(el.dataset.barPriority) || 1 })).sort((a, b) => a.p - b.p || b.i - a.i).map((x) => x.el);
  }
  /**
   * Whether the content runs onto a second line: an item starts below the bottom of the shortest
   * item (the items of one line share their centre). Absolutely positioned items do not count.
   * Layout read: only on resize and slot changes.
   */
  wrapped() {
    if (this.cut())
      return true;
    const rects = [...this.renderRoot.querySelectorAll("slot")].flatMap((slot) => slot.assignedElements()).filter((el) => getComputedStyle(el).position !== "absolute").map((el) => el.getBoundingClientRect()).filter((r) => r.height > 0);
    if (rects.length < 2)
      return false;
    const firstBottom = Math.min(...rects.map((r) => r.bottom));
    return rects.some((r) => r.top >= firstBottom);
  }
  /** Whether text marked `data-bar-uncut` is cut short now (its content is wider than its box). */
  cut() {
    return [...this.querySelectorAll("[data-bar-uncut]")].some((el) => el.parentElement?.closest("bk-bar") === this && el.offsetParent !== null && el.scrollWidth > el.clientWidth + 1);
  }
  /** Each fit starts with all items shown, so an item comes back as soon as there is room. Returns the items that can give way. */
  showAll() {
    const priorities = this.priorityItems;
    if (!this.gaveWay.size && !priorities.length) {
      for (const el of this.observed)
        this.sizes.unobserve(el);
      this.observed.clear();
      return [];
    }
    const watched = new Set([
      ...[...this.renderRoot.querySelectorAll("slot")].flatMap((slot) => slot.assignedElements()),
      ...this.querySelectorAll("[data-bar-uncut], [data-bar-priority]")
    ].filter((el) => el.parentElement?.closest("bk-bar") === this));
    for (const el of this.observed)
      if (!watched.has(el))
        this.sizes.unobserve(el);
    for (const el of watched)
      if (!this.observed.has(el))
        this.sizes.observe(el);
    this.observed = watched;
    for (const el of this.gaveWay)
      el.hidden = false;
    this.gaveWay.clear();
    return priorities.filter((el) => !el.hidden);
  }
  giveWay(el) {
    el.hidden = true;
    this.gaveWay.add(el);
  }
  async getUpdateComplete() {
    let result;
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
export {
  BkBar
};
//# sourceMappingURL=bk-bar.js.map
