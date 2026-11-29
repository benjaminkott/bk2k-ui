import { p as e, s as t, t as n, u as r } from "./chunks/define-DLAUWXzs.js";
import { t as i } from "./chunks/announcer-haFcvqbe.js";
import { n as a } from "./chunks/events-DQ4e9cPN.js";
import { u as o } from "./chunks/styles-BOJehZUz.js";
import { BkItem as s } from "./bk-item.js";
import { BkSortable as c } from "./bk-sortable.js";
// dist/components/bk-item-group.js
var l = "button, a[href], input, select, textarea, [tabindex]:not(slot), [contenteditable]:not([contenteditable=false])", u = (e) => e instanceof HTMLElement && !e.hidden && (!!e.shadowRoot?.delegatesFocus || e.matches(l)) && !e.matches(":disabled") && e.disabled !== !0, d = class extends c {
	static properties = {
		...c.properties,
		density: { reflect: !0 },
		divided: {
			type: Boolean,
			reflect: !0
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
	observer = new MutationObserver(() => this.syncRows());
	constructor() {
		super(), this.density = "default", this.divided = !1, this.editing = !1, this.level = 4, this.values = [], this.handle = "[slot=handle]", this.addEventListener("keydown", this.onKeydown), this.addEventListener("click", this.onRowClick), this.addEventListener("focusin", this.onFocusIn);
	}
	connectedCallback() {
		super.connectedCallback(), this.observer.observe(this, {
			childList: !0,
			subtree: !0,
			attributes: !0,
			attributeFilter: ["unread", "href"]
		});
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer.disconnect();
	}
	get items() {
		return [...this.children].filter((e) => e instanceof s && !e.hidden);
	}
	focus(e) {
		if (!this.selection) return super.focus(e);
		this.syncRows(), this.active?.focus(e);
	}
	canDrag(e) {
		return this.editing && !!this.handleOf(e) && super.canDrag(e);
	}
	static styles = [
		...c.styles,
		o,
		e`
    :host { display: block; --_bk-item-pad: var(--bk-row-pad-default); }
    :host([density="compact"]) { --_bk-item-pad: var(--bk-row-pad-compact); }
    :host([density="comfortable"]) { --_bk-item-pad: var(--bk-row-pad-comfortable); }
    /* The heading lines up with the items' text: no inset of its own, unless the items have one. */
    .group-label { --_group-label-padding: var(--bk-space-2) var(--bk-item-pad-inline, 0px) var(--bk-space-1); }
    /* Lines separate rows that have no surface of their own. Rows with a surface (links and selectable rows, which
       tint on hover; unread rows) are separated by a small gap instead: a line would run into their tint. So
       \`divided\` draws lines only while no row has a surface. */
    :host([divided]:not(:state(surfaced))) ::slotted(:not(:first-child)) { border-block-start: var(--bk-border-width) solid var(--bk-item-group-divider, var(--bk-line)); }
    :host(:not([divided])) ::slotted(:not(:first-child)), :host(:state(surfaced)) ::slotted(:not(:first-child)) { margin-block-start: var(--bk-item-group-gap, var(--bk-space-1)); }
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
		if (i(this.i18n.t(this.editing ? "editModeOn" : "editModeOff")), this.editing) {
			let e = document.activeElement;
			this.returnFocus = e instanceof HTMLElement && !this.contains(e) ? e : null, this.selection ? this.focus() : this.items[0]?.focus();
		} else this.returnFocus?.isConnected && (this.returnFocus.focus(), this.returnFocus = null);
	}
	syncRows() {
		let e = this.items;
		e.some((e) => e.unread) ? this.internals.states.add("unread") : this.internals.states.delete("unread"), this.selection || e.some((e) => e.unread || e.hasAttribute("href")) ? this.internals.states.add("surfaced") : this.internals.states.delete("surfaced");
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
			r.tabIndex !== e && (r.tabIndex = e);
			for (let e of this.controlsOf(r)) e.tabIndex !== -1 && (e.tabIndex = -1);
		}
	}
	controlsOf(e) {
		let t = [], n = (e) => {
			for (let r of e.children) u(r) ? t.push(r) : n(r);
		};
		for (let r of e.children) r.slot === "end" && (u(r) ? t.push(r) : n(r));
		return t;
	}
	rowOf(e) {
		let t = this.items;
		return e.composedPath().find((e) => t.includes(e)) ?? null;
	}
	pick(e) {
		let t = e.itemValue, n = this.selection === "multiple" ? this.values.includes(t) ? this.values.filter((e) => e !== t) : this.items.map((e) => e.itemValue).filter((e) => e === t || this.values.includes(e)) : [t];
		n.join("\0") !== this.values.join("\0") && a(this, "select", {
			values: n,
			item: e
		}, !0) && (this.values = n);
	}
	onFocusIn = (e) => {
		if (!this.selection) return;
		let t = this.rowOf(e);
		t && t !== this.active && (this.active = t, this.syncRows());
	};
	onRowClick = (e) => {
		if (!this.selection && !this.editing) return;
		let t = this.rowOf(e);
		t && (e.composedPath().some((e) => e instanceof Element && e.slot === "handle") || (this.editing && e.composedPath().some((e) => e instanceof HTMLAnchorElement && e.classList.contains("link")) && e.preventDefault(), this.selection && (e.composedPath().some((e) => e instanceof Element && (e.classList.contains("end") || e.parentElement === t && e.slot === "end")) || (this.pick(t), t.focus()))));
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
				return;
		}
	};
	moveTo(e) {
		this.active = e, this.syncRows();
	}
	render() {
		let e = r`<slot @slotchange=${() => this.syncItems()}></slot>`;
		return this.heading ? r`<div class="group-label" part="heading" id="heading" role="heading" aria-level=${this.level}>${this.heading}</div>
      <div part="list" role=${this.selection ? "grid" : "list"} aria-label=${this.label || t} aria-labelledby=${this.label ? t : "heading"}
        aria-multiselectable=${this.selection ? String(this.selection === "multiple") : t}>${e}</div>${this.renderSortable()}` : r`${e}${this.renderSortable()}`;
	}
};
n("bk-item-group", d);
export { d as BkItemGroup };
