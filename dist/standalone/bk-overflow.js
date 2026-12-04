import { a as e, l as t, t as n } from "./chunks/lit-CWIsG8Ds.js";
import { t as r } from "./chunks/if-defined-C45FBiZz.js";
import { t as i } from "./chunks/i18n-CEhOMRwM.js";
import { i as a, t as o } from "./chunks/define-CPJ_o_GO.js";
import { t as s } from "./chunks/styles-Bz8F79EW.js";
import "./bk-button.js";
import "./bk-menu.js";
import "./bk-menu-item.js";
import "./chunks/more-horiz-mUorHvCo.js";
// dist/components/bk-overflow.js
var c = class extends n {
	static properties = {
		moreLabel: { attribute: "more-label" },
		size: {
			reflect: !0,
			useDefault: !0
		},
		overflowed: { state: !0 }
	};
	i18n = new i(this);
	resizer = a(() => this.schedule());
	frame = 0;
	hiding = /* @__PURE__ */ new Set();
	constructor() {
		super(), this.size = "md", this.overflowed = [];
	}
	static styles = [s, t`
    :host { display: block; min-inline-size: 0; position: relative; }
    .row { display: flex; align-items: center; gap: var(--bk-overflow-gap, var(--bk-space-cluster)); min-inline-size: 0; }
    ::slotted(*) { flex: none; }
    /* Without items in the menu the button keeps its room for measuring but does not show. */
    .more { flex: none; display: flex; }
    .more.off { position: absolute; inset-block-start: 0; inset-inline-end: 0; visibility: hidden; pointer-events: none; }
  `];
	connectedCallback() {
		super.connectedCallback(), this.resizer.observe(this);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.resizer.disconnect(), cancelAnimationFrame(this.frame);
	}
	updated(e) {
		super.updated(e), this.schedule();
	}
	get items() {
		return [...this.children].filter((e) => e instanceof HTMLElement && (!e.hidden || this.hiding.has(e)));
	}
	schedule() {
		this.frame ||= requestAnimationFrame(() => {
			this.frame = 0, this.measure();
		});
	}
	measure() {
		let e = this.renderRoot.querySelector(".row"), t = this.renderRoot.querySelector(".more");
		if (!e || !t) return;
		for (let e of this.hiding) e.hidden = !1;
		this.hiding.clear();
		let n = this.items, r = parseFloat(getComputedStyle(e).columnGap) || 0, i = n.map((e) => e.getBoundingClientRect().width), a = this.clientWidth, o = i.reduce((e, t) => e + t, 0) + r * Math.max(0, n.length - 1), s = [];
		if (a > 0 && o > a) {
			let e = a - t.getBoundingClientRect().width - r, o = n.map((e, t) => ({
				i: t,
				p: Number(e.dataset.overflowPriority) || 1
			})).sort((e, t) => t.p - e.p || e.i - t.i), c = /* @__PURE__ */ new Set(), l = 0;
			for (let { i: t } of o) {
				let n = l + (c.size ? r : 0) + i[t];
				n > e || (c.add(t), l = n);
			}
			s = n.filter((e, t) => !c.has(t));
		}
		let c = s.find((e) => e.matches(":focus-within"));
		for (let e of s) e.hidden = !0, this.hiding.add(e);
		c && t.querySelector("bk-button")?.focus(), (s.length !== this.overflowed.length || s.some((e, t) => e !== this.overflowed[t])) && (this.overflowed = s);
	}
	nameOf(e) {
		return e.getAttribute("aria-label") || e.getAttribute("label") || (e.textContent ?? "").replace(/\s+/g, " ").trim();
	}
	onSelect = (e) => {
		e.stopPropagation();
		let t = this.overflowed[Number(e.detail.value)];
		t && (t.hasAttribute("href") || t.click());
	};
	render() {
		let t = this.overflowed;
		return e`<div class="row" part="base"><slot @slotchange=${() => this.schedule()}></slot>
      <bk-menu class="more ${t.length ? "" : "off"}" part="more" placement="bottom-end" @select=${this.onSelect}>
        <bk-button slot="trigger" variant="ghost" size=${this.size} icon="more-horiz" label=${this.moreLabel || this.i18n.t("more")}></bk-button>
        ${t.map((t, n) => e`<bk-menu-item value=${String(n)} icon=${r(t.getAttribute("icon") ?? void 0)}
          href=${r(t.getAttribute("href") ?? void 0)} ?disabled=${t.hasAttribute("disabled")}>${this.nameOf(t)}</bk-menu-item>`)}
      </bk-menu>
    </div>`;
	}
};
o("bk-overflow", c);
export { c as BkOverflow };
