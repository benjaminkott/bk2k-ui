import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./bk-carousel-item.js";
import { K as e, Y as o, _ as l, c, ct as i, it as a, t, tt as s } from "./chunks/base-s3v2ML2a.js";
import { K as u } from "./chunks/common-_JV9Pund.js";
import { n, r } from "./chunks/bk-carousel-DfzQH6OW.js";
import "./chunks/icons-shared-p8-lX0Ir.js";
// dist/i18n/parts/en/components/bk-carousel-controls.js
c("en", "components/bk-carousel-controls", {
	nextSlide: "Next slide",
	previousSlide: "Previous slide"
});
// dist/components/bk-carousel-controls.js
var d = class extends o {
	static properties = {
		htmlFor: { attribute: "for" },
		size: {
			reflect: !0,
			useDefault: !0
		}
	};
	i18n = new t(this);
	internals = this.attachInternals();
	constructor() {
		super(), this.size = "md";
	}
	static styles = [l, i`
    :host { display: inline-flex; align-items: center; gap: var(--bk-carousel-controls-spacing, var(--bk-space-1)); }
    :host(:not(:state(linked))) { display: none; }
  `];
	connectedCallback() {
		super.connectedCallback(), this.link();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), n(this, null);
	}
	link() {
		if (!this.isConnected) return;
		let e = this.getRootNode(), o = this.htmlFor ? e.getElementById?.(this.htmlFor) ?? null : null;
		n(this, o?.localName === "bk-carousel" ? o : null);
	}
	willUpdate(e) {
		super.willUpdate(e), e.has("htmlFor") && e.get("htmlFor") !== void 0 && this.link();
		let o = r(this);
		o && o.link.state().multiple ? this.internals.states.add("linked") : this.internals.states.delete("linked");
	}
	updated(e) {
		super.updated(e);
		let o = r(this)?.carousel ?? null;
		for (let e of this.renderRoot.querySelectorAll("bk-button")) u(e, { controls: o });
	}
	render() {
		let e = r(this);
		if (!e) return s;
		let o = e.link.state();
		return a`<bk-button part="previous" variant="outline" size=${this.size} icon="chevron-left" label=${this.i18n.t("previousSlide")}
        ?disabled=${o.atStart} @click=${() => e.link.previous()}></bk-button>
      <bk-button part="next" variant="outline" size=${this.size} icon="chevron-right" label=${this.i18n.t("nextSlide")}
        ?disabled=${o.atEnd} @click=${() => e.link.next()}></bk-button>`;
	}
};
e("bk-carousel-controls", d);
export { d as BkCarouselControls };
