import { a as e, f as t, l as n, o as r, t as i } from "./chunks/define-DuHOzgPA.js";
import { t as a } from "./chunks/slots-CS9tU4ID.js";
import { t as o } from "./chunks/styles-DGcyDZbc.js";
// dist/components/bk-page-header.js
var s = class extends e {
	static properties = {
		heading: {},
		description: {},
		eyebrow: {},
		level: {
			type: Number,
			reflect: !0
		},
		divider: {
			type: Boolean,
			reflect: !0
		}
	};
	slots = new a(this);
	constructor() {
		super(), this.heading = "", this.description = "", this.eyebrow = "", this.level = 1, this.divider = !1;
	}
	static styles = [o, t`
    :host { display: block; container-type: inline-size; --_size: var(--bk-type-page); }
    .wrap {
      display: grid; gap: var(--bk-page-header-gap, var(--bk-space-2)); padding: var(--bk-page-header-padding, 0);
      border-bottom: var(--bk-page-header-border, none);
    }
    :host([divider]) .wrap { border-bottom: var(--bk-page-header-border, var(--bk-border-width) solid var(--bk-line)); padding-bottom: var(--bk-page-header-divider-gap, var(--bk-space-5)); }
    .crumbs { font-size: var(--bk-text-sm); color: var(--bk-text-muted); }
    .main { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: var(--bk-space-3) var(--bk-space-6); }
    .lead { display: flex; align-items: center; gap: var(--bk-page-header-start-gap, var(--bk-space-3)); min-width: 0; flex: 1 1 320px; }
    .start { flex: none; display: inline-flex; }
    /* A heading alone sits on the middle of the start visual. With an eyebrow, a description or meta the titles are the
       taller part: the visual starts at the top. */
    .lead.stacked { align-items: flex-start; }
    /* A description keeps lines of a readable length: when the actions leave it less than about 40 characters
       (or less than a shorter description needs on one line), they move below the titles. */
    .lead.described {
      flex-basis: min(100%, var(--bk-page-header-min-measure, 40ch));
      flex-basis: calc-size(max-content, min(size, 100%, var(--bk-page-header-min-measure, 40ch)));
    }
    .titles { display: grid; gap: var(--bk-space-1); min-width: 0; flex: 1; }
    .eyebrow { font-size: var(--bk-type-eyebrow); font-weight: var(--bk-weight-semibold); letter-spacing: var(--bk-tracking-label); text-transform: uppercase; color: var(--bk-text-muted); }
    .row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-space-2) var(--bk-space-3); min-width: 0; }
    :host([level="2"]), :host([level="3"]), :host([level="4"]), :host([level="5"]), :host([level="6"]) { --_size: var(--bk-type-h3); }
    .heading, ::slotted([slot="heading"]) {
      margin: 0; font-size: var(--bk-page-header-heading-size, var(--_size));
      font-weight: var(--bk-page-header-heading-weight, var(--bk-weight-heading, var(--bk-weight-semibold))); font-family: var(--bk-font-heading, inherit); line-height: var(--bk-leading-heading);
      letter-spacing: var(--bk-tracking-heading); color: var(--bk-text); overflow-wrap: anywhere;
    }
    .desc { margin: 0; max-width: var(--bk-page-header-measure, var(--bk-measure-subtitle)); color: var(--bk-text-muted); font-size: var(--bk-type-body); line-height: var(--bk-leading-body); }
    .meta { display: flex; flex-wrap: wrap; gap: var(--bk-space-2) var(--bk-space-4); font-size: var(--bk-text-sm); color: var(--bk-text-muted); }
    .actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-space-cluster); }
    @container (max-width: 520px) { .actions { width: 100%; } }
  `];
	render() {
		let e = this.slots;
		return n`<div class="wrap" part="base">
      <div class="crumbs" ?hidden=${!e.has("breadcrumbs")}><slot name="breadcrumbs"></slot></div>
      <div class="main">
        <div class="lead ${this.eyebrow || this.description || e.has("") || e.has("meta") ? "stacked" : ""} ${this.description || e.has("") ? "described" : ""}">
        <div class="start" ?hidden=${!e.has("start")}><slot name="start"></slot></div>
        <div class="titles">
          ${this.eyebrow ? n`<div class="eyebrow">${this.eyebrow}</div>` : r}
          <div class="row">
            <slot name="heading">${this.heading ? n`<div class="heading" part="heading" role="heading" aria-level=${this.level}>${this.heading}</div>` : r}</slot>
            <span class="row" ?hidden=${!e.has("badges")}><slot name="badges"></slot></span>
          </div>
          ${this.description ? n`<p class="desc" part="description">${this.description}</p>` : r}
          <div class="desc" ?hidden=${!e.has("")}><slot></slot></div>
          <div class="meta" ?hidden=${!e.has("meta")}><slot name="meta"></slot></div>
        </div>
        </div>
        <div class="actions" part="actions" ?hidden=${!e.has("actions")}><slot name="actions"></slot></div>
      </div>
    </div>`;
	}
};
i("bk-page-header", s);
export { s as BkPageHeader };
