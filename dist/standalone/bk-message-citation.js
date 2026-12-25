import "./chunks/tokens-yUStV4Ic.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/slots-Cd1uug7b.js";
import "./chunks/anchor-C2IuVVOp.js";
import "./chunks/resolve-length-HQYLQhYW.js";
import "./chunks/shortcuts-YgZS8YMW.js";
import "./bk-kbd.js";
import { a, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { t as i } from "./chunks/if-defined-Jy3ojgpy.js";
import { c, l, t as s } from "./chunks/i18n-PfFKELlG.js";
import { t as e } from "./chunks/define-C1_30Ewy.js";
import { l as o, t as r } from "./chunks/link--LWXu_Hm.js";
import { t as d } from "./chunks/styles-BFPFCrrC.js";
import "./bk-message-source.js";
import "./bk-tooltip.js";
// dist/i18n/parts/load/components/bk-message-citation.js
l("en", "components/bk-message-citation", {
	sourceIndex: "Source {index}",
	sourceN: "Source {index}: {name}"
}), c("components/bk-message-citation", { de: () => import("./chunks/bk-message-citation-Bvvek-Pb.js") });
// dist/components/bk-message-citation.js
var f = class extends t {
	static shadowRootOptions = {
		...t.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		index: { type: Number },
		href: {},
		heading: {},
		host: {},
		target: {},
		rel: {}
	};
	i18n = new s(this);
	links = new r(this);
	constructor() {
		super(), this.index = 0, this.href = "", this.heading = "";
	}
	static styles = [d, u`
    :host { display: inline; }
    bk-tooltip { vertical-align: baseline; }
    .marker {
      display: inline-grid; place-items: center; box-sizing: border-box;
      min-inline-size: var(--bk-message-citation-size, 1.4em); block-size: var(--bk-message-citation-size, 1.4em); padding-inline: var(--bk-space-1);
      border-radius: var(--bk-message-citation-radius, var(--bk-radius-full));
      background: var(--bk-message-citation-bg, var(--bk-accent-soft)); color: var(--bk-message-citation-fg, var(--bk-accent-text));
      font-size: var(--bk-message-citation-font-size, var(--bk-text-2xs)); font-weight: var(--bk-weight-semibold); font-variant-numeric: tabular-nums;
      line-height: 1; text-decoration: none; vertical-align: text-top;
    }
    @media (hover: hover) {
      a.marker:hover { background: var(--bk-message-citation-hover-bg, color-mix(in oklch, var(--bk-accent-soft), var(--bk-hover))); }
    }
    a.marker:focus { outline: none; }
    a.marker:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    @media (forced-colors: active) { .marker { border: var(--bk-border-width) solid LinkText; color: LinkText; } }
  `];
	render() {
		let t = this.host ?? o(this.href), u = this.heading || t || this.href, c = u ? this.i18n.t("sourceN", {
			index: this.index,
			name: u
		}) : this.i18n.t("sourceIndex", { index: this.index }), l = [this.heading, t].filter(Boolean).join(" · "), s = this.href ? a`<a class="marker" part="marker" href=${this.links.href(this.href)} @click=${this.links.click} target=${i(this.target)} rel=${i(this.rel)} aria-label=${c}>${this.index}</a>` : a`<span class="marker" part="marker" role="img" aria-label=${c}>${this.index}</span>`;
		return this.href && l ? a`<bk-tooltip content=${l} placement="top">${s}</bk-tooltip>` : s ?? n;
	}
};
e("bk-message-citation", f);
export { f as BkMessageCitation };
