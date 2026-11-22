import { f as e, l as t, p as n } from "./define-DuHOzgPA.js";
import { a as r, t as i } from "./anchor-C9wLKZen.js";
import { t as a } from "./events-DQ4e9cPN.js";
import { a as o, i as s, n as c, r as l, t as u } from "./options-CWyrc9ny.js";
import { d, f } from "./styles-DGcyDZbc.js";
import { t as p } from "./text-field-6x4SoeuI.js";
// dist/internal/choice-field.js
var m = 0;
function h(t) {
	let r = n(`--bk-${t}`);
	return [
		p.styles,
		c,
		f,
		d,
		e`
    :host {
      display: block;
      /* The popup rows keep the compact look of a dropdown and read the shared listbox tokens. */
      --_opt-height: var(--bk-listbox-option-height, var(--bk-row-height));
      --_opt-pad-block: var(--bk-listbox-row-pad, var(--bk-space-1));
      --_opt-hover: var(--bk-listbox-option-hover-bg, var(--bk-hover));
      --_opt-active: var(--bk-listbox-option-hover-bg, var(--bk-hover));
      --_opt-pressed: var(--bk-listbox-option-pressed-bg, var(--bk-pressed));
      --_opt-selected-fg: var(--bk-listbox-option-selected-fg, var(--bk-accent-text));
      --_opt-selected-bg: var(--bk-listbox-option-selected-bg, transparent);
    }
    .box { padding-inline-end: var(--bk-space-2); }
    :host([disabled]) .box { cursor: not-allowed; }
    .chevron {
      flex: none; cursor: pointer; color: var(${r}-chevron-color, var(--bk-text-muted)); --bk-icon-size: var(--_icon);
      transition: rotate var(--bk-duration-fast) var(--bk-ease);
    }
    .box.open .chevron { rotate: 180deg; }
    :host([disabled]) .chevron, :host([readonly]) .chevron { cursor: inherit; }
    slot:not([name]) { display: none; }
    [popover] {
      --_popup-bg: var(${r}-popup-bg);
      --_popup-fg: initial;
      --_popup-border: var(${r}-popup-border);
      --_popup-radius: var(${r}-popup-radius);
      --_popup-shadow: var(${r}-popup-shadow);
      --_popup-padding: var(${r}-popup-padding);
      --_popup-offset: var(${r}-popup-offset);
      --_popup-max-width: initial;
      --_popup-max-height: min(var(${r}-popup-max-height, var(--bk-popup-height-sm)), 50vh);
    }
  `
	];
}
var g = class extends p {
	static properties = {
		...p.properties,
		value: { noAccessor: !0 },
		values: {
			attribute: !1,
			noAccessor: !0
		},
		options: { attribute: !1 },
		placeholder: {},
		multiple: {
			type: Boolean,
			reflect: !0
		},
		expanded: { state: !0 },
		activeIndex: { state: !0 },
		childOptions: { state: !0 }
	};
	defaultValues = [];
	selection = [];
	key = `${this.localName}-${++m}`;
	observer = new MutationObserver(() => this.childOptions = l(this));
	stopAnchor;
	constructor() {
		super(), this.options = [], this.multiple = !1, this.expanded = !1, this.activeIndex = -1, this.childOptions = [];
	}
	get value() {
		return this.selection[0] ?? "";
	}
	set value(e) {
		let t = this.value;
		this.selection = e == null || e === "" ? [] : [String(e)], this.requestUpdate("value", t);
	}
	get values() {
		return [...this.selection];
	}
	set values(e) {
		let t = this.values, n = [...new Set((e ?? []).map(String))];
		this.selection = this.multiple ? n : n.slice(0, 1), this.requestUpdate("values", t), this.requestUpdate("value", t[0] ?? "");
	}
	get allOptions() {
		return this.childOptions.length ? this.childOptions : this.options;
	}
	get filled() {
		return this.selection.length > 0;
	}
	emptyValue() {
		this.values = [];
	}
	initialSelection() {
		let e = [...this.querySelectorAll("option")].filter((e) => e.hasAttribute("selected")).map((e) => e.value);
		return this.multiple ? e : e.slice(0, 1);
	}
	connectedCallback() {
		super.connectedCallback(), this.childOptions = l(this), this.selection.length || (this.selection = this.initialSelection()), this.defaultValues.length || (this.defaultValues = [...this.selection]), this.observer.observe(this, {
			childList: !0,
			subtree: !0,
			attributes: !0,
			characterData: !0
		});
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer.disconnect(), this.stopAnchoring();
	}
	formValue() {
		if (!this.multiple) return this.value || null;
		if (!this.name || !this.selection.length) return null;
		let e = new FormData();
		for (let t of this.selection) e.append(this.name, t);
		return e;
	}
	formState(e) {
		return this.multiple ? JSON.stringify(this.selection) : typeof e == "string" ? e : void 0;
	}
	resetValue() {
		this.values = [...this.defaultValues];
	}
	restoreValue(e) {
		if (!this.multiple) this.value = e;
		else try {
			let t = JSON.parse(e);
			Array.isArray(t) && (this.values = t);
		} catch {
			this.value = e;
		}
	}
	get requiredMessage() {
		return this.i18n.t("selectRequired");
	}
	computeValidity() {
		return this.required && !this.selection.length ? {
			flags: { valueMissing: !0 },
			message: this.requiredMessage
		} : {
			flags: {},
			message: ""
		};
	}
	focus(e) {
		this.control?.focus(e);
	}
	blur() {
		this.control?.blur();
	}
	isChosen(e) {
		return this.selection.includes(e) || e === "" && !this.multiple && !this.selection.length;
	}
	labelOf(e) {
		return this.allOptions.find((t) => t.value === e)?.label ?? e;
	}
	commit(e) {
		let t = this.selection.join("\0"), n = this.values;
		this.selection = e, this.requestUpdate("values", n), this.requestUpdate("value", n[0] ?? ""), e.join("\0") !== t && (a(this, "input"), a(this, "change"));
	}
	toggleValue(e) {
		this.commit(this.selection.includes(e) ? this.selection.filter((t) => t !== e) : [...this.selection, e]);
	}
	get popup() {
		return this.renderRoot?.querySelector("[popover]") ?? null;
	}
	get popupShown() {
		return this.expanded;
	}
	get activeId() {
		return this.popupShown && this.activeIndex >= 0 ? `${this.key}-opt-${this.activeIndex}` : void 0;
	}
	close() {
		this.expanded = !1, this.activeIndex = -1;
	}
	updated(e) {
		super.updated(e);
		let t = this.popup;
		if (t) {
			let e = this.popupShown, n = t.matches(":popover-open");
			e && !n ? this.openPopup(t) : !e && n && (t.hidePopover(), this.stopAnchoring());
		}
		(e.has("activeIndex") || e.has("expanded")) && this.expanded && this.activeIndex >= 0 && this.renderRoot.querySelector(`#${this.key}-opt-${this.activeIndex}`)?.scrollIntoView({ block: "nearest" });
	}
	openPopup(e) {
		let t = this.renderRoot.querySelector(".box");
		e.style.minWidth = `${t.getBoundingClientRect().width}px`, e.showPopover(), this.stopAnchoring(), this.stopAnchor = i(e, t, {
			placement: "bottom-start",
			offset: r(e)
		});
	}
	stopAnchoring() {
		this.stopAnchor?.(), this.stopAnchor = void 0;
	}
	onPopupToggle = (e) => {
		e.newState === "closed" && (this.stopAnchoring(), this.expanded && e.target.popover === "auto" && this.close());
	};
	focusLeft(e) {
		let t = e.relatedTarget;
		return !(t && (this.renderRoot.contains(t) || this.contains(t)));
	}
	listKey(e, t) {
		if (!this.expanded || e.altKey) return !1;
		let n = this.rows, r = this.activeIndex, i;
		switch (e.key) {
			case "ArrowDown":
			case "ArrowUp": {
				let t = e.key === "ArrowDown" ? 1 : -1;
				i = r < 0 ? u(n, t) : o(n, r, t);
				break;
			}
			case "PageDown":
			case "PageUp": {
				let t = e.key === "PageDown" ? 1 : -1;
				i = r < 0 ? o(n, u(n, t), t, 9) : o(n, r, t, 10);
				break;
			}
			case "Home":
			case "End":
				if (!t) return !1;
				i = u(n, e.key === "Home" ? 1 : -1);
				break;
			default: return !1;
		}
		return e.preventDefault(), this.activeIndex = i, !0;
	}
	escape(e) {
		return this.expanded ? (e.preventDefault(), e.stopPropagation(), this.close(), !0) : !1;
	}
	onRowClick(e) {
		this.rows[e]?.disabled || (this.pickRow(e), this.control?.focus());
	}
	renderRows(e) {
		let n = this.rows;
		return t`${s(n, {
			prefix: this.key,
			active: this.popupShown ? this.activeIndex : -1,
			selected: (e) => this.isChosen(e.value),
			pick: (e) => this.onRowClick(e),
			hover: (e) => !n[e]?.disabled && this.activeIndex !== e && (this.activeIndex = e),
			label: e
		})}`;
	}
};
export { h as n, g as t };
