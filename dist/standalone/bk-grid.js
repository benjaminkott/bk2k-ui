import { a as e, f as t, l as n, t as r } from "./chunks/define-DuHOzgPA.js";
// dist/components/bk-grid.js
var i = class extends e {
	static properties = {
		min: { reflect: !0 },
		cols: {
			type: Number,
			reflect: !0
		},
		fit: {
			type: Boolean,
			reflect: !0
		},
		ratio: { reflect: !0 },
		align: { reflect: !0 }
	};
	static styles = t`
    :host {
      /* The align attribute is also a legacy HTML presentational hint that aligns text; only !important beats it. */
      display: grid; gap: var(--bk-grid-gap, var(--bk-space-components)); min-width: 0; text-align: inherit !important;
      grid-template-columns: repeat(auto-fill, minmax(min(var(--bk-grid-min, 240px), 100%), 1fr));
    }
    :host([fit]) { grid-template-columns: repeat(auto-fit, minmax(min(var(--bk-grid-min, 240px), 100%), 1fr)); }
    :host([hidden]) { display: none; }
    :host([align="start"]) { align-items: start; }
    :host([align="center"]) { align-items: center; }
    :host([align="end"]) { align-items: end; }
    :host([cols]) { grid-template-columns: repeat(var(--_cols), minmax(0, 1fr)); }
    /* Shares: a row that wraps. The basis of every item is its share of the minimum, and it grows by the same share,
       so the widths keep the ratio; without room for the row the items wrap and fill the width. */
    :host([ratio]) { display: flex; flex-wrap: wrap; --_bk-grid-ratio-min: var(--bk-grid-min, 240px); }
    :host([ratio]) ::slotted(*) { min-width: 0; flex: var(--_bk-grid-share, 1) 1 calc(min(var(--_bk-grid-ratio-min), 100%) * var(--_bk-grid-share, 1)); }
    :host([ratio]) ::slotted(:nth-child(1)) { --_bk-grid-share: var(--_bk-grid-s1, 1); }
    :host([ratio]) ::slotted(:nth-child(2)) { --_bk-grid-share: var(--_bk-grid-s2, 1); }
    :host([ratio]) ::slotted(:nth-child(3)) { --_bk-grid-share: var(--_bk-grid-s3, 1); }
    :host([ratio]) ::slotted(:nth-child(4)) { --_bk-grid-share: var(--_bk-grid-s4, 1); }
  `;
	updated() {
		let e = this.style;
		this.min ? e.setProperty("--bk-grid-min", this.min) : e.removeProperty("--bk-grid-min"), this.cols ? e.setProperty("--_cols", String(this.cols)) : e.removeProperty("--_cols");
		let t = (this.ratio ?? "").split(/[:\s]+/).map(Number).filter((e) => e > 0), n = Math.min(...t);
		for (let r = 1; r <= 4; r++) t[r - 1] ? e.setProperty(`--_bk-grid-s${r}`, String(t[r - 1] / n)) : e.removeProperty(`--_bk-grid-s${r}`);
	}
	render() {
		return n`<slot></slot>`;
	}
};
r("bk-grid", i);
export { i as BkGrid };
