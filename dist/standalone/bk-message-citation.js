import { g as e, l as t, p as n, t as r, u as i } from "./chunks/define-ck1XlDEh.js";
import { t as a } from "./chunks/if-defined-C6fyPKcp.js";
import { t as o } from "./chunks/i18n-CW5us3ys.js";
import { t as s } from "./chunks/styles-BeN4emrq.js";
import { sourceHost as c } from "./bk-message-source.js";
import "./bk-tooltip.js";
// dist/components/bk-message-citation.js
var l = class extends t {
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
	i18n = new o(this);
	constructor() {
		super(), this.index = 0, this.href = "", this.heading = "";
	}
	static styles = [s, e`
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
		let e = this.host ?? c(this.href), t = this.heading || e || this.href, r = t ? this.i18n.t("sourceN", {
			index: this.index,
			name: t
		}) : this.i18n.t("sourceIndex", { index: this.index }), o = [this.heading, e].filter(Boolean).join(" · "), s = this.href ? n`<a class="marker" part="marker" href=${this.href} target=${a(this.target)} rel=${a(this.rel)} aria-label=${r}>${this.index}</a>` : n`<span class="marker" part="marker" role="img" aria-label=${r}>${this.index}</span>`;
		return this.href && o ? n`<bk-tooltip content=${o} placement="top">${s}</bk-tooltip>` : s ?? i;
	}
};
r("bk-message-citation", l);
export { l as BkMessageCitation };
