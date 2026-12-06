import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";
import { SlotController } from "../internal/slots.js";
import { resizeObserver } from "../internal/server.js";
class BkBar extends LitElement {
  slots = new SlotController(this);
  /** Elements that gave way (the bar set `hidden` on them). */
  gaveWay = /* @__PURE__ */ new Set();
  sizes = resizeObserver(() => this.fit());
  /** A font that arrives later changes how wide the text is, not the bar: it fits again. */
  onFonts = () => this.fit();
  connectedCallback() {
    super.connectedCallback();
    this.sizes.observe(this);
    document.fonts?.addEventListener("loadingdone", this.onFonts);
  }
  firstUpdated() {
    requestAnimationFrame(() => this.fit());
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.sizes.disconnect();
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
  /** Each fit starts with all items shown, so an item comes back as soon as there is room. */
  fit() {
    if (!this.gaveWay.size && !this.querySelector("[data-bar-priority]"))
      return;
    for (const el of this.querySelectorAll("[data-bar-uncut]"))
      this.sizes.observe(el);
    for (const el of this.gaveWay)
      el.hidden = false;
    this.gaveWay.clear();
    for (const el of this.priorityItems.filter((el2) => !el2.hidden)) {
      if (!this.wrapped())
        break;
      el.hidden = true;
      this.gaveWay.add(el);
    }
  }
  static styles = css`
    :host {
      display: flex; flex-wrap: wrap; align-items: center; flex: 1 1 auto; min-width: 0;
      gap: var(--bk-bar-gap, var(--bk-space-cluster));
      /* In a row the bar takes the rest of the line. In a column it keeps the height of its content. */
      max-block-size: max-content;
    }
    :host([hidden]) { display: none; }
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
  `;
  render() {
    return html`<div class="lead" part="start-slot" ?hidden=${!this.slots.has("start")}><slot name="start" @slotchange=${this.fit}></slot></div>
      <div class=${this.slots.has("start") ? "start filled" : "start"} part="start" ?hidden=${!this.slots.has("")}><slot @slotchange=${this.fit}></slot></div>
      <div class="end" part="end" ?hidden=${!this.slots.has("end")}><slot name="end" @slotchange=${this.fit}></slot></div>`;
  }
}
define("bk-bar", BkBar);
export {
  BkBar
};
//# sourceMappingURL=bk-bar.js.map
