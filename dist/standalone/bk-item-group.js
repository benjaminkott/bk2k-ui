import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/if-defined-Cl56BkEC.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/slots-BtFY2vtW.js";
import "./chunks/registry-CABGb7ur.js";
import "./chunks/bk-icon-S07KCBiH.js";
import "./chunks/own-text-mpZVnMyX.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/check-Bjv5OWln.js";
import "./chunks/description-D14tq06x.js";
import "./chunks/anchor-CTm-xIGo.js";
import "./chunks/drag-PeKtBzQF.js";
import "./chunks/late-DPCOhvZi.js";
import "./chunks/handle-menu-pJM-bGak.js";
import "./chunks/command-rZlbOYA9.js";
import "./chunks/sheet-Bmfw20qP.js";
import "./chunks/popover-base-D8paZPxD.js";
import "./chunks/shortcuts-B95c3xJg.js";
import "./bk-kbd.js";
import "./chunks/chevron-right-Bzx5RJhM.js";
import "./chunks/close-ARPw07wz.js";
import "./chunks/external-C2e7NaNp.js";
import "./chunks/label-Cuj7cYQj.js";
import "./chunks/menu-CGA_d85t.js";
import "./bk-menu-item.js";
import "./bk-menu-label.js";
import "./chunks/typeahead-CTUSPo-a.js";
import "./bk-menu-divider.js";
import "./bk-menu-list.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-C4vAJHj5.js";
import "./chunks/live-Cp7PpI3U.js";
import "./chunks/style-map-B97Ikipr.js";
import "./chunks/counter-x-tcrjcZ.js";
import "./chunks/dictation-BC6kj0Z7.js";
import "./chunks/loading-D_ZNj2WS.js";
import "./chunks/field-Dju4ZVjT.js";
import "./chunks/form-control-DprpWYED.js";
import "./chunks/text-field-CKVEMEuH.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/mic-CPhzOPNU.js";
import "./chunks/search-Chl_61WE.js";
import "./chunks/stop-BcX0bdO0.js";
import "./chunks/visibility-CJ-I0AYq.js";
import "./chunks/visibility-off-BhBOA_mj.js";
import "./chunks/bk-input-text-Cxm3jutJ.js";
import "./chunks/host-vars-B8vg3QrR.js";
import "./chunks/hue-Di9wAlus.js";
import "./chunks/info-Cb2yzy2W.js";
import "./chunks/warning-Bdzw586k.js";
import "./bk-status-dot.js";
import "./chunks/image-DcNEJc8Y.js";
import "./chunks/person-CMs4L3gV.js";
import "./chunks/remove-BfjZtp2L.js";
import "./chunks/schedule-D9xA-iaL.js";
import "./bk-avatar.js";
import "./bk-skeleton.js";
import "./chunks/match-DAlKN8fk.js";
import "./chunks/options-CC4ffUE9.js";
import "./chunks/scroll-CoHdMkkf.js";
import "./bk-menu.js";
import "./chunks/keyboard-C9VW1h89.js";
import "./bk-menu-context.js";
import { a as e, n as t, u as n } from "./chunks/lit-DhzMfPbw.js";
import { t as r } from "./chunks/announcer-6tMlCOq1.js";
import { a as i, t as a } from "./chunks/define-C0eNrWwq.js";
import { n as o } from "./chunks/events-CslF_ewR.js";
import { t as s } from "./chunks/light-styles-mJ1Tgbv6.js";
import { m as c } from "./chunks/styles-QZza-cKi.js";
import { BkItem as l } from "./bk-item.js";
import { BkSortable as u } from "./bk-sortable.js";
import { c as d, l as f } from "./chunks/i18n-Bmm0-lrE.js";
// dist/i18n/parts/load/components/bk-item-group.js
f("en", "components/bk-item-group", {
	editModeOff: "Edit mode off",
	editModeOn: "Edit mode on",
	unread: "Unread"
}), d("components/bk-item-group", { de: () => import("./chunks/bk-item-group-Cm_OMflI.js") });
// dist/components/bk-item-group.js
var p = "button, a[href], input, select, textarea, [tabindex]:not(slot), [contenteditable]:not([contenteditable=false])", m = n`
  @layer bk.components {
    bk-item-group:not([data-sortable-at-start]) > [data-sortable-dragging]:first-child + * { margin-block-start: 0; border-block-start: none; }
    :is(bk-item-group:not([divided]), bk-item-group:state(surfaced))[data-sortable-at-start] > :first-child:not([data-sortable-dragging]) {
      margin-block-start: var(--bk-item-group-gap, var(--bk-space-1));
    }
  }
`, h = (e) => e instanceof HTMLElement && !e.hidden && (!!e.shadowRoot?.delegatesFocus || e.matches(p)) && !e.matches(":disabled") && e.disabled !== !0, g = class extends u {
	static properties = {
		...u.properties,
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
		editing: {
			type: Boolean,
			reflect: !0
		},
		values: { attribute: !1 }
	};
	internals = this.attachInternals();
	returnFocus = null;
	active = null;
	observer = i(() => this.syncRows());
	get defaultHandle() {
		return "[slot=handle]";
	}
	constructor() {
		super(), this.divided = !1, this.surface = !1, this.editing = !1, this.level = 4, this.values = [], this.addEventListener("keydown", this.onKeydown), this.addEventListener("click", this.onRowClick), this.addEventListener("focusin", this.onFocusIn);
	}
	connectedCallback() {
		super.connectedCallback(), s(this, m), this.observer.observe(this, {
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
		return [...this.children].filter((e) => e instanceof l && !e.hidden);
	}
	focus(e) {
		if (!this.selection) return super.focus(e);
		this.syncRows(), this.active?.focus(e);
	}
	canDrag(e) {
		return this.editing && !!this.handleOf(e) && super.canDrag(e);
	}
	static styles = [
		...u.styles,
		c,
		n`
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
		super.updated(e), (e.has("selection") || e.has("values") || e.has("editing")) && this.syncRows(), e.has("editing") && e.get("editing") !== void 0 && this.onEditingChange();
	}
	onEditingChange() {
		if (r(this.i18n.t(this.editing ? "editModeOn" : "editModeOff")), this.editing) {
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
		let n = this.active ?? e.find((e) => t.has(e.itemValue)) ?? e[0] ?? null;
		this.active = n;
		for (let r of e) {
			r.setSelectState({ selected: t.has(r.itemValue) });
			let e = r === n ? 0 : -1;
			r.getAttribute("tabindex") !== String(e) && (r.tabIndex = e);
			for (let e of this.controlsOf(r)) e.tabIndex !== -1 && (e.tabIndex = -1);
		}
	}
	controlsOf(e) {
		let t = [], n = (e) => {
			for (let r of e.children) h(r) ? t.push(r) : n(r);
		};
		for (let r of e.children) r.slot === "end" && (h(r) ? t.push(r) : n(r));
		return t;
	}
	rowOf(e) {
		let t = this.items;
		return e.composedPath().find((e) => t.includes(e)) ?? null;
	}
	pick(e) {
		let t = e.itemValue, n = this.selection === "multiple" ? this.values.includes(t) ? this.values.filter((e) => e !== t) : this.items.map((e) => e.itemValue).filter((e) => e === t || this.values.includes(e)) : [t];
		o(this, "select", {
			values: n,
			item: e
		}, !0) && n.join("\0") !== this.values.join("\0") && (this.values = n);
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
		let n = this.items, r = e.composedPath()[0] === t || e.target === t, i = this.controlsOf(t), a = r ? -1 : i.findIndex((t) => e.composedPath().includes(t)), o = this.matches(":dir(rtl)"), s = e.key === "ArrowRight" ? o ? "Left" : "Right" : e.key === "ArrowLeft" ? o ? "Right" : "Left" : e.key, c = (t) => {
			t && (e.preventDefault(), t.focus());
		};
		switch (s) {
			case "ArrowDown":
			case "ArrowUp": {
				let e = n[n.indexOf(t) + (s === "ArrowDown" ? 1 : -1)];
				e && this.moveTo(e), c(e);
				return;
			}
			case "Home":
			case "End":
				if (!r) return;
				this.moveTo(s === "Home" ? n[0] : n[n.length - 1]), c(this.active ?? void 0);
				return;
			case "Right":
				c(i[a + 1]);
				return;
			case "Left":
				a > 0 ? c(i[a - 1]) : a === 0 && c(t);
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
		let n = e`<slot @slotchange=${() => this.syncItems()}></slot>`;
		return this.heading ? e`<div class="group-label" part="heading" id="heading" role="heading" aria-level=${this.level}>${this.heading}</div>
      <div part="list" role=${this.selection ? "grid" : "list"} aria-label=${this.label || t} aria-labelledby=${this.label ? t : "heading"}
        aria-multiselectable=${this.selection ? String(this.selection === "multiple") : t}>${n}${this.renderPlaceholder()}</div>${this.renderSortable()}` : e`${n}${this.renderPlaceholder()}${this.renderSortable()}`;
	}
};
a("bk-item-group", g);
export { g as BkItemGroup };
