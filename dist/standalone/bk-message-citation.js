import "./chunks/tokens-B-dk20vn.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/slots-C2tjcZWf.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/anchor-Dv7Zhfv4.js";
import "./chunks/shortcuts-ZyR_YE_q.js";
import "./bk-kbd.js";
import { a, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { i, t as e } from "./chunks/define-DhPnT8na.js";
import { t as o } from "./chunks/if-defined-Jy3ojgpy.js";
import { c, t as s } from "./chunks/i18n-CZhU98gG.js";
import { l, t as r } from "./chunks/link--LWXu_Hm.js";
import { t as d } from "./chunks/styles-BzahBZEO.js";
import "./bk-message-source.js";
import "./bk-tooltip.js";
// dist/i18n/parts/en/components/bk-message-citation.js
c("en", "components/bk-message-citation", {
	sourceIndex: "Source {index}",
	sourceN: "Source {index}: {name}"
});
// dist/components/bk-message-citation.js
var f = class extends i {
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
		let t = this.host ?? l(this.href), u = this.heading || t || this.href, i = u ? this.i18n.t("sourceN", {
			index: this.index,
			name: u
		}) : this.i18n.t("sourceIndex", { index: this.index }), e = [this.heading, t].filter(Boolean).join(" · "), c = this.href ? a`<a class="marker" part="marker" href=${this.links.href(this.href)} @click=${this.links.click} target=${o(this.target)} rel=${o(this.rel)} aria-label=${i}>${this.index}</a>` : a`<span class="marker" part="marker" role="img" aria-label=${i}>${this.index}</span>`;
		return this.href && e ? a`<bk-tooltip content=${e} placement="top">${c}</bk-tooltip>` : c ?? n;
	}
};
e("bk-message-citation", f);
export { f as BkMessageCitation };
