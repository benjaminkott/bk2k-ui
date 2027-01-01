import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import { K as e, W as s, Y as n, _ as r, c, ct as a, it as o, t, tt as i } from "./chunks/base-DaKMC_vQ.js";
import { st as l } from "./chunks/common-B4VP6NqQ.js";
import "./chunks/icons-shared-BTLH2kHh.js";
// dist/i18n/parts/en/components/bk-nav-period.js
c("en", "components/bk-nav-period", {
	periodCurrent: "Current period",
	periodNavLabel: "Period navigation",
	periodNext: "Next period",
	periodPrevious: "Previous period"
});
// dist/components/bk-nav-period.js
var u = class extends n {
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
	i18n = new t(this);
	slots = new s(this);
	constructor() {
		super(), this.size = "md";
	}
	static styles = [r, a`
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
	arrow(e, s, n) {
		return o`<bk-button part=${e} size=${this.size} variant="outline" label=${n} href=${l(s || void 0)} ?disabled=${!s}
      rel=${l(s ? e === "previous" ? "prev" : "next" : void 0)}>
      <bk-icon name=${e === "previous" ? "chevron-left" : "chevron-right"} aria-hidden="true"></bk-icon>
    </bk-button>`;
	}
	render() {
		return o`<nav part="nav" aria-label=${this.label || this.i18n.t("periodNavLabel")}>
      <span class="step">
        ${this.arrow("previous", this.previousHref, this.previousLabel || this.i18n.t("periodPrevious"))}
        <span class="range" part="range"><slot></slot></span>
        ${this.arrow("next", this.nextHref, this.nextLabel || this.i18n.t("periodNext"))}
      </span>
      ${this.currentHref ? o`<bk-button part="current" size=${this.size} variant="outline" href=${this.currentHref}>${this.currentLabel || this.i18n.t("periodCurrent")}</bk-button>` : i}
      <span class="note" part="note" ?hidden=${!this.slots.has("note")}><slot name="note"></slot></span>
    </nav>`;
	}
};
e("bk-nav-period", u);
export { u as BkNavPeriod };
