import "./chunks/tokens-B-dk20vn.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/layout-C9YVmIWa.js";
import "./chunks/loading-DJ3qrupp.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/anchor-Dv7Zhfv4.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./bk-spinner.js";
import "./chunks/shortcuts-ZyR_YE_q.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BFiXnMTZ.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import { a, n, u } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DhPnT8na.js";
import { t as e } from "./chunks/if-defined-Jy3ojgpy.js";
import { c, t as s } from "./chunks/i18n-CZhU98gG.js";
import { n as o } from "./chunks/slots-C2tjcZWf.js";
import { t as l } from "./chunks/styles-BzahBZEO.js";
import "./bk-button.js";
import "./chunks/bk-icon-B8wE5OBX.js";
import "./chunks/chevron-left-C4-IZ6bC.js";
import "./chunks/chevron-right-C5EFg70Y.js";
// dist/i18n/parts/en/components/bk-nav-period.js
c("en", "components/bk-nav-period", {
	periodCurrent: "Current period",
	periodNavLabel: "Period navigation",
	periodNext: "Next period",
	periodPrevious: "Previous period"
});
// dist/components/bk-nav-period.js
var r = class extends i {
	static properties = {
		previousHref: { attribute: "previous-href" },
		nextHref: { attribute: "next-href" },
		currentHref: { attribute: "current-href" },
		label: {},
		previousLabel: { attribute: "previous-label" },
		nextLabel: { attribute: "next-label" },
		currentLabel: { attribute: "current-label" },
		size: {
			reflect: !0,
			useDefault: !0
		}
	};
	i18n = new s(this);
	slots = new o(this);
	constructor() {
		super(), this.size = "md";
	}
	static styles = [l, u`
    :host { display: block; }
    nav {
      display: flex; flex-wrap: wrap; align-items: center;
      gap: var(--bk-nav-period-gap, var(--bk-space-cluster));
    }
    .step { display: inline-flex; max-inline-size: 100%; align-items: center; gap: var(--bk-nav-period-gap, var(--bk-space-cluster)); }
    .range {
      color: var(--bk-nav-period-range-fg, var(--bk-text)); font-size: var(--bk-nav-period-range-size, var(--bk-type-body));
      font-weight: var(--bk-nav-period-range-weight, var(--bk-weight-medium)); line-height: var(--bk-line-height-body);
      font-variant-numeric: tabular-nums; text-wrap: balance;
    }
    .note {
      color: var(--bk-nav-period-note-fg, var(--bk-text-muted)); font-size: var(--bk-nav-period-note-size, var(--bk-type-small));
      line-height: var(--bk-line-height-body); flex: 1 1 auto;
    }
    .note[hidden] { display: none; }
    bk-icon:dir(rtl) { scale: -1 1; }
  `];
	arrow(n, u, i) {
		return a`<bk-button part=${n} size=${this.size} variant="outline" label=${i} href=${e(u || void 0)} ?disabled=${!u}
      rel=${e(u ? n === "previous" ? "prev" : "next" : void 0)}>
      <bk-icon name=${n === "previous" ? "chevron-left" : "chevron-right"} aria-hidden="true"></bk-icon>
    </bk-button>`;
	}
	render() {
		return a`<nav part="nav" aria-label=${this.label || this.i18n.t("periodNavLabel")}>
      <span class="step">
        ${this.arrow("previous", this.previousHref, this.previousLabel || this.i18n.t("periodPrevious"))}
        <span class="range" part="range"><slot></slot></span>
        ${this.arrow("next", this.nextHref, this.nextLabel || this.i18n.t("periodNext"))}
      </span>
      ${this.currentHref ? a`<bk-button part="current" size=${this.size} variant="outline" href=${this.currentHref}>${this.currentLabel || this.i18n.t("periodCurrent")}</bk-button>` : n}
      <span class="note" part="note" ?hidden=${!this.slots.has("note")}><slot name="note"></slot></span>
    </nav>`;
	}
};
t("bk-nav-period", r);
export { r as BkNavPeriod };
