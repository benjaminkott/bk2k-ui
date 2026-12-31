import "./chunks/tokens-B-dk20vn.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a, n, u } from "./chunks/lit-CE6ENMV5.js";
import { i, s, t } from "./chunks/define-DhPnT8na.js";
import { t as m } from "./chunks/if-defined-Jy3ojgpy.js";
import { c, t as h } from "./chunks/i18n-CZhU98gG.js";
import { a as f, c as e, i as d, l, n as p, o, r, u as g } from "./chunks/footnotes-BwFAHOHN.js";
import { t as _ } from "./chunks/host-vars-DdccxEVF.js";
import { l as v, t as y } from "./chunks/link--LWXu_Hm.js";
import { t as b } from "./chunks/styles-BzahBZEO.js";
import "./chunks/bk-icon-B8wE5OBX.js";
import "./chunks/arrow-up-BebhA1Kr.js";
// dist/i18n/parts/en/components/bk-footnotes-item.js
c("en", "components/bk-footnotes-item", {
	footnoteAsOf: "As of {date}",
	footnoteBack: "Go back to reference {label}"
});
var x = class extends i {
	static properties = {
		href: {},
		target: {},
		rel: {},
		date: {},
		number: { state: !0 },
		markers: { state: !0 }
	};
	i18n = new h(this);
	links = new y(this);
	internals = this.attachInternals();
	ids = s(() => g());
	constructor() {
		super(), this.markers = [], this.internals.role = "listitem";
	}
	connectedCallback() {
		super.connectedCallback(), p(this), this.ids.observe(this, {
			attributes: !0,
			attributeFilter: ["id"]
		});
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.ids.disconnect(), e(this), r(this);
	}
	setFootnoteState(a, n) {
		this.number !== a && (this.number = a), (n.length !== this.markers.length || n.some((a, n) => a !== this.markers[n])) && (this.markers = n);
	}
	reveal() {
		l(this, this.internals, this.renderRoot.querySelector(".body"));
	}
	updated() {
		_(this, { "--_bk-footnotes-item-order": this.number === void 0 ? "" : String(this.number) });
	}
	async settling() {
		await f();
	}
	static styles = [b, u`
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
		let u = this.markers;
		if (!u.length || this.number === void 0) return n;
		let i = (a) => this.i18n.t("footnoteBack", { label: u.length > 1 ? `${this.number}${d(a)}` : String(this.number) });
		return u.length === 1 ? a`<span class="backs"><a class="back" part="back" href="#" data-index="0" aria-label=${i(0)} @click=${this.onBack}><bk-icon name="arrow-up"></bk-icon></a></span>` : a`<span class="backs"><bk-icon name="arrow-up"></bk-icon>${u.map((n, u) => a`<a class="back" part="back" href="#" data-index=${u} aria-label=${i(u)} @click=${this.onBack}>${d(u)}</a>`)}</span>`;
	}
	render() {
		let u = this.i18n.locale, i = this.href ? v(this.href) || this.href : "";
		return a`<span class="number" part="number">${this.number ?? n}</span>
      <span class="body" part="body" tabindex="-1"><slot></slot>${this.href ? a`<span class="part"><a class="source" part="source" href=${this.links.href(this.href)} target=${m(this.target)} rel=${m(this.rel)} @click=${this.links.click}>${i}</a></span>` : n}${this.date ? a`<span class="part"><time part="date" datetime=${this.date}>${this.i18n.t("footnoteAsOf", { date: (
		// dist/components/bk-footnotes-item.js
		function(a, n) {
			let u = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(a.trim());
			if (!u) return a;
			let [, i, s, t] = u, m = new Date(Date.UTC(Number(i), s ? Number(s) - 1 : 0, t ? Number(t) : 1));
			return new Intl.DateTimeFormat(n, {
				...t ? { dateStyle: "medium" } : s ? {
					month: "short",
					year: "numeric"
				} : { year: "numeric" },
				timeZone: "UTC"
			}).format(m);
		})(this.date, u) })}</time></span>` : n}${this.renderBacks()}</span>`;
	}
};
t("bk-footnotes-item", x);
export { x as BkFootnotesItem };
