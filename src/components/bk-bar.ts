import { LitElement, css, html } from "lit";
import { layoutItems } from "../internal/styles.js";
import { define } from "../internal/define.js";
import { SlotController } from "../internal/slots.js";
import { resizeObserver } from "../internal/server.js";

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
 *
 * ```html
 * <bk-bar>
 *   <h2>Document</h2>
 *   <bk-button variant="ghost" slot="end" data-bar-priority icon="history" label="History"></bk-button>
 *   <bk-menu slot="end">…</bk-menu>
 * </bk-bar>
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
 *
 * @tag bk-bar
 */
export class BkBar extends LitElement {
  private slots = new SlotController(this);
  /** Elements that gave way (the bar set `hidden` on them). */
  private gaveWay = new Set<HTMLElement>();
  private sizes = resizeObserver(() => this.fit());

  /** A font that arrives later changes how wide the text is, not the bar: it fits again. */
  private onFonts = () => this.fit();

  connectedCallback() {
    super.connectedCallback();
    this.sizes.observe(this);
    document.fonts?.addEventListener("loadingdone", this.onFonts);
  }

  protected firstUpdated() {
    // The slotted content has its final layout one frame later (components inside it render first).
    requestAnimationFrame(() => this.fit());
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.sizes.disconnect();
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

  /** Each fit starts with all items shown, so an item comes back as soon as there is room. */
  private fit() {
    if (!this.gaveWay.size && !this.querySelector("[data-bar-priority]")) return;
    // Text that must stay whole can get cut without the bar changing size (its neighbours load, an icon arrives):
    // the bar watches its size too.
    for (const el of this.querySelectorAll("[data-bar-uncut]")) this.sizes.observe(el);
    for (const el of this.gaveWay) el.hidden = false;
    this.gaveWay.clear();
    for (const el of this.priorityItems.filter((el) => !el.hidden)) {
      if (!this.wrapped()) break;
      el.hidden = true;
      this.gaveWay.add(el);
    }
  }

  static styles = [layoutItems, css`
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
  `];

  render() {
    return html`<div class="lead" part="start-slot" ?hidden=${!this.slots.has("start")}><slot name="start" @slotchange=${this.fit}></slot></div>
      <div class=${this.slots.has("start") ? "start filled" : "start"} part="start" ?hidden=${!this.slots.has("")}><slot @slotchange=${this.fit}></slot></div>
      <div class="end" part="end" ?hidden=${!this.slots.has("end")}><slot name="end" @slotchange=${this.fit}></slot></div>`;
  }
}

define("bk-bar", BkBar);

declare global {
  interface HTMLElementTagNameMap { "bk-bar": BkBar; }
}
