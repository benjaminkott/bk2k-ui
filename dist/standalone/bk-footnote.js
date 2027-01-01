import "./chunks/look-DOEVNJBy.js";
import { K as e, Y as p, _ as n, c, ct as i, et as h, it as d, t, tt as f } from "./chunks/base-s3v2ML2a.js";
import { a, l, o, r, s, t as m, u } from "./chunks/footnotes-BCGVlNqx.js";
// dist/i18n/parts/en/components/bk-footnote.js
c("en", "components/bk-footnote", { footnoteN: "Footnote {number}" });
// dist/components/bk-footnote.js
var g = class extends p {
	static shadowRootOptions = {
		...h.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		note: {},
		ref: { state: !0 }
	};
	i18n = new t(this);
	internals = this.attachInternals();
	constructor() {
		super(), this.note = "";
	}
	connectedCallback() {
		super.connectedCallback(), m(this);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), s(this), r(this);
	}
	get number() {
		return this.ref?.number;
	}
	setFootnoteRef(e) {
		let p = this.ref;
		(p?.number !== e?.number || p?.index !== e?.index || p?.count !== e?.count || p?.note !== e?.note) && (this.ref = e);
	}
	reveal() {
		l(this, this.internals, this.renderRoot.querySelector("a"));
	}
	willUpdate(e) {
		e.has("note") && this.hasUpdated && u();
	}
	async settling() {
		await a();
	}
	static styles = [n, i`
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
		this.ref && o(e) && (e.preventDefault(), this.ref.note.reveal());
	};
	render() {
		let e = this.ref;
		return e ? d`<sup part="marker"><a part="link" href="#${e.note.id}" aria-label=${this.i18n.t("footnoteN", { number: e.number })} @click=${this.onClick}>${e.number}</a></sup>` : f;
	}
};
e("bk-footnote", g);
export { g as BkFootnote };
