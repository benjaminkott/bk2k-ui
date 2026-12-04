import { a as e, l as t, n, t as r } from "./chunks/lit-CWIsG8Ds.js";
import { t as i } from "./chunks/if-defined-C45FBiZz.js";
import { t as a } from "./chunks/define-CPJ_o_GO.js";
import { t as o } from "./chunks/link-BLPs7s4s.js";
import { t as s } from "./chunks/slots-CS9tU4ID.js";
import { t as c, v as l, x as u } from "./chunks/styles-Bz8F79EW.js";
// dist/components/bk-brand.js
var d = class extends r {
	static shadowRootOptions = {
		...r.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		href: {},
		target: {},
		rel: {},
		download: {},
		collapsed: {
			type: Boolean,
			reflect: !0
		}
	};
	slots = new s(this);
	links = new o(this);
	constructor() {
		super(), this.collapsed = !1;
	}
	connectedCallback() {
		super.connectedCallback(), this.hasAttribute("translate") || this.setAttribute("translate", "no");
	}
	static styles = [
		c,
		u,
		l,
		t`
    :host { display: inline-flex; min-width: 0; vertical-align: middle; }
    .brand {
      position: relative; display: flex; align-items: center; gap: var(--bk-brand-gap, var(--bk-space-2)); min-width: 0;
      font-size: var(--bk-brand-font-size, var(--bk-text-md)); font-weight: var(--bk-brand-font-weight, var(--bk-weight-semibold));
      color: var(--bk-brand-fg, var(--bk-text)); text-decoration: none;
    }
    a.brand {
      padding: var(--bk-brand-padding, var(--bk-space-1)); margin: calc(-1 * var(--bk-brand-padding, var(--bk-space-1)));
      border-radius: var(--bk-brand-radius, var(--bk-radius-sm));
      --_bk-interactive-hover: var(--bk-brand-hover-bg, var(--bk-hover));
      --_bk-interactive-pressed: var(--bk-brand-active-bg, var(--bk-pressed));
    }
    .name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .mark { display: grid; place-items: center; flex: none; inline-size: var(--bk-brand-mark-box, auto); }
    /* A logo takes the mark size as its height and keeps its ratio: a wide logo stays wide. */
    ::slotted(img), ::slotted(svg) { inline-size: auto; block-size: var(--bk-brand-mark-size, var(--bk-icon-lg)); }
    ::slotted(bk-icon) {
      inline-size: var(--bk-brand-mark-size, var(--bk-icon-lg)); block-size: var(--bk-brand-mark-size, var(--bk-icon-lg));
      --bk-icon-size: var(--bk-brand-mark-size, var(--bk-icon-lg));
    }
  `
	];
	get truncated() {
		let e = this.renderRoot?.querySelector(".name");
		return !!e && !this.collapsed && e.scrollWidth > e.clientWidth + 1;
	}
	render() {
		let t = e`<span class="mark" ?hidden=${!this.slots.has("start")}><slot name="start"></slot></span><span class="name ${this.collapsed ? "sr-only" : ""}" ?hidden=${!this.slots.has()}><slot></slot></span>`;
		return this.href === void 0 ? e`<span class="brand" part="brand" translate="no">${t}</span>` : e`<a class="brand interactive" part="brand" translate="no" href=${this.links.href(this.href)} @click=${this.links.click} target=${i(this.target)}
      rel=${i(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))}
      download=${this.download ?? n}>${t}</a>`;
	}
};
a("bk-brand", d);
export { d as BkBrand };
