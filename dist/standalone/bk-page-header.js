import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/define-BKeOW2yd.js";
import { i as a } from "./chunks/events-DQ4e9cPN.js";
import { t as o } from "./chunks/slots-CS9tU4ID.js";
import { h as s, t as c } from "./chunks/styles-ye34Pk20.js";
// dist/components/bk-page-header.js
var l = class extends n {
	static properties = {
		heading: {},
		description: {},
		eyebrow: {},
		level: {
			type: Number,
			reflect: !0,
			useDefault: !0
		},
		divider: {
			type: Boolean,
			reflect: !0
		},
		snap: {
			type: Boolean,
			reflect: !0
		},
		collapsed: {
			type: Boolean,
			reflect: !0
		}
	};
	slots = new o(this);
	watcher;
	constructor() {
		super(), this.heading = "", this.description = "", this.eyebrow = "", this.level = 1, this.divider = !1, this.snap = !1, this.collapsed = !1;
	}
	get headingText() {
		return this.heading || (this.querySelector("[slot=\"heading\"]")?.textContent ?? "").replace(/\s+/g, " ").trim();
	}
	watch() {
		this.watcher?.disconnect(), this.watcher = void 0, !this.snap || typeof IntersectionObserver > "u" ? this.collapsed &&= !1 : (this.watcher = new IntersectionObserver(([e]) => {
			let t = !e.isIntersecting && e.boundingClientRect.bottom <= (e.rootBounds?.top ?? 0) + 1;
			t !== this.collapsed && (this.collapsed = t, a(this, !t));
		}), this.watcher.observe(this));
	}
	connectedCallback() {
		super.connectedCallback(), this.hasUpdated && this.watch();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.watcher?.disconnect(), this.watcher = void 0;
	}
	updated(e) {
		super.updated(e), (e.has("snap") && (this.snap || e.get("snap") !== void 0) || !this.watcher && this.snap) && this.watch();
	}
	static styles = [c, r`
    :host { display: block; container-type: inline-size; --_bk-page-header-size: var(--bk-type-page); }
    .wrap {
      display: grid; gap: var(--bk-page-header-gap, var(--bk-space-2)); padding: var(--bk-page-header-padding, 0);
      border-bottom: var(--bk-page-header-border, none);
    }
    :host([divider]) .wrap { border-bottom: var(--bk-page-header-border, var(--bk-border-width) solid var(--bk-line)); padding-bottom: var(--bk-page-header-divider-gap, var(--bk-space-5)); }
    .crumbs { font-size: var(--bk-text-sm); color: var(--bk-text-muted); }
    .main { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: var(--bk-space-3) var(--bk-space-6); }
    /* A heading alone: the actions sit on its middle, not on its top edge. */
    .main:has(> .lead:not(.stacked)) { align-items: center; }
    /* The start visual stands in the row of the heading and sits on its middle; eyebrow, description and meta
       line up with the heading in the column beside it. */
    .lead {
      display: grid; grid-template-columns: minmax(0, 1fr); align-items: start; min-width: 0; flex: 1 1 320px;
      column-gap: var(--bk-page-header-start-gap, var(--bk-space-3)); row-gap: var(--bk-space-1);
    }
    .lead.with-start { grid-template-columns: auto minmax(0, 1fr); }
    .lead.with-start .titles > * { grid-column: 2; }
    .lead.with-start .titles > .row { align-self: center; }
    .start { display: inline-flex; grid-column: 1; grid-row: 1; align-self: center; }
    .lead.eyebrowed .start { grid-row: 2; }
    /* A description keeps lines of a readable length: when the actions leave it less than about 40 characters
       (or less than a shorter description needs on one line), they move below the titles. */
    .lead.described {
      flex-basis: min(100%, var(--bk-page-header-min-measure, 40ch));
      flex-basis: calc-size(max-content, min(size, 100%, var(--bk-page-header-min-measure, 40ch)));
    }
    .titles { display: contents; }
    .eyebrow { font-family: var(--bk-font-label, inherit); font-size: var(--bk-type-eyebrow); font-weight: var(--bk-weight-semibold); letter-spacing: var(--bk-tracking-label); text-transform: uppercase; color: var(--bk-text-muted); }
    .row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-space-2) var(--bk-space-3); min-width: 0; }
    :host([level="2"]), :host([level="3"]), :host([level="4"]), :host([level="5"]), :host([level="6"]) { --_bk-page-header-size: var(--bk-type-h3); }
    .heading, ::slotted([slot="heading"]) {
      margin: 0; font-size: var(--bk-page-header-heading-size, var(--_bk-page-header-size));
      font-weight: var(--bk-page-header-heading-weight, var(--bk-weight-heading, var(--bk-weight-semibold))); ${s} line-height: var(--bk-line-height-heading);
      letter-spacing: var(--bk-tracking-heading); color: var(--bk-text-heading); overflow-wrap: anywhere;
    }
    .desc { margin: 0; max-width: var(--bk-page-header-measure, var(--bk-measure-subtitle)); color: var(--bk-text-muted); font-size: var(--bk-type-body); line-height: var(--bk-line-height-body); }
    .meta { display: flex; flex-wrap: wrap; gap: var(--bk-space-2) var(--bk-space-4); font-size: var(--bk-text-sm); color: var(--bk-text-muted); }
    .actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-space-cluster); }
    @container (max-width: 520px) { .actions { width: 100%; } }
  `];
	render() {
		let n = this.slots;
		return e`<div class="wrap" part="base">
      <div class="crumbs" ?hidden=${!n.has("breadcrumbs")}><slot name="breadcrumbs"></slot></div>
      <div class="main">
        <div class="lead ${this.eyebrow || this.description || n.has("") || n.has("meta") ? "stacked" : ""} ${this.description || n.has("") ? "described" : ""} ${n.has("start") ? "with-start" : ""} ${this.eyebrow ? "eyebrowed" : ""}">
        <div class="start" ?hidden=${!n.has("start")}><slot name="start"></slot></div>
        <div class="titles">
          ${this.eyebrow ? e`<div class="eyebrow">${this.eyebrow}</div>` : t}
          <div class="row">
            <slot name="heading">${this.heading ? e`<div class="heading" part="heading" role="heading" aria-level=${this.level}>${this.heading}</div>` : t}</slot>
            <span class="row" ?hidden=${!n.has("badges")}><slot name="badges"></slot></span>
          </div>
          ${this.description ? e`<p class="desc" part="description">${this.description}</p>` : t}
          <div class="desc" ?hidden=${!n.has("")}><slot></slot></div>
          <div class="meta" ?hidden=${!n.has("meta")}><slot name="meta"></slot></div>
        </div>
        </div>
        <div class="actions" part="actions" ?hidden=${!n.has("actions")}><slot name="actions"></slot></div>
      </div>
    </div>`;
	}
};
i("bk-page-header", l);
export { l as BkPageHeader };
