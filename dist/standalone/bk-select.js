import { g as e, p as t, t as n, u as r } from "./chunks/define-ck1XlDEh.js";
import { t as i } from "./chunks/if-defined-C6fyPKcp.js";
import { n as a, t as o } from "./chunks/choice-field-B12IdzSn.js";
import { t as s } from "./chunks/options-CgplMZ7X.js";
import { t as c } from "./chunks/typeahead-CTUSPo-a.js";
import { n as l, w as u } from "./chunks/styles-BeN4emrq.js";
import "./chunks/bk-icon-BY8i2KiX.js";
// dist/components/bk-select.js
var d = class extends o {
	static properties = {
		...o.properties,
		collapse: { reflect: !0 },
		sheet: { reflect: !0 },
		selectAll: {
			type: Boolean,
			reflect: !0,
			attribute: "select-all"
		},
		selectAllLabel: { attribute: "select-all-label" }
	};
	typeahead = new c();
	rowCache;
	constructor() {
		super(), this.selectAll = !1, this.sheet = "auto", this.selectAllLabel = "";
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
		...a("select"),
		e`
    .box { position: relative; cursor: pointer; user-select: none; }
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
		if (this.multiple && this.selection.length) {
			let e = new Intl.ListFormat(this.i18n.locale, {
				type: "unit",
				style: "short"
			}).format(this.selection.map((e) => this.labelOf(e)));
			return t`<span class="value-text">${e}</span>`;
		}
		let e = this.multiple ? void 0 : this.selectedOption;
		return e ? t`${e.icon ? t`<bk-icon class="lead" name=${e.icon}></bk-icon>` : r}<span class="value-text">${e.label}</span>` : t`<span class="placeholder">${this.placeholder ?? " "}</span>`;
	}
	render() {
		let e = this.showInvalid, n = `${this.key}-list`, a = this.label ? void 0 : this.forwardedName;
		return t`<div @click=${(e) => e.target.matches?.("label") && this.control?.focus()}
        @focusout=${(e) => this.expanded && this.focusLeft(e) && this.close()}>
      ${this.renderField(t`<div class="${this.boxClass}${this.expanded ? " open" : ""}" part="box">
          <div class="trigger" part="trigger" id="control" role="combobox" tabindex=${this.isDisabled ? "-1" : "0"}
              aria-haspopup="listbox" aria-expanded=${this.expanded ? "true" : "false"} aria-controls=${n}
              aria-activedescendant=${i(this.activeId)}
              aria-labelledby=${i(this.label ? "label value" : void 0)} aria-label=${i(a)}
              aria-describedby=${i(this.descriptionIds())} aria-required=${this.required ? "true" : "false"}
              aria-invalid=${e ? "true" : "false"} aria-disabled=${this.isDisabled ? "true" : "false"}
              title=${i(this.collapse == null ? void 0 : this.selectedOption?.label)}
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
      <div popover="auto" part="listbox" role="listbox" id=${n} tabindex="-1" aria-label=${this.label || a || this.i18n.t("options")}
          aria-multiselectable=${this.multiple ? "true" : r}
          @toggle=${this.onPopupToggle} @mousedown=${(e) => e.preventDefault()}>
        ${this.renderRows()}
      </div>
      <slot></slot>
    </div>`;
	}
};
n("bk-select", d);
export { d as BkSelect };
