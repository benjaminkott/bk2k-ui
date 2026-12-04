import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";
import { SlotController } from "../internal/slots.js";
import { resizeObserver } from "../internal/server.js";
/**
 * A row with a start and an end: its content sits at the start, anything in the `end` slot at the
 * end, and both wrap onto the next line when there is no room.
 *
 * For section headers (title left, actions right), toolbars and split action rows. Container regions
 * (`header`, `actions`, `footer`) already lay out their content; use a bar where there is no such
 * region, or inside a footer that needs something at its start.
 *
 * ```html
 * <bk-bar>
 *   <h2>Projects</h2>
 *   <bk-button slot="end" variant="solid" tone="accent">New project</bk-button>
 * </bk-bar>
 * ```
 *
 * **Priority.** Nothing in a bar has to wrap while something else can give way. Elements in the
 * bar with `data-bar-priority` give way before the end wraps under the start: the bar sets
 * `hidden` on them, the lowest number first (no value counts as 1; among equals the last one
 * first), and removes it again when there is room. The attribute works at any depth (the label of
 * a chip, the words beside an icon). Make what gives way reachable another way, for example in a menu.
 * An element whose CSS sets a `display` needs `[hidden] { display: none }` beside it, or `hidden`
 * does not hide it.
 * An element that the app hid itself stays hidden. The start gives way to its minimum first
 * (--bk-bar-start-min), so a title that ends with an ellipsis keeps that much room.
 *
 * Text that must stay whole while anything can give way gets `data-bar-uncut`: as long as it
 * has to end in an ellipsis (its content is wider than its box), the priority items give way as
 * if the bar wrapped. A name in a row whose path can be cut, for example.
 *
 * ```html
 * <bk-bar>
 *   <h2>Document</h2>
 *   <bk-button variant="ghost" slot="end" data-bar-priority icon="history" label="History"></bk-button>
 *   <bk-menu slot="end">…</bk-menu>
 * </bk-bar>
 * ```
 *
 * @slot - Start content.
 * @slot end - Trailing content, pushed to the end.
 * @csspart start - Wrapper of the start content.
 * @csspart end - Wrapper of the trailing content.
 * @cssprop --bk-bar-gap - Gap between items and between start and end (default --bk-space-cluster).
 * @cssprop --bk-bar-start-min - Narrowest the start gets before the end wraps below it (default --bk-measure-min).
 *
 * @tag bk-bar
 */
export class BkBar extends LitElement {
    slots = new SlotController(this);
    /** Elements that gave way (the bar set `hidden` on them). */
    gaveWay = new Set();
    sizes = resizeObserver(() => this.fit());
    /** A font that arrives later changes how wide the text is, not the bar: it fits again. */
    onFonts = () => this.fit();
    connectedCallback() {
        super.connectedCallback();
        this.sizes.observe(this);
        document.fonts?.addEventListener("loadingdone", this.onFonts);
    }
    firstUpdated() {
        // The slotted content has its final layout one frame later (components inside it render first).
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
        return [...this.querySelectorAll("[data-bar-priority]")]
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
    wrapped() {
        if (this.cut())
            return true;
        const rects = [...this.renderRoot.querySelectorAll("slot")]
            .flatMap((slot) => slot.assignedElements())
            .filter((el) => getComputedStyle(el).position !== "absolute")
            .map((el) => el.getBoundingClientRect())
            .filter((r) => r.height > 0);
        if (rects.length < 2)
            return false;
        const firstBottom = Math.min(...rects.map((r) => r.bottom));
        return rects.some((r) => r.top >= firstBottom);
    }
    /** Whether text marked `data-bar-uncut` is cut short now (its content is wider than its box). */
    cut() {
        return [...this.querySelectorAll("[data-bar-uncut]")]
            .some((el) => el.parentElement?.closest("bk-bar") === this && el.offsetParent !== null && el.scrollWidth > el.clientWidth + 1);
    }
    /** Each fit starts with all items shown, so an item comes back as soon as there is room. */
    fit() {
        if (!this.gaveWay.size && !this.querySelector("[data-bar-priority]"))
            return;
        // Text that must stay whole can get cut without the bar changing size (its neighbours load, an icon arrives):
        // the bar watches its size too.
        for (const el of this.querySelectorAll("[data-bar-uncut]"))
            this.sizes.observe(el);
        for (const el of this.gaveWay)
            el.hidden = false;
        this.gaveWay.clear();
        for (const el of this.priorityItems.filter((el) => !el.hidden)) {
            if (!this.wrapped())
                break;
            el.hidden = true;
            this.gaveWay.add(el);
        }
    }
    static styles = css `
    :host {
      display: flex; flex-wrap: wrap; align-items: center; flex: 1 1 auto; min-width: 0;
      gap: var(--bk-bar-gap, var(--bk-space-cluster));
    }
    :host([hidden]) { display: none; }
    .start, .end { display: flex; flex-wrap: wrap; align-items: center; gap: inherit; min-width: 0; }
    /* The start shrinks (its text wraps) down to its content or the minimum, whichever is smaller,
       before the end moves to its own line. Without calc-size() it wraps by content width. */
    .start { flex: 1 1 auto; }
    @supports (flex-basis: calc-size(max-content, size)) {
      .start { flex-basis: calc-size(max-content, min(size, var(--bk-bar-start-min, var(--bk-measure-min)))); }
    }
    .end { margin-inline-start: auto; }
  `;
    render() {
        return html `<div class="start" part="start" ?hidden=${!this.slots.has("")}><slot @slotchange=${this.fit}></slot></div>
      <div class="end" part="end" ?hidden=${!this.slots.has("end")}><slot name="end" @slotchange=${this.fit}></slot></div>`;
    }
}
define("bk-bar", BkBar);
//# sourceMappingURL=bk-bar.js.map