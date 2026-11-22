import { f as e, l as t, o as n, t as r } from "./chunks/define-DuHOzgPA.js";
import { t as i } from "./chunks/if-defined-V0NKH5eD.js";
import { t as a } from "./chunks/i18n-1ETkcsDi.js";
import { t as o } from "./chunks/events-DQ4e9cPN.js";
import { n as s, t as c } from "./chunks/field-i54hod5N.js";
import { t as l } from "./chunks/form-control-Bk23G3Fw.js";
import { a as u, i as d, n as f, r as p, t as m } from "./chunks/options-CWyrc9ny.js";
import { o as h, t as g } from "./chunks/styles-DGcyDZbc.js";
import { t as _ } from "./chunks/typeahead-CTUSPo-a.js";
import "./chunks/bk-icon-BAW6f1lK.js";
// dist/components/bk-listbox.js
var v = 0, y = class extends l {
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
		childOptions: { state: !0 },
		activeIndex: { state: !0 },
		hasFocus: { state: !0 }
	};
	defaultValues = [];
	selection = [];
	anchor = -1;
	key = `bk-listbox-${++v}`;
	observer = new MutationObserver(() => this.childOptions = p(this));
	typeahead = new _();
	i18n = new a(this);
	constructor() {
		super(), this.optional = !1, this.multiple = !1, this.options = [], this.label = "", this.hint = "", this.error = "", this.size = "md", this.density = "default", this.childOptions = [], this.activeIndex = -1, this.hasFocus = !1;
	}
	get value() {
		return this.selection[0] ?? "";
	}
	set value(e) {
		let t = this.value;
		this.selection = e == null || e === "" ? [] : [String(e)], this.requestUpdate("value", t);
	}
	get values() {
		let e = this.allOptions.map((e) => e.value);
		return [...this.selection].sort((t, n) => e.indexOf(t) - e.indexOf(n));
	}
	set values(e) {
		let t = this.values, n = [...new Set((e ?? []).map(String))];
		this.selection = this.multiple ? n : n.slice(0, 1), this.requestUpdate("values", t);
	}
	get allOptions() {
		return this.childOptions.length ? this.childOptions : this.options;
	}
	get selectedIndex() {
		return this.allOptions.findIndex((e) => this.selection.includes(e.value));
	}
	connectedCallback() {
		if (super.connectedCallback(), this.childOptions = p(this), !this.selection.length) {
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
		g,
		h,
		f,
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
    }
    :host([size="sm"]) { --_opt-height: var(--bk-listbox-option-height, var(--bk-control-sm)); --_opt-font: var(--bk-listbox-option-font-size, var(--bk-type-small)); }
    :host([size="lg"]) { --_opt-height: var(--bk-listbox-option-height, var(--bk-control-lg)); --_opt-font: var(--bk-listbox-option-font-size, var(--bk-type-lead)); }
    :host([density="compact"]) { --_opt-pad-block: var(--bk-listbox-row-pad, var(--bk-row-pad-compact)); }
    :host([density="comfortable"]) { --_opt-pad-block: var(--bk-listbox-row-pad, var(--bk-row-pad-comfortable)); }
    slot:not([name]) { display: none; }
    .listbox {
      display: grid; gap: var(--bk-listbox-option-spacing, var(--bk-row-spacing)); max-height: var(--bk-listbox-max-height, none); overflow: auto; overscroll-behavior: contain;
      border-radius: var(--bk-listbox-option-radius, var(--bk-row-radius)); color: var(--bk-text);
    }
    /* The list has no box: label, hint and error line up with the option content, not the row edge. */
    .field > .label, .field > .hint, .field > .error { padding-inline: var(--bk-listbox-option-padding-inline, var(--bk-row-pad-inline)); }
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
	updated(e) {
		super.updated(e), e.has("activeIndex") && this.activeIndex >= 0 && this.hasFocus && this.renderRoot.querySelector(`#${this.key}-opt-${this.activeIndex}`)?.scrollIntoView({ block: "nearest" });
	}
	isSelected = (e) => this.selection.includes(e.value);
	commit(e) {
		let t = this.values.join("\0");
		this.selection = e, this.requestUpdate(), this.values.join("\0") !== t && (o(this, "input"), o(this, "change"));
	}
	choose(e) {
		let t = this.allOptions[e];
		t && !t.disabled && (this.anchor = e, this.commit([t.value]));
	}
	toggle(e) {
		let t = this.allOptions[e];
		t && !t.disabled && (this.anchor = e, this.commit(this.selection.includes(t.value) ? this.selection.filter((e) => e !== t.value) : [...this.selection, t.value]));
	}
	selectRange(e, t) {
		let n = this.allOptions, r = this.anchor >= 0 ? this.anchor : e, [i, a] = r < e ? [r, e] : [e, r], o = n.slice(i, a + 1).filter((e) => !e.disabled).map((e) => e.value);
		this.commit(t ? [.../* @__PURE__ */ new Set([...this.selection, ...o])] : o);
	}
	pick = (e, t) => {
		this.isDisabled || this.allOptions[e]?.disabled || (this.activeIndex = e, this.multiple ? t.shiftKey ? this.selectRange(e, t.ctrlKey || t.metaKey) : this.toggle(e) : this.choose(e));
	};
	onFocus() {
		if (this.hasFocus = !0, this.activeIndex < 0 || this.allOptions[this.activeIndex]?.disabled) {
			let e = this.selectedIndex;
			this.activeIndex = e >= 0 ? e : m(this.allOptions, 1);
		}
	}
	onKeydown(e) {
		if (this.isDisabled) return;
		let t = this.allOptions;
		if (!t.length) return;
		let n = e.key, r = e.ctrlKey || e.metaKey, i = this.activeIndex, a;
		switch (n) {
			case "ArrowDown":
				a = i < 0 ? m(t, 1) : u(t, i, 1);
				break;
			case "ArrowUp":
				a = i < 0 ? m(t, -1) : u(t, i, -1);
				break;
			case "PageDown":
				a = u(t, i, 1, 10);
				break;
			case "PageUp":
				a = u(t, Math.max(i, 0), -1, 10);
				break;
			case "Home":
				a = m(t, 1);
				break;
			case "End":
				a = m(t, -1);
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
				e.preventDefault(), this.multiple ? e.shiftKey ? this.selectRange(i, r) : this.toggle(i) : this.choose(i);
				return;
			default:
				if (this.multiple && r && n.toLowerCase() === "a") {
					e.preventDefault();
					let n = t.filter((e) => !e.disabled).map((e) => e.value);
					this.commit(n.every((e) => this.selection.includes(e)) ? [] : n);
					return;
				}
				if (_.accepts(e)) {
					let t = this.findTyped(n);
					t >= 0 && (e.preventDefault(), this.activeIndex = t);
				}
				return;
		}
		e.preventDefault(), a < 0 || (this.activeIndex = a, this.multiple && e.shiftKey && (this.anchor < 0 && (this.anchor = i >= 0 ? i : a), this.selectRange(a, r)));
	}
	findTyped(e) {
		let t = this.allOptions;
		return this.typeahead.find(e, t.map((e) => e.label), this.activeIndex, (e) => !t[e].disabled);
	}
	onLabelClick() {
		this.control?.focus();
	}
	render() {
		let e = this.error || this.validationText, r = c(this.hint, e), a = this.label ? void 0 : this.forwardedName ?? this.i18n.t("options"), o = this.hasFocus ? this.activeIndex : -1, l = this.invalid || !!this.error;
		return t`<div @click=${(e) => e.target.matches?.("label") && this.onLabelClick()}>
      ${s({
			label: this.label,
			hint: this.hint,
			error: e,
			required: this.required,
			requiredText: this.requiredText,
			optional: this.optional,
			optionalText: this.optionalText,
			labelFor: "control",
			control: t`<div class="listbox ${o >= 0 ? "has-active" : ""}" part="listbox" id="control"
            role="listbox" tabindex=${this.isDisabled ? "-1" : "0"}
            aria-multiselectable=${this.multiple ? "true" : n}
            aria-activedescendant=${i(o >= 0 ? `${this.key}-opt-${o}` : void 0)}
            aria-labelledby=${i(this.label ? "label" : void 0)} aria-label=${i(a)}
            aria-describedby=${i(r)} aria-required=${this.required ? "true" : n}
            aria-invalid=${l ? "true" : n} aria-disabled=${this.isDisabled ? "true" : n}
            @keydown=${this.onKeydown} @focus=${this.onFocus} @blur=${() => this.hasFocus = !1}>
          ${d(this.allOptions, {
				prefix: this.key,
				active: o,
				selected: this.isSelected,
				pick: this.pick
			})}
        </div>`
		})}
      <slot></slot>
    </div>`;
	}
};
r("bk-listbox", y);
export { y as BkListbox, m as edgeOption, f as optionStyles, p as readOptions, d as renderOptions, u as stepOption };
