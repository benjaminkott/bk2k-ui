import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { i as r, t as i } from "./chunks/define-BKeOW2yd.js";
import { t as a } from "./chunks/host-vars-DTKbhBPu.js";
// dist/components/bk-grid.js
var o = class extends t {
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
		variant: { reflect: !0 },
		align: { reflect: !0 },
		reversed: {
			type: Boolean,
			reflect: !0
		}
	};
	static styles = n`
    /* The min attribute sets --_bk-grid-min on the host (setHostVars). Without it, the token applies. */
    :host { --_bk-grid-min: var(--bk-grid-min, 240px); }
    :host {
      /* The align attribute is also a legacy HTML presentational hint that aligns text; only !important beats it. */
      display: grid; gap: var(--bk-grid-gap, var(--bk-space-components)); min-width: 0; text-align: inherit !important;
      grid-template-columns: repeat(auto-fill, minmax(min(var(--_bk-grid-min), 100%), 1fr));
      grid-auto-rows: var(--bk-grid-row, auto);
    }
    :host([fit]) { grid-template-columns: repeat(auto-fit, minmax(min(var(--_bk-grid-min), 100%), 1fr)); }
    :host([hidden]) { display: none; }
    .probe { position: absolute; inline-size: var(--_bk-grid-min); block-size: 0; visibility: hidden; pointer-events: none; }
    :host([align="start"]) { align-items: start; }
    :host([align="center"]) { align-items: center; }
    :host([align="end"]) { align-items: end; }
    :host([cols]) { grid-template-columns: repeat(var(--_bk-grid-cols), minmax(0, 1fr)); }
    /* Spans: as many columns or rows as the item asks for, never more columns than the grid has. */
    ::slotted([data-span="2"]) { grid-column: span 2; }
    ::slotted([data-span="3"]) { grid-column: span 3; }
    ::slotted([data-span="4"]) { grid-column: span 4; }
    ::slotted([data-rows="2"]) { grid-row: span 2; }
    ::slotted([data-rows="3"]) { grid-row: span 3; }
    :host(:state(cols-1)) ::slotted(*) { grid-column: auto; grid-row: auto; }
    :host(:state(cols-2)) ::slotted(:is([data-span="3"], [data-span="4"])) { grid-column: span 2; }
    :host(:state(cols-3)) ::slotted([data-span="4"]) { grid-column: span 3; }
    /* Shares: a row that wraps. The basis of every item is its share of the minimum, and it grows by the same share,
       so the widths keep the ratio; without room for the row the items wrap and fill the width. */
    /* Masonry: grid-lanes where it exists, CSS columns elsewhere. */
    :host([variant="masonry"]) { display: block; columns: auto var(--_bk-grid-min); column-gap: var(--bk-grid-gap, var(--bk-space-components)); }
    :host([variant="masonry"][cols]) { columns: var(--_bk-grid-cols); }
    :host([variant="masonry"]) ::slotted(*) { break-inside: avoid; margin-block-end: var(--bk-grid-gap, var(--bk-space-components)); }
    @supports (display: grid-lanes) {
      :host([variant="masonry"]) { display: grid-lanes; columns: auto; gap: var(--bk-grid-gap, var(--bk-space-components)); grid-template-columns: repeat(auto-fill, minmax(min(var(--_bk-grid-min), 100%), 1fr)); }
      :host([variant="masonry"][cols]) { grid-template-columns: repeat(var(--_bk-grid-cols), minmax(0, 1fr)); }
      :host([variant="masonry"]) ::slotted(*) { margin-block-end: 0; }
    }
    :host([ratio]) { display: flex; flex-wrap: wrap; }
    :host([ratio]) ::slotted(*) { min-width: 0; flex: var(--_bk-grid-share, 1) 1 calc(min(var(--_bk-grid-ratio-min), 100%) * var(--_bk-grid-share, 1)); }
    /* The shares and the minimum go to the items through the slot. A nested grid is an item and has values of its
       own: on its host they would hide the values of its parent from the rules below. */
    slot { --_bk-grid-ratio-min: var(--_bk-grid-min); --_bk-grid-s1: var(--_bk-grid-own-s1); --_bk-grid-s2: var(--_bk-grid-own-s2); --_bk-grid-s3: var(--_bk-grid-own-s3); --_bk-grid-s4: var(--_bk-grid-own-s4); }
    :host([ratio]) ::slotted(:nth-child(1)) { --_bk-grid-share: var(--_bk-grid-s1, 1); }
    :host([ratio]) ::slotted(:nth-child(2)) { --_bk-grid-share: var(--_bk-grid-s2, 1); }
    :host([ratio]) ::slotted(:nth-child(3)) { --_bk-grid-share: var(--_bk-grid-s3, 1); }
    :host([ratio]) ::slotted(:nth-child(4)) { --_bk-grid-share: var(--_bk-grid-s4, 1); }
    /* Reversed: a flex row reverses; wrapped (stacked) items stay in markup order, one on each line. A grid row reverses with the
       direction, and the items keep the direction of the page (the state rtl marks a right to left page). */
    :host([reversed][ratio]) { flex-direction: row-reverse; }
    /* A sticky item stays in view beside a long neighbour; stacked in one column it scrolls with the others. */
    :host(:not(:state(one-column))) ::slotted([data-sticky]) {
      position: sticky; align-self: start;
      inset-block-start: calc(var(--bk-shell-app-sticky-top, 0px) + var(--bk-grid-sticky-top, var(--bk-space-4)));
    }
  `;
	internals = this.attachInternals();
	sizes = r(() => this.countColumns());
	connectedCallback() {
		super.connectedCallback(), this.sizes.observe(this);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.sizes.disconnect();
	}
	countColumns() {
		let e = this.renderRoot.querySelector(".probe"), t = 0;
		if (!this.ratio && !this.variant && e) {
			let n = parseFloat(getComputedStyle(this).columnGap) || 0, r = e.getBoundingClientRect().width;
			t = this.cols || Math.max(1, Math.floor((this.clientWidth + n) / (Math.min(r, this.clientWidth) + n)));
		}
		for (let e of [
			1,
			2,
			3
		]) t === e ? this.internals.states.add(`cols-${e}`) : this.internals.states.delete(`cols-${e}`);
		let n = this.renderRoot.querySelector("slot")?.assignedElements() ?? [];
		n.length < 2 || n.every((e) => Math.abs(e.offsetLeft - n[0].offsetLeft) < 1) ? this.internals.states.add("one-column") : this.internals.states.delete("one-column");
	}
	updated() {
		let e = {
			"--_bk-grid-min": this.min || "var(--bk-grid-min, 240px)",
			"--_bk-grid-cols": String(this.cols || 1)
		}, t = (this.ratio ?? "").split(/[:\s]+/).map(Number).filter((e) => e > 0), n = Math.min(...t);
		for (let r = 1; r <= 4; r++) e[`--_bk-grid-own-s${r}`] = t[r - 1] ? String(t[r - 1] / n) : "1";
		a(this, e), this.countColumns();
	}
	render() {
		return e`<slot @slotchange=${() => this.countColumns()}></slot><span class="probe" aria-hidden="true"></span>`;
	}
};
i("bk-grid", o);
export { o as BkGrid };
