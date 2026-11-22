import { a as e, f as t, l as n, o as r, t as i } from "./chunks/define-DuHOzgPA.js";
import { n as a } from "./chunks/events-DQ4e9cPN.js";
import { t as o } from "./chunks/light-styles-ZBnAioBf.js";
import { t as s } from "./chunks/i18n-1ETkcsDi.js";
import { t as c } from "./chunks/styles-DGcyDZbc.js";
import "./chunks/bk-icon-BAW6f1lK.js";
// dist/components/bk-table.js
var l = t`
  @layer bk.components {
    bk-table > table {
      inline-size: 100%; border-collapse: separate; border-spacing: 0;
      font-family: var(--bk-font); font-size: var(--bk-table-font-size, var(--bk-type-small));
      line-height: var(--bk-leading-body); color: var(--bk-table-fg, var(--bk-text));
    }
    bk-table > table > caption {
      caption-side: top; text-align: start; padding-block-end: var(--bk-table-caption-gap, var(--bk-space-2));
      color: var(--bk-table-caption-fg, var(--bk-text-muted)); font-size: var(--bk-type-small);
    }
    bk-table > table > * > tr > :is(th, td) {
      padding: var(--_bk-table-pad) var(--bk-table-cell-pad-inline, var(--bk-space-3));
      text-align: start; vertical-align: middle;
      border-block-end: var(--bk-border-width) solid var(--bk-table-border, var(--bk-line));
    }
    bk-table > table > thead > tr > th {
      font-weight: var(--bk-table-head-weight, var(--bk-group-label-weight, var(--bk-label-weight, var(--bk-weight-medium)))); color: var(--bk-table-head-fg, var(--bk-group-label-color, var(--bk-text-muted)));
      font-size: var(--bk-table-head-size, var(--bk-group-label-size, 1em));
      line-height: var(--bk-table-head-leading, var(--bk-leading-heading));
      text-transform: var(--bk-group-label-transform, var(--bk-label-transform, none)); letter-spacing: var(--bk-group-label-tracking, var(--bk-label-tracking, normal));
      background: var(--bk-table-head-bg, transparent); white-space: nowrap;
    }
    bk-table > table > tbody > tr > th { font-weight: var(--bk-table-row-head-weight, var(--bk-weight-medium)); }
    bk-table > table > tbody:last-child > tr:last-child > :is(th, td) { border-block-end: 0; }
    bk-table > table > tfoot > tr > :is(th, td) {
      font-weight: var(--bk-weight-medium); border-block-start: var(--bk-border-width) solid var(--bk-table-border-strong, var(--bk-line-strong)); border-block-end: 0;
    }
    bk-table > table > * > tr > [data-type="number"] { text-align: end; font-variant-numeric: tabular-nums; }
    bk-table[variant="striped"] > table > tbody > tr:nth-child(even) > :is(th, td) { background: var(--bk-table-stripe, var(--bk-hover)); }
    bk-table[variant="grid"] > table > * > tr > :is(th, td):not(:last-child) { border-inline-end: var(--bk-border-width) solid var(--bk-table-border, var(--bk-line)); }
    bk-table > table > tbody > tr[aria-selected="true"] > :is(th, td) { background: var(--bk-table-selected, var(--bk-selected)); }
    @media (hover: hover) {
      /* An overlay, so the hover shows on stripes and selected rows too. */
      bk-table[hover-rows] > table > tbody > tr:hover > :is(th, td) {
        background-image: linear-gradient(var(--bk-table-row-hover, var(--bk-hover)), var(--bk-table-row-hover, var(--bk-hover)));
      }
    }
    bk-table > table > thead > tr > th > .bk-table-sort {
      display: inline-flex; align-items: center; gap: var(--bk-table-sort-gap, var(--bk-space-1));
      min-block-size: var(--bk-target-min); margin: 0 calc(-1 * var(--bk-table-sort-pad, var(--bk-space-1)));
      padding: 0 var(--bk-table-sort-pad, var(--bk-space-1)); border: 0; border-radius: var(--bk-table-sort-radius, var(--bk-radius-xs));
      background: none; color: inherit; font: inherit; letter-spacing: inherit; text-transform: inherit; text-align: inherit;
      cursor: pointer; -webkit-tap-highlight-color: transparent; transition: background-color var(--bk-duration-fast), color var(--bk-duration-fast);
    }
    @media (hover: hover) {
      bk-table > table > thead > tr > th > .bk-table-sort:hover { background: var(--bk-table-sort-hover, var(--bk-hover)); color: var(--bk-table-sort-active-fg, var(--bk-text)); }
    }
    bk-table > table > thead > tr > th > .bk-table-sort:active { background: var(--bk-pressed); }
    bk-table > table > thead > tr > th > .bk-table-sort:focus { outline: none; }
    bk-table > table > thead > tr > th > .bk-table-sort:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    bk-table > table > thead > tr > th[aria-sort] > .bk-table-sort { color: var(--bk-table-sort-active-fg, var(--bk-text)); }
    /* Numbers align to the end: the icon goes first, so the labels line up with the figures. */
    bk-table > table > thead > tr > th[data-type="number"] > .bk-table-sort { flex-direction: row-reverse; }
    bk-table > table > thead > tr > th > .bk-table-sort > .bk-table-sort-icon {
      --bk-icon-size: var(--bk-table-sort-icon-size, var(--bk-icon-sm)); color: var(--bk-table-sort-icon-fg, var(--bk-text-faint));
    }
    bk-table > table > thead > tr > th[aria-sort] > .bk-table-sort > .bk-table-sort-icon { color: inherit; }
    bk-table[sticky-header] > table > thead > tr > th {
      position: sticky; inset-block-start: 0; z-index: 1;
      background: var(--bk-table-head-bg, var(--bk-layer-sticky-bg));
    }
  }
`, u = class extends e {
	static properties = {
		variant: { reflect: !0 },
		density: { reflect: !0 },
		stickyHeader: {
			type: Boolean,
			reflect: !0,
			attribute: "sticky-header"
		},
		hoverRows: {
			type: Boolean,
			reflect: !0,
			attribute: "hover-rows"
		},
		sortable: {
			type: Boolean,
			reflect: !0
		},
		sortKey: {
			reflect: !0,
			attribute: "sort-key"
		},
		sortDir: {
			reflect: !0,
			attribute: "sort-dir"
		},
		label: {},
		scrolling: { state: !0 }
	};
	i18n = new s(this);
	sizes = new ResizeObserver(() => this.measure());
	observedTable = null;
	heads = new MutationObserver((e) => {
		e.some((e) => e.target === this.observedTable || e.target.closest?.("thead")) && this.syncSort();
	});
	constructor() {
		super(), this.variant = "line", this.density = "default", this.stickyHeader = !1, this.hoverRows = !1, this.sortable = !1, this.sortDir = "asc", this.scrolling = !1, this.addEventListener("click", this.onClick);
	}
	static styles = [c, t`
    :host {
      display: block; min-inline-size: 0;
      --_bk-table-pad: var(--bk-table-cell-pad-block, var(--bk-row-pad-default));
    }
    :host([density="compact"]) { --_bk-table-pad: var(--bk-table-cell-pad-block, var(--bk-row-pad-compact)); }
    :host([density="comfortable"]) { --_bk-table-pad: var(--bk-table-cell-pad-block, var(--bk-row-pad-comfortable)); }
    .scroller { overflow: auto; max-block-size: inherit; block-size: inherit; overscroll-behavior-inline: contain; }
    .scroller:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
  `];
	connectedCallback() {
		super.connectedCallback(), o(this, l), this.hasUpdated && this.observe();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.sizes.disconnect(), this.heads.disconnect(), this.observedTable = null;
	}
	updated(e) {
		super.updated(e), this.isConnected && !this.observedTable && this.observe(), (e.has("sortable") || e.has("sortKey") || e.has("sortDir")) && this.syncSort();
	}
	observe() {
		let e = this.renderRoot.querySelector(".scroller"), t = this.querySelector(":scope > table");
		e && t !== this.observedTable && (this.sizes.disconnect(), this.heads.disconnect(), this.sizes.observe(e), t && (this.sizes.observe(t), this.heads.observe(t, {
			childList: !0,
			subtree: !0
		})), this.observedTable = t, this.syncSort());
	}
	get sortHeaders() {
		return [...this.querySelectorAll(":scope > table > thead > tr > th[data-sort]")];
	}
	syncSort() {
		for (let e of this.sortHeaders) {
			let t = e.querySelector(":scope > button");
			if (!this.sortable) {
				if (!t?.classList.contains("bk-table-sort")) continue;
				e.removeAttribute("aria-sort"), t.querySelector(":scope > .bk-table-sort-icon")?.remove(), t.classList.remove("bk-table-sort"), t.hasAttribute("data-bk-sort") && t.replaceWith(...t.childNodes);
				continue;
			}
			t || (t = document.createElement("button"), t.type = "button", t.setAttribute("data-bk-sort", ""), t.append(...e.childNodes), e.append(t)), t.classList.add("bk-table-sort");
			let n = t.querySelector(":scope > .bk-table-sort-icon");
			n || (n = document.createElement("bk-icon"), n.className = "bk-table-sort-icon", t.append(n));
			let r = e.dataset.sort === this.sortKey, i = r ? this.sortDir === "desc" ? "arrow-down" : "arrow-up" : "unfold-more";
			n.getAttribute("name") !== i && n.setAttribute("name", i), r ? e.setAttribute("aria-sort", this.sortDir === "desc" ? "descending" : "ascending") : e.removeAttribute("aria-sort");
		}
	}
	onClick = (e) => {
		if (!this.sortable) return;
		let t = e.target?.closest?.("button.bk-table-sort")?.parentElement;
		if (!t || !this.sortHeaders.includes(t)) return;
		let n = t.dataset.sort, r = n === this.sortKey ? this.sortDir === "desc" ? "asc" : "desc" : t.dataset.sortDir === "desc" ? "desc" : "asc";
		a(this, "sort", {
			key: n,
			dir: r
		}, !0) && (this.sortKey = n, this.sortDir = r);
	};
	measure() {
		let e = this.renderRoot.querySelector(".scroller"), t = !!e && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1);
		t !== this.scrolling && (this.scrolling = t);
	}
	get regionName() {
		let e = this.querySelector(":scope > table > caption")?.textContent?.replace(/\s+/g, " ").trim();
		return this.label || e || this.i18n.t("table");
	}
	render() {
		return n`<div class="scroller" part="scroller" tabindex=${this.scrolling ? "0" : r}
      role=${this.scrolling ? "region" : r} aria-label=${this.scrolling ? this.regionName : r}>
      <slot @slotchange=${() => {
			this.observedTable = null, this.observe();
		}}></slot>
    </div>`;
	}
};
i("bk-table", u);
export { u as BkTable };
