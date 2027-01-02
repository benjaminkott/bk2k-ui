import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./bk-carousel-item.js";
import { X as e, _ as s, at as l, c, lt as i, nt as a, q as o, t } from "./chunks/base-BHYrK8c5.js";
import { K as u } from "./chunks/common-DByvcmBg.js";
import { n, r } from "./chunks/bk-carousel-RtMhtirs.js";
import "./chunks/icons-shared-D12Y9uf9.js";
// dist/i18n/parts/en/components/bk-carousel-controls.js
c("en", "components/bk-carousel-controls", {
	nextSlide: "Next slide",
	previousSlide: "Previous slide"
});
// dist/components/bk-carousel-controls.js
var d = class extends e {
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
	static styles = [s, i`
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
		let e = this.getRootNode(), s = this.htmlFor ? e.getElementById?.(this.htmlFor) ?? null : null;
		n(this, s?.localName === "bk-carousel" ? s : null);
	}
	willUpdate(e) {
		super.willUpdate(e), e.has("htmlFor") && e.get("htmlFor") !== void 0 && this.link();
		let s = r(this);
		s && s.link.state().multiple ? this.internals.states.add("linked") : this.internals.states.delete("linked");
	}
	updated(e) {
		super.updated(e);
		let s = r(this)?.carousel ?? null;
		for (let e of this.renderRoot.querySelectorAll("bk-button")) u(e, { controls: s });
	}
	render() {
		let e = r(this);
		if (!e) return a;
		let s = e.link.state();
		return l`<bk-button part="previous" variant="outline" size=${this.size} icon="chevron-left" label=${this.i18n.t("previousSlide")}
        ?disabled=${s.atStart} @click=${() => e.link.previous()}></bk-button>
      <bk-button part="next" variant="outline" size=${this.size} icon="chevron-right" label=${this.i18n.t("nextSlide")}
        ?disabled=${s.atEnd} @click=${() => e.link.next()}></bk-button>`;
	}
};
o("bk-carousel-controls", d);
export { d as BkCarouselControls };
