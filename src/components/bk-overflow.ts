import { LitElement, css, html, type PropertyValues } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
import type { MenuSelectDetail } from "./bk-menu.js";
import "./bk-button.js";
import "./bk-menu.js";
import "./bk-menu-item.js";
import { resizeObserver } from "../internal/server.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/more-horiz.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-overflow.js";
import "#bk/i18n/parts/de/components/bk-overflow.js";
import "#bk/i18n/parts/load/components/bk-overflow.js";
// end of texts

/**
 * A row of items that adapts to the width: the items that do not fit move into a "More" menu, in order.
 * A toolbar, a row of filter chips, the actions in a card header. Layout and behaviour only, no surface.
 *
 * ```html
 * <bk-overflow>
 *   <bk-button variant="ghost" icon="format-bold">Bold</bk-button>
 *   <bk-button variant="ghost" icon="format-italic">Italic</bk-button>
 *   <bk-button variant="ghost" href="/help" data-overflow-priority="2">Help</bk-button>
 * </bk-overflow>
 * ```
 *
 * - **Items.** Every direct child is an item. Items that do not fit receive `hidden` and appear in the menu with
 *   their name (`aria-label`, `label` or the text) and `icon`. Choosing a menu entry acts on the original
 *   item: the item receives a `click` (a link item opens its `href`). Items stay in their order. A disabled item shows as disabled.
 * - **Priority.** `data-overflow-priority="2"` on an item makes it stay in the row longer (a higher number stays longer; no
 *   value counts as 1). Items with equal priority move into the menu from the end of the row.
 * - **Measuring.** A `ResizeObserver` measures once per change of size, in a frame, never in `render()`. The
 *   items have their natural width when measured. When the row becomes wider, the items return.
 * - **Focus.** If the focused item moves into the menu, focus moves to the "More" button.
 *
 * i18n key: `more` (name of the button; `more-label` overrides it).
 *
 * @slot - The items.
 * @csspart base - The row.
 * @csspart more - The "More" menu of the items that do not fit.
 * @cssprop --bk-overflow-gap - Space between the items (default --bk-space-cluster).
 * @a11y The menu button is a real button with `aria-haspopup="menu"`; the menu follows the APG menu button pattern (see `<bk-menu>`). Hidden items are out of the tab order and the accessibility tree.
 * @tag bk-overflow
 */
export class BkOverflow extends LitElement {
  static properties = {
    moreLabel: { attribute: "more-label" },
    size: { reflect: true, useDefault: true },
    overflowed: { state: true },
  };

  /** Name of the "More" button (default: i18n `more`). */
  declare moreLabel: string | undefined;
  /** Size of the "More" button: `sm`, `md` (default) or `lg`. */
  declare size: "sm" | "md" | "lg";
  private declare overflowed: HTMLElement[];

  private i18n = new LocalizeController(this);
  private resizer = resizeObserver(() => this.schedule());
  private frame = 0;
  /** The items this element hid (so an item the app hid itself stays hidden). */
  private hiding = new Set<HTMLElement>();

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

  protected updated(_changed: PropertyValues) {
    super.updated(_changed);
    this.schedule();
  }

  /** The items: direct children that the app did not hide itself. */
  private get items() {
    return [...this.children].filter((el): el is HTMLElement => el instanceof HTMLElement && (!el.hidden || this.hiding.has(el)));
  }

  private schedule() {
    if (this.frame) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.measure();
    });
  }

  /** Shows every item, measures, and hides the ones that do not fit. Layout reads: only here, once per change. */
  private measure() {
    const row = this.renderRoot.querySelector<HTMLElement>(".row");
    const more = this.renderRoot.querySelector<HTMLElement>(".more");
    if (!row || !more) return;
    for (const el of this.hiding) el.hidden = false;
    this.hiding.clear();
    const items = this.items;
    const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
    const widths = items.map((el) => el.getBoundingClientRect().width);
    const room = this.clientWidth;
    const total = widths.reduce((a, b) => a + b, 0) + gap * Math.max(0, items.length - 1);
    let hidden: HTMLElement[] = [];
    if (room > 0 && total > room) {
      const avail = room - more.getBoundingClientRect().width - gap;
      // The items that stay: by priority (high first), then by place in the row.
      const order = items.map((el, i) => ({ i, p: Number(el.dataset.overflowPriority) || 1 })).sort((a, b) => b.p - a.p || a.i - b.i);
      const keep = new Set<number>();
      let used = 0;
      for (const { i } of order) {
        const next = used + (keep.size ? gap : 0) + widths[i];
        if (next > avail) continue;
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
    if (focused) more.querySelector<HTMLElement>("bk-button")?.focus();
    if (hidden.length !== this.overflowed.length || hidden.some((el, i) => el !== this.overflowed[i])) this.overflowed = hidden;
  }

  private nameOf(el: HTMLElement) {
    return el.getAttribute("aria-label") || el.getAttribute("label") || (el.textContent ?? "").replace(/\s+/g, " ").trim();
  }

  private onSelect = (e: CustomEvent<MenuSelectDetail>) => {
    e.stopPropagation(); // a choice in the row, not a command for the page
    const el = this.overflowed[Number(e.detail.value)];
    if (!el) return;
    // A link opens through its href; the item gets the click so its listeners run.
    if (!el.hasAttribute("href")) el.click();
  };

  render() {
    const hidden = this.overflowed;
    return html`<div class="row" part="base"><slot @slotchange=${() => this.schedule()}></slot>
      <bk-menu class="more ${hidden.length ? "" : "off"}" part="more" placement="bottom-end" @select=${this.onSelect}>
        <bk-button slot="trigger" variant="ghost" size=${this.size} icon="more-horiz" label=${this.moreLabel || this.i18n.t("more")}></bk-button>
        ${hidden.map((el, i) => html`<bk-menu-item value=${String(i)} icon=${ifDefined(el.getAttribute("icon") ?? undefined)}
          href=${ifDefined(el.getAttribute("href") ?? undefined)} ?disabled=${el.hasAttribute("disabled")}>${this.nameOf(el)}</bk-menu-item>`)}
      </bk-menu>
    </div>`;
  }
}

define("bk-overflow", BkOverflow);

declare global {
  interface HTMLElementTagNameMap { "bk-overflow": BkOverflow; }
}
