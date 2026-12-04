import { a as e, l as t, n } from "./chunks/lit-CWIsG8Ds.js";
import { t as r } from "./chunks/if-defined-C45FBiZz.js";
import { n as i, t as a } from "./chunks/choice-field-B2mACPqF.js";
import { t as o } from "./chunks/define-CPJ_o_GO.js";
import { t as s } from "./chunks/options-BWiTfWlP.js";
import { t as c } from "./chunks/typeahead-CTUSPo-a.js";
import { n as l, w as u } from "./chunks/styles-Bz8F79EW.js";
import "./chunks/bk-icon-BCRvRVO-.js";
import "./chunks/chevron-down-CpVEjEyi.js";
// dist/components/bk-select.js
var d = class extends a {
	static properties = {
		...a.properties,
		collapse: { reflect: !0 },
		sheet: {
			reflect: !0,
			useDefault: !0
		},
		selectAll: {
			type: Boolean,
			reflect: !0,
			attribute: "select-all"
		},
		selectAllLabel: { attribute: "select-all-label" },
		fit: {
			type: Boolean,
			reflect: !0
		}
	};
	typeahead = new c();
	known;
	rowCache;
	constructor() {
		super(), this.selectAll = !1, this.sheet = "auto", this.selectAllLabel = "", this.fit = !1;
	}
	knownValues(e) {
		if (!e.length) return e;
		let t = this.allOptions;
		this.known?.opts !== t && (this.known = {
			opts: t,
			values: new Set(t.map((e) => e.value))
		});
		let n = this.known.values;
		return e.every((e) => n.has(e)) ? e : e.filter((e) => n.has(e));
	}
	get defaultValue() {
		return this.defaultValues[0] ?? "";
	}
	set defaultValue(e) {
		this.defaultValues = e ? [e] : [];
	}
	get popupSheet() {
		return this.sheet;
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
	get selectedOption() {
		return this.allOptions.find((e) => e.value === this.value);
	}
	rowOfValue() {
		return this.rows.findIndex((e) => !e.all && e.value === this.value);
	}
	get selectedIndex() {
		return this.allOptions.findIndex((e) => e.value === this.value);
	}
	initialSelection() {
		let e = super.initialSelection();
		if (e.length || this.multiple || this.placeholder !== void 0) return e;
		let t = this.allOptions.find((e) => !e.disabled);
		return t ? [t.value] : [];
	}
	static styles = [
		...i("select"),
		t`
    .box { position: relative; cursor: pointer; user-select: none; }
    /* fit: the box takes the width of the longest option; the hidden labels share one grid cell with the shown one. */
    :host([fit]) { inline-size: var(--bk-field-width, fit-content); }
    :host([fit]) .value { flex: none; min-width: max-content; }
    .fit { display: grid; }
    .fit > * { grid-area: 1 / 1; display: flex; align-items: center; gap: var(--bk-space-inline); white-space: nowrap; }
    .sizer { visibility: hidden; }
    /* The trigger fills the box: its ::before covers the whole box, so a click anywhere opens the list. */
    .trigger {
      flex: 1; min-width: 0; align-self: stretch; display: flex; align-items: center; gap: inherit;
      outline: none; cursor: inherit; -webkit-tap-highlight-color: transparent;
    }
    .trigger::before { content: ""; position: absolute; inset: 0; border-radius: inherit; }
    /* What follows the trigger stays clickable above its cover; the chevron is part of the trigger's area. */
    .action, ::slotted([slot="end"]) { position: relative; }
    .affix { cursor: inherit; }
    .value { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: var(--_bk-text-field-fs); display: flex; align-items: center; gap: var(--bk-space-inline); }
    .value-text { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    .placeholder { color: var(--bk-field-placeholder, var(--bk-text-faint)); }
  `,
		l((e) => `${e} .value-text, ${e} .placeholder { ${u} } ${e} .value { flex: none; }`)
	];
	get control() {
		return this.renderRoot?.querySelector(".trigger") ?? null;
	}
	showPicker() {
		if (this.isDisabled || this.expanded) return;
		let e = this.rows, t = this.rowOfValue();
		this.activeIndex = t >= 0 ? t : s(e, 1), this.expanded = !0;
	}
	choose(e) {
		let t = this.rows[e];
		t && !t.disabled && (t.all ? this.toggleAll() : this.multiple ? this.toggleValue(t.value) : this.commit([t.value]));
	}
	pickRow(e) {
		this.choose(e), this.multiple || this.close();
	}
	findTyped(e) {
		let t = this.rows, n = this.expanded ? this.activeIndex : this.rowOfValue();
		return this.typeahead.find(e, t.map((e) => e.label), n, (e) => !t[e].disabled);
	}
	onKeydown(e) {
		if (this.isDisabled) return;
		let t = e.key;
		if (!this.expanded) {
			if ([
				"ArrowDown",
				"ArrowUp",
				"Enter",
				" "
			].includes(t)) e.preventDefault(), this.showPicker();
			else if (t === "Home" || t === "End") e.preventDefault(), this.showPicker(), this.activeIndex = s(this.rows, t === "Home" ? 1 : -1);
			else if (c.accepts(e)) {
				e.preventDefault();
				let n = this.findTyped(t);
				this.showPicker(), n >= 0 && (this.activeIndex = n);
			}
		} else if (t === "ArrowUp" && e.altKey) e.preventDefault(), this.multiple || this.choose(this.activeIndex), this.close();
		else if (!(this.listKey(e, !0) || t === "Escape" && this.escape(e))) switch (t) {
			case "Enter":
			case " ":
				e.preventDefault(), t === " " && this.typeahead.active ? this.activeIndex = Math.max(this.findTyped(" "), this.activeIndex) : this.pickRow(this.activeIndex);
				break;
			case "Tab":
				this.multiple || this.choose(this.activeIndex), this.close();
				break;
			default: if (c.accepts(e)) {
				let e = this.findTyped(t);
				e >= 0 && (this.activeIndex = e);
			}
		}
	}
	onBoxClick() {
		this.isDisabled || (this.expanded ? this.close() : this.showPicker());
	}
	renderValue() {
		return this.fit ? e`<span class="fit"><span class="shown">${this.renderShown()}</span>${this.allOptions.map((t) => e`<span class="sizer" aria-hidden="true">${t.icon ? e`<bk-icon class="lead" name=${t.icon}></bk-icon>` : n}<span>${t.label}</span></span>`)}${this.placeholder ? e`<span class="sizer" aria-hidden="true">${this.placeholder}</span>` : n}</span>` : this.renderShown();
	}
	renderShown() {
		if (this.multiple && this.selection.length) {
			let t = new Intl.ListFormat(this.i18n.locale, {
				type: "unit",
				style: "short"
			}).format(this.selection.map((e) => this.labelOf(e)));
			return e`<span class="value-text">${t}</span>`;
		}
		let t = this.multiple ? void 0 : this.selectedOption;
		return t ? e`${t.icon ? e`<bk-icon class="lead" name=${t.icon}></bk-icon>` : n}<span class="value-text">${t.label}</span>` : e`<span class="placeholder">${this.placeholder ?? " "}</span>`;
	}
	render() {
		let t = this.showInvalid, i = `${this.key}-list`, a = this.label ? void 0 : this.forwardedName;
		return e`<div @click=${(e) => e.target.matches?.("label") && this.control?.focus()}
        @focusout=${(e) => this.expanded && this.focusLeft(e) && this.close()}>
      ${this.renderField(e`<div class="${this.boxClass}${this.expanded ? " open" : ""}" part="box">
          <div class="trigger" part="trigger" id="control" role="combobox" tabindex=${this.isDisabled ? "-1" : "0"}
              aria-haspopup="listbox" aria-expanded=${this.expanded ? "true" : "false"} aria-controls=${i}
              aria-activedescendant=${r(this.activeId)}
              aria-labelledby=${r(this.label ? "label value" : void 0)} aria-label=${r(a)}
              aria-describedby=${r(this.descriptionIds())} aria-required=${this.required ? "true" : "false"}
              aria-invalid=${t ? "true" : "false"} aria-disabled=${this.isDisabled ? "true" : "false"}
              title=${r(this.collapse == null ? void 0 : this.selectedOption?.label)}
              @click=${this.onBoxClick} @keydown=${this.onKeydown}>
            ${this.renderStart()}
            ${this.renderPrefix()}
            <span class="value" part="value" id="value">${this.renderValue()}</span>
            ${this.renderSuffix()}
          </div>
          ${this.renderClear()}
          ${this.renderEnd()}
          <bk-icon class="chevron" part="chevron" name="chevron-down"></bk-icon>
        </div>`)}
      <div popover="auto" part="listbox" role="listbox" id=${i} tabindex="-1" aria-label=${this.label || a || this.i18n.t("options")}
          aria-multiselectable=${this.multiple ? "true" : n}
          @toggle=${this.onPopupToggle} @mousedown=${(e) => e.preventDefault()}>
        ${this.renderRows()}
      </div>
      <slot></slot>
    </div>`;
	}
};
o("bk-select", d);
export { d as BkSelect };
