import "./chunks/tokens-ddP0ebZQ.js";
import { a, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { c, l, t as d } from "./chunks/i18n-PfFKELlG.js";
import { t as f } from "./chunks/define-WfZfIn-y.js";
import { a as i, l as e, o, r, s, t as p, u as m } from "./chunks/footnotes-BwFAHOHN.js";
import { t as h } from "./chunks/styles-BFPFCrrC.js";
// dist/i18n/parts/load/components/bk-footnote.js
l("en", "components/bk-footnote", { footnoteN: "Footnote {number}" }), c("components/bk-footnote", { de: () => import("./chunks/bk-footnote-o5xVuqyi.js") });
// dist/components/bk-footnote.js
var g = class extends t {
	static shadowRootOptions = {
		...t.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		note: {},
		ref: { state: !0 }
	};
	i18n = new d(this);
	internals = this.attachInternals();
	constructor() {
		super(), this.note = "";
	}
	connectedCallback() {
		super.connectedCallback(), p(this);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), s(this), r(this);
	}
	get number() {
		return this.ref?.number;
	}
	setFootnoteRef(a) {
		let n = this.ref;
		(n?.number !== a?.number || n?.index !== a?.index || n?.count !== a?.count || n?.note !== a?.note) && (this.ref = a);
	}
	reveal() {
		e(this, this.internals, this.renderRoot.querySelector("a"));
	}
	willUpdate(a) {
		a.has("note") && this.hasUpdated && m();
	}
	async getUpdateComplete() {
		let a = await super.getUpdateComplete();
		return await i(), await super.getUpdateComplete() && a;
	}
	static styles = [h, u`
    :host {
      display: inline;
      scroll-margin-block: var(--bk-footnote-scroll-margin, calc(var(--bk-shell-app-sticky-top, var(--bk-height-header, calc(var(--bk-control-md) + var(--bk-space-5)))) + var(--bk-space-4)));
    }
    sup {
      vertical-align: super; line-height: 0;
      font-size: var(--bk-footnote-font-size, 0.75em); font-weight: var(--bk-footnote-font-weight, var(--bk-weight-medium));
      font-variant-numeric: tabular-nums; font-style: normal; letter-spacing: normal;
    }
    a {
      position: relative; padding-inline: var(--bk-footnote-padding-inline, var(--bk-space-0));
      border-radius: var(--bk-footnote-radius, var(--bk-radius-xs));
      color: var(--bk-footnote-fg, var(--bk-link)); text-decoration: none;
      transition: background-color var(--bk-duration-slow) var(--bk-ease);
    }
    /* The hit area is at least --bk-target-min; the visible number stays small. */
    a::before { content: ""; position: absolute; inset: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    @media (hover: hover) {
      a:hover { color: var(--bk-footnote-hover-fg, var(--bk-link-hover)); text-decoration: underline; }
    }
    a:focus { outline: none; }
    a:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    :host(:state(target)) a { background: var(--bk-footnote-target-bg, var(--bk-accent-soft)); }
    @media (forced-colors: active) {
      a { color: LinkText; }
      :host(:state(target)) a { outline: var(--bk-border-width) solid Highlight; }
    }
  `];
	onClick = (a) => {
		this.ref && o(a) && (a.preventDefault(), this.ref.note.reveal());
	};
	render() {
		let t = this.ref;
		return t ? a`<sup part="marker"><a part="link" href="#${t.note.id}" aria-label=${this.i18n.t("footnoteN", { number: t.number })} @click=${this.onClick}>${t.number}</a></sup>` : n;
	}
};
f("bk-footnote", g);
export { g as BkFootnote };
