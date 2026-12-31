import "./chunks/same-data-Cn9XjJGn.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/tokens-B-dk20vn.js";
import "./chunks/anchor-Dv7Zhfv4.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-BYZZXTL2.js";
import "./chunks/host-vars-DdccxEVF.js";
import "./chunks/slots-C2tjcZWf.js";
import "./chunks/hue-BGQ_SqsS.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/info-oLiVyFm8.js";
import "./chunks/warning-BcdURHAe.js";
import "./bk-status-dot.js";
import "./chunks/check-CGQetfNS.js";
import "./chunks/image-zgX7Vxhn.js";
import "./chunks/person-HLMahhIH.js";
import "./chunks/remove-DYF_4AwL.js";
import "./chunks/schedule-DXn2cRCi.js";
import "./bk-avatar.js";
import "./chunks/layout-C9YVmIWa.js";
import "./chunks/loading-DJ3qrupp.js";
import "./bk-skeleton.js";
import "./chunks/description-f66FNSjr.js";
import "./chunks/label-DmUQDmlB.js";
import "./chunks/match-DS3rgT72.js";
import "./chunks/sheet-CVqtdLeR.js";
import "./chunks/field-DvN_kc6t.js";
import "./chunks/form-control-kn61hlLt.js";
import "./chunks/close-Bk0WdZF6.js";
import "./chunks/text-field-8LNS0hde.js";
import "./chunks/scroll-hck0Kpe9.js";
import "./chunks/virtual-BPlQa2iS.js";
import { a as e, n as t, u as n } from "./chunks/lit-CE6ENMV5.js";
import { t as r } from "./chunks/if-defined-Jy3ojgpy.js";
import { n as s, t as a } from "./chunks/choice-field-BOkfDsXe.js";
import { t as o } from "./chunks/define-DhPnT8na.js";
import { i } from "./chunks/events-CslF_ewR.js";
import { t as f } from "./chunks/options-_h3PQJcd.js";
import { t as l } from "./chunks/typeahead-CTUSPo-a.js";
import { E as u, n as d } from "./chunks/styles-BzahBZEO.js";
import "./chunks/bk-icon-B8wE5OBX.js";
import "./chunks/chevron-down-EqO1rUOU.js";
import { c } from "./chunks/i18n-CZhU98gG.js";
// dist/i18n/parts/en/components/bk-select.js
c("en", "components/bk-select", {
	options: "Options",
	selectAll: "Select all"
});
// dist/components/bk-select.js
var p = class extends a {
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
		},
		open: {
			type: Boolean,
			reflect: !0
		},
		renderValue: { attribute: !1 }
	};
	typeahead = new l();
	known;
	rowCache;
	constructor() {
		super(), this.selectAll = !1, this.sheet = "auto", this.selectAllLabel = "", this.fit = !1, this.open = !1;
	}
	willUpdate(e) {
		e.has("open") && this.open !== this.expanded && (this.open ? this.showPicker() : this.close()), super.willUpdate(e), this.open = this.expanded;
	}
	popupToggled(e) {
		i(this, e);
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
		let s = t ? [{
			value: "",
			label: n,
			all: !0
		}, ...e] : e;
		return this.rowCache = {
			opts: e,
			all: t,
			label: n,
			rows: s
		}, s;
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
		...s("select"),
		n`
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
		d((e) => `${e} .value-text, ${e} .placeholder { ${u} } ${e} .value { flex: none; }`)
	];
	get control() {
		return this.renderRoot?.querySelector(".trigger") ?? null;
	}
	showPicker() {
		if (this.isDisabled || this.expanded) return;
		let e = this.rows, t = this.rowOfValue();
		this.activeIndex = t >= 0 ? t : f(e, 1), this.expanded = !0;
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
			else if (t === "Home" || t === "End") e.preventDefault(), this.showPicker(), this.activeIndex = f(this.rows, t === "Home" ? 1 : -1);
			else if (l.accepts(e)) {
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
			default: if (l.accepts(e)) {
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
		let n = this.multiple ? void 0 : this.renderValue;
		return e`<span class="fit"><span class="shown">${this.renderShown()}</span>${this.allOptions.map((r) => e`<span class="sizer" aria-hidden="true">${r.icon ? e`<bk-icon class="lead" name=${r.icon}></bk-icon>` : t}<span>${n ? n(r) : r.label}</span></span>`)}${this.placeholder ? e`<span class="sizer" aria-hidden="true">${this.placeholder}</span>` : t}</span>`;
	}
	renderShown() {
		if (this.multiple && this.selection.length) {
			let n = new Intl.ListFormat(this.i18n.locale, {
				type: "unit",
				style: "short"
			}), r = this.selection.map((e) => this.allOptions.find((t) => t.value === e)), s = this.selection.map((e) => this.labelOf(e));
			if (!r.some((e) => e?.icon)) return e`<span class="value-text">${n.format(s)}</span>`;
			let a = 0;
			return e`<span class="value-text">${n.formatToParts(s).map((n) => {
				if (n.type !== "element") return n.value;
				let s = r[a++]?.icon;
				return e`${s ? e`<bk-icon class="lead in-list" name=${s}></bk-icon>` : t}${n.value}`;
			})}</span>`;
		}
		let n = this.multiple ? void 0 : this.selectedOption;
		return n ? e`${n.icon ? e`<bk-icon class="lead" name=${n.icon}></bk-icon>` : t}<span class="value-text">${this.renderValue ? this.renderValue(n) : n.label}</span>` : e`<span class="placeholder">${this.placeholder ?? " "}</span>`;
	}
	render() {
		let n = this.showInvalid, s = `${this.key}-list`, a = this.label ? void 0 : this.forwardedName;
		return e`<div class="field-root" @click=${(e) => e.target.matches?.("label") && this.control?.focus()}
        @focusout=${(e) => this.expanded && this.focusLeft(e) && this.close()}>
      ${this.renderField(e`<div class="${this.boxClass}${this.expanded ? " open" : ""}" part="box">
          <div class="trigger" part="trigger" id="control" role="combobox" tabindex=${this.isDisabled ? "-1" : "0"}
              aria-haspopup="listbox" aria-expanded=${this.expanded ? "true" : "false"} aria-controls=${s}
              aria-activedescendant=${r(this.activeId)}
              aria-labelledby=${r(this.label ? "label value" : void 0)} aria-label=${r(a)}
              aria-describedby=${r(this.descriptionIds())} aria-required=${this.required ? "true" : "false"}
              aria-invalid=${n ? "true" : "false"} aria-disabled=${this.isDisabled ? "true" : "false"}
              title=${r(this.collapse == null ? void 0 : this.selectedOption?.label)}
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
      <div popover="auto" part="listbox" role="listbox" id=${s} tabindex="-1" aria-label=${this.label || a || this.i18n.t("options")}
          aria-multiselectable=${this.multiple ? "true" : t}
          @toggle=${this.onPopupToggle} @mousedown=${(e) => e.preventDefault()}>
        ${this.renderRows()}
      </div>
      <slot></slot>
    </div>`;
	}
};
o("bk-select", p);
export { p as BkSelect };
