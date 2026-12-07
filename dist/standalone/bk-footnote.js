import "./chunks/tokens-bv_cwaDR.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { c as i, l as a, t as o } from "./chunks/i18n-D71puL-b.js";
import { t as s } from "./chunks/define-BvAAyfAu.js";
import { a as c, l, o as u, r as d, s as f, t as p, u as m } from "./chunks/footnotes-BeisMxLk.js";
import { t as h } from "./chunks/styles-DasXxGNe.js";
// dist/i18n/parts/load/components/bk-footnote.js
a("en", "components/bk-footnote", { footnoteN: "Footnote {number}" }), i("components/bk-footnote", { de: () => import("./chunks/bk-footnote-DT6JdHNZ.js") });
// dist/components/bk-footnote.js
var g = class extends n {
	static shadowRootOptions = {
		...n.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		note: {},
		ref: { state: !0 }
	};
	i18n = new o(this);
	internals = this.attachInternals();
	constructor() {
		super(), this.note = "";
	}
	connectedCallback() {
		super.connectedCallback(), p(this);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), f(this), d(this);
	}
	get number() {
		return this.ref?.number;
	}
	setFootnoteRef(e) {
		let t = this.ref;
		(t?.number !== e?.number || t?.index !== e?.index || t?.count !== e?.count || t?.note !== e?.note) && (this.ref = e);
	}
	reveal() {
		l(this, this.internals, this.renderRoot.querySelector("a"));
	}
	willUpdate(e) {
		e.has("note") && this.hasUpdated && m();
	}
	async getUpdateComplete() {
		let e = await super.getUpdateComplete();
		return await c(), await super.getUpdateComplete() && e;
	}
	static styles = [h, r`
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
	onClick = (e) => {
		this.ref && u(e) && (e.preventDefault(), this.ref.note.reveal());
	};
	render() {
		let n = this.ref;
		return n ? e`<sup part="marker"><a part="link" href="#${n.note.id}" aria-label=${this.i18n.t("footnoteN", { number: n.number })} @click=${this.onClick}>${n.number}</a></sup>` : t;
	}
};
s("bk-footnote", g);
export { g as BkFootnote };
