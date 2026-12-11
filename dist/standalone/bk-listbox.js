import "./chunks/tokens-DG-CTQUZ.js";
import "./chunks/slots-KIBWtW6G.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-BMvn17E7.js";
import "./chunks/host-vars-DTKbhBPu.js";
import "./chunks/hue-vLbNdAEl.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/info-DxwIeCXS.js";
import "./chunks/warning-BxRrPipZ.js";
import "./bk-status-dot.js";
import "./chunks/check-BkWcIJJJ.js";
import "./chunks/image-t401521J.js";
import "./chunks/person-DE-elrsL.js";
import "./chunks/remove-3A4Fpn3J.js";
import "./chunks/schedule-DyvwyPft.js";
import "./bk-avatar.js";
import "./chunks/loading-B37QBUkv.js";
import "./bk-skeleton.js";
import "./chunks/description-DXoJ8atg.js";
import "./chunks/label-cokyRPHN.js";
import "./chunks/match-LFjjftW5.js";
import { a as e, n as t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { t as r } from "./chunks/if-defined-z_20pBRr.js";
import { a as i, t as a } from "./chunks/define-DLf_4gxE.js";
import { c as o, l as s, t as c } from "./chunks/i18n-C25ICsGB.js";
import { t as l } from "./chunks/events-CslF_ewR.js";
import { n as u, t as d } from "./chunks/field-DkBkSgJI.js";
import { t as f } from "./chunks/form-control-D2cms1F3.js";
import { a as p, c as m, i as h, n as g, o as _, r as v, s as y, t as b } from "./chunks/options-Db1QT79W.js";
import { c as x, t as S } from "./chunks/styles-R5Ao6OjN.js";
import { t as C } from "./chunks/typeahead-CTUSPo-a.js";
import { n as w, t as T } from "./chunks/virtual-DO5YxvE5.js";
import "./chunks/bk-icon-CQXAArPQ.js";
import { t as E } from "./chunks/scroll-CB6-StUs.js";
// dist/i18n/parts/load/components/bk-listbox.js
s("en", "components/bk-listbox", {
	loadingMore: "Loading more…",
	options: "Options",
	selectAll: "Select all",
	selectRequired: "Select an item in the list."
}), o("components/bk-listbox", { de: () => import("./chunks/bk-listbox-BbQdQIb6.js") });
// dist/components/bk-listbox.js
var D = 0, O = class extends f {
	static properties = {
		...f.properties,
		optional: {
			type: Boolean,
			reflect: !0
		},
		value: { noAccessor: !0 },
		values: {
			attribute: !1,
			noAccessor: !0
		},
		multiple: {
			type: Boolean,
			reflect: !0
		},
		options: { attribute: !1 },
		label: {},
		hint: {},
		error: {},
		size: {
			reflect: !0,
			useDefault: !0
		},
		selectAll: {
			type: Boolean,
			reflect: !0,
			attribute: "select-all"
		},
		selectAllLabel: { attribute: "select-all-label" },
		loading: {
			type: Boolean,
			reflect: !0
		},
		renderOption: { attribute: !1 },
		childOptions: { state: !0 },
		activeIndex: { state: !0 },
		hasFocus: { state: !0 }
	};
	defaultValues = [];
	selection = [];
	anchor = -1;
	key = `bk-listbox-${++D}`;
	observer = i(() => this.childOptions = h(this));
	typeahead = new C();
	i18n = new c(this);
	virtual = new w(this, {
		scroller: () => this.control,
		track: () => this.renderRoot?.querySelector(".vtrack") ?? null,
		rowHeight: "var(--_bk-options-vrow)",
		gap: "var(--_bk-options-gap)"
	});
	layout = [];
	rowCache;
	chosenCache;
	constructor() {
		super(), new T(this, {
			sentinel: () => this.renderRoot?.querySelector(".sentinel") ?? null,
			loading: () => this.loading,
			count: () => this.allOptions.length
		}), this.optional = !1, this.multiple = !1, this.options = [], this.label = "", this.hint = "", this.error = "", this.size = "md", this.selectAll = !1, this.selectAllLabel = "", this.loading = !1, this.childOptions = [], this.activeIndex = -1, this.hasFocus = !1;
	}
	get value() {
		return this.selection[0] ?? "";
	}
	set value(e) {
		let t = this.value;
		this.selection = e == null || e === "" ? [] : [String(e)], this.requestUpdate("value", t);
	}
	get values() {
		let e = /* @__PURE__ */ new Map();
		this.allOptions.forEach((t, n) => e.has(t.value) || e.set(t.value, n));
		let t = (t) => e.get(t) ?? 2 ** 53 - 1;
		return [...this.selection].sort((e, n) => t(e) - t(n));
	}
	set values(e) {
		let t = this.values, n = [...new Set((e ?? []).map(String))];
		this.selection = this.multiple ? n : n.slice(0, 1), this.requestUpdate("values", t);
	}
	get activeValue() {
		let e = this.hasFocus && this.activeIndex >= 0 ? this.rows[this.activeIndex] : void 0;
		return e && !e.all ? e.value : void 0;
	}
	get allOptions() {
		return this.childOptions.length ? this.childOptions : this.options;
	}
	get selectedIndex() {
		let e = this.chosen;
		return this.allOptions.findIndex((t) => e.has(t.value));
	}
	get rows() {
		let e = this.allOptions, t = this.multiple && this.selectAll, n = this.selectAllLabel || this.i18n.t("selectAll"), r = this.rowCache;
		if (r && r.opts === e && r.all === t && r.label === n) return r.rows;
		let i = t ? [{
			value: "",
			label: n,
			all: !0
		}, ...e] : e;
		return this.rowCache = {
			opts: e,
			all: t,
			label: n,
			rows: i
		}, i;
	}
	get chosen() {
		return this.chosenCache?.from !== this.selection && (this.chosenCache = {
			from: this.selection,
			set: new Set(this.selection)
		}), this.chosenCache.set;
	}
	get allState() {
		let e = this.chosen, t = !1, n = !0;
		for (let r of this.allOptions) r.disabled || (e.has(r.value) ? t = !0 : n = !1);
		return t && n ? "true" : t ? "mixed" : "false";
	}
	connectedCallback() {
		if (super.connectedCallback(), this.childOptions = h(this), !this.selection.length) {
			let e = [...this.querySelectorAll("option")].filter((e) => e.hasAttribute("selected")).map((e) => e.value);
			e.length && (this.selection = this.multiple ? e : e.slice(0, 1));
		}
		this.defaultValues.length || (this.defaultValues = [...this.selection]), this.observer.observe(this, {
			childList: !0,
			subtree: !0,
			attributes: !0,
			characterData: !0
		});
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer.disconnect();
	}
	static styles = [
		S,
		x,
		v,
		n`
    :host {
      display: block;
      --_bk-opt-height: var(--bk-listbox-option-height, var(--bk-row-height));
      --_bk-opt-pad-block: var(--bk-listbox-row-pad, var(--bk-row-pad));
      --_bk-opt-font: var(--bk-listbox-option-font-size, var(--bk-type-body));
      --_bk-opt-hover: var(--bk-listbox-option-hover-bg, var(--bk-hover));
      --_bk-opt-active: var(--bk-listbox-option-hover-bg, var(--bk-hover));
      --_bk-opt-pressed: var(--bk-listbox-option-pressed-bg, var(--bk-pressed));
      --_bk-opt-selected-fg: var(--bk-listbox-option-selected-fg, var(--bk-accent-text));
      --_bk-opt-selected-bg: var(--bk-listbox-option-selected-bg, var(--bk-selected));
      --_bk-options-gap: var(--bk-listbox-option-spacing, var(--bk-row-spacing));
      --_bk-loadmore-distance: var(--bk-listbox-loadmore-distance);
    }
    /* A size wins over the default height. */
    :host([size="sm"]) { --_bk-opt-height: var(--bk-listbox-option-height, var(--bk-control-sm)); --_bk-opt-font: var(--bk-listbox-option-font-size, var(--bk-type-small)); }
    :host([size="lg"]) { --_bk-opt-height: var(--bk-listbox-option-height, var(--bk-control-lg)); --_bk-opt-font: var(--bk-listbox-option-font-size, var(--bk-type-lead)); }
    slot:not([name]) { display: none; }
    .listbox {
      display: grid; gap: var(--bk-listbox-option-spacing, var(--bk-row-spacing)); max-height: var(--bk-listbox-max-height, none); overflow: auto; overscroll-behavior: contain;
      border-radius: var(--bk-listbox-option-radius, var(--bk-row-radius)); color: var(--bk-text);
    }
    /* The list has no box: label, hint and error line up with the option content, not the row edge. */
    .field > .label-row, .field > .hint, .field > .error { padding-inline: var(--bk-listbox-option-padding-inline, var(--bk-row-pad-inline)); }
    .listbox.virtual { max-height: var(--bk-listbox-max-height, var(--bk-popup-height-md)); }
    .listbox:focus { outline: none; }
    /* Keyboard focus: the ring sits on the highlighted option (inset, the list can scroll), or on the list while none is. */
    .listbox:focus-visible .active { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .listbox:focus-visible:not(.has-active) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    :host([disabled]) .listbox { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    :host([disabled]) [role="option"] { pointer-events: none; }
    @media (forced-colors: active) { .listbox:focus-visible .active { outline: 2px solid Highlight; } }
  `
	];
	get control() {
		return this.renderRoot?.querySelector(".listbox") ?? null;
	}
	formValue() {
		if (!this.multiple) return this.value || null;
		if (!this.name || !this.selection.length) return null;
		let e = new FormData();
		for (let t of this.values) e.append(this.name, t);
		return e;
	}
	resetValue() {
		this.selection = this.multiple ? [...this.defaultValues] : this.defaultValues.slice(0, 1), this.requestUpdate();
	}
	restoreValue(e) {
		this.value = e;
	}
	computeValidity() {
		return this.required && !this.selection.length ? {
			flags: { valueMissing: !0 },
			message: this.i18n.t("selectRequired")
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
	willUpdate(e) {
		super.willUpdate(e);
		let t = this.rows;
		this.layout = t.length > 100 ? g(t) : [], this.virtual.setCount(this.layout.length || t.length), (e.has("activeIndex") || e.has("hasFocus")) && this.virtual.reveal(this.layout.length ? y(this.layout, this.activeIndex) : this.activeIndex);
	}
	updated(e) {
		super.updated(e), (e.has("activeIndex") || e.has("hasFocus")) && this.activeIndex >= 0 && this.hasFocus && E(this.renderRoot.querySelector(`#${this.key}-opt-${this.activeIndex}`), this);
	}
	isSelected = (e) => this.chosen.has(e.value);
	get optionLabel() {
		let e = this.renderOption;
		return e ? (t) => e(t, t.label) : void 0;
	}
	commit(e) {
		let t = this.values.join("\0");
		this.selection = e, this.requestUpdate(), this.values.join("\0") !== t && (l(this, "input"), l(this, "change"));
	}
	choose(e) {
		let t = this.rows[e];
		!t || t.disabled || t.all || (this.anchor = e, this.commit([t.value]));
	}
	toggle(e) {
		let t = this.rows[e];
		t && !t.disabled && (t.all ? this.toggleAll() : (this.anchor = e, this.commit(this.chosen.has(t.value) ? this.selection.filter((e) => e !== t.value) : [...this.selection, t.value])));
	}
	toggleAll() {
		let e = this.allOptions.filter((e) => !e.disabled).map((e) => e.value);
		if (this.allState === "true") {
			let t = new Set(e);
			this.commit(this.selection.filter((e) => !t.has(e)));
		} else this.commit([.../* @__PURE__ */ new Set([...this.selection, ...e])]);
	}
	selectRange(e, t) {
		let n = this.rows, r = this.anchor >= 0 ? this.anchor : e, [i, a] = r < e ? [r, e] : [e, r], o = n.slice(i, a + 1).filter((e) => !e.disabled && !e.all).map((e) => e.value);
		this.commit(t ? [.../* @__PURE__ */ new Set([...this.selection, ...o])] : o);
	}
	pick = (e, t) => {
		this.isDisabled || this.rows[e]?.disabled || (this.activeIndex = e, this.multiple ? t.shiftKey && !this.rows[e]?.all ? this.selectRange(e, t.ctrlKey || t.metaKey) : this.toggle(e) : this.choose(e));
	};
	onFocus() {
		this.hasFocus = !0;
		let e = this.rows;
		if (this.activeIndex < 0 || e[this.activeIndex]?.disabled) {
			let t = this.chosen, n = e.findIndex((e) => !e.all && t.has(e.value));
			this.activeIndex = n >= 0 ? n : b(e, 1);
		}
	}
	onKeydown(e) {
		if (this.isDisabled) return;
		let t = this.rows;
		if (!t.length) return;
		let n = e.key, r = e.ctrlKey || e.metaKey, i = this.activeIndex, a;
		switch (n) {
			case "ArrowDown":
				a = i < 0 ? b(t, 1) : m(t, i, 1);
				break;
			case "ArrowUp":
				a = i < 0 ? b(t, -1) : m(t, i, -1);
				break;
			case "PageDown":
				a = m(t, i, 1, 10);
				break;
			case "PageUp":
				a = m(t, Math.max(i, 0), -1, 10);
				break;
			case "Home":
				a = b(t, 1);
				break;
			case "End":
				a = b(t, -1);
				break;
			case " ":
			case "Enter":
				if (n === " " && this.typeahead.active) {
					e.preventDefault();
					let t = this.findTyped(" ");
					t >= 0 && (this.activeIndex = t);
					return;
				}
				if (i < 0) return;
				e.preventDefault(), this.multiple ? e.shiftKey && !t[i]?.all ? this.selectRange(i, r) : this.toggle(i) : this.choose(i);
				return;
			default:
				if (this.multiple && r && n.toLowerCase() === "a") {
					e.preventDefault(), this.toggleAll();
					return;
				}
				if (C.accepts(e)) {
					let t = this.findTyped(n);
					t >= 0 && (e.preventDefault(), this.activeIndex = t);
				}
				return;
		}
		e.preventDefault(), a < 0 || (this.activeIndex = a, this.multiple && e.shiftKey && !t[a].all && ((this.anchor < 0 || t[this.anchor]?.all) && (this.anchor = i >= 0 && !t[i]?.all ? i : a), this.selectRange(a, r)));
	}
	findTyped(e) {
		let t = this.rows;
		return this.typeahead.find(e, t.map((e) => e.label), this.activeIndex, (e) => !t[e].disabled);
	}
	onLabelClick() {
		this.control?.focus();
	}
	render() {
		let n = this.error || this.validationText, i = d(this.fieldHint(this.hint), n), a = this.label ? void 0 : this.forwardedName ?? this.i18n.t("options"), o = this.hasFocus ? this.activeIndex : -1, s = this.invalid || !!this.error, c = this.rows, l = this.virtual.active;
		return e`<div @click=${(e) => e.target.matches?.("label") && this.onLabelClick()}>
      ${u({
			label: this.label,
			hint: this.fieldHint(this.hint),
			error: n,
			required: this.required,
			requiredText: this.requiredText,
			optional: this.optional,
			optionalText: this.optionalText,
			labelFor: "control",
			control: e`<div class="listbox ${o >= 0 ? "has-active" : ""} ${l ? "virtual" : ""}" part="listbox" id="control"
            role="listbox" tabindex=${this.isDisabled ? "-1" : "0"}
            aria-multiselectable=${this.multiple ? "true" : t}
            aria-activedescendant=${r(o >= 0 ? `${this.key}-opt-${o}` : void 0)}
            aria-labelledby=${r(this.label ? "label" : void 0)} aria-label=${r(a)}
            aria-describedby=${r(i)} aria-required=${this.required ? "true" : t}
            aria-invalid=${s ? "true" : t} aria-disabled=${this.isDisabled ? "true" : t}
            aria-busy=${this.loading ? "true" : t}
            @keydown=${this.onKeydown} @focus=${this.onFocus} @blur=${() => this.hasFocus = !1}>
          ${_(c, {
				prefix: this.key,
				active: o,
				selected: this.isSelected,
				pick: this.pick,
				allState: c[0]?.all ? this.allState : void 0,
				label: this.optionLabel,
				virtual: l ? this.virtual : void 0,
				rows: this.layout
			})}
          ${p(this.loading)}
        </div>`
		})}
      <div class="sr-only" role="status">${this.loading ? this.i18n.t("loadingMore") : ""}</div>
      <slot></slot>
    </div>`;
	}
};
a("bk-listbox", O);
export { O as BkListbox, b as edgeOption, v as optionStyles, h as readOptions, _ as renderOptions, m as stepOption };
