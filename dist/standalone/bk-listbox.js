import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/hue-BPCeYutM.js";
import "./chunks/icons-shared-BTLH2kHh.js";
import "./bk-status-dot.js";
import "./bk-avatar.js";
import "./bk-skeleton.js";
import "./chunks/match-DCJuSjhR.js";
import { K as e, Q as t, _ as n, c as r, ct as b, it as l, t as u, tt as y, w } from "./chunks/base-DaKMC_vQ.js";
import { a, o, st as d } from "./chunks/common-B4VP6NqQ.js";
import { g } from "./chunks/state-C5jUTwtS.js";
import { D, O, a as h, n as f, r as _ } from "./chunks/parts-BT-EPJbj.js";
import { a as v, c, i, n as x, o as S, r as C, s, t as T } from "./chunks/options-DTquWO5D.js";
import { t as E } from "./chunks/typeahead-CTUSPo-a.js";
import { n as p, t as m } from "./chunks/virtual-jGORqlKh.js";
// dist/i18n/parts/en/components/bk-listbox.js
r("en", "components/bk-listbox", {
	loadingMore: "Loading more…",
	options: "Options",
	selectAll: "Select all",
	selectRequired: "Select an item in the list."
});
// dist/components/bk-listbox.js
var k = 0, A = class extends h {
	static properties = {
		...h.properties,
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
		options: {
			attribute: !1,
			hasChanged: a
		},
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
		childOptions: {
			state: !0,
			hasChanged: a
		},
		activeIndex: { state: !0 },
		hasFocus: { state: !0 }
	};
	defaultValues = [];
	selection = [];
	anchor = -1;
	key = `bk-listbox-${++k}`;
	observer = t(() => this.childOptions = i(this));
	typeahead = new E();
	i18n = new u(this);
	virtual = new p(this, {
		scroller: () => this.control,
		track: () => this.renderRoot?.querySelector(".vtrack") ?? null,
		rowHeight: "var(--_bk-options-vrow)",
		gap: "var(--_bk-options-gap)"
	});
	layout = [];
	rowCache;
	chosenCache;
	constructor() {
		super(), new m(this, {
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
		let t = this.values, n = [...new Set((e ?? []).map(String))], r = this.multiple ? n : n.slice(0, 1);
		this.hasUpdated && o(r, this.selection) || (this.selection = r, this.requestUpdate("values", t));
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
		let b = t ? [{
			value: "",
			label: n,
			all: !0
		}, ...e] : e;
		return this.rowCache = {
			opts: e,
			all: t,
			label: n,
			rows: b
		}, b;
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
		if (super.connectedCallback(), this.childOptions = i(this), !this.selection.length) {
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
		n,
		w,
		C,
		b`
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
		this.layout = t.length > 100 ? x(t) : [], this.virtual.setCount(this.layout.length || t.length), (e.has("activeIndex") || e.has("hasFocus")) && this.virtual.reveal(this.layout.length ? s(this.layout, this.activeIndex) : this.activeIndex);
	}
	updated(e) {
		if (super.updated(e), (e.has("activeIndex") || e.has("hasFocus")) && this.activeIndex >= 0 && this.hasFocus) {
			let e = () => this.renderRoot.querySelector(`#${this.key}-opt-${this.activeIndex}`);
			this.virtual.active ? D(e(), this) : O(this, e);
		}
	}
	isSelected = (e) => this.chosen.has(e.value);
	get optionLabel() {
		let e = this.renderOption;
		return e ? (t) => e(t, t.label) : void 0;
	}
	commit(e) {
		let t = this.values.join("\0");
		this.selection = e, this.requestUpdate(), this.values.join("\0") !== t && (g(this, "input"), g(this, "change"));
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
		let n = this.rows, r = this.anchor >= 0 ? this.anchor : e, [b, l] = r < e ? [r, e] : [e, r], u = n.slice(b, l + 1).filter((e) => !e.disabled && !e.all).map((e) => e.value);
		this.commit(t ? [.../* @__PURE__ */ new Set([...this.selection, ...u])] : u);
	}
	pick = (e, t) => {
		this.isDisabled || this.rows[e]?.disabled || (this.activeIndex = e, this.multiple ? t.shiftKey && !this.rows[e]?.all ? this.selectRange(e, t.ctrlKey || t.metaKey) : this.toggle(e) : this.choose(e));
	};
	onFocus() {
		this.hasFocus = !0;
		let e = this.rows;
		if (this.activeIndex < 0 || e[this.activeIndex]?.disabled) {
			let t = this.chosen, n = e.findIndex((e) => !e.all && t.has(e.value));
			this.activeIndex = n >= 0 ? n : T(e, 1);
		}
	}
	onKeydown(e) {
		if (this.isDisabled) return;
		let t = this.rows;
		if (!t.length) return;
		let n = e.key, r = e.ctrlKey || e.metaKey, b = this.activeIndex, l;
		switch (n) {
			case "ArrowDown":
				l = b < 0 ? T(t, 1) : c(t, b, 1);
				break;
			case "ArrowUp":
				l = b < 0 ? T(t, -1) : c(t, b, -1);
				break;
			case "PageDown":
				l = c(t, b, 1, 10);
				break;
			case "PageUp":
				l = c(t, Math.max(b, 0), -1, 10);
				break;
			case "Home":
				l = T(t, 1);
				break;
			case "End":
				l = T(t, -1);
				break;
			case " ":
			case "Enter":
				if (n === " " && this.typeahead.active) {
					e.preventDefault();
					let t = this.findTyped(" ");
					t >= 0 && (this.activeIndex = t);
					return;
				}
				if (b < 0) return;
				e.preventDefault(), this.multiple ? e.shiftKey && !t[b]?.all ? this.selectRange(b, r) : this.toggle(b) : this.choose(b);
				return;
			default:
				if (this.multiple && r && n.toLowerCase() === "a") {
					e.preventDefault(), this.toggleAll();
					return;
				}
				if (E.accepts(e)) {
					let t = this.findTyped(n);
					t >= 0 && (e.preventDefault(), this.activeIndex = t);
				}
				return;
		}
		e.preventDefault(), l < 0 || (this.activeIndex = l, this.multiple && e.shiftKey && !t[l].all && ((this.anchor < 0 || t[this.anchor]?.all) && (this.anchor = b >= 0 && !t[b]?.all ? b : l), this.selectRange(l, r)));
	}
	findTyped(e) {
		let t = this.rows;
		return this.typeahead.find(e, t.map((e) => e.label), this.activeIndex, (e) => !t[e].disabled);
	}
	onLabelClick() {
		this.control?.focus();
	}
	render() {
		let e = this.error || this.validationText, t = f(this.fieldHint(this.hint), e), n = this.label ? void 0 : this.forwardedName ?? this.i18n.t("options"), r = this.hasFocus ? this.activeIndex : -1, b = this.invalid || !!this.error, u = this.rows, w = this.virtual.active;
		return l`<div @click=${(e) => e.target.matches?.("label") && this.onLabelClick()}>
      ${_({
			label: this.label,
			hint: this.fieldHint(this.hint),
			error: e,
			required: this.required,
			requiredText: this.requiredText,
			optional: this.optional,
			optionalText: this.optionalText,
			labelFor: "control",
			control: l`<div class="listbox ${r >= 0 ? "has-active" : ""} ${w ? "virtual" : ""}" part="listbox" id="control"
            role="listbox" tabindex=${this.isDisabled ? "-1" : "0"}
            aria-multiselectable=${this.multiple ? "true" : y}
            aria-activedescendant=${d(r >= 0 ? `${this.key}-opt-${r}` : void 0)}
            aria-labelledby=${d(this.label ? "label" : void 0)} aria-label=${d(n)}
            aria-describedby=${d(t)} aria-required=${this.required ? "true" : y}
            aria-invalid=${b ? "true" : y} aria-disabled=${this.isDisabled ? "true" : y}
            aria-busy=${this.loading ? "true" : y}
            @keydown=${this.onKeydown} @focus=${this.onFocus} @blur=${() => this.hasFocus = !1}>
          ${S(u, {
				prefix: this.key,
				active: r,
				selected: this.isSelected,
				pick: this.pick,
				allState: u[0]?.all ? this.allState : void 0,
				label: this.optionLabel,
				virtual: w ? this.virtual : void 0,
				rows: this.layout
			})}
          ${v(this.loading)}
        </div>`
		})}
      <div class="sr-only" role="status">${this.loading ? this.i18n.t("loadingMore") : ""}</div>
      <slot></slot>
    </div>`;
	}
};
e("bk-listbox", A);
export { A as BkListbox, T as edgeOption, C as optionStyles, i as readOptions, S as renderOptions, c as stepOption };
