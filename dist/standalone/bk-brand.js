import { a as e, f as t, l as n, o as r, t as i } from "./chunks/define-DuHOzgPA.js";
import { t as a } from "./chunks/if-defined-V0NKH5eD.js";
import { t as o } from "./chunks/slots-CS9tU4ID.js";
import { p as s, t as c, u as l } from "./chunks/styles-DGcyDZbc.js";
// dist/components/bk-brand.js
var u = class extends e {
	static shadowRootOptions = {
		...e.shadowRootOptions,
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
	static styles = [
		c,
		s,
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
      --_hover: var(--bk-brand-hover-bg, var(--bk-hover));
      --_pressed: var(--bk-brand-active-bg, var(--bk-pressed));
    }
    .name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .mark { display: grid; place-items: center; flex: none; inline-size: var(--bk-brand-mark-box, auto); }
    ::slotted(img), ::slotted(svg), ::slotted(bk-icon) {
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
		let e = n`<span class="mark" ?hidden=${!this.slots.has("start")}><slot name="start"></slot></span><span class="name ${this.collapsed ? "sr-only" : ""}"><slot></slot></span>`;
		return this.href === void 0 ? n`<span class="brand" part="brand">${e}</span>` : n`<a class="brand interactive" part="brand" href=${this.href} target=${a(this.target)}
      rel=${a(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))}
      download=${this.download ?? r}>${e}</a>`;
	}
};
i("bk-brand", u);
export { u as BkBrand };
