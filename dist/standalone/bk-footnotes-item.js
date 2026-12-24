import "./chunks/tokens-Chigt90c.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { t as f } from "./chunks/if-defined-Jy3ojgpy.js";
import { c, l, t as s } from "./chunks/i18n-D3y5_9G0.js";
import { a as e, t as h } from "./chunks/define-BakTEp2d.js";
import { a as g, c as d, i, l as p, n as m, o, r, u as _ } from "./chunks/footnotes-BwFAHOHN.js";
import { t as v } from "./chunks/host-vars-DdccxEVF.js";
import { l as y, t as b } from "./chunks/link--LWXu_Hm.js";
import { t as x } from "./chunks/styles-X0gPQvC3.js";
import "./chunks/bk-icon-oxJRSr-w.js";
import "./chunks/arrow-up-BebhA1Kr.js";
// dist/i18n/parts/load/components/bk-footnotes-item.js
l("en", "components/bk-footnotes-item", {
	footnoteAsOf: "As of {date}",
	footnoteBack: "Go back to reference {label}"
}), c("components/bk-footnotes-item", { de: () => import("./chunks/bk-footnotes-item-7LGXwlKc.js") });
var S = class extends t {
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
	ids = e(() => _());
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
		super.disconnectedCallback(), this.ids.disconnect(), d(this), r(this);
	}
	setFootnoteState(a, n) {
		this.number !== a && (this.number = a), (n.length !== this.markers.length || n.some((a, n) => a !== this.markers[n])) && (this.markers = n);
	}
	reveal() {
		p(this, this.internals, this.renderRoot.querySelector(".body"));
	}
	updated() {
		v(this, { "--_bk-footnotes-item-order": this.number === void 0 ? "" : String(this.number) });
	}
	async getUpdateComplete() {
		let a = await super.getUpdateComplete();
		return await g(), await super.getUpdateComplete() && a;
	}
	static styles = [x, u`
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
	onBack = (a) => {
		if (!o(a)) return;
		a.preventDefault();
		let n = Number(a.currentTarget.dataset.index);
		this.markers[n]?.reveal();
	};
	renderBacks() {
		let t = this.markers;
		if (!t.length || this.number === void 0) return n;
		let u = (a) => this.i18n.t("footnoteBack", { label: t.length > 1 ? `${this.number}${i(a)}` : String(this.number) });
		return t.length === 1 ? a`<span class="backs"><a class="back" part="back" href="#" data-index="0" aria-label=${u(0)} @click=${this.onBack}><bk-icon name="arrow-up"></bk-icon></a></span>` : a`<span class="backs"><bk-icon name="arrow-up"></bk-icon>${t.map((n, t) => a`<a class="back" part="back" href="#" data-index=${t} aria-label=${u(t)} @click=${this.onBack}>${i(t)}</a>`)}</span>`;
	}
	render() {
		let t = this.i18n.locale, u = this.href ? y(this.href) || this.href : "";
		return a`<span class="number" part="number">${this.number ?? n}</span>
      <span class="body" part="body" tabindex="-1"><slot></slot>${this.href ? a`<span class="part"><a class="source" part="source" href=${this.links.href(this.href)} target=${f(this.target)} rel=${f(this.rel)} @click=${this.links.click}>${u}</a></span>` : n}${this.date ? a`<span class="part"><time part="date" datetime=${this.date}>${this.i18n.t("footnoteAsOf", { date: (
		// dist/components/bk-footnotes-item.js
		function(a, n) {
			let t = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(a.trim());
			if (!t) return a;
			let [, u, f, c] = t, l = new Date(Date.UTC(Number(u), f ? Number(f) - 1 : 0, c ? Number(c) : 1));
			return new Intl.DateTimeFormat(n, {
				...c ? { dateStyle: "medium" } : f ? {
					month: "short",
					year: "numeric"
				} : { year: "numeric" },
				timeZone: "UTC"
			}).format(l);
		})(this.date, t) })}</time></span>` : n}${this.renderBacks()}</span>`;
	}
};
h("bk-footnotes-item", S);
export { S as BkFootnotesItem };
