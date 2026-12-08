import "./chunks/tokens-BXQvk0pX.js";
import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { o as r, t as i } from "./chunks/define-BZgD7KXX.js";
import { t as a } from "./chunks/host-vars-DTKbhBPu.js";
import { t as o } from "./chunks/layout-DWu7vlaF.js";
// dist/components/bk-grid.js
var s = class extends t {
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
    :host { --_bk-grid-min: var(--bk-grid-min, 240px); --_bk-grid-gap: var(--bk-grid-gap, var(--bk-space-components)); }
    :host {
      /* The align attribute is also a legacy HTML presentational hint that aligns text; only !important beats it. */
      display: grid; gap: var(--_bk-grid-gap); min-width: 0; text-align: inherit !important;
      grid-template-columns: repeat(auto-fill, minmax(min(var(--_bk-grid-min), 100%), 1fr));
      grid-auto-rows: var(--bk-grid-row, auto);
    }
    /* The gap is the only space between the cells: a margin of an item (the space above a bk-feature in a column) would move it off the lines of its row. */
    ::slotted(*) { margin-block: 0; }
    :host([fit]) { grid-template-columns: repeat(auto-fit, minmax(min(var(--_bk-grid-min), 100%), 1fr)); }
    :host([hidden]) { display: none; }
    .probe { position: absolute; inline-size: var(--_bk-grid-min); block-size: 0; visibility: hidden; pointer-events: none; }
    :host([align="start"]) { align-items: start; }
    :host([align="center"]) { align-items: center; }
    :host([align="end"]) { align-items: end; }
    /* cols is the maximum: a column is at least min wide and at least its share of the row for cols columns. */
    :host([cols]) { grid-template-columns: repeat(auto-fill, minmax(max(min(var(--_bk-grid-min), 100%), calc((100% - (var(--_bk-grid-cols) - 1) * var(--_bk-grid-gap)) / var(--_bk-grid-cols))), 1fr)); }
    :host([cols][fit]) { grid-template-columns: repeat(auto-fit, minmax(max(min(var(--_bk-grid-min), 100%), calc((100% - (var(--_bk-grid-cols) - 1) * var(--_bk-grid-gap)) / var(--_bk-grid-cols))), 1fr)); }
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
    :host([variant="masonry"][cols]) { columns: var(--_bk-grid-cols) var(--_bk-grid-min); }
    :host([variant="masonry"]) ::slotted(*) { break-inside: avoid; margin-block-end: var(--bk-grid-gap, var(--bk-space-components)); }
    @supports (display: grid-lanes) {
      :host([variant="masonry"]) { display: grid-lanes; columns: auto; gap: var(--bk-grid-gap, var(--bk-space-components)); grid-template-columns: repeat(auto-fill, minmax(min(var(--_bk-grid-min), 100%), 1fr)); }
      :host([variant="masonry"][cols]) { columns: auto; grid-template-columns: repeat(auto-fill, minmax(max(min(var(--_bk-grid-min), 100%), calc((100% - (var(--_bk-grid-cols) - 1) * var(--_bk-grid-gap)) / var(--_bk-grid-cols))), 1fr)); }
      :host([variant="masonry"]) ::slotted(*) { margin-block-end: 0; }
    }
    :host([ratio]) { display: flex; flex-wrap: wrap; column-gap: var(--bk-grid-ratio-gap, var(--bk-grid-gap, var(--bk-space-components))); }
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
    /*
     * Divided: the gap is one hairline wide, and each cell draws a hairline around it (a shadow outside its box).
     * The lines of two neighbours fall on the same pixel of the gap, so a line between cells is never doubled. An empty
     * cell of the last row draws nothing. The host draws the outer frame and clips the lines of the outer cells
     * under it. Without the frame, the lines would need to know the number of columns.
     */
    :host([variant="divided"]) {
      --_bk-grid-gap: var(--_bk-grid-line-width);
      --_bk-grid-line-width: var(--bk-border-width);
      --_bk-grid-line: var(--bk-grid-line, var(--bk-line));
      gap: var(--_bk-grid-gap); overflow: clip;
      /* A frame reads from the start, as a card does, also in a centred band. */
      text-align: start !important;
      border: var(--_bk-grid-line-width) solid var(--_bk-grid-line);
      border-radius: var(--bk-grid-radius, var(--bk-radius-container, var(--bk-radius-lg)));
      background: var(--bk-grid-bg, var(--bk-layer-base-bg));
    }
    :host([variant="divided"]) ::slotted(*) {
      box-sizing: border-box; min-width: 0;
      padding: var(--bk-grid-cell-padding, var(--bk-padding-container, var(--bk-space-5)));
      box-shadow: 0 0 0 var(--_bk-grid-line-width) var(--_bk-grid-line);
    }
    @media (forced-colors: active) {
      :host([variant="divided"]) { border-color: CanvasText; }
      :host([variant="divided"]) ::slotted(*) { box-shadow: none; outline: var(--_bk-grid-line-width) solid CanvasText; }
    }
    /* A sticky item stays in view beside a long neighbour; stacked in one column it scrolls with the others. */
    :host(:not(:state(one-column))) ::slotted([data-sticky]) {
      position: sticky; align-self: start;
      inset-block-start: calc(var(--bk-shell-app-sticky-top, 0px) + var(--bk-grid-sticky-top, var(--bk-space-4)));
    }
  `;
	internals = this.attachInternals();
	layout = new o(this, () => this.measureColumns());
	sizes = r(this.layout.request);
	connectedCallback() {
		super.connectedCallback(), this.sizes.observe(this);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.sizes.disconnect();
	}
	measureColumns() {
		let e = this.renderRoot.querySelector(".probe"), t = 0;
		if (!this.ratio && this.variant !== "masonry" && e) {
			let n = parseFloat(getComputedStyle(this).columnGap) || 0, r = e.getBoundingClientRect().width, i = this.clientWidth;
			t = Math.max(1, Math.floor((i + n) / (Math.min(r, i) + n))), this.cols && (t = Math.min(t, this.cols));
		}
		let n = this.renderRoot.querySelector("slot")?.assignedElements() ?? [], r = n[0]?.offsetLeft, i = n.length < 2 || n.every((e) => Math.abs(e.offsetLeft - r) < 1);
		return () => {
			for (let e of [
				1,
				2,
				3
			]) t === e ? this.internals.states.add(`cols-${e}`) : this.internals.states.delete(`cols-${e}`);
			i ? this.internals.states.add("one-column") : this.internals.states.delete("one-column");
		};
	}
	updated() {
		let e = {
			"--_bk-grid-min": this.min || "var(--bk-grid-min, 240px)",
			"--_bk-grid-cols": String(this.cols || 1)
		}, t = (this.ratio ?? "").split(/[:\s]+/).map(Number).filter((e) => e > 0), n = Math.min(...t);
		for (let r = 1; r <= 4; r++) e[`--_bk-grid-own-s${r}`] = t[r - 1] ? String(t[r - 1] / n) : "1";
		a(this, e), this.layout.request();
	}
	async getUpdateComplete() {
		let e = await super.getUpdateComplete();
		return await this.layout.done, e;
	}
	render() {
		return e`<slot @slotchange=${this.layout.request}></slot><span class="probe" aria-hidden="true"></span>`;
	}
};
i("bk-grid", s);
export { s as BkGrid };
