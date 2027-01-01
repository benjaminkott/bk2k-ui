import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/parts-Ck7O1K0a.js";
import "./chunks/hue-CtD1nM6h.js";
import "./bk-status-dot.js";
import "./bk-avatar.js";
import "./bk-skeleton.js";
import "./chunks/match-4JuQUcZx.js";
import "./chunks/sheet-DXeRFVgk.js";
import "./chunks/virtual-CjvaAuJn.js";
import { H as e, K as t, c, ct as r, it as i, tt as a, v as o } from "./chunks/base-BmP-RTiA.js";
import { st as s } from "./chunks/common-CB91Ehn2.js";
import { n, t as l } from "./chunks/choice-field-DnuFO9Aw.js";
import { y as u } from "./chunks/state-C5jUTwtS.js";
import { t as d } from "./chunks/options-CxTXL_Lq.js";
import { t as f } from "./chunks/typeahead-CTUSPo-a.js";
import "./chunks/icons-shared-CPoecUeC.js";
// dist/i18n/parts/en/components/bk-select.js
c("en", "components/bk-select", {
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
		let c = this.known.values;
		return e.every((e) => c.has(e)) ? e : e.filter((e) => c.has(e));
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
		let e = this.allOptions, t = this.multiple && this.selectAll, c = this.selectAllLabel || this.i18n.t("selectAll"), r = this.rowCache;
		if (r && r.opts === e && r.all === t && r.label === c) return r.rows;
		let i = t ? [{
			value: "",
			label: c,
			all: !0
		}, ...e] : e;
		return this.rowCache = {
			opts: e,
			all: t,
			label: c,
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
		...n("select"),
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
		let t = this.rows, c = this.expanded ? this.activeIndex : this.rowOfValue();
		return this.typeahead.find(e, t.map((e) => e.label), c, (e) => !t[e].disabled);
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
				let c = this.findTyped(t);
				this.showPicker(), c >= 0 && (this.activeIndex = c);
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
		return i`<span class="fit"><span class="shown">${this.renderShown()}</span>${this.allOptions.map((t) => i`<span class="sizer" aria-hidden="true">${t.icon ? i`<bk-icon class="lead" name=${t.icon}></bk-icon>` : a}<span>${e ? e(t) : t.label}</span></span>`)}${this.placeholder ? i`<span class="sizer" aria-hidden="true">${this.placeholder}</span>` : a}</span>`;
	}
	renderShown() {
		if (this.multiple && this.selection.length) {
			let e = new Intl.ListFormat(this.i18n.locale, {
				type: "unit",
				style: "short"
			}), t = this.selection.map((e) => this.allOptions.find((t) => t.value === e)), c = this.selection.map((e) => this.labelOf(e));
			if (!t.some((e) => e?.icon)) return i`<span class="value-text">${e.format(c)}</span>`;
			let r = 0;
			return i`<span class="value-text">${e.formatToParts(c).map((e) => {
				if (e.type !== "element") return e.value;
				let c = t[r++]?.icon;
				return i`${c ? i`<bk-icon class="lead in-list" name=${c}></bk-icon>` : a}${e.value}`;
			})}</span>`;
		}
		let e = this.multiple ? void 0 : this.selectedOption;
		return e ? i`${e.icon ? i`<bk-icon class="lead" name=${e.icon}></bk-icon>` : a}<span class="value-text">${this.renderValue ? this.renderValue(e) : e.label}</span>` : i`<span class="placeholder">${this.placeholder ?? " "}</span>`;
	}
	render() {
		let e = this.showInvalid, t = `${this.key}-list`, c = this.label ? void 0 : this.forwardedName;
		return i`<div class="field-root" @click=${(e) => e.target.matches?.("label") && this.control?.focus()}
        @focusout=${(e) => this.expanded && this.focusLeft(e) && this.close()}>
      ${this.renderField(i`<div class="${this.boxClass}${this.expanded ? " open" : ""}" part="box">
          <div class="trigger" part="trigger" id="control" role="combobox" tabindex=${this.isDisabled ? "-1" : "0"}
              aria-haspopup="listbox" aria-expanded=${this.expanded ? "true" : "false"} aria-controls=${t}
              aria-activedescendant=${s(this.activeId)}
              aria-labelledby=${s(this.label ? "label value" : void 0)} aria-label=${s(c)}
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
      <div popover="auto" part="listbox" role="listbox" id=${t} tabindex="-1" aria-label=${this.label || c || this.i18n.t("options")}
          aria-multiselectable=${this.multiple ? "true" : a}
          @toggle=${this.onPopupToggle} @mousedown=${(e) => e.preventDefault()}>
        ${this.renderRows()}
      </div>
      <slot></slot>
    </div>`;
	}
};
t("bk-select", p);
export { p as BkSelect };
