import "./resolve-length-CwcuUiH_.js";
import "./tokens-B-dk20vn.js";
import "./if-defined-Jy3ojgpy.js";
import "./directive-CwRgozUW.js";
import "./style-map-BYZZXTL2.js";
import "./host-vars-DdccxEVF.js";
import "./slots-C2tjcZWf.js";
import "./hue-BGQ_SqsS.js";
import "./registry-BWY8tU_Q.js";
import "./bk-icon-B8wE5OBX.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./info-oLiVyFm8.js";
import "./warning-BcdURHAe.js";
import "./../bk-status-dot.js";
import "./check-CGQetfNS.js";
import "./image-zgX7Vxhn.js";
import "./person-HLMahhIH.js";
import "./remove-DYF_4AwL.js";
import "./schedule-DXn2cRCi.js";
import "./../bk-avatar.js";
import "./layout-C9YVmIWa.js";
import "./loading-DJ3qrupp.js";
import "./../bk-skeleton.js";
import "./description-f66FNSjr.js";
import "./label-DmUQDmlB.js";
import "./match-DS3rgT72.js";
import "./field-DvN_kc6t.js";
import "./form-control-kn61hlLt.js";
import "./close-Bk0WdZF6.js";
import { a as e, d as t, u as n } from "./lit-CE6ENMV5.js";
import { n as m, t as d } from "./same-data-Cn9XjJGn.js";
import { n as l, u } from "./anchor-Dv7Zhfv4.js";
import { n as h, t as p } from "./events-CslF_ewR.js";
import { a, c, i, n as f, o, r, s, t as g } from "./options-_h3PQJcd.js";
import { n as _, t as v } from "./sheet-CVqtdLeR.js";
import { S, x } from "./styles-BzahBZEO.js";
import { t as b } from "./text-field-8LNS0hde.js";
import { i as y, r as C } from "./scroll-hck0Kpe9.js";
import { n as w, t as T } from "./virtual-BPlQa2iS.js";
import { s as E } from "./define-DhPnT8na.js";
import { c as D } from "./i18n-CZhU98gG.js";
// dist/i18n/parts/en/internal/choice-field.js
D("en", "internal/choice-field", { selectRequired: "Select an item in the list." });
// dist/internal/choice-field.js
var O = 0;
function k(e) {
	let m = t(`--bk-${e}`);
	return [
		b.styles,
		r,
		S,
		x,
		_,
		n`
    :host {
      display: block;
      /* The popup rows keep the compact look of a dropdown and read the shared listbox tokens. */
      --_bk-opt-height: var(--bk-listbox-option-height, var(--bk-row-height));
      --_bk-opt-pad-block: var(--bk-listbox-row-pad, var(--bk-space-1));
      --_bk-opt-hover: var(--bk-listbox-option-hover-bg, var(--bk-hover));
      --_bk-opt-active: var(--bk-listbox-option-hover-bg, var(--bk-hover));
      --_bk-opt-pressed: var(--bk-listbox-option-pressed-bg, var(--bk-pressed));
      --_bk-opt-selected-fg: var(--bk-listbox-option-selected-fg, var(--bk-accent-text));
      --_bk-opt-selected-bg: var(--bk-listbox-option-selected-bg, transparent);
    }
    .box { padding-inline-end: var(--bk-space-2); }
    :host([disabled]) .box { cursor: not-allowed; }
    .chevron {
      flex: none; cursor: pointer; color: var(${m}-chevron-color, var(--bk-text-muted)); --bk-icon-size: var(--_bk-control-icon);
      transition: rotate var(--bk-duration-fast) var(--bk-ease);
    }
    .box.open .chevron { rotate: 180deg; }
    [popover] { --_bk-loadmore-distance: var(${m}-loadmore-distance); }
    :host([disabled]) .chevron, :host([readonly]) .chevron { cursor: inherit; }
    slot:not([name]) { display: none; }
    [popover] {
      --_bk-popup-bg: var(${m}-popup-bg);
      --_bk-popup-fg: initial;
      --_bk-popup-border: var(${m}-popup-border);
      --_bk-popup-radius: var(${m}-popup-radius, var(--_bk-popup-row-radius));
      --_bk-popup-shadow: var(${m}-popup-shadow);
      --_bk-popup-padding: var(${m}-popup-padding);
      --_bk-popup-offset: var(${m}-popup-offset);
      --_bk-popup-max-width: initial;
      --_bk-popup-max-height: min(var(${m}-popup-max-height, var(--bk-popup-height-sm)), 50vh);
    }
  `
	];
}
var A = class extends b {
	static properties = {
		...b.properties,
		value: { noAccessor: !0 },
		values: {
			attribute: !1,
			noAccessor: !0
		},
		options: {
			attribute: !1,
			hasChanged: d
		},
		placeholder: {},
		multiple: {
			type: Boolean,
			reflect: !0
		},
		loading: {
			type: Boolean,
			reflect: !0
		},
		renderOption: { attribute: !1 },
		expanded: { state: !0 },
		activeIndex: { state: !0 },
		childOptions: {
			state: !0,
			hasChanged: d
		}
	};
	defaultValues = [];
	get optionLabel() {
		let e = this.renderOption;
		return e ? (t) => e(t, t.label) : void 0;
	}
	requested = [];
	key = `${this.localName}-${++O}`;
	observer = E(() => this.childOptions = i(this));
	stopAnchor;
	virtual = new w(this, {
		scroller: () => this.popup,
		track: () => this.renderRoot?.querySelector(".vtrack") ?? null,
		rowHeight: "var(--_bk-options-vrow)"
	});
	rowLayout = [];
	toldHighlight;
	constructor() {
		super(), new T(this, {
			sentinel: () => this.renderRoot?.querySelector("[popover] .sentinel") ?? null,
			loading: () => this.loading,
			count: () => this.allOptions.length
		}), this.options = [], this.multiple = !1, this.loading = !1, this.expanded = !1, this.activeIndex = -1, this.childOptions = [];
	}
	get selection() {
		return this.knownValues(this.requested);
	}
	set selection(e) {
		this.requested = e;
	}
	knownValues(e) {
		return e;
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
		let t = this.values, n = [...new Set((e ?? []).map(String))], d = this.multiple ? n : n.slice(0, 1);
		this.hasUpdated && m(d, this.selection) || (this.selection = d, this.requestUpdate("values", t), this.requestUpdate("value", t[0] ?? ""));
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
		super.connectedCallback(), this.childOptions = i(this), this.requested.length || (this.selection = this.initialSelection()), this.defaultValues.length || (this.defaultValues = [...this.selection]), this.observer.observe(this, {
			childList: !0,
			subtree: !0,
			attributes: !0,
			characterData: !0
		});
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer.disconnect(), this.stopAnchoring(), this.tellHighlight(void 0);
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
		this.selection = e, this.requestUpdate("values", n), this.requestUpdate("value", n[0] ?? ""), e.join("\0") !== t && (this.multiple || this.tellHighlight(void 0), p(this, "input"), p(this, "change"));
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
	get highlighted() {
		let e = this.popupShown ? this.rows[this.activeIndex] : void 0;
		return e?.all ? void 0 : e;
	}
	tellHighlight(e) {
		let t = this.toldHighlight;
		e === t || t === void 0 && !this.multiple && e === this.value || (this.toldHighlight = e, h(this, "highlight", { value: e }));
	}
	willUpdate(e) {
		super.willUpdate(e), this.frameRows(e.has("activeIndex") || e.has("expanded"));
	}
	frameRows(e) {
		let t = this.rows;
		this.rowLayout = t.length > 100 ? f(t) : [], this.virtual.setCount(this.rowLayout.length || t.length), e && this.virtual.reveal(this.rowLayout.length ? s(this.rowLayout, this.activeIndex) : this.activeIndex);
	}
	updated(e) {
		super.updated(e);
		let t = this.popup;
		if (t) {
			let e = this.popupShown, n = t.matches(":popover-open");
			e && !n ? this.openPopup(t) : !e && n && (t.hidePopover(), this.stopAnchoring());
		}
		if ((e.has("activeIndex") || e.has("expanded")) && this.expanded && this.activeIndex >= 0) {
			let e = () => this.renderRoot.querySelector(`#${this.key}-opt-${this.activeIndex}`);
			this.virtual.active ? C(e(), this) : y(this, e);
		}
		queueMicrotask(() => this.isConnected && this.tellHighlight(this.highlighted?.value));
	}
	openPopup(e) {
		let t = this.renderRoot.querySelector(".box"), n = v(e, this.popupSheet);
		if (this.stopAnchoring(), n) return e.showPopover();
		l(e, t), this.stopAnchor = u(e, t, { placement: "bottom-start" });
	}
	get popupSheet() {
		return "never";
	}
	stopAnchoring() {
		this.stopAnchor?.(), this.stopAnchor = void 0;
	}
	onPopupToggle = (e) => {
		e.newState === "closed" && this.tellHighlight(void 0), this.popupToggled(e.newState === "open"), e.newState === "closed" && (this.stopAnchoring(), this.expanded && e.target.popover === "auto" && this.close());
	};
	popupToggled(e) {}
	focusLeft(e) {
		let t = e.relatedTarget;
		return !(t && (this.renderRoot.contains(t) || this.contains(t)));
	}
	listKey(e, t) {
		if (!this.expanded || e.altKey) return !1;
		let n = this.rows, m = this.activeIndex, d;
		switch (e.key) {
			case "ArrowDown":
			case "ArrowUp": {
				let t = e.key === "ArrowDown" ? 1 : -1;
				d = m < 0 ? g(n, t) : c(n, m, t);
				break;
			}
			case "PageDown":
			case "PageUp": {
				let t = e.key === "PageDown" ? 1 : -1;
				d = m < 0 ? c(n, g(n, t), t, 9) : c(n, m, t, 10);
				break;
			}
			case "Home":
			case "End":
				if (!t) return !1;
				d = g(n, e.key === "Home" ? 1 : -1);
				break;
			default: return !1;
		}
		return e.preventDefault(), this.activeIndex = d, !0;
	}
	escape(e) {
		return this.expanded ? (e.preventDefault(), this.close(), !0) : !1;
	}
	onRowClick(e) {
		this.rows[e]?.disabled || (this.pickRow(e), this.control?.focus());
	}
	get allState() {
		let e = new Set(this.selection), t = !1, n = !0;
		for (let m of this.allOptions) m.disabled || (e.has(m.value) ? t = !0 : n = !1);
		return t && n ? "true" : t ? "mixed" : "false";
	}
	toggleAll() {
		let e = this.allOptions.filter((e) => !e.disabled).map((e) => e.value);
		if (this.allState === "true") {
			let t = new Set(e);
			this.commit(this.selection.filter((e) => !t.has(e)));
		} else this.commit([.../* @__PURE__ */ new Set([...this.selection, ...e])]);
	}
	get rowCheck() {
		return !0;
	}
	renderRows(t = this.optionLabel, n = this.loading) {
		let m = this.rows, d = new Set(this.selection), l = !this.multiple && !this.selection.length;
		return e`${o(m, {
			prefix: this.key,
			active: this.popupShown ? this.activeIndex : -1,
			selected: (e) => d.has(e.value) || l && e.value === "",
			pick: (e) => this.onRowClick(e),
			hover: (e) => !m[e]?.disabled && this.activeIndex !== e && (this.activeIndex = e),
			label: t,
			check: this.rowCheck,
			allState: m[0]?.all ? this.allState : void 0,
			virtual: this.virtual.active ? this.virtual : void 0,
			rows: this.rowLayout
		})}${a(n)}`;
	}
};
export { k as n, A as t };
