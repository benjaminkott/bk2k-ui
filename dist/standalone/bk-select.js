import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/parts-wdcVs4U-.js";
import "./chunks/hue-B9O5xeaz.js";
import "./bk-status-dot.js";
import "./bk-avatar.js";
import "./bk-skeleton.js";
import "./chunks/match-BtieAuj3.js";
import "./chunks/sheet-CE9Rpu9q.js";
import "./chunks/virtual-A2noZjyY.js";
import { U as e, at as t, c as n, lt as r, nt as i, q as a, v as o } from "./chunks/base-BHYrK8c5.js";
import { st as s } from "./chunks/common-DByvcmBg.js";
import { n as c, t as l } from "./chunks/choice-field-CnAhBV7a.js";
import { y as u } from "./chunks/state-C5jUTwtS.js";
import { t as d } from "./chunks/options-BABcvuou.js";
import { t as f } from "./chunks/typeahead-CTUSPo-a.js";
import "./chunks/icons-shared-D12Y9uf9.js";
// dist/i18n/parts/en/components/bk-select.js
n("en", "components/bk-select", {
	options: "Options",
	selectAll: "Select all"
});
// dist/components/bk-select.js
var p = class extends l {
	static properties = {
		...l.properties,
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
		},
		open: {
			type: Boolean,
			reflect: !0
		},
		renderValue: { attribute: !1 }
	};
	typeahead = new f();
	known;
	rowCache;
	constructor() {
		super(), this.selectAll = !1, this.sheet = "auto", this.selectAllLabel = "", this.fit = !1, this.open = !1;
	}
	willUpdate(e) {
		e.has("open") && this.open !== this.expanded && (this.open ? this.showPicker() : this.close()), super.willUpdate(e), this.open = this.expanded;
	}
	popupToggled(e) {
		u(this, e);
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
		...c("select"),
		r`
    .box { position: relative; cursor: pointer; user-select: none; }
    /* fit: the box takes the width of the longest option; the hidden labels share one grid cell with the shown one. */
    /* max-content, not fit-content: in an auto table cell fit-content is the min-content width, and the chevron covers the text. */
    :host([fit]) { inline-size: var(--bk-field-width, max-content); max-inline-size: 100%; }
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
    /* The icon of a chosen option in the list of a multiple select: one inline space before its label. */
    .in-list { margin-inline-end: var(--bk-select-list-icon-gap, var(--bk-space-1)); }
    .placeholder { color: var(--bk-field-placeholder, var(--bk-text-faint)); }
  `,
		o((t) => `${t} .value-text, ${t} .placeholder { ${e} } ${t} .value { flex: none; }`)
	];
	get control() {
		return this.renderRoot?.querySelector(".trigger") ?? null;
	}
	showPicker() {
		if (this.isDisabled || this.expanded) return;
		let e = this.rows, t = this.rowOfValue();
		this.activeIndex = t >= 0 ? t : d(e, 1), this.expanded = !0;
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
			else if (t === "Home" || t === "End") e.preventDefault(), this.showPicker(), this.activeIndex = d(this.rows, t === "Home" ? 1 : -1);
			else if (f.accepts(e)) {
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
			default: if (f.accepts(e)) {
				let e = this.findTyped(t);
				e >= 0 && (this.activeIndex = e);
			}
		}
	}
	onBoxClick() {
		this.isDisabled || (this.expanded ? this.close() : this.showPicker());
	}
	renderBoxValue() {
		if (!this.fit) return this.renderShown();
		let e = this.multiple ? void 0 : this.renderValue;
		return t`<span class="fit"><span class="shown">${this.renderShown()}</span>${this.allOptions.map((n) => t`<span class="sizer" aria-hidden="true">${n.icon ? t`<bk-icon class="lead" name=${n.icon}></bk-icon>` : i}<span>${e ? e(n) : n.label}</span></span>`)}${this.placeholder ? t`<span class="sizer" aria-hidden="true">${this.placeholder}</span>` : i}</span>`;
	}
	renderShown() {
		if (this.multiple && this.selection.length) {
			let e = new Intl.ListFormat(this.i18n.locale, {
				type: "unit",
				style: "short"
			}), n = this.selection.map((e) => this.allOptions.find((t) => t.value === e)), r = this.selection.map((e) => this.labelOf(e));
			if (!n.some((e) => e?.icon)) return t`<span class="value-text">${e.format(r)}</span>`;
			let a = 0;
			return t`<span class="value-text">${e.formatToParts(r).map((e) => {
				if (e.type !== "element") return e.value;
				let r = n[a++]?.icon;
				return t`${r ? t`<bk-icon class="lead in-list" name=${r}></bk-icon>` : i}${e.value}`;
			})}</span>`;
		}
		let e = this.multiple ? void 0 : this.selectedOption;
		return e ? t`${e.icon ? t`<bk-icon class="lead" name=${e.icon}></bk-icon>` : i}<span class="value-text">${this.renderValue ? this.renderValue(e) : e.label}</span>` : t`<span class="placeholder">${this.placeholder ?? " "}</span>`;
	}
	render() {
		let e = this.showInvalid, n = `${this.key}-list`, r = this.label ? void 0 : this.forwardedName;
		return t`<div class="field-root" @click=${(e) => e.target.matches?.("label") && this.control?.focus()}
        @focusout=${(e) => this.expanded && this.focusLeft(e) && this.close()}>
      ${this.renderField(t`<div class="${this.boxClass}${this.expanded ? " open" : ""}" part="box">
          <div class="trigger" part="trigger" id="control" role="combobox" tabindex=${this.isDisabled ? "-1" : "0"}
              aria-haspopup="listbox" aria-expanded=${this.expanded ? "true" : "false"} aria-controls=${n}
              aria-activedescendant=${s(this.activeId)}
              aria-labelledby=${s(this.label ? "label value" : void 0)} aria-label=${s(r)}
              aria-describedby=${s(this.descriptionIds())} aria-required=${this.required ? "true" : "false"}
              aria-invalid=${e ? "true" : "false"} aria-disabled=${this.isDisabled ? "true" : "false"}
              title=${s(this.collapse == null ? void 0 : this.selectedOption?.label)}
              @click=${this.onBoxClick} @keydown=${this.onKeydown}>
            ${this.renderStart()}
            ${this.renderPrefix()}
            <span class="value" part="value" id="value">${this.renderBoxValue()}</span>
            ${this.renderSuffix()}
          </div>
          ${this.renderClear()}
          ${this.renderEnd()}
          <bk-icon class="chevron" part="chevron" name="chevron-down"></bk-icon>
        </div>`)}
      <div popover="auto" part="listbox" role="listbox" id=${n} tabindex="-1" aria-label=${this.label || r || this.i18n.t("options")}
          aria-multiselectable=${this.multiple ? "true" : i}
          @toggle=${this.onPopupToggle} @mousedown=${(e) => e.preventDefault()}>
        ${this.renderRows()}
      </div>
      <slot></slot>
    </div>`;
	}
};
a("bk-select", p);
export { p as BkSelect };
