import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/if-defined-z_20pBRr.js";
import { t as a } from "./chunks/i18n-CNsBRNPu.js";
import { t as o } from "./chunks/define-CzVPD4Zi.js";
import { t as s } from "./chunks/link-CWSMsx04.js";
import { t as c } from "./chunks/styles-DwSR-9a3.js";
import { sourceHost as l } from "./bk-message-source.js";
import "./bk-tooltip.js";
// dist/components/bk-message-citation.js
var u = class extends n {
	static shadowRootOptions = {
		...n.shadowRootOptions,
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
	i18n = new a(this);
	links = new s(this);
	constructor() {
		super(), this.index = 0, this.href = "", this.heading = "";
	}
	static styles = [c, r`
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
		let n = this.host ?? l(this.href), r = this.heading || n || this.href, a = r ? this.i18n.t("sourceN", {
			index: this.index,
			name: r
		}) : this.i18n.t("sourceIndex", { index: this.index }), o = [this.heading, n].filter(Boolean).join(" · "), s = this.href ? e`<a class="marker" part="marker" href=${this.links.href(this.href)} @click=${this.links.click} target=${i(this.target)} rel=${i(this.rel)} aria-label=${a}>${this.index}</a>` : e`<span class="marker" part="marker" role="img" aria-label=${a}>${this.index}</span>`;
		return this.href && o ? e`<bk-tooltip content=${o} placement="top">${s}</bk-tooltip>` : s ?? t;
	}
};
o("bk-message-citation", u);
export { u as BkMessageCitation };
