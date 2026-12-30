import { LitElement, css, html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { addFootnoteNote, clearFootnoteTarget, footnoteLetter, footnotesSettled, isPlainClick, removeFootnoteNote, revealFootnoteTarget, scheduleFootnotes } from "../internal/footnotes.js";
import { setHostVars } from "../internal/host-vars.js";
import { LinkController, sourceHost } from "../internal/link.js";
import { mutationObserver } from "../internal/server.js";
import { base } from "../internal/styles.js";
import "./bk-icon.js";
import "../icons/set/arrow-up.js";
import "#bk/i18n/parts/en/components/bk-footnotes-item.js";
import "#bk/i18n/parts/de/components/bk-footnotes-item.js";
import "#bk/i18n/parts/load/components/bk-footnotes-item.js";
function formatNoteDate(value, locale) {
  const m = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(value.trim());
  if (!m)
    return value;
  const [, y, mo, d] = m;
  const date = new Date(Date.UTC(Number(y), mo ? Number(mo) - 1 : 0, d ? Number(d) : 1));
  const options = d ? { dateStyle: "medium" } : mo ? { month: "short", year: "numeric" } : { year: "numeric" };
  return new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(date);
}
class BkFootnotesItem extends LitElement {
  static properties = {
    href: {},
    target: {},
    rel: {},
    date: {},
    number: { state: true },
    markers: { state: true }
  };
  i18n = new LocalizeController(this);
  links = new LinkController(this);
  internals = this.attachInternals();
  /** The `id` is the name of the note: a new id numbers the page again. */
  ids = mutationObserver(() => scheduleFootnotes());
  constructor() {
    super();
    this.markers = [];
    this.internals.role = "listitem";
  }
  connectedCallback() {
    super.connectedCallback();
    addFootnoteNote(this);
    this.ids.observe(this, { attributes: true, attributeFilter: ["id"] });
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.ids.disconnect();
    removeFootnoteNote(this);
    clearFootnoteTarget(this);
  }
  /** @internal */
  setFootnoteState(number, markers) {
    if (this.number !== number)
      this.number = number;
    if (markers.length !== this.markers.length || markers.some((m, i) => m !== this.markers[i]))
      this.markers = markers;
  }
  /** Moves the focus to the note, scrolls to it and marks it. A marker calls it. */
  reveal() {
    revealFootnoteTarget(this, this.internals, this.renderRoot.querySelector(".body"));
  }
  updated() {
    setHostVars(this, { "--_bk-footnotes-item-order": this.number === void 0 ? "" : String(this.number) });
  }
  async getUpdateComplete() {
    const done = await super.getUpdateComplete();
    await footnotesSettled();
    return await super.getUpdateComplete() && done;
  }
  static styles = [base, css`
    :host {
      display: grid; grid-column: 1 / -1; align-items: baseline; min-width: 0;
      grid-template-columns: var(--_bk-footnotes-subgrid, auto minmax(0, 1fr));
      column-gap: var(--_bk-footnotes-gap, var(--bk-space-2));
      order: var(--_bk-footnotes-item-order, 0);
      border-radius: var(--bk-footnotes-item-radius, var(--bk-radius-xs));
      scroll-margin-block: var(--bk-footnotes-item-scroll-margin, calc(var(--bk-shell-app-sticky-top, var(--bk-height-header, calc(var(--bk-control-md) + var(--bk-space-5)))) + var(--bk-space-4)));
      transition: background-color var(--bk-duration-slow) var(--bk-ease), box-shadow var(--bk-duration-slow) var(--bk-ease);
    }
    /* The mark spreads around the note with a ring of its own colour: the text keeps its place. */
    :host(:state(target)) {
      background: var(--bk-footnotes-item-target-bg, var(--bk-accent-soft));
      box-shadow: 0 0 0 var(--bk-space-1) var(--bk-footnotes-item-target-bg, var(--bk-accent-soft));
    }
    .number { color: var(--bk-footnotes-item-number-fg, var(--bk-text-muted)); font-variant-numeric: tabular-nums; text-align: end; }
    .body { min-width: 0; overflow-wrap: break-word; border-radius: var(--bk-footnotes-item-radius, var(--bk-radius-xs)); }
    .body:focus { outline: none; }
    .body:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .part::before { content: "·" / ""; margin-inline: var(--bk-footnotes-item-separator-gap, var(--bk-space-1)); }
    a { position: relative; color: var(--bk-footnotes-item-link-fg, var(--bk-link)); border-radius: var(--bk-radius-xs); }
    .source { text-decoration: underline; text-underline-offset: 0.2em; }
    @media (hover: hover) { a:hover { color: var(--bk-footnotes-item-link-hover-fg, var(--bk-link-hover)); } }
    a:focus { outline: none; }
    a:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    /* The hit area is at least --bk-target-min; the visible arrow and letters stay small. */
    .back::before { content: ""; position: absolute; inset: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    .backs { display: inline-flex; align-items: baseline; margin-inline-start: var(--bk-space-1-5); white-space: nowrap; }
    /* Each back link is as wide as the smallest target, so the letters a, b, … are targets that do not overlap. */
    .back {
      display: inline-flex; justify-content: center; align-self: center; min-inline-size: var(--bk-target-min);
      text-decoration: none; font-weight: var(--bk-weight-medium);
    }
    @media (hover: hover) { .back:hover { text-decoration: underline; } }
    bk-icon { --bk-icon-size: 1em; color: var(--bk-footnotes-item-number-fg, var(--bk-text-muted)); align-self: center; }
    .back bk-icon { color: inherit; }
    @media (forced-colors: active) {
      a { color: LinkText; }
      :host(:state(target)) { outline: var(--bk-border-width) solid Highlight; }
    }
  `];
  onBack = (e) => {
    if (!isPlainClick(e))
      return;
    e.preventDefault();
    const i = Number(e.currentTarget.dataset.index);
    this.markers[i]?.reveal();
  };
  renderBacks() {
    const markers = this.markers;
    if (!markers.length || this.number === void 0)
      return nothing;
    const label = (i) => this.i18n.t("footnoteBack", { label: markers.length > 1 ? `${this.number}${footnoteLetter(i)}` : String(this.number) });
    if (markers.length === 1) {
      return html`<span class="backs"><a class="back" part="back" href="#" data-index="0" aria-label=${label(0)} @click=${this.onBack}><bk-icon name="arrow-up"></bk-icon></a></span>`;
    }
    return html`<span class="backs"><bk-icon name="arrow-up"></bk-icon>${markers.map((_, i) => html`<a class="back" part="back" href="#" data-index=${i} aria-label=${label(i)} @click=${this.onBack}>${footnoteLetter(i)}</a>`)}</span>`;
  }
  render() {
    const locale = this.i18n.locale;
    const host = this.href ? sourceHost(this.href) || this.href : "";
    return html`<span class="number" part="number">${this.number ?? nothing}</span>
      <span class="body" part="body" tabindex="-1"><slot></slot>${this.href ? html`<span class="part"><a class="source" part="source" href=${this.links.href(this.href)} target=${ifDefined(this.target)} rel=${ifDefined(this.rel)} @click=${this.links.click}>${host}</a></span>` : nothing}${this.date ? html`<span class="part"><time part="date" datetime=${this.date}>${this.i18n.t("footnoteAsOf", { date: formatNoteDate(this.date, locale) })}</time></span>` : nothing}${this.renderBacks()}</span>`;
  }
}
define("bk-footnotes-item", BkFootnotesItem);
export {
  BkFootnotesItem
};
//# sourceMappingURL=bk-footnotes-item.js.map
