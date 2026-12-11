import "./chunks/tokens-DG-CTQUZ.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/link-B4wBIz9J.js";
import "./chunks/loading-B37QBUkv.js";
import "./chunks/anchor-CNX3nt2F.js";
import "./chunks/registry-BTiSxoP0.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-CoBb_GtV.js";
import "./chunks/shortcuts-D7-yA44n.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-cokyRPHN.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/if-defined-z_20pBRr.js";
import { t as a } from "./chunks/define-DLf_4gxE.js";
import { c as o, l as s, t as c } from "./chunks/i18n-C25ICsGB.js";
import { t as l } from "./chunks/slots-KIBWtW6G.js";
import { t as u } from "./chunks/styles-R5Ao6OjN.js";
import "./bk-button.js";
import "./chunks/bk-icon-CQXAArPQ.js";
import "./chunks/chevron-left-BHF34JzQ.js";
import "./chunks/chevron-right-CxqvZ6TS.js";
// dist/i18n/parts/load/components/bk-period-nav.js
s("en", "components/bk-period-nav", {
	periodCurrent: "Current period",
	periodNavLabel: "Period navigation",
	periodNext: "Next period",
	periodPrevious: "Previous period"
}), o("components/bk-period-nav", { de: () => import("./chunks/bk-period-nav-Bwnt9ynu.js") });
// dist/components/bk-period-nav.js
var d = class extends n {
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
	i18n = new c(this);
	slots = new l(this);
	constructor() {
		super(), this.size = "md";
	}
	static styles = [u, r`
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
	arrow(t, n, r) {
		return e`<bk-button part=${t} size=${this.size} variant="outline" label=${r} href=${i(n || void 0)} ?disabled=${!n}
      rel=${i(n ? t === "previous" ? "prev" : "next" : void 0)}>
      <bk-icon name=${t === "previous" ? "chevron-left" : "chevron-right"} aria-hidden="true"></bk-icon>
    </bk-button>`;
	}
	render() {
		return e`<nav part="nav" aria-label=${this.label || this.i18n.t("periodNavLabel")}>
      <span class="step">
        ${this.arrow("previous", this.previousHref, this.previousLabel || this.i18n.t("periodPrevious"))}
        <span class="range" part="range"><slot></slot></span>
        ${this.arrow("next", this.nextHref, this.nextLabel || this.i18n.t("periodNext"))}
      </span>
      ${this.currentHref ? e`<bk-button part="current" size=${this.size} variant="outline" href=${this.currentHref}>${this.currentLabel || this.i18n.t("periodCurrent")}</bk-button>` : t}
      <span class="note" part="note" ?hidden=${!this.slots.has("note")}><slot name="note"></slot></span>
    </nav>`;
	}
};
a("bk-period-nav", d);
export { d as BkPeriodNav };
