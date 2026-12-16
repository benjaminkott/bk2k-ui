import "./chunks/tokens-B_UORkn_.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/slots-Bc0p0vp4.js";
import "./chunks/anchor-CTm-xIGo.js";
import "./chunks/resolve-length-BB4vMBTX.js";
import "./chunks/shortcuts-ChBus-ni.js";
import "./bk-kbd.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-DhzMfPbw.js";
import { t as i } from "./chunks/if-defined-Cl56BkEC.js";
import { c as a, l as o, t as s } from "./chunks/i18n-DfLHF1bm.js";
import { t as c } from "./chunks/define-DqLHte68.js";
import { l, t as u } from "./chunks/link--LWXu_Hm.js";
import { t as d } from "./chunks/styles-QZza-cKi.js";
import "./bk-message-source.js";
import "./bk-tooltip.js";
// dist/i18n/parts/load/components/bk-message-citation.js
o("en", "components/bk-message-citation", {
	sourceIndex: "Source {index}",
	sourceN: "Source {index}: {name}"
}), a("components/bk-message-citation", { de: () => import("./chunks/bk-message-citation-CNuJHHpU.js") });
// dist/components/bk-message-citation.js
var f = class extends n {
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
	i18n = new s(this);
	links = new u(this);
	constructor() {
		super(), this.index = 0, this.href = "", this.heading = "";
	}
	static styles = [d, r`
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
c("bk-message-citation", f);
export { f as BkMessageCitation };
