import "./chunks/tokens-B-dk20vn.js";
import "./chunks/layout-C9YVmIWa.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/slots-BPZzc_Aq.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-CJ2S_vwM.js";
import "./chunks/own-text-mpZVnMyX.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/check-CGQetfNS.js";
import "./chunks/description-f66FNSjr.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/anchor-D-2u6MTc.js";
import "./chunks/drag-DfZO4OpH.js";
import "./chunks/late-Czs2vxvw.js";
import "./chunks/handle-menu-CpqMrBjO.js";
import "./chunks/arrow-back-BiOOzjab.js";
import "./chunks/arrow-down-CaU2LOAq.js";
import "./chunks/arrow-forward-BjmV60AD.js";
import "./chunks/arrow-up-BebhA1Kr.js";
import "./chunks/keyboard-BhYZd5Hm.js";
import "./chunks/vertical-align-bottom-ASaW2-HM.js";
import "./chunks/vertical-align-top-Bsvyx3jM.js";
import { a as e, n as t, u } from "./chunks/lit-CE6ENMV5.js";
import { t as r } from "./chunks/same-data-Cn9XjJGn.js";
import { t as i } from "./chunks/announcer-ChnNRclB.js";
import { s, t as o } from "./chunks/define-DGRS8iyw.js";
import { n } from "./chunks/events-CslF_ewR.js";
import { t as f } from "./chunks/light-styles-mJ1Tgbv6.js";
import { m } from "./chunks/styles-BzahBZEO.js";
import { BkItem as a } from "./bk-item.js";
import { BkSortable as d } from "./bk-sortable.js";
import { c } from "./chunks/i18n-B_REup1t.js";
// dist/i18n/parts/en/components/bk-item-group.js
c("en", "components/bk-item-group", {
	editModeOff: "Edit mode off",
	editModeOn: "Edit mode on",
	unread: "Unread"
});
// dist/components/bk-item-group.js
var p = "button, a[href], input, select, textarea, [tabindex]:not(slot), [contenteditable]:not([contenteditable=false])", l = u`
  @layer bk.components {
    bk-item-group:not([data-sortable-at-start]) > [data-sortable-dragging]:first-child + * { margin-block-start: 0; border-block-start: none; }
    :is(bk-item-group:not([divided]), bk-item-group:state(surfaced))[data-sortable-at-start] > :first-child:not([data-sortable-dragging]) {
      margin-block-start: var(--bk-item-group-gap, var(--bk-space-1));
    }
  }
`, h = (e) => e instanceof HTMLElement && !e.hidden && (!!e.shadowRoot?.delegatesFocus || e.matches(p)) && !e.matches(":disabled") && e.disabled !== !0, g = class extends d {
	static properties = {
		...d.properties,
		divided: {
			type: Boolean,
			reflect: !0
		},
		surface: {
			type: Boolean,
			reflect: !0,
			useDefault: !0
		},
		label: {},
		heading: {},
		level: { type: Number },
		selection: { reflect: !0 },
		hideCheck: {
			type: Boolean,
			attribute: "hide-check",
			reflect: !0
		},
		editing: {
			type: Boolean,
			reflect: !0
		},
		values: {
			attribute: !1,
			hasChanged: r
		}
	};
	internals = this.attachInternals();
	returnFocus = null;
	active = null;
	observer = s(() => this.syncRows());
	get defaultHandle() {
		return "[slot=handle]";
	}
	constructor() {
		super(), this.divided = !1, this.surface = !1, this.hideCheck = !1, this.editing = !1, this.level = 4, this.values = [], this.addEventListener("keydown", this.onKeydown), this.addEventListener("click", this.onRowClick), this.addEventListener("focusin", this.onFocusIn);
	}
	connectedCallback() {
		super.connectedCallback(), f(this, l), this.observer.observe(this, {
			childList: !0,
			subtree: !0,
			attributes: !0,
			attributeFilter: ["unread"]
		});
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer.disconnect();
	}
	get items() {
		return [...this.children].filter((e) => e instanceof a && !e.hidden);
	}
	focus(e) {
		if (!this.selection) return super.focus(e);
		this.syncRows(), this.active?.focus(e);
	}
	canDrag(e) {
		return this.editing && !!this.handleOf(e) && super.canDrag(e);
	}
	static styles = [
		...d.styles,
		m,
		u`
    /* A flex column: the placeholder of a move stands between the rows by its \`order\`. The rows set their own space
       (a divider or --bk-item-group-gap), so the column has no gap of the sortable base. */
    :host, [part="list"] { display: flex; flex-direction: column; gap: 0; }
    /* Only a group with a surface gives its rows an inset. A group inside it does not pass it on. */
    :host { --_bk-item-inset: initial; }
    /*
     * surface: the group draws its own surface. The text of every row starts --bk-space-3 from the border. Rows with a
     * tint (rounded) keep the padding of the group from the border, the gap between the rows. Between divider lines the
     * rows fill the width, as the rows of a bk-table with a surface: the group has no inline padding and clips the
     * square hover of the first and the last row at its corners.
     */
    :host([surface]) {
      --_bk-item-group-pad: var(--bk-item-group-gap, var(--bk-space-1));
      --_bk-item-inset: max(0px, calc(var(--bk-space-3) - var(--bk-item-group-padding-inline, var(--_bk-item-group-pad))));
      background: var(--bk-item-group-bg, var(--bk-layer-raised-bg));
      --bk-ground: var(--bk-item-group-bg, var(--bk-layer-raised-bg)); --bk-ground-tint: transparent;
      border: var(--bk-border-width) solid var(--bk-item-group-border, var(--bk-layer-raised-border));
      border-radius: var(--bk-item-group-radius, var(--bk-radius-container, var(--bk-radius-lg)));
      box-shadow: var(--bk-item-group-shadow, var(--bk-layer-raised-shadow));
      padding: var(--bk-item-group-padding-block, var(--_bk-item-group-pad)) var(--bk-item-group-padding-inline, var(--_bk-item-group-pad));
      overflow: clip;
    }
    :host([surface][divided]:not(:state(surfaced))) { --_bk-item-group-pad: 0px; }
    :host([surface]) .group-label { --_bk-group-label-padding: var(--bk-space-2) var(--bk-item-pad-inline, var(--_bk-item-inset)) var(--bk-space-1); }
    /* The heading lines up with the items' text: no inset of its own, unless the items have one. */
    .group-label { --_bk-group-label-padding: var(--bk-space-2) var(--bk-item-pad-inline, 0px) var(--bk-space-1); }
    /* Lines separate rows that have no surface of their own. Rows with a surface (links and selectable rows, which
       tint on hover; unread rows) are separated by a small gap instead: a line would run into their tint. So
       \`divided\` draws lines only while no row has a surface. */
    :host([divided]:not(:state(surfaced))) ::slotted(:not(:first-child)) { border-block-start: var(--bk-border-width) solid var(--bk-item-group-divider, var(--bk-line)); }
    /* Link rows tint only on hover. Between lines they have no inline padding (their ends line up with the edge of the
       group, like plain rows) and square corners: the hover fills the row between the lines. */
    :host([divided]:not(:state(surfaced))) ::slotted([href]) { --_bk-item-link-pad: 0px; --_bk-item-link-radius: 0px; }
    :host(:not([divided])) ::slotted(:not(:first-child)), :host(:state(surfaced)) ::slotted(:not(:first-child)) { margin-block-start: var(--bk-item-group-gap, var(--bk-space-1)); }
    :host(:not([divided])) .placeholder:not([data-first]), :host(:state(surfaced)) .placeholder:not([data-first]) { margin-block-start: var(--bk-item-group-gap, var(--bk-space-1)); }
    /* With an unread row in the group, every row keeps room for the dot, so all titles start on one line. */
    :host(:state(unread)) { --_bk-item-dot-reserve: calc(var(--bk-item-unread-dot-size, var(--bk-space-2)) + var(--bk-item-gap, var(--bk-space-3))); }
  `
	];
	willUpdate(e) {
		(e.has("label") || e.has("heading") || e.has("selection")) && (this.internals.role = this.heading ? null : this.selection ? "grid" : "list", this.internals.ariaLabel = this.heading ? null : this.label || null, this.internals.ariaMultiSelectable = !this.heading && this.selection ? String(this.selection === "multiple") : null);
	}
	updated(e) {
		super.updated(e), (e.has("selection") || e.has("values") || e.has("editing") || e.has("hideCheck")) && this.syncRows(), e.has("editing") && e.get("editing") !== void 0 && this.onEditingChange();
	}
	onEditingChange() {
		if (i(this.i18n.t(this.editing ? "editModeOn" : "editModeOff")), this.editing) {
			let e = document.activeElement;
			this.returnFocus = e instanceof HTMLElement && !this.contains(e) ? e : null, this.selection ? this.focus() : this.items[0]?.focus();
		} else this.returnFocus?.isConnected && (this.returnFocus.focus(), this.returnFocus = null);
	}
	syncRows() {
		let e = this.items;
		e.some((e) => e.unread) ? this.internals.states.add("unread") : this.internals.states.delete("unread"), this.selection || e.some((e) => e.unread) ? this.internals.states.add("surfaced") : this.internals.states.delete("surfaced");
		for (let t of e) t.setEditing(this.editing);
		if (!this.selection) {
			for (let t of e) t.setSelectState(null);
			return;
		}
		let t = new Set(this.values);
		this.active && !e.includes(this.active) && (this.active = null);
		let u = this.active ?? e.find((e) => t.has(e.itemValue)) ?? e[0] ?? null;
		this.active = u;
		for (let r of e) {
			r.setSelectState({
				selected: t.has(r.itemValue),
				hideCheck: this.hideCheck
			});
			let e = r === u ? 0 : -1;
			r.getAttribute("tabindex") !== String(e) && (r.tabIndex = e);
			for (let e of this.controlsOf(r)) e.tabIndex !== -1 && (e.tabIndex = -1);
		}
	}
	controlsOf(e) {
		let t = [], u = (e) => {
			for (let r of e.children) h(r) ? t.push(r) : u(r);
		};
		for (let r of e.children) r.slot === "end" && (h(r) ? t.push(r) : u(r));
		return t;
	}
	rowOf(e) {
		let t = this.items;
		return e.composedPath().find((e) => t.includes(e)) ?? null;
	}
	pick(e) {
		let t = e.itemValue, u = this.selection === "multiple" ? this.values.includes(t) ? this.values.filter((e) => e !== t) : this.items.map((e) => e.itemValue).filter((e) => e === t || this.values.includes(e)) : [t];
		n(this, "select", {
			values: u,
			item: e
		}, !0) && u.join("\0") !== this.values.join("\0") && (this.values = u);
	}
	onFocusIn = (e) => {
		if (!this.selection) return;
		let t = this.rowOf(e);
		t && t !== this.active && (this.active = t, this.syncRows());
	};
	onRowClick = (e) => {
		if (!this.selection && !this.editing) return;
		let t = this.rowOf(e);
		t && (e.composedPath().some((e) => e instanceof Element && e.slot === "handle") || (this.editing && e.composedPath().some((e) => e instanceof HTMLAnchorElement && e.classList.contains("link")) && e.preventDefault(), this.selection && (e.composedPath().some((e) => e instanceof Element && (e.classList.contains("end") || e.parentElement === t && e.slot === "end")) || (this.pick(t), this.moveTo(t), t.focus()))));
	};
	onKeydown = (e) => {
		if (!this.selection || e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented || e.composedPath().some((e) => e instanceof Element && e.slot === "handle")) return;
		let t = this.rowOf(e);
		if (!t) return;
		let u = this.items, r = e.composedPath()[0] === t || e.target === t, i = this.controlsOf(t), s = r ? -1 : i.findIndex((t) => e.composedPath().includes(t)), o = this.matches(":dir(rtl)"), n = e.key === "ArrowRight" ? o ? "Left" : "Right" : e.key === "ArrowLeft" ? o ? "Right" : "Left" : e.key, f = (t) => {
			t && (e.preventDefault(), t.focus());
		};
		switch (n) {
			case "ArrowDown":
			case "ArrowUp": {
				let e = u[u.indexOf(t) + (n === "ArrowDown" ? 1 : -1)];
				e && this.moveTo(e), f(e);
				return;
			}
			case "Home":
			case "End":
				if (!r) return;
				this.moveTo(n === "Home" ? u[0] : u[u.length - 1]), f(this.active ?? void 0);
				return;
			case "Right":
				f(i[s + 1]);
				return;
			case "Left":
				s > 0 ? f(i[s - 1]) : s === 0 && f(t);
				return;
			case " ":
			case "Enter":
				if (!r) return;
				e.preventDefault(), this.pick(t);
		}
	};
	moveTo(e) {
		this.active = e, this.syncRows();
	}
	render() {
		let u = e`<slot @slotchange=${() => this.syncItems()}></slot>`;
		return this.heading ? e`<div class="group-label" part="heading" id="heading" role="heading" aria-level=${this.level}>${this.heading}</div>
      <div part="list" role=${this.selection ? "grid" : "list"} aria-label=${this.label || t} aria-labelledby=${this.label ? t : "heading"}
        aria-multiselectable=${this.selection ? String(this.selection === "multiple") : t}>${u}${this.renderPlaceholder()}</div>${this.renderSortable()}` : e`${u}${this.renderPlaceholder()}${this.renderSortable()}`;
	}
};
o("bk-item-group", g);
export { g as BkItemGroup };
