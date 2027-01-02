import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import { L as e, Q as t, X as n, Z as r, at as i, et as a, lt as o, nt as s, q as c } from "./chunks/base-BHYrK8c5.js";
import { ct as l, nt as u, t as d } from "./chunks/common-DByvcmBg.js";
import { k as f, v as p } from "./chunks/parts-wdcVs4U-.js";
import { t as m } from "./chunks/focus-clear-BAk2FBNz.js";
var h = class extends n {
	static properties = {
		min: { reflect: !0 },
		cols: {
			type: Number,
			reflect: !0
		},
		ratio: { reflect: !0 },
		variant: { reflect: !0 },
		align: { reflect: !0 },
		reversed: {
			type: Boolean,
			reflect: !0
		},
		fieldGaps: { state: !0 }
	};
	constructor() {
		super(), this.fieldGaps = 0;
	}
	static styles = [e, o`
    /* The min attribute sets --_bk-grid-min on the host (setHostVars). Without it, the token applies. */
    :host { --_bk-grid-default-min: 240px; --_bk-grid-min: var(--bk-grid-min, var(--_bk-grid-default-min)); --_bk-grid-gap: var(--bk-grid-gap, calc(2.5 * var(--bk-page-space, calc(var(--bk-space-components) / 2.5)))); }
    :host {
      /* The align attribute is also a legacy HTML presentational hint that aligns text; only !important beats it. */
      display: grid; gap: var(--_bk-grid-gap); min-width: 0; text-align: inherit !important;
      grid-template-columns: repeat(auto-fit, minmax(min(var(--_bk-grid-min), 100%), 1fr));
      grid-auto-rows: var(--bk-grid-row, auto);
    }
    /* The gap is the only space between the cells: a margin of an item (the space above a bk-feature in a column) would move it off the lines of its row. */
    ::slotted(*) { margin-block: 0; }
    :host([hidden]) { display: none; }
    /* Comparable cards share three content tracks within each visual row. */
    :host(:state(card-rows)) ::slotted(bk-card) {
      display: grid; grid-template-rows: subgrid; grid-row: span 3;
      row-gap: var(--bk-card-gap, var(--bk-space-3));
      --_bk-card-grid-display: grid; --_bk-card-grid-tracks: subgrid; --_bk-card-grid-span: 1 / -1;
      --_bk-card-grid-header-align: start; --_bk-card-grid-footer-margin: 0px;
    }
    /* The box of the probe is as wide as the grid (onResize sets it), so a percentage minimum is a share of the grid.
       The host does not get a position: that would move absolutely positioned content of the app. */
    .probe-box { position: absolute; inline-size: 100%; block-size: 0; visibility: hidden; pointer-events: none; }
    .probe { position: absolute; inline-size: var(--_bk-grid-min); block-size: 0; visibility: hidden; pointer-events: none; }
    :host([align="start"]) { align-items: start; }
    :host([align="center"]) { align-items: center; }
    :host([align="end"]) { align-items: end; }
    /* cols is the maximum: a column is at least min wide and at least its share of the row for cols columns. */
    :host([cols]) { grid-template-columns: repeat(auto-fill, minmax(max(min(var(--_bk-grid-min), 100%), calc((100% - (var(--_bk-grid-cols) - 1) * var(--_bk-grid-gap)) / var(--_bk-grid-cols))), 1fr)); }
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
    :host([variant="masonry"]) { display: block; columns: auto var(--_bk-grid-min); column-gap: var(--bk-grid-gap, calc(2.5 * var(--bk-page-space, calc(var(--bk-space-components) / 2.5)))); }
    :host([variant="masonry"][cols]) { columns: var(--_bk-grid-cols) var(--_bk-grid-min); }
    :host([variant="masonry"]) ::slotted(*) { break-inside: avoid; margin-block-end: var(--bk-grid-gap, calc(2.5 * var(--bk-page-space, calc(var(--bk-space-components) / 2.5)))); }
    @supports (display: grid-lanes) {
      :host([variant="masonry"]) { display: grid-lanes; columns: auto; gap: var(--bk-grid-gap, calc(2.5 * var(--bk-page-space, calc(var(--bk-space-components) / 2.5)))); grid-template-columns: repeat(auto-fill, minmax(min(var(--_bk-grid-min), 100%), 1fr)); }
      :host([variant="masonry"][cols]) { columns: auto; grid-template-columns: repeat(auto-fill, minmax(max(min(var(--_bk-grid-min), 100%), calc((100% - (var(--_bk-grid-cols) - 1) * var(--_bk-grid-gap)) / var(--_bk-grid-cols))), 1fr)); }
      :host([variant="masonry"]) ::slotted(*) { margin-block-end: 0; }
    }
    :host([ratio]) { display: flex; flex-wrap: wrap; column-gap: var(--bk-grid-ratio-gap, var(--bk-grid-gap, calc(4 * var(--bk-page-space, calc(var(--bk-space-components) / 4))))); }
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
    /* The kind of the items selects the minimum; no min or align attributes are needed. */
    :host(:state(card-items)) { --_bk-grid-default-min: var(--bk-grid-card-min, 18rem); }
    :host(:state(feature-items)) { --_bk-grid-default-min: var(--bk-grid-feature-min, 14rem); }
    :host(:state(stat-items)) { --_bk-grid-default-min: var(--bk-grid-stat-min, 12.5rem); }
    :host(:state(media-row)) { --_bk-grid-default-min: var(--bk-grid-media-min, var(--bk-width-panel)); }
    :host(:state(media-row):not([align])) { align-items: center; }
    /* The structure selects the field rhythm; no min, cols or align attributes are needed. */
    :host(:state(fields)) { --_bk-grid-gap: var(--bk-grid-gap, var(--bk-space-flow)); --_bk-grid-default-min: var(--bk-grid-field-min, calc(var(--bk-width-panel) / 2)); }
    :host(:state(field-rows)) { row-gap: 0; }
    /* Explicit inter-row tracks keep the component gap out of the three internal field tracks. */
    .field-gap { grid-column: 1 / -1; block-size: var(--_bk-grid-gap); }
    :host(:state(field-rows)) ::slotted(*) {
      display: grid; grid-template-rows: subgrid; grid-row: span 3; row-gap: 0;
      --_bk-field-root-display: grid; --_bk-field-grid-template: subgrid; --_bk-field-grid-span: 1 / -1;
      --_bk-field-label-align: end; --_bk-field-box-align: start;
      --_bk-field-grid-gap: 0px; --_bk-field-box-row: 2; --_bk-field-message-row: 3;
      --_bk-field-label-pad: var(--bk-field-gap, var(--bk-space-1));
      --_bk-field-message-pad: var(--bk-field-gap, var(--bk-space-1));
    }
    /* A sticky item stays in view beside a long neighbour; stacked in one column it scrolls with the others. */
    :host(:not(:state(one-column))) ::slotted([data-sticky]) {
      position: sticky; align-self: start;
      /* An item higher than the visible area sticks at its end (measureSticky), so all of it can be seen. */
      inset-block-start: min(calc(var(--bk-shell-app-sticky-top, 0px) + var(--bk-grid-sticky-top, var(--bk-space-4))), var(--_bk-grid-end, 100vh));
    }
    slot { --_bk-grid-e1: var(--_bk-grid-own-e1); --_bk-grid-e2: var(--_bk-grid-own-e2); --_bk-grid-e3: var(--_bk-grid-own-e3); --_bk-grid-e4: var(--_bk-grid-own-e4); }
    ::slotted([data-sticky]:nth-child(1)) { --_bk-grid-end: var(--_bk-grid-e1); }
    ::slotted([data-sticky]:nth-child(2)) { --_bk-grid-end: var(--_bk-grid-e2); }
    ::slotted([data-sticky]:nth-child(3)) { --_bk-grid-end: var(--_bk-grid-e3); }
    ::slotted([data-sticky]:nth-child(4)) { --_bk-grid-end: var(--_bk-grid-e4); }
    /* Always: in one column the item has a background, and its own space instead of a gap to the header. So nothing shows between the two. */
    :host(:state(one-column)) ::slotted([data-sticky="always"]) {
      padding-block: var(--bk-grid-sticky-padding, var(--bk-space-2)); background: var(--bk-grid-sticky-bg, var(--bk-ground));
    }
    :host(:state(one-column):state(sticky-room)) ::slotted([data-sticky="always"]) {
      /* The shadow of a card and the ring of a field reach over the edge of the column. A shadow in the colour of the
         ground covers them, and it takes no space. A pattern is not a colour: then there is no cover beside the item. */
      --_bk-grid-side: var(--bk-grid-sticky-bg, var(--bk-ground));
      box-shadow: calc(-1 * var(--bk-space-1)) 0 var(--_bk-grid-side), var(--bk-space-1) 0 var(--_bk-grid-side);
      position: sticky; z-index: calc(var(--bk-z-sticky) - 1); inset-block-start: var(--bk-shell-app-sticky-top, 0px);
    }
    /* Tokens as px for measureSticky: the header (margin), the space below a sticky item (height), the room for the other items (width). */
    .sticky-probe {
      position: fixed; inset: 0 auto auto 0; visibility: hidden; pointer-events: none; margin-block-start: var(--bk-shell-app-sticky-top, 0px);
      block-size: calc(var(--bk-shell-app-sticky-bottom, 0px) + var(--bk-keyboard-inset, 0px));
      inline-size: var(--bk-grid-sticky-room, calc(3 * var(--bk-control-lg)));
    }
  `];
	internals = this.attachInternals();
	layout = new l(this, () => this.measureColumns());
	sizes = a((e) => this.onResize(e));
	observed = /* @__PURE__ */ new Set();
	content = r(this, () => this.requestUpdate(), 2);
	waiting = /* @__PURE__ */ new Set();
	ends = {};
	hasSticky = !1;
	watchesWindow = !1;
	clearFocus = new m(() => {
		let e = this.internals.states.has("one-column") && this.internals.states.has("sticky-room") ? this.querySelector(":scope > [data-sticky=\"always\"]") : null;
		return e && {
			element: e,
			edge: "top",
			gap: parseFloat(getComputedStyle(e).paddingBottom) || 0
		};
	});
	connectedCallback() {
		super.connectedCallback(), this.sizes.observe(this), this.content.observe(this, {
			childList: !0,
			subtree: !0,
			characterData: !0,
			attributes: !0,
			attributeFilter: [
				"label-position",
				"hidden",
				"slot",
				"data-span",
				"data-rows",
				"data-sticky",
				"heading",
				"description",
				"padding",
				"align",
				"media-position"
			]
		}), this.requestUpdate();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.sizes.disconnect(), this.observed.clear(), this.content.disconnect(), this.watchWindow(!1);
	}
	watchWindow(e) {
		this.clearFocus.observe(e ? this : null), e !== this.watchesWindow && (this.watchesWindow = e, window[e ? "addEventListener" : "removeEventListener"]("resize", this.layout.request));
	}
	measureSticky(e) {
		let t = this.renderRoot.querySelector(".sticky-probe"), n = e.filter((e) => e.hasAttribute("data-sticky")), r = {};
		for (let e = 1; e <= 4; e++) r[`--_bk-grid-own-e${e}`] = "100vh";
		if (!t || !n.length) return {
			ends: r,
			room: !1
		};
		let { scroller: i } = f(this), a = i?.clientHeight ?? 0, o = parseFloat(getComputedStyle(t).marginTop) || 0, s = t.offsetHeight, c = [...this.children];
		for (let e of n) {
			let t = c.indexOf(e) + 1;
			t <= 4 && (r[`--_bk-grid-own-e${t}`] = `calc(${a - s - e.offsetHeight}px - var(--bk-grid-sticky-top, var(--bk-space-4)))`);
		}
		let l = n.find((e) => e.dataset.sticky === "always");
		return {
			ends: r,
			room: !!l && a - o - s - l.offsetHeight >= t.offsetWidth
		};
	}
	onResize(e) {
		let t = e.find((e) => e.target === this), n = this.renderRoot.querySelector(".probe-box");
		t && n && (n.style.inlineSize = `${t.contentRect.width}px`), this.layout.request();
	}
	measureColumns() {
		let e = this.renderRoot.querySelector(".probe"), t = 0;
		if (!this.ratio && this.variant !== "masonry" && e) {
			let n = parseFloat(getComputedStyle(this).columnGap) || 0, r = e.getBoundingClientRect().width, i = this.clientWidth;
			t = Math.max(1, Math.floor((i + n) / (Math.min(r, i) + n))), this.cols && (t = Math.min(t, this.cols));
		}
		let n = (this.renderRoot.querySelector("slot")?.assignedElements() ?? []).filter((e) => !e.hidden && e.getClientRects().length > 0), r = n[0]?.offsetLeft, i = t === 1 || n.length < 2 || n.every((e) => Math.abs(e.offsetLeft - r) < 1), { ends: a, room: o } = this.measureSticky(n);
		return () => {
			for (let e of [
				1,
				2,
				3
			]) t === e ? this.internals.states.add(`cols-${e}`) : this.internals.states.delete(`cols-${e}`);
			let e = this.internals.states.has("fields") && t > 1 && n.length > 1;
			e ? this.internals.states.add("field-rows") : this.internals.states.delete("field-rows"), this.internals.states.has("cards") && t > 1 && n.length > 1 ? this.internals.states.add("card-rows") : this.internals.states.delete("card-rows"), this.fieldGaps = e ? Math.ceil(n.length / t) - 1 : 0, i ? this.internals.states.add("one-column") : this.internals.states.delete("one-column"), this.mark("sticky-room", o), Object.keys(a).some((e) => a[e] !== this.ends[e]) && (this.ends = a, this.writeVars());
		};
	}
	mark(e, t) {
		t ? this.internals.states.add(e) : this.internals.states.delete(e);
	}
	willUpdate() {
		let e = t(this), n = [...e?.childNodes ?? []].some((e) => e.nodeType === 3 && !!e.textContent?.trim()), r = [...e?.children ?? []].filter((e) => !e.hasAttribute("hidden") && !(e.getAttribute("slot") ?? ""));
		this.hasSticky = r.some((e) => e.hasAttribute("data-sticky")), !n && !this.ratio && !this.variant && r.length > 0 && r.every((e) => e.constructor.fieldLayout && e.getAttribute("label-position") !== "start" && !e.hasAttribute("data-span") && !e.hasAttribute("data-rows")) ? this.internals.states.add("fields") : this.internals.states.delete("fields"), !n && !this.ratio && !this.variant && (!this.align || this.align === "stretch") && r.length > 0 && r.every((e) => {
			if (e.localName !== "bk-card" || e.getAttribute("padding") === "none" || e.hasAttribute("data-span") || e.hasAttribute("data-rows")) return !1;
			let t = [...e.childNodes].filter((e) => e.nodeType === 1 ? !e.hasAttribute("hidden") : e.nodeType === 3 && !!e.textContent?.trim()), n = (e) => e.nodeType === 1 && e.getAttribute("slot") || "";
			return t.some((e) => n(e) === "") && t.some((e) => n(e) === "footer") && (!!e.getAttribute("heading") || !!e.getAttribute("description") || t.some((e) => [
				"header",
				"actions",
				"start"
			].includes(n(e)))) && !t.some((e) => n(e) === "eyebrow" || n(e).startsWith("media"));
		}) ? this.internals.states.add("cards") : this.internals.states.delete("cards");
		let i = (e) => !n && !this.ratio && !this.variant && r.length > 0 && r.every((t) => t.localName === e && !t.hasAttribute("data-span"));
		this.mark("card-items", i("bk-card")), this.mark("feature-items", i("bk-feature")), this.mark("stat-items", i("bk-stat")), this.mark("media-row", !n && !!this.ratio && !this.variant && r.length === 2 && r.filter((e) => [
			"bk-picture",
			"img",
			"picture",
			"video"
		].includes(e.localName)).length === 1);
		for (let e of r) {
			let t = e.localName;
			!t.includes("-") || customElements.get(t) || this.waiting.has(t) || (this.waiting.add(t), customElements.whenDefined(t).then(() => {
				this.waiting.delete(t), this.requestUpdate();
			}));
		}
	}
	writeVars() {
		var e;
		let t = {
			"--_bk-grid-min": (e = this.min) === "none" ? "0px" : u(e) ? `var(--bk-width-${e})` : "var(--bk-grid-min, var(--_bk-grid-default-min, 240px))",
			"--_bk-grid-cols": String(this.cols || 1),
			...this.ends
		}, n = (this.ratio ?? "").split(/[:\s]+/).map(Number).filter((e) => e > 0), r = Math.min(...n);
		for (let e = 1; e <= 4; e++) t[`--_bk-grid-own-s${e}`] = n[e - 1] ? String(n[e - 1] / r) : "1";
		p(this, t);
	}
	updated() {
		this.writeVars();
		let e = this.renderRoot.querySelector(".probe"), t = new Set(this.renderRoot.querySelector("slot")?.assignedElements() ?? []);
		this.watchWindow(this.isConnected && this.hasSticky), e && t.add(e);
		let n = this.renderRoot.querySelector(".sticky-probe");
		n && t.add(n);
		for (let e of this.observed) t.has(e) || this.sizes.unobserve(e);
		for (let e of t) this.observed.has(e) || this.sizes.observe(e);
		this.observed = t, this.layout.request();
	}
	async settling() {
		await this.layout.done;
	}
	render() {
		return i`<slot @slotchange=${this.layout.request}></slot>
      ${Array.from({ length: this.fieldGaps }, (e, t) => i`<span class="field-gap" aria-hidden="true" style=${d({ gridRow: String((t + 1) * 4) })}></span>`)}
      <span class="probe-box" aria-hidden="true"><span class="probe"></span></span>
      ${this.hasSticky ? i`<span class="sticky-probe" aria-hidden="true"></span>` : s}`;
	}
};
c("bk-grid", h);
export { h as BkGrid };
