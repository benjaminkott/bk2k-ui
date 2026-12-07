import "./chunks/tokens-bv_cwaDR.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/if-defined-z_20pBRr.js";
import { c as a, l as o, t as s } from "./chunks/i18n-BcvrIcOe.js";
import { a as c, t as l } from "./chunks/define-Bn9pvQ8I.js";
import { a as u, c as d, i as f, l as p, n as m, o as h, r as g, u as _ } from "./chunks/footnotes-BeisMxLk.js";
import { t as v } from "./chunks/host-vars-DTKbhBPu.js";
import { l as y, t as b } from "./chunks/link-B4wBIz9J.js";
import { t as x } from "./chunks/styles-DasXxGNe.js";
import "./chunks/bk-icon-EHqYTWca.js";
import "./chunks/arrow-up-BfHTuP3c.js";
// dist/i18n/parts/load/components/bk-footnotes-item.js
o("en", "components/bk-footnotes-item", {
	footnoteAsOf: "As of {date}",
	footnoteBack: "Go back to reference {label}"
}), a("components/bk-footnotes-item", { de: () => import("./chunks/bk-footnotes-item-BmDoAX0V.js") });
// dist/components/bk-footnotes-item.js
function S(e, t) {
	let n = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(e.trim());
	if (!n) return e;
	let [, r, i, a] = n, o = new Date(Date.UTC(Number(r), i ? Number(i) - 1 : 0, a ? Number(a) : 1)), s = a ? { dateStyle: "medium" } : i ? {
		month: "short",
		year: "numeric"
	} : { year: "numeric" };
	return new Intl.DateTimeFormat(t, {
		...s,
		timeZone: "UTC"
	}).format(o);
}
var C = class extends n {
	static properties = {
		href: {},
		target: {},
		rel: {},
		date: {},
		number: { state: !0 },
		markers: { state: !0 }
	};
	i18n = new s(this);
	links = new b(this);
	internals = this.attachInternals();
	ids = c(() => _());
	constructor() {
		super(), this.markers = [], this.internals.role = "listitem";
	}
	connectedCallback() {
		super.connectedCallback(), m(this), this.ids.observe(this, {
			attributes: !0,
			attributeFilter: ["id"]
		});
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.ids.disconnect(), d(this), g(this);
	}
	setFootnoteState(e, t) {
		this.number !== e && (this.number = e), (t.length !== this.markers.length || t.some((e, t) => e !== this.markers[t])) && (this.markers = t);
	}
	reveal() {
		p(this, this.internals, this.renderRoot.querySelector(".body"));
	}
	updated() {
		v(this, { "--_bk-footnotes-item-order": this.number === void 0 ? "" : String(this.number) });
	}
	async getUpdateComplete() {
		let e = await super.getUpdateComplete();
		return await u(), await super.getUpdateComplete() && e;
	}
	static styles = [x, r`
    :host {
      display: grid; grid-column: 1 / -1; align-items: baseline; min-width: 0;
      grid-template-columns: var(--_bk-footnotes-subgrid, auto minmax(0, 1fr));
      column-gap: var(--_bk-footnotes-gap, var(--bk-space-2));
      order: var(--_bk-footnotes-item-order, 0);
      border-radius: var(--bk-footnotes-item-radius, var(--bk-radius-xs));
      scroll-margin-block: var(--bk-footnotes-item-scroll-margin, calc(var(--bk-shell-app-sticky-top, var(--bk-height-header, calc(var(--bk-control-md) + var(--bk-space-5)))) + var(--bk-space-4)));
      transition: background-color var(--bk-duration-slow) var(--bk-ease), box-shadow var(--bk-duration-slow) var(--bk-ease);
    }
    /* The mark spreads around the note with a ring of its own colour: the text keeps its place. */
    :host(:state(target)) {
      background: var(--bk-footnotes-item-target-bg, var(--bk-accent-soft));
      box-shadow: 0 0 0 var(--bk-space-1) var(--bk-footnotes-item-target-bg, var(--bk-accent-soft));
    }
    .number { color: var(--bk-footnotes-item-number-fg, var(--bk-text-muted)); font-variant-numeric: tabular-nums; text-align: end; }
    .body { min-width: 0; overflow-wrap: break-word; border-radius: var(--bk-footnotes-item-radius, var(--bk-radius-xs)); }
    .body:focus { outline: none; }
    .body:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .part::before { content: "·" / ""; margin-inline: var(--bk-footnotes-item-separator-gap, var(--bk-space-1)); }
    a { position: relative; color: var(--bk-footnotes-item-link-fg, var(--bk-link)); border-radius: var(--bk-radius-xs); }
    .source { text-decoration: underline; text-underline-offset: 0.2em; }
    @media (hover: hover) { a:hover { color: var(--bk-footnotes-item-link-hover-fg, var(--bk-link-hover)); } }
    a:focus { outline: none; }
    a:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    /* The hit area is at least --bk-target-min; the visible arrow and letters stay small. */
    .back::before { content: ""; position: absolute; inset: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    .backs { display: inline-flex; align-items: baseline; margin-inline-start: var(--bk-space-1-5); white-space: nowrap; }
    /* Each back link is as wide as the smallest target, so the letters a, b, … are targets that do not overlap. */
    .back {
      display: inline-flex; justify-content: center; align-self: center; min-inline-size: var(--bk-target-min);
      text-decoration: none; font-weight: var(--bk-weight-medium);
    }
    @media (hover: hover) { .back:hover { text-decoration: underline; } }
    bk-icon { --bk-icon-size: 1em; color: var(--bk-footnotes-item-number-fg, var(--bk-text-muted)); align-self: center; }
    .back bk-icon { color: inherit; }
    @media (forced-colors: active) {
      a { color: LinkText; }
      :host(:state(target)) { outline: var(--bk-border-width) solid Highlight; }
    }
  `];
	onBack = (e) => {
		if (!h(e)) return;
		e.preventDefault();
		let t = Number(e.currentTarget.dataset.index);
		this.markers[t]?.reveal();
	};
	renderBacks() {
		let n = this.markers;
		if (!n.length || this.number === void 0) return t;
		let r = (e) => this.i18n.t("footnoteBack", { label: n.length > 1 ? `${this.number}${f(e)}` : String(this.number) });
		return n.length === 1 ? e`<span class="backs"><a class="back" part="back" href="#" data-index="0" aria-label=${r(0)} @click=${this.onBack}><bk-icon name="arrow-up"></bk-icon></a></span>` : e`<span class="backs"><bk-icon name="arrow-up"></bk-icon>${n.map((t, n) => e`<a class="back" part="back" href="#" data-index=${n} aria-label=${r(n)} @click=${this.onBack}>${f(n)}</a>`)}</span>`;
	}
	render() {
		let n = this.i18n.locale, r = this.href ? y(this.href) || this.href : "";
		return e`<span class="number" part="number">${this.number ?? t}</span>
      <span class="body" part="body" tabindex="-1"><slot></slot>${this.href ? e`<span class="part"><a class="source" part="source" href=${this.links.href(this.href)} target=${i(this.target)} rel=${i(this.rel)} @click=${this.links.click}>${r}</a></span>` : t}${this.date ? e`<span class="part"><time part="date" datetime=${this.date}>${this.i18n.t("footnoteAsOf", { date: S(this.date, n) })}</time></span>` : t}${this.renderBacks()}</span>`;
	}
};
l("bk-footnotes-item", C);
export { C as BkFootnotesItem };
