import "./chunks/tokens-B-dk20vn.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/announcer-ChnNRclB.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/layout-C9YVmIWa.js";
import "./chunks/loading-DJ3qrupp.js";
import "./chunks/slots-BPZzc_Aq.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-CJ2S_vwM.js";
import "./bk-spinner.js";
import "./chunks/shortcuts-CDgliryp.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BFiXnMTZ.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import "./bk-carousel-item.js";
import "./chunks/pause-D6xjJll0.js";
import "./chunks/pause-circle-DqnIqHYF.js";
import "./chunks/play-circle-DUdQHhnI.js";
import { a, n, u } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DGRS8iyw.js";
import { c, t as o } from "./chunks/i18n-B_REup1t.js";
import { c as s } from "./chunks/anchor-D-2u6MTc.js";
import { n as e, r } from "./chunks/bk-carousel-BJjYQ21y.js";
import { t as l } from "./chunks/styles-BzahBZEO.js";
import "./bk-button.js";
import "./chunks/chevron-left-C4-IZ6bC.js";
import "./chunks/chevron-right-C5EFg70Y.js";
// dist/i18n/parts/en/components/bk-carousel-controls.js
c("en", "components/bk-carousel-controls", {
	nextSlide: "Next slide",
	previousSlide: "Previous slide"
});
// dist/components/bk-carousel-controls.js
var d = class extends i {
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
	static styles = [l, u`
    :host { display: inline-flex; align-items: center; gap: var(--bk-carousel-controls-spacing, var(--bk-space-1)); }
    :host(:not(:state(linked))) { display: none; }
  `];
	connectedCallback() {
		super.connectedCallback(), this.link();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), e(this, null);
	}
	link() {
		if (!this.isConnected) return;
		let a = this.getRootNode(), n = this.htmlFor ? a.getElementById?.(this.htmlFor) ?? null : null;
		e(this, n?.localName === "bk-carousel" ? n : null);
	}
	willUpdate(a) {
		super.willUpdate(a), a.has("htmlFor") && a.get("htmlFor") !== void 0 && this.link();
		let n = r(this);
		n && n.link.state().multiple ? this.internals.states.add("linked") : this.internals.states.delete("linked");
	}
	updated(a) {
		super.updated(a);
		let n = r(this)?.carousel ?? null;
		for (let a of this.renderRoot.querySelectorAll("bk-button")) s(a, { controls: n });
	}
	render() {
		let u = r(this);
		if (!u) return n;
		let i = u.link.state();
		return a`<bk-button part="previous" variant="outline" size=${this.size} icon="chevron-left" label=${this.i18n.t("previousSlide")}
        ?disabled=${i.atStart} @click=${() => u.link.previous()}></bk-button>
      <bk-button part="next" variant="outline" size=${this.size} icon="chevron-right" label=${this.i18n.t("nextSlide")}
        ?disabled=${i.atEnd} @click=${() => u.link.next()}></bk-button>`;
	}
};
t("bk-carousel-controls", d);
export { d as BkCarouselControls };
