import { LitElement, css, html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
import "./bk-button.js";
import "./bk-menu.js";
import "./bk-menu-item.js";
import { resizeObserver } from "../internal/server.js";
import "../icons/set/more-horiz.js";
import "#bk/i18n/parts/en/components/bk-overflow.js";
import "#bk/i18n/parts/de/components/bk-overflow.js";
import "#bk/i18n/parts/load/components/bk-overflow.js";
class BkOverflow extends LitElement {
  static properties = {
    moreLabel: { attribute: "more-label" },
    size: { reflect: true, useDefault: true },
    overflowed: { state: true }
  };
  i18n = new LocalizeController(this);
  resizer = resizeObserver(() => this.schedule());
  frame = 0;
  /** The items this element hid (so an item the app hid itself stays hidden). */
  hiding = /* @__PURE__ */ new Set();
  constructor() {
    super();
    this.size = "md";
    this.overflowed = [];
  }
  static styles = [base, css`
    :host { display: block; min-inline-size: 0; position: relative; }
    .row { display: flex; align-items: center; gap: var(--bk-overflow-gap, var(--bk-space-cluster)); min-inline-size: 0; }
    ::slotted(*) { flex: none; }
    /* Without items in the menu the button keeps its room for measuring but does not show. */
    .more { flex: none; display: flex; }
    .more.off { position: absolute; inset-block-start: 0; inset-inline-end: 0; visibility: hidden; pointer-events: none; }
  `];
  connectedCallback() {
    super.connectedCallback();
    this.resizer.observe(this);
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.resizer.disconnect();
    cancelAnimationFrame(this.frame);
  }
  updated(_changed) {
    super.updated(_changed);
    this.schedule();
  }
  /** The items: direct children that the app did not hide itself. */
  get items() {
    return [...this.children].filter((el) => el instanceof HTMLElement && (!el.hidden || this.hiding.has(el)));
  }
  schedule() {
    if (this.frame)
      return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.measure();
    });
  }
  /** Shows every item, measures, and hides the ones that do not fit. Layout reads: only here, once per change. */
  measure() {
    const row = this.renderRoot.querySelector(".row");
    const more = this.renderRoot.querySelector(".more");
    if (!row || !more)
      return;
    for (const el of this.hiding)
      el.hidden = false;
    this.hiding.clear();
    const items = this.items;
    const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
    const widths = items.map((el) => el.getBoundingClientRect().width);
    const room = this.clientWidth;
    const total = widths.reduce((a, b) => a + b, 0) + gap * Math.max(0, items.length - 1);
    let hidden = [];
    if (room > 0 && total > room) {
      const avail = room - more.getBoundingClientRect().width - gap;
      const order = items.map((el, i) => ({ i, p: Number(el.dataset.overflowPriority) || 1 })).sort((a, b) => b.p - a.p || a.i - b.i);
      const keep = /* @__PURE__ */ new Set();
      let used = 0;
      for (const { i } of order) {
        const next = used + (keep.size ? gap : 0) + widths[i];
        if (next > avail)
          continue;
        keep.add(i);
        used = next;
      }
      hidden = items.filter((_, i) => !keep.has(i));
    }
    const focused = hidden.find((el) => el.matches(":focus-within"));
    for (const el of hidden) {
      el.hidden = true;
      this.hiding.add(el);
    }
    if (focused)
      more.querySelector("bk-button")?.focus();
    if (hidden.length !== this.overflowed.length || hidden.some((el, i) => el !== this.overflowed[i]))
      this.overflowed = hidden;
  }
  nameOf(el) {
    return el.getAttribute("aria-label") || el.getAttribute("label") || (el.textContent ?? "").replace(/\s+/g, " ").trim();
  }
  onSelect = (e) => {
    e.stopPropagation();
    const el = this.overflowed[Number(e.detail.value)];
    if (!el)
      return;
    if (!el.hasAttribute("href"))
      el.click();
  };
  render() {
    const hidden = this.overflowed;
    return html`<div class="row" part="base"><slot @slotchange=${() => this.schedule()}></slot>
      <bk-menu class="more ${hidden.length ? "" : "off"}" part="more" placement="bottom-end" @select=${this.onSelect}>
        <bk-button slot="trigger" variant="ghost" size=${this.size} icon="more-horiz" label=${this.moreLabel || this.i18n.t("more")}></bk-button>
        ${hidden.map((el, i) => html`<bk-menu-item value=${String(i)} icon=${ifDefined(el.getAttribute("icon") ?? void 0)}
          href=${ifDefined(el.getAttribute("href") ?? void 0)} ?disabled=${el.hasAttribute("disabled")}>${this.nameOf(el)}</bk-menu-item>`)}
      </bk-menu>
    </div>`;
  }
}
define("bk-overflow", BkOverflow);
export {
  BkOverflow
};
//# sourceMappingURL=bk-overflow.js.map
