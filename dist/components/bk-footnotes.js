import { LitElement, css, html } from "lit";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { scheduleFootnotes } from "../internal/footnotes.js";
import { base } from "../internal/styles.js";
import "./bk-footnotes-item.js";
import "#bk/i18n/parts/en/components/bk-footnotes.js";
import "#bk/i18n/parts/de/components/bk-footnotes.js";
import "#bk/i18n/parts/load/components/bk-footnotes.js";
class BkFootnotes extends LitElement {
  static properties = {
    label: {}
  };
  i18n = new LocalizeController(this);
  internals = this.attachInternals();
  constructor() {
    super();
    this.internals.role = "list";
  }
  connectedCallback() {
    super.connectedCallback();
    scheduleFootnotes();
  }
  willUpdate() {
    this.internals.ariaLabel = this.label || this.i18n.t("footnotes");
  }
  static styles = [base, css`
    :host {
      display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: baseline; min-width: 0;
      column-gap: var(--bk-footnotes-gap, var(--bk-space-2));
      row-gap: var(--bk-footnotes-row-gap, var(--bk-space-1-5));
      font-size: var(--bk-footnotes-font-size, var(--bk-type-small)); line-height: var(--bk-line-height-body);
      color: var(--bk-footnotes-fg, var(--bk-text-muted));
    }
    /* The numbers of all notes share one column: the texts start on one line. */
    ::slotted(bk-footnotes-item) { --_bk-footnotes-subgrid: subgrid; --_bk-footnotes-gap: var(--bk-footnotes-gap, var(--bk-space-2)); }
  `];
  render() {
    return html`<slot></slot>`;
  }
}
define("bk-footnotes", BkFootnotes);
export {
  BkFootnotes
};
//# sourceMappingURL=bk-footnotes.js.map
