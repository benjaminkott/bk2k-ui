import "./chunks/announcer-6tMlCOq1.js";
import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/if-defined-Cl56BkEC.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-D_ZNj2WS.js";
import "./chunks/slots-BV_uGfN5.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/bk-icon-qATM_Mhb.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-BB4vMBTX.js";
import "./chunks/shortcuts-CLabnPBi.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-cokyRPHN.js";
import "./bk-carousel-item.js";
import "./chunks/pause-BSRvKif9.js";
import "./chunks/pause-circle-Bf1GFmnK.js";
import "./chunks/play-circle-BwcQLMlo.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-DhzMfPbw.js";
import { c as i, l as a, t as o } from "./chunks/i18n-BrtEqEf8.js";
import { c as s } from "./chunks/anchor-CTm-xIGo.js";
import { n as c, r as l } from "./chunks/bk-carousel-BoHuVnsR.js";
import { t as u } from "./chunks/define-CYsaBO-m.js";
import { t as d } from "./chunks/styles-QZza-cKi.js";
import "./bk-button.js";
import "./chunks/chevron-left-BHF34JzQ.js";
import "./chunks/chevron-right-CxqvZ6TS.js";
// dist/i18n/parts/load/components/bk-carousel-controls.js
a("en", "components/bk-carousel-controls", {
	nextSlide: "Next slide",
	previousSlide: "Previous slide"
}), i("components/bk-carousel-controls", { de: () => import("./chunks/bk-carousel-controls-BHRDTG_Z.js") });
// dist/components/bk-carousel-controls.js
var f = class extends n {
	static properties = {
		htmlFor: { attribute: "for" },
		size: {
			reflect: !0,
			useDefault: !0
		}
	};
	i18n = new o(this);
	internals = this.attachInternals();
	constructor() {
		super(), this.size = "md";
	}
	static styles = [d, r`
    :host { display: inline-flex; align-items: center; gap: var(--bk-carousel-controls-spacing, var(--bk-space-1)); }
    :host(:not(:state(linked))) { display: none; }
  `];
	connectedCallback() {
		super.connectedCallback(), this.link();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), c(this, null);
	}
	link() {
		if (!this.isConnected) return;
		let e = this.getRootNode(), t = this.htmlFor ? e.getElementById?.(this.htmlFor) ?? null : null;
		c(this, t?.localName === "bk-carousel" ? t : null);
	}
	willUpdate(e) {
		super.willUpdate(e), e.has("htmlFor") && e.get("htmlFor") !== void 0 && this.link();
		let t = l(this);
		t && t.link.state().multiple ? this.internals.states.add("linked") : this.internals.states.delete("linked");
	}
	updated(e) {
		super.updated(e);
		let t = l(this)?.carousel ?? null;
		for (let e of this.renderRoot.querySelectorAll("bk-button")) s(e, { controls: t });
	}
	render() {
		let n = l(this);
		if (!n) return t;
		let r = n.link.state();
		return e`<bk-button part="previous" variant="outline" size=${this.size} icon="chevron-left" label=${this.i18n.t("previousSlide")}
        ?disabled=${r.atStart} @click=${() => n.link.previous()}></bk-button>
      <bk-button part="next" variant="outline" size=${this.size} icon="chevron-right" label=${this.i18n.t("nextSlide")}
        ?disabled=${r.atEnd} @click=${() => n.link.next()}></bk-button>`;
	}
};
u("bk-carousel-controls", f);
export { f as BkCarouselControls };
