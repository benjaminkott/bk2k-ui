import { p as e, s as t, t as n, u as r } from "./chunks/define-DLAUWXzs.js";
import { t as i } from "./chunks/if-defined-C22Gtle9.js";
import { t as a } from "./chunks/i18n-BacjvcFA.js";
import { t as o } from "./chunks/events-DQ4e9cPN.js";
import { n as s, t as c } from "./chunks/field-BqvKDpiy.js";
import { t as l } from "./chunks/form-control-CkRX3sdp.js";
import { a as u, c as d, d as f, i as p, l as m, o as h, s as g, t as _ } from "./chunks/options-u8vYEYCs.js";
import { s as v, t as y } from "./chunks/styles-BOJehZUz.js";
import { t as b } from "./chunks/typeahead-CTUSPo-a.js";
import { n as x, t as S } from "./chunks/virtual-C2iVTozY.js";
import "./chunks/bk-icon-KeVg0loG.js";
import { t as C } from "./chunks/scroll-CB6-StUs.js";
// dist/components/bk-listbox.js
var w = 0, T = class extends l {
	static properties = {
		...l.properties,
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
		size: { reflect: !0 },
		density: { reflect: !0 },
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
		childOptions: { state: !0 },
		activeIndex: { state: !0 },
		hasFocus: { state: !0 }
	};
	defaultValues = [];
	selection = [];
	anchor = -1;
	key = `bk-listbox-${++w}`;
	observer = new MutationObserver(() => this.childOptions = h(this));
	typeahead = new b();
	i18n = new a(this);
	virtual = new x(this, {
		scroller: () => this.control,
		track: () => this.renderRoot?.querySelector(".vtrack") ?? null,
		rowHeight: "var(--_bk-options-vrow)",
		gap: "var(--_bk-options-gap)"
	});
	layout = [];
	rowCache;
	chosenCache;
	constructor() {
		super(), new S(this, {
			sentinel: () => this.renderRoot?.querySelector(".sentinel") ?? null,
			loading: () => this.loading,
			count: () => this.allOptions.length
		}), this.optional = !1, this.multiple = !1, this.options = [], this.label = "", this.hint = "", this.error = "", this.size = "md", this.density = "default", this.selectAll = !1, this.selectAllLabel = "", this.loading = !1, this.childOptions = [], this.activeIndex = -1, this.hasFocus = !1;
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
		y,
		v,
		u,
		e`
    :host {
      display: block;
      --_opt-height: var(--bk-listbox-option-height, var(--bk-row-height));
      --_opt-pad-block: var(--bk-listbox-row-pad, var(--bk-row-pad-default));
      --_opt-font: var(--bk-listbox-option-font-size, var(--bk-type-body));
      --_opt-hover: var(--bk-listbox-option-hover-bg, var(--bk-hover));
      --_opt-active: var(--bk-listbox-option-hover-bg, var(--bk-hover));
      --_opt-pressed: var(--bk-listbox-option-pressed-bg, var(--bk-pressed));
      --_opt-selected-fg: var(--bk-listbox-option-selected-fg, var(--bk-accent-text));
      --_opt-selected-bg: var(--bk-listbox-option-selected-bg, var(--bk-selected));
      --_bk-options-gap: var(--bk-listbox-option-spacing, var(--bk-row-spacing));
      --_bk-loadmore-distance: var(--bk-listbox-loadmore-distance);
    }
    /* Compact also lowers the height floor, or one-line rows would look like the default density. A size below wins. */
    :host([density="compact"]) { --_opt-pad-block: var(--bk-listbox-row-pad, var(--bk-row-pad-compact)); --_opt-height: var(--bk-listbox-option-height, var(--bk-control-sm)); }
    :host([density="comfortable"]) { --_opt-pad-block: var(--bk-listbox-row-pad, var(--bk-row-pad-comfortable)); }
    :host([size="sm"]) { --_opt-height: var(--bk-listbox-option-height, var(--bk-control-sm)); --_opt-font: var(--bk-listbox-option-font-size, var(--bk-type-small)); }
    :host([size="lg"]) { --_opt-height: var(--bk-listbox-option-height, var(--bk-control-lg)); --_opt-font: var(--bk-listbox-option-font-size, var(--bk-type-lead)); }
    slot:not([name]) { display: none; }
    .listbox {
      display: grid; gap: var(--bk-listbox-option-spacing, var(--bk-row-spacing)); max-height: var(--bk-listbox-max-height, none); overflow: auto; overscroll-behavior: contain;
      border-radius: var(--bk-listbox-option-radius, var(--bk-row-radius)); color: var(--bk-text);
    }
    /* The list has no box: label, hint and error line up with the option content, not the row edge. */
    .field > .label-row, .field > .hint, .field > .error { padding-inline: var(--bk-listbox-option-padding-inline, var(--bk-row-pad-inline)); }
    .listbox.virtual { max-height: var(--bk-listbox-max-height, var(--bk-popup-height-md)); }
    .listbox:focus { outline: none; }
    /* Keyboard focus: the ring sits on the highlighted option (inset, the list may scroll), or on the list while none is. */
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
		this.layout = t.length > 100 ? p(t) : [], this.virtual.setCount(this.layout.length || t.length), (e.has("activeIndex") || e.has("hasFocus")) && this.virtual.reveal(this.layout.length ? m(this.layout, this.activeIndex) : this.activeIndex);
	}
	updated(e) {
		super.updated(e), (e.has("activeIndex") || e.has("hasFocus")) && this.activeIndex >= 0 && this.hasFocus && C(this.renderRoot.querySelector(`#${this.key}-opt-${this.activeIndex}`), this);
	}
	isSelected = (e) => this.chosen.has(e.value);
	commit(e) {
		let t = this.values.join("\0");
		this.selection = e, this.requestUpdate(), this.values.join("\0") !== t && (o(this, "input"), o(this, "change"));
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
			this.activeIndex = n >= 0 ? n : _(e, 1);
		}
	}
	onKeydown(e) {
		if (this.isDisabled) return;
		let t = this.rows;
		if (!t.length) return;
		let n = e.key, r = e.ctrlKey || e.metaKey, i = this.activeIndex, a;
		switch (n) {
			case "ArrowDown":
				a = i < 0 ? _(t, 1) : f(t, i, 1);
				break;
			case "ArrowUp":
				a = i < 0 ? _(t, -1) : f(t, i, -1);
				break;
			case "PageDown":
				a = f(t, i, 1, 10);
				break;
			case "PageUp":
				a = f(t, Math.max(i, 0), -1, 10);
				break;
			case "Home":
				a = _(t, 1);
				break;
			case "End":
				a = _(t, -1);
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
				if (b.accepts(e)) {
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
		let e = this.error || this.validationText, n = c(this.hint, e), a = this.label ? void 0 : this.forwardedName ?? this.i18n.t("options"), o = this.hasFocus ? this.activeIndex : -1, l = this.invalid || !!this.error, u = this.rows, f = this.virtual.active;
		return r`<div @click=${(e) => e.target.matches?.("label") && this.onLabelClick()}>
      ${s({
			label: this.label,
			hint: this.hint,
			error: e,
			required: this.required,
			requiredText: this.requiredText,
			optional: this.optional,
			optionalText: this.optionalText,
			labelFor: "control",
			control: r`<div class="listbox ${o >= 0 ? "has-active" : ""} ${f ? "virtual" : ""}" part="listbox" id="control"
            role="listbox" tabindex=${this.isDisabled ? "-1" : "0"}
            aria-multiselectable=${this.multiple ? "true" : t}
            aria-activedescendant=${i(o >= 0 ? `${this.key}-opt-${o}` : void 0)}
            aria-labelledby=${i(this.label ? "label" : void 0)} aria-label=${i(a)}
            aria-describedby=${i(n)} aria-required=${this.required ? "true" : t}
            aria-invalid=${l ? "true" : t} aria-disabled=${this.isDisabled ? "true" : t}
            aria-busy=${this.loading ? "true" : t}
            @keydown=${this.onKeydown} @focus=${this.onFocus} @blur=${() => this.hasFocus = !1}>
          ${d(u, {
				prefix: this.key,
				active: o,
				selected: this.isSelected,
				pick: this.pick,
				allState: u[0]?.all ? this.allState : void 0,
				virtual: f ? this.virtual : void 0,
				rows: this.layout
			})}
          ${g(this.loading)}
        </div>`
		})}
      <div class="sr-only" role="status">${this.loading ? this.i18n.t("loadingMore") : ""}</div>
      <slot></slot>
    </div>`;
	}
};
n("bk-listbox", T);
export { T as BkListbox, _ as edgeOption, u as optionStyles, h as readOptions, d as renderOptions, f as stepOption };
