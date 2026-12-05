import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/i18n-DFfGgd3d.js";
import { c as a } from "./chunks/anchor-CNX3nt2F.js";
import { n as o, r as s } from "./chunks/bk-carousel-Biz7t8sL.js";
import { t as c } from "./chunks/define-DkVeu7e9.js";
import { t as l } from "./chunks/styles-CaeyhYDA.js";
import "./bk-button.js";
import "./chunks/chevron-left-BHF34JzQ.js";
import "./chunks/chevron-right-CxqvZ6TS.js";
// dist/components/bk-carousel-controls.js
var u = class extends n {
	static properties = {
		htmlFor: { attribute: "for" },
		size: {
			reflect: !0,
			useDefault: !0
		}
	};
	i18n = new i(this);
	internals = this.attachInternals();
	constructor() {
		super(), this.size = "md";
	}
	static styles = [l, r`
    :host { display: inline-flex; align-items: center; gap: var(--bk-carousel-controls-spacing, var(--bk-space-1)); }
    :host(:not(:state(linked))) { display: none; }
  `];
	connectedCallback() {
		super.connectedCallback(), this.link();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), o(this, null);
	}
	link() {
		if (!this.isConnected) return;
		let e = this.getRootNode(), t = this.htmlFor ? e.getElementById?.(this.htmlFor) ?? null : null;
		o(this, t?.localName === "bk-carousel" ? t : null);
	}
	willUpdate(e) {
		super.willUpdate(e), e.has("htmlFor") && e.get("htmlFor") !== void 0 && this.link();
		let t = s(this);
		t && t.link.state().multiple ? this.internals.states.add("linked") : this.internals.states.delete("linked");
	}
	updated(e) {
		super.updated(e);
		let t = s(this)?.carousel ?? null;
		for (let e of this.renderRoot.querySelectorAll("bk-button")) a(e, { controls: t });
	}
	render() {
		let n = s(this);
		if (!n) return t;
		let r = n.link.state();
		return e`<bk-button part="previous" variant="outline" size=${this.size} icon="chevron-left" label=${this.i18n.t("previousSlide")}
        ?disabled=${r.atStart} @click=${() => n.link.previous()}></bk-button>
      <bk-button part="next" variant="outline" size=${this.size} icon="chevron-right" label=${this.i18n.t("nextSlide")}
        ?disabled=${r.atEnd} @click=${() => n.link.next()}></bk-button>`;
	}
};
c("bk-carousel-controls", u);
export { u as BkCarouselControls };
