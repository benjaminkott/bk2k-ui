import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-D_ZNj2WS.js";
import "./chunks/anchor-CTm-xIGo.js";
import "./chunks/registry-BTiSxoP0.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-BB4vMBTX.js";
import "./chunks/shortcuts-CnYSErhI.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-cokyRPHN.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-DhzMfPbw.js";
import { t as i } from "./chunks/if-defined-Cl56BkEC.js";
import { t as a } from "./chunks/define-C0eNrWwq.js";
import { c as o, l as s, t as c } from "./chunks/i18n-BSqUlzdX.js";
import { t as l } from "./chunks/slots-BtFY2vtW.js";
import { t as u } from "./chunks/styles-QZza-cKi.js";
import "./bk-button.js";
import "./chunks/bk-icon-4P29r_Z8.js";
import "./chunks/chevron-left-BHF34JzQ.js";
import "./chunks/chevron-right-CxqvZ6TS.js";
// dist/i18n/parts/load/components/bk-period-nav.js
s("en", "components/bk-period-nav", {
	periodCurrent: "Current period",
	periodNavLabel: "Period navigation",
	periodNext: "Next period",
	periodPrevious: "Previous period"
}), o("components/bk-period-nav", { de: () => import("./chunks/bk-period-nav-DqZoVYdu.js") });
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
