import { g as e, l as t, p as n, t as r, u as i } from "./chunks/define-ck1XlDEh.js";
import { t as a } from "./chunks/if-defined-C6fyPKcp.js";
import { t as o } from "./chunks/slots-CS9tU4ID.js";
import { t as s, v as c, x as l } from "./chunks/styles-BeN4emrq.js";
// dist/components/bk-brand.js
var u = class extends t {
	static shadowRootOptions = {
		...t.shadowRootOptions,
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
	slots = new o(this);
	constructor() {
		super(), this.collapsed = !1;
	}
	connectedCallback() {
		super.connectedCallback(), this.hasAttribute("translate") || this.setAttribute("translate", "no");
	}
	static styles = [
		s,
		l,
		c,
		e`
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
		let e = n`<span class="mark" ?hidden=${!this.slots.has("start")}><slot name="start"></slot></span><span class="name ${this.collapsed ? "sr-only" : ""}" ?hidden=${!this.slots.has()}><slot></slot></span>`;
		return this.href === void 0 ? n`<span class="brand" part="brand" translate="no">${e}</span>` : n`<a class="brand interactive" part="brand" translate="no" href=${this.href} target=${a(this.target)}
      rel=${a(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))}
      download=${this.download ?? i}>${e}</a>`;
	}
};
r("bk-brand", u);
export { u as BkBrand };
