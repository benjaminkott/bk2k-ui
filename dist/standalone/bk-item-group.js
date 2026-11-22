import { a as e, f as t, l as n, o as r, t as i } from "./chunks/define-DuHOzgPA.js";
import { l as a, t as o } from "./chunks/styles-DGcyDZbc.js";
// dist/components/bk-item-group.js
var s = class extends e {
	static properties = {
		density: { reflect: !0 },
		divided: {
			type: Boolean,
			reflect: !0
		},
		label: {},
		heading: {},
		level: { type: Number }
	};
	internals = this.attachInternals();
	constructor() {
		super(), this.density = "default", this.divided = !1, this.level = 4;
	}
	static styles = [
		o,
		a,
		t`
    :host { display: block; --_bk-item-pad: var(--bk-row-pad-default); }
    :host([density="compact"]) { --_bk-item-pad: var(--bk-row-pad-compact); }
    :host([density="comfortable"]) { --_bk-item-pad: var(--bk-row-pad-comfortable); }
    /* The heading lines up with the items' text: no inset of its own, unless the items have one. */
    .group-label { --_group-label-padding: var(--bk-space-2) var(--bk-item-pad-inline, 0px) var(--bk-space-1); }
    :host([divided]) ::slotted(:not(:first-child)) { border-block-start: var(--bk-border-width) solid var(--bk-item-group-divider, var(--bk-line)); }
  `
	];
	willUpdate(e) {
		(e.has("label") || e.has("heading")) && (this.internals.role = this.heading ? null : "list", this.internals.ariaLabel = this.heading ? null : this.label || null);
	}
	render() {
		return this.heading ? n`<div class="group-label" part="heading" id="heading" role="heading" aria-level=${this.level}>${this.heading}</div>
      <div part="list" role="list" aria-label=${this.label || r} aria-labelledby=${this.label ? r : "heading"}><slot></slot></div>` : n`<slot></slot>`;
	}
};
i("bk-item-group", s);
export { s as BkItemGroup };
