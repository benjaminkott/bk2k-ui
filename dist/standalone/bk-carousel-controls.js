import "./chunks/announcer-ChnNRclB.js";
import "./chunks/tokens-ddP0ebZQ.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./chunks/slots-BVo3O-Mr.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-DaJR7MpX.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-HQYLQhYW.js";
import "./chunks/shortcuts-YgZS8YMW.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import "./bk-carousel-item.js";
import "./chunks/pause-D6xjJll0.js";
import "./chunks/pause-circle-DqnIqHYF.js";
import "./chunks/play-circle-DUdQHhnI.js";
import { a, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { c, l, t as o } from "./chunks/i18n-PfFKELlG.js";
import { c as s } from "./chunks/anchor-C2IuVVOp.js";
import { n as i, r } from "./chunks/bk-carousel-DNOq5s-v.js";
import { t as e } from "./chunks/define-WfZfIn-y.js";
import { t as d } from "./chunks/styles-BFPFCrrC.js";
import "./bk-button.js";
import "./chunks/chevron-left-C4-IZ6bC.js";
import "./chunks/chevron-right-C5EFg70Y.js";
// dist/i18n/parts/load/components/bk-carousel-controls.js
l("en", "components/bk-carousel-controls", {
	nextSlide: "Next slide",
	previousSlide: "Previous slide"
}), c("components/bk-carousel-controls", { de: () => import("./chunks/bk-carousel-controls-CxLiYT6w.js") });
// dist/components/bk-carousel-controls.js
var f = class extends t {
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
	static styles = [d, u`
    :host { display: inline-flex; align-items: center; gap: var(--bk-carousel-controls-spacing, var(--bk-space-1)); }
    :host(:not(:state(linked))) { display: none; }
  `];
	connectedCallback() {
		super.connectedCallback(), this.link();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), i(this, null);
	}
	link() {
		if (!this.isConnected) return;
		let a = this.getRootNode(), n = this.htmlFor ? a.getElementById?.(this.htmlFor) ?? null : null;
		i(this, n?.localName === "bk-carousel" ? n : null);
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
		let t = r(this);
		if (!t) return n;
		let u = t.link.state();
		return a`<bk-button part="previous" variant="outline" size=${this.size} icon="chevron-left" label=${this.i18n.t("previousSlide")}
        ?disabled=${u.atStart} @click=${() => t.link.previous()}></bk-button>
      <bk-button part="next" variant="outline" size=${this.size} icon="chevron-right" label=${this.i18n.t("nextSlide")}
        ?disabled=${u.atEnd} @click=${() => t.link.next()}></bk-button>`;
	}
};
e("bk-carousel-controls", f);
export { f as BkCarouselControls };
