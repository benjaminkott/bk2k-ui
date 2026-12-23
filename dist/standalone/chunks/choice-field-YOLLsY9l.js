import "./if-defined-Cl56BkEC.js";
import "./directive-CwRgozUW.js";
import "./style-map-B97Ikipr.js";
import "./tokens-CMJc0nX-.js";
import "./host-vars-B8vg3QrR.js";
import "./slots-BtFY2vtW.js";
import "./hue-Di9wAlus.js";
import "./registry-CABGb7ur.js";
import "./bk-icon-S07KCBiH.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./info-Cb2yzy2W.js";
import "./warning-Bdzw586k.js";
import "./../bk-status-dot.js";
import "./check-Bjv5OWln.js";
import "./image-DcNEJc8Y.js";
import "./person-CMs4L3gV.js";
import "./remove-BfjZtp2L.js";
import "./schedule-D9xA-iaL.js";
import "./../bk-avatar.js";
import "./loading-D_ZNj2WS.js";
import "./../bk-skeleton.js";
import "./description-D14tq06x.js";
import "./label-Cuj7cYQj.js";
import "./match-DAlKN8fk.js";
import "./field-Dju4ZVjT.js";
import "./form-control-DprpWYED.js";
import "./close-ARPw07wz.js";
import { a as e, d as t, u as n } from "./lit-DhzMfPbw.js";
import { o as r, t as i } from "./anchor-CTm-xIGo.js";
import { t as a } from "./events-CslF_ewR.js";
import { a as o, c as s, i as c, n as l, o as u, r as d, s as f, t as p } from "./options-CC4ffUE9.js";
import { n as m, t as h } from "./sheet-Bmfw20qP.js";
import { S as g, x as _ } from "./styles-QZza-cKi.js";
import { t as v } from "./text-field-CKVEMEuH.js";
import { t as y } from "./scroll-CoHdMkkf.js";
import { n as b, t as x } from "./virtual-7hZu_TX-.js";
import { a as S } from "./define-C0eNrWwq.js";
import { c as C, l as w } from "./i18n-Bmm0-lrE.js";
// dist/i18n/parts/load/internal/choice-field.js
w("en", "internal/choice-field", { selectRequired: "Select an item in the list." }), C("internal/choice-field", { de: () => import("./choice-field-BM2t6kFY.js") });
// dist/internal/choice-field.js
var T = 0;
function E(e) {
	let r = t(`--bk-${e}`);
	return [
		v.styles,
		d,
		g,
		_,
		m,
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
      flex: none; cursor: pointer; color: var(${r}-chevron-color, var(--bk-text-muted)); --bk-icon-size: var(--_bk-control-icon);
      transition: rotate var(--bk-duration-fast) var(--bk-ease);
    }
    .box.open .chevron { rotate: 180deg; }
    [popover] { --_bk-loadmore-distance: var(${r}-loadmore-distance); }
    :host([disabled]) .chevron, :host([readonly]) .chevron { cursor: inherit; }
    slot:not([name]) { display: none; }
    [popover] {
      --_bk-popup-bg: var(${r}-popup-bg);
      --_bk-popup-fg: initial;
      --_bk-popup-border: var(${r}-popup-border);
      --_bk-popup-radius: var(${r}-popup-radius, var(--_bk-popup-row-radius));
      --_bk-popup-shadow: var(${r}-popup-shadow);
      --_bk-popup-padding: var(${r}-popup-padding);
      --_bk-popup-offset: var(${r}-popup-offset);
      --_bk-popup-max-width: initial;
      --_bk-popup-max-height: min(var(${r}-popup-max-height, var(--bk-popup-height-sm)), 50vh);
    }
  `
	];
}
var D = class extends v {
	static properties = {
		...v.properties,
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
		loading: {
			type: Boolean,
			reflect: !0
		},
		renderOption: { attribute: !1 },
		expanded: { state: !0 },
		activeIndex: { state: !0 },
		childOptions: { state: !0 }
	};
	defaultValues = [];
	get optionLabel() {
		let e = this.renderOption;
		return e ? (t) => e(t, t.label) : void 0;
	}
	requested = [];
	key = `${this.localName}-${++T}`;
	observer = S(() => this.childOptions = c(this));
	stopAnchor;
	virtual = new b(this, {
		scroller: () => this.popup,
		track: () => this.renderRoot?.querySelector(".vtrack") ?? null,
		rowHeight: "var(--_bk-options-vrow)"
	});
	rowLayout = [];
	constructor() {
		super(), new x(this, {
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
		super.connectedCallback(), this.childOptions = c(this), this.requested.length || (this.selection = this.initialSelection()), this.defaultValues.length || (this.defaultValues = [...this.selection]), this.observer.observe(this, {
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
	willUpdate(e) {
		super.willUpdate(e), this.frameRows(e.has("activeIndex") || e.has("expanded"));
	}
	frameRows(e) {
		let t = this.rows;
		this.rowLayout = t.length > 100 ? l(t) : [], this.virtual.setCount(this.rowLayout.length || t.length), e && this.virtual.reveal(this.rowLayout.length ? f(this.rowLayout, this.activeIndex) : this.activeIndex);
	}
	updated(e) {
		super.updated(e);
		let t = this.popup;
		if (t) {
			let e = this.popupShown, n = t.matches(":popover-open");
			e && !n ? this.openPopup(t) : !e && n && (t.hidePopover(), this.stopAnchoring());
		}
		(e.has("activeIndex") || e.has("expanded")) && this.expanded && this.activeIndex >= 0 && y(this.renderRoot.querySelector(`#${this.key}-opt-${this.activeIndex}`), this);
	}
	openPopup(e) {
		let t = this.renderRoot.querySelector(".box"), n = h(e, this.popupSheet);
		n || (e.style.minWidth = `${t.getBoundingClientRect().width}px`), e.showPopover(), this.stopAnchoring(), n || (this.stopAnchor = i(e, t, {
			placement: "bottom-start",
			offset: r(e)
		}));
	}
	get popupSheet() {
		return "never";
	}
	stopAnchoring() {
		this.stopAnchor?.(), this.stopAnchor = void 0;
	}
	onPopupToggle = (e) => {
		this.popupToggled(e.newState === "open"), e.newState === "closed" && (this.stopAnchoring(), this.expanded && e.target.popover === "auto" && this.close());
	};
	popupToggled(e) {}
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
				i = r < 0 ? p(n, t) : s(n, r, t);
				break;
			}
			case "PageDown":
			case "PageUp": {
				let t = e.key === "PageDown" ? 1 : -1;
				i = r < 0 ? s(n, p(n, t), t, 9) : s(n, r, t, 10);
				break;
			}
			case "Home":
			case "End":
				if (!t) return !1;
				i = p(n, e.key === "Home" ? 1 : -1);
				break;
			default: return !1;
		}
		return e.preventDefault(), this.activeIndex = i, !0;
	}
	escape(e) {
		return this.expanded ? (e.preventDefault(), this.close(), !0) : !1;
	}
	onRowClick(e) {
		this.rows[e]?.disabled || (this.pickRow(e), this.control?.focus());
	}
	get allState() {
		let e = new Set(this.selection), t = !1, n = !0;
		for (let r of this.allOptions) r.disabled || (e.has(r.value) ? t = !0 : n = !1);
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
		let r = this.rows, i = new Set(this.selection), a = !this.multiple && !this.selection.length;
		return e`${u(r, {
			prefix: this.key,
			active: this.popupShown ? this.activeIndex : -1,
			selected: (e) => i.has(e.value) || a && e.value === "",
			pick: (e) => this.onRowClick(e),
			hover: (e) => !r[e]?.disabled && this.activeIndex !== e && (this.activeIndex = e),
			label: t,
			check: this.rowCheck,
			allState: r[0]?.all ? this.allState : void 0,
			virtual: this.virtual.active ? this.virtual : void 0,
			rows: this.rowLayout
		})}${o(n)}`;
	}
};
export { E as n, D as t };
