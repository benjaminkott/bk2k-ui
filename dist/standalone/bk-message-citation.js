import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { K as e, Y as d, _ as n, c, ct as i, et as a, it as o, t, tt as r } from "./chunks/base-s3v2ML2a.js";
import { st as l } from "./chunks/common-_JV9Pund.js";
import { h as u, s } from "./chunks/state-C5jUTwtS.js";
import "./bk-message-source.js";
// dist/i18n/parts/en/components/bk-message-citation.js
c("en", "components/bk-message-citation", {
	sourceIndex: "Source {index}",
	sourceN: "Source {index}: {name}"
});
// dist/components/bk-message-citation.js
var f = class extends d {
	static shadowRootOptions = {
		...a.shadowRootOptions,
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
	i18n = new t(this);
	links = new s(this);
	constructor() {
		super(), this.index = 0, this.href = "", this.heading = "";
	}
	static styles = [n, i`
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
		let e = this.host ?? u(this.href), d = this.heading || e || this.href, n = d ? this.i18n.t("sourceN", {
			index: this.index,
			name: d
		}) : this.i18n.t("sourceIndex", { index: this.index }), c = [this.heading, e].filter(Boolean).join(" · "), i = this.href ? o`<a class="marker" part="marker" href=${this.links.href(this.href)} @click=${this.links.click} target=${l(this.target)} rel=${l(this.rel)} aria-label=${n}>${this.index}</a>` : o`<span class="marker" part="marker" role="img" aria-label=${n}>${this.index}</span>`;
		return this.href && c ? o`<bk-tooltip content=${c} placement="top">${i}</bk-tooltip>` : i ?? r;
	}
};
e("bk-message-citation", f);
export { f as BkMessageCitation };
