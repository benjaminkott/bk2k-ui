import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { F as e, K as t, W as n, Y as r, _ as i, ct as a, et as o, it as d, tt as c, z as l } from "./chunks/base-DaKMC_vQ.js";
import { st as u } from "./chunks/common-YuB8hGS8.js";
import { s } from "./chunks/state-C5jUTwtS.js";
// dist/components/bk-brand.js
var f = class extends r {
	static shadowRootOptions = {
		...o.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		href: {},
		target: {},
		rel: {},
		download: {},
		collapsed: { type: Boolean }
	};
	slots = new n(this);
	links = new s(this);
	constructor() {
		super(), this.collapsed = !1;
	}
	static styles = [
		i,
		l,
		e,
		a`
    :host { display: inline-flex; min-width: min-content; vertical-align: middle; }
    .brand {
      /* The minimum of the name column is 0 and the mark column has the width of the mark. So the minimum width of the
         brand is the width of the mark and the gap, and only the name shrinks. */
      position: relative; display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, max-content);
      justify-content: start; align-items: center; gap: var(--bk-brand-gap, var(--bk-space-2)); min-width: 0;
      font-size: var(--bk-brand-font-size, var(--bk-text-md)); font-weight: var(--bk-brand-font-weight, var(--bk-weight-semibold));
      font-family: var(--bk-brand-font, inherit); text-transform: var(--bk-brand-transform, none);
      color: var(--bk-brand-fg, var(--bk-text)); text-decoration: none;
    }
    a.brand {
      padding: var(--bk-brand-padding, var(--bk-space-1)); margin: calc(-1 * var(--bk-brand-padding, var(--bk-space-1)));
      border-radius: var(--bk-brand-radius, var(--bk-radius-sm));
      /* A logo link has no fill under the pointer: the pointer cursor and the focus ring are enough. */
      --_bk-interactive-hover: var(--bk-brand-hover-bg, transparent);
      --_bk-interactive-pressed: var(--bk-brand-active-bg, transparent);
    }
    .brand.marked { grid-template-columns: max-content; }
    /* Clip only the inline axis: the ellipsis still works, and a tall display font keeps the tops and bottoms of its glyphs. */
    .name { min-width: 0; overflow-x: clip; overflow-y: visible; text-overflow: ellipsis; white-space: nowrap; }
    .mark { display: grid; place-items: center; inline-size: var(--bk-brand-mark-box, auto); }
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
		let e = d`<span class="mark" ?hidden=${!this.slots.has("start")}><slot name="start"></slot></span><span class="name ${this.collapsed ? "sr-only" : ""}" ?hidden=${!this.slots.has()}><slot></slot></span>`, t = this.slots.has("start") ? "marked" : "";
		return this.href === void 0 ? d`<span class="brand ${t}" part="brand" translate="no">${e}</span>` : d`<a class="brand interactive ${t}" part="brand" translate="no" href=${this.links.href(this.href)} @click=${this.links.click} target=${u(this.target)}
      rel=${u(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))}
      download=${this.download ?? c}>${e}</a>`;
	}
};
t("bk-brand", f);
export { f as BkBrand };
