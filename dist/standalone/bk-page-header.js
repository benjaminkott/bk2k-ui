import "./chunks/tokens-ddP0ebZQ.js";
import { t } from "./chunks/heading-text-BfNI_Lli.js";
import { a, n, t as r, u } from "./chunks/lit-CE6ENMV5.js";
import { t as e } from "./chunks/define-WfZfIn-y.js";
import { i } from "./chunks/events-CslF_ewR.js";
import { t as s } from "./chunks/slots-BVo3O-Mr.js";
import { g as c, t as l } from "./chunks/styles-BFPFCrrC.js";
// dist/components/bk-page-header.js
var o = class extends r {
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
	slots = new s(this);
	watcher;
	constructor() {
		super(), this.heading = "", this.description = "", this.eyebrow = "", this.level = 1, this.divider = !1, this.snap = !1, this.collapsed = !1;
	}
	get headingText() {
		return t(this);
	}
	watch() {
		this.watcher?.disconnect(), this.watcher = void 0, !this.snap || typeof IntersectionObserver > "u" ? this.collapsed &&= !1 : (this.watcher = new IntersectionObserver(([t]) => {
			let a = !t.isIntersecting && t.boundingClientRect.bottom <= (t.rootBounds?.top ?? 0) + 1;
			a !== this.collapsed && (this.collapsed = a, i(this, !a));
		}), this.watcher.observe(this));
	}
	connectedCallback() {
		super.connectedCallback(), this.hasUpdated && this.watch();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.watcher?.disconnect(), this.watcher = void 0;
	}
	updated(t) {
		super.updated(t), (t.has("snap") && (this.snap || t.get("snap") !== void 0) || !this.watcher && this.snap) && this.watch();
	}
	static styles = [l, u`
    /* Level 1 is the start of a page: the tokens with the suffix -page set it alone. Levels 2 to 6 read the plain tokens. */
    :host {
      display: block; container-type: inline-size;
      --_bk-page-header-size: var(--bk-page-header-heading-size-page, var(--bk-page-header-heading-size, var(--bk-type-page)));
      --_bk-page-header-weight: var(--bk-page-header-heading-weight-page, var(--bk-page-header-heading-weight, var(--bk-weight-heading, var(--bk-weight-semibold))));
      --_bk-page-header-desc-size: var(--bk-page-header-description-size-page, var(--bk-page-header-description-size, var(--bk-type-body)));
      --_bk-page-header-title-gap: var(--bk-page-header-title-gap-page, var(--bk-page-header-title-gap, var(--bk-space-1)));
      --_bk-page-header-pad: var(--bk-page-header-padding-page, var(--bk-page-header-padding, 0));
    }
    .wrap {
      display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--bk-page-header-gap, var(--bk-space-2)); padding: var(--_bk-page-header-pad);
      border-bottom: var(--bk-page-header-border, none);
    }
    :host([divider]) .wrap { border-bottom: var(--bk-page-header-border, var(--bk-border-width) solid var(--bk-line)); padding-bottom: var(--bk-page-header-divider-gap, var(--bk-space-5)); }
    /* The breadcrumbs region is a row: a control before the trail (a toggle of the navigation) keeps its width, the trail takes the rest. */
    .crumbs { display: flex; align-items: center; gap: var(--bk-space-cluster); min-width: 0; font-size: var(--bk-text-sm); color: var(--bk-text-muted); }
    .crumbs ::slotted(*) { flex: none; }
    .crumbs ::slotted(:is(bk-breadcrumbs, nav)) { flex: 1 1 auto; min-width: 0; }
    .main { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: var(--bk-space-3) var(--bk-space-6); }
    /* A heading alone: the actions sit on its middle, not on its top edge. */
    .main:has(> .lead:not(.stacked)) { align-items: center; }
    /* The start visual stands in the row of the heading and sits on its middle; eyebrow, description and meta
       line up with the heading in the column beside it. */
    .lead {
      display: grid; grid-template-columns: minmax(0, 1fr); align-items: start; min-width: 0; flex: 1 1 320px;
      column-gap: var(--bk-page-header-start-gap, var(--bk-space-3)); row-gap: var(--_bk-page-header-title-gap);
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
    .eyebrow { font-family: var(--bk-font-label, inherit); font-size: var(--bk-page-header-eyebrow-size, var(--bk-type-eyebrow)); font-weight: var(--bk-weight-semibold); letter-spacing: var(--bk-tracking-label); text-transform: uppercase; color: var(--bk-page-header-eyebrow-color, var(--bk-text-muted)); }
    .row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-space-2) var(--bk-space-3); min-width: 0; }
    :host([level="2"]), :host([level="3"]), :host([level="4"]), :host([level="5"]), :host([level="6"]) {
      --_bk-page-header-size: var(--bk-page-header-heading-size, var(--bk-type-h3));
      --_bk-page-header-weight: var(--bk-page-header-heading-weight, var(--bk-weight-heading, var(--bk-weight-semibold)));
      --_bk-page-header-desc-size: var(--bk-page-header-description-size, var(--bk-type-body));
      --_bk-page-header-title-gap: var(--bk-page-header-title-gap, var(--bk-space-1));
      --_bk-page-header-pad: var(--bk-page-header-padding, 0);
    }
    .heading, ::slotted([slot="heading"]) {
      margin: 0; font-size: var(--_bk-page-header-size);
      font-weight: var(--_bk-page-header-weight); ${c} line-height: var(--bk-line-height-heading);
      letter-spacing: var(--bk-tracking-heading); color: var(--bk-text-heading); overflow-wrap: anywhere;
    }
    .desc { margin: 0; max-width: var(--bk-page-header-measure, var(--bk-measure-subtitle)); color: var(--bk-page-header-description-color, var(--bk-text-muted)); font-size: var(--_bk-page-header-desc-size); line-height: var(--bk-line-height-body); }
    .meta { display: flex; flex-wrap: wrap; gap: var(--bk-space-2) var(--bk-space-4); font-size: var(--bk-text-sm); color: var(--bk-text-muted); }
    /* The actions are never wider than the header: a row that adapts (bk-overflow) gets the width to measure. */
    .actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-space-cluster); min-width: 0; max-width: 100%; }
    /* A narrow header: the actions of a header with a description have a row of their own. Beside a heading alone they
       stay in its line while both fit. */
    @container (max-width: 520px) {
      .lead.stacked + .actions { width: 100%; }
      .lead:not(.stacked) { flex-basis: auto; }
    }
  `];
	render() {
		let t = this.slots;
		return a`<div class="wrap" part="base">
      <div class="crumbs" ?hidden=${!t.has("breadcrumbs")}><slot name="breadcrumbs"></slot></div>
      <div class="main">
        <div class="lead ${this.eyebrow || this.description || t.has("") || t.has("meta") ? "stacked" : ""} ${this.description || t.has("") ? "described" : ""} ${t.has("start") ? "with-start" : ""} ${this.eyebrow ? "eyebrowed" : ""}">
        <div class="start" ?hidden=${!t.has("start")}><slot name="start"></slot></div>
        <div class="titles">
          ${this.eyebrow ? a`<div class="eyebrow">${this.eyebrow}</div>` : n}
          <div class="row">
            <slot name="heading">${this.heading ? a`<div class="heading" part="heading" role="heading" aria-level=${this.level}>${this.heading}</div>` : n}</slot>
            <span class="row" ?hidden=${!t.has("badges")}><slot name="badges"></slot></span>
          </div>
          ${this.description ? a`<p class="desc" part="description">${this.description}</p>` : n}
          <div class="desc" ?hidden=${!t.has("")}><slot></slot></div>
          <div class="meta" ?hidden=${!t.has("meta")}><slot name="meta"></slot></div>
        </div>
        </div>
        <div class="actions" part="actions" ?hidden=${!t.has("actions")}><slot name="actions"></slot></div>
      </div>
    </div>`;
	}
};
e("bk-page-header", o);
export { o as BkPageHeader };
