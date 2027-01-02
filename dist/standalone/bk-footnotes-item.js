import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { $ as e, X as f, _, at as g, c, lt as m, nt as y, q as b, t } from "./chunks/base-BHYrK8c5.js";
import { st as p } from "./chunks/common-DByvcmBg.js";
import { a, c as d, i, l, n, o, r, u } from "./chunks/footnotes-BOg-3sg5.js";
import { v } from "./chunks/parts-wdcVs4U-.js";
import { h, s } from "./chunks/state-C5jUTwtS.js";
import "./chunks/icons-shared-D12Y9uf9.js";
// dist/i18n/parts/en/components/bk-footnotes-item.js
c("en", "components/bk-footnotes-item", {
	footnoteAsOf: "As of {date}",
	footnoteBack: "Go back to reference {label}"
});
var x = class extends f {
	static properties = {
		href: {},
		target: {},
		rel: {},
		date: {},
		number: { state: !0 },
		markers: { state: !0 }
	};
	i18n = new t(this);
	links = new s(this);
	internals = this.attachInternals();
	ids = e(() => u());
	constructor() {
		super(), this.markers = [], this.internals.role = "listitem";
	}
	connectedCallback() {
		super.connectedCallback(), n(this), this.ids.observe(this, {
			attributes: !0,
			attributeFilter: ["id"]
		});
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.ids.disconnect(), d(this), r(this);
	}
	setFootnoteState(e, f) {
		this.number !== e && (this.number = e), (f.length !== this.markers.length || f.some((e, f) => e !== this.markers[f])) && (this.markers = f);
	}
	reveal() {
		l(this, this.internals, this.renderRoot.querySelector(".body"));
	}
	updated() {
		v(this, { "--_bk-footnotes-item-order": this.number === void 0 ? "" : String(this.number) });
	}
	async settling() {
		await a();
	}
	static styles = [_, m`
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
		if (!o(e)) return;
		e.preventDefault();
		let f = Number(e.currentTarget.dataset.index);
		this.markers[f]?.reveal();
	};
	renderBacks() {
		let e = this.markers;
		if (!e.length || this.number === void 0) return y;
		let f = (f) => this.i18n.t("footnoteBack", { label: e.length > 1 ? `${this.number}${i(f)}` : String(this.number) });
		return e.length === 1 ? g`<span class="backs"><a class="back" part="back" href="#" data-index="0" aria-label=${f(0)} @click=${this.onBack}><bk-icon name="arrow-up"></bk-icon></a></span>` : g`<span class="backs"><bk-icon name="arrow-up"></bk-icon>${e.map((e, _) => g`<a class="back" part="back" href="#" data-index=${_} aria-label=${f(_)} @click=${this.onBack}>${i(_)}</a>`)}</span>`;
	}
	render() {
		let e = this.i18n.locale, f = this.href ? h(this.href) || this.href : "";
		return g`<span class="number" part="number">${this.number ?? y}</span>
      <span class="body" part="body" tabindex="-1"><slot></slot>${this.href ? g`<span class="part"><a class="source" part="source" href=${this.links.href(this.href)} target=${p(this.target)} rel=${p(this.rel)} @click=${this.links.click}>${f}</a></span>` : y}${this.date ? g`<span class="part"><time part="date" datetime=${this.date}>${this.i18n.t("footnoteAsOf", { date: (
		// dist/components/bk-footnotes-item.js
		function(e, f) {
			let _ = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(e.trim());
			if (!_) return e;
			let [, g, c, m] = _, y = new Date(Date.UTC(Number(g), c ? Number(c) - 1 : 0, m ? Number(m) : 1));
			return new Intl.DateTimeFormat(f, {
				...m ? { dateStyle: "medium" } : c ? {
					month: "short",
					year: "numeric"
				} : { year: "numeric" },
				timeZone: "UTC"
			}).format(y);
		})(this.date, e) })}</time></span>` : y}${this.renderBacks()}</span>`;
	}
};
b("bk-footnotes-item", x);
export { x as BkFootnotesItem };
