import { LitElement, css, html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";
import "./bk-button.js";
import "./bk-icon.js";
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "#bk/i18n/parts/en/components/bk-period-nav.js";
import "#bk/i18n/parts/de/components/bk-period-nav.js";
import "#bk/i18n/parts/load/components/bk-period-nav.js";
class BkPeriodNav extends LitElement {
  static properties = {
    previousHref: { attribute: "previous-href" },
    nextHref: { attribute: "next-href" },
    currentHref: { attribute: "current-href" },
    label: {},
    previousLabel: { attribute: "previous-label" },
    nextLabel: { attribute: "next-label" },
    currentLabel: { attribute: "current-label" },
    size: { reflect: true, useDefault: true }
  };
  i18n = new LocalizeController(this);
  slots = new SlotController(this);
  constructor() {
    super();
    this.size = "md";
  }
  static styles = [base, css`
    :host { display: block; }
    nav {
      display: flex; flex-wrap: wrap; align-items: center;
      gap: var(--bk-period-nav-gap, var(--bk-space-cluster));
    }
    .step { display: inline-flex; max-inline-size: 100%; align-items: center; gap: var(--bk-period-nav-gap, var(--bk-space-cluster)); }
    .range {
      color: var(--bk-period-nav-range-fg, var(--bk-text)); font-size: var(--bk-period-nav-range-size, var(--bk-type-body));
      font-weight: var(--bk-period-nav-range-weight, var(--bk-weight-medium)); line-height: var(--bk-line-height-body);
      font-variant-numeric: tabular-nums; text-wrap: balance;
    }
    .note {
      color: var(--bk-period-nav-note-fg, var(--bk-text-muted)); font-size: var(--bk-period-nav-note-size, var(--bk-type-small));
      line-height: var(--bk-line-height-body); flex: 1 1 auto;
    }
    .note[hidden] { display: none; }
    bk-icon:dir(rtl) { scale: -1 1; }
  `];
  arrow(kind, href, label) {
    return html`<bk-button part=${kind} size=${this.size} variant="outline" label=${label} href=${ifDefined(href || void 0)} ?disabled=${!href}
      rel=${ifDefined(href ? kind === "previous" ? "prev" : "next" : void 0)}>
      <bk-icon name=${kind === "previous" ? "chevron-left" : "chevron-right"} aria-hidden="true"></bk-icon>
    </bk-button>`;
  }
  render() {
    return html`<nav part="nav" aria-label=${this.label || this.i18n.t("periodNavLabel")}>
      <span class="step">
        ${this.arrow("previous", this.previousHref, this.previousLabel || this.i18n.t("periodPrevious"))}
        <span class="range" part="range"><slot></slot></span>
        ${this.arrow("next", this.nextHref, this.nextLabel || this.i18n.t("periodNext"))}
      </span>
      ${this.currentHref ? html`<bk-button part="current" size=${this.size} variant="outline" href=${this.currentHref}>${this.currentLabel || this.i18n.t("periodCurrent")}</bk-button>` : nothing}
      <span class="note" part="note" ?hidden=${!this.slots.has("note")}><slot name="note"></slot></span>
    </nav>`;
  }
}
define("bk-period-nav", BkPeriodNav);
export {
  BkPeriodNav
};
//# sourceMappingURL=bk-period-nav.js.map
