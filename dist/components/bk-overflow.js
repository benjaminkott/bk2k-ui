import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
import "./bk-button.js";
import { LateLoad } from "../internal/late.js";
import { lateParts } from "#bk/internal/late/bk-overflow.js";
import { lightDom, mutationObserver, resizeObserver } from "../internal/server.js";
import { emitDetail } from "../internal/events.js";
import "../icons/set/more-horiz.js";
import "#bk/i18n/parts/en/components/bk-overflow.js";
import "#bk/i18n/parts/de/components/bk-overflow.js";
const ENTRY_ATTRIBUTES = [
  "slot",
  "value",
  "tone",
  "href",
  "disabled",
  "disabled-reason",
  "aria-label",
  "label",
  "icon"
];
const moreParts = new LateLoad(lateParts, "bk-menu", "bk-menu-item", "bk-menu-divider");
class BkOverflow extends BkElement {
  static properties = {
    moreLabel: { attribute: "more-label" },
    size: { reflect: true, useDefault: true },
    variant: { reflect: true, useDefault: true },
    overflowed: { state: true }
  };
  i18n = new LocalizeController(this);
  resizer = resizeObserver(() => this.schedule());
  /** The entries of the menu slot are not slotted (a menu item outside of a menu is wrong in the accessibility tree).
      A new, removed or changed entry renders the menu again. */
  entryChanges = mutationObserver(() => this.requestUpdate());
  /** A visible item that changes its width (it upgrades, loads a font, changes its label) needs a new measure. */
  itemSizes = resizeObserver((entries) => {
    if (entries.some((e) => !e.target.hidden && Math.abs((e.borderBoxSize[0]?.inlineSize ?? 0) - (this.widths.get(e.target) ?? 0)) > 0.5))
      this.schedule();
  });
  /** The width of each item at the last measure. */
  widths = /* @__PURE__ */ new Map();
  frame = 0;
  /** The items this element hid (so an item the app hid itself stays hidden). */
  hiding = /* @__PURE__ */ new Set();
  constructor() {
    super();
    this.size = "md";
    this.variant = "ghost";
    this.overflowed = [];
  }
  static styles = [base, css`
    :host { display: block; min-inline-size: 0; position: relative; }
    .row { display: flex; align-items: center; gap: var(--bk-overflow-gap, var(--bk-space-cluster)); min-inline-size: 0; }
    ::slotted(*) { flex: none; }
    /* Without items in the menu the button keeps its room for measuring but does not show. */
    .more { flex: none; display: flex; }
    /* The menu loads late: until then only its button shows. */
    .more:not(:defined) > :not([slot]) { display: none; }
    .more.off { position: absolute; inset-block-start: 0; inset-inline-end: 0; visibility: hidden; pointer-events: none; }
  `];
  connectedCallback() {
    super.connectedCallback();
    this.resizer.observe(this);
    this.entryChanges.observe(this, { childList: true, subtree: true, characterData: true, attributeFilter: ENTRY_ATTRIBUTES });
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.resizer.disconnect();
    this.entryChanges.disconnect();
    this.itemSizes.disconnect();
    cancelAnimationFrame(this.frame);
  }
  updated(_changed) {
    super.updated(_changed);
    this.schedule();
  }
  /** The items: direct children (not menu entries) that the app did not hide itself. */
  get items() {
    return [...this.children].filter((el) => el instanceof HTMLElement && el.slot !== "menu" && (!el.hidden || this.hiding.has(el)));
  }
  /** The entries that are always in the menu. */
  get entries() {
    return [...lightDom(this)?.children ?? []].filter((el) => el.slot === "menu" && /^bk-menu-(item|divider)$/.test(el.localName));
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
    this.itemSizes.disconnect();
    this.widths.clear();
    items.forEach((el, i) => {
      this.widths.set(el, widths[i]);
      this.itemSizes.observe(el);
    });
    const button = more.getBoundingClientRect().width + gap;
    const room = this.clientWidth - (this.entries.length ? button : 0);
    const total = widths.reduce((a, b) => a + b, 0) + gap * Math.max(0, items.length - 1);
    let hidden = [];
    if (room > 0 && total > room) {
      const avail = this.clientWidth - button;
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
    const value = String(e.detail.value);
    if (value.startsWith("m")) {
      const item = this.entries[Number(value.slice(1))];
      if (item && !emitDetail(this, "select", { value: item.getAttribute("value") ?? "", item }, true))
        e.preventDefault();
      return;
    }
    const el = this.overflowed[Number(value)];
    if (!el)
      return;
    if (!el.hasAttribute("href"))
      el.click();
  };
  /** `updateComplete` includes the load of the menu. */
  async settling() {
    if (this.overflowed.length || this.entries.length)
      await moreParts.start();
  }
  render() {
    const hidden = this.overflowed;
    const entries = this.entries;
    if (hidden.length || entries.length)
      void moreParts.start();
    const entry = (el, i) => el.localName === "bk-menu-divider" ? html`<bk-menu-divider></bk-menu-divider>` : html`<bk-menu-item value=${`m${i}`} icon=${ifDefined(el.getAttribute("icon") ?? void 0)} tone=${ifDefined(el.getAttribute("tone") ?? void 0)}
          href=${ifDefined(el.getAttribute("href") ?? void 0)} ?disabled=${el.hasAttribute("disabled")}
          disabled-reason=${ifDefined(el.getAttribute("disabled-reason") || void 0)}>${this.nameOf(el)}</bk-menu-item>`;
    return html`<div class="row" part="base"><slot @slotchange=${() => this.schedule()}></slot>
      <bk-menu class="more ${hidden.length || entries.length ? "" : "off"}" part="more" placement="bottom-end" @select=${this.onSelect}>
        <bk-button slot="trigger" variant=${this.variant} size=${this.size} icon="more-horiz" label=${this.moreLabel || this.i18n.t("more")}></bk-button>
        ${hidden.map((el, i) => html`<bk-menu-item value=${String(i)} icon=${ifDefined(el.getAttribute("icon") ?? void 0)}
          href=${ifDefined(el.getAttribute("href") ?? void 0)} ?disabled=${el.hasAttribute("disabled")}
          disabled-reason=${ifDefined(el.getAttribute("disabled-reason") || void 0)}>${this.nameOf(el)}</bk-menu-item>`)}
        ${hidden.length && entries.length ? html`<bk-menu-divider></bk-menu-divider>` : nothing}
        ${entries.map(entry)}
      </bk-menu>
    </div>`;
  }
}
define("bk-overflow", BkOverflow);
export {
  BkOverflow
};
//# sourceMappingURL=bk-overflow.js.map
