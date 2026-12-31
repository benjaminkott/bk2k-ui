import "./chunks/same-data-Cn9XjJGn.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/tokens-B-dk20vn.js";
import "./chunks/anchor-D-2u6MTc.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-BYZZXTL2.js";
import "./chunks/styles-BzahBZEO.js";
import "./chunks/host-vars-DdccxEVF.js";
import "./chunks/slots-BPZzc_Aq.js";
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
import "./chunks/options-wMAaBD6z.js";
import "./chunks/sheet-CWfzZdsI.js";
import "./chunks/field-DvN_kc6t.js";
import "./chunks/form-control-6Z_JN_KC.js";
import "./chunks/close-Bk0WdZF6.js";
import "./chunks/text-field-CxZr2V37.js";
import "./chunks/scroll-hck0Kpe9.js";
import "./chunks/virtual-BfyoFUao.js";
import "./chunks/typeahead-CTUSPo-a.js";
import "./chunks/chevron-left-C4-IZ6bC.js";
import "./chunks/chevron-right-C5EFg70Y.js";
import { a as e, u } from "./chunks/lit-CE6ENMV5.js";
import { t } from "./chunks/if-defined-Jy3ojgpy.js";
import { n, t as i } from "./chunks/choice-field-Ngj7hN0x.js";
import { o, t as a } from "./chunks/define-DGRS8iyw.js";
import { pathOf as s, readColumnItems as l } from "./bk-listbox-columns.js";
import "./chunks/bk-icon-CJ2S_vwM.js";
import "./bk-listbox-item.js";
import "./chunks/chevron-down-EqO1rUOU.js";
import { c } from "./chunks/i18n-B_REup1t.js";
// dist/i18n/parts/en/components/bk-select-cascade.js
c("en", "components/bk-select-cascade", {
	dialog: "Dialog",
	options: "Options"
});
// dist/components/bk-select-cascade.js
var r = (e) => e.flatMap((e) => e.children?.length ? r(e.children) : [e]), d = class extends i {
	static properties = {
		...i.properties,
		items: { attribute: !1 },
		childItems: { state: !0 }
	};
	flat = [];
	constructor() {
		super(), this.items = [], this.childItems = [], this.multiple = !1;
	}
	get defaultValue() {
		return this.defaultValues[0] ?? "";
	}
	set defaultValue(e) {
		this.defaultValues = e ? [e] : [];
	}
	get data() {
		return this.childItems.length ? this.childItems : this.items;
	}
	get allOptions() {
		return this.flat;
	}
	get path() {
		return this.value ? s(this.data, this.value) : [];
	}
	get pathLabels() {
		let e = [], u = this.data;
		for (let t of this.path) {
			let n = u.find((e) => e.value === t);
			if (!n) break;
			e.push(n.label), u = n.children ?? [];
		}
		return e;
	}
	get rows() {
		return [];
	}
	pickRow() {}
	initialSelection() {
		let e = this.querySelector("bk-listbox-item[selected]");
		return e ? [e.getAttribute("value") ?? e.getAttribute("label") ?? ""] : [];
	}
	static styles = [...n("select-cascade"), u`
    .box { position: relative; cursor: pointer; user-select: none; }
    .trigger { flex: 1; min-width: 0; align-self: stretch; display: flex; align-items: center; gap: inherit; outline: none; cursor: inherit; -webkit-tap-highlight-color: transparent; }
    .trigger::before { content: ""; position: absolute; inset: 0; border-radius: inherit; }
    .action, ::slotted([slot="end"]) { position: relative; }
    .affix { cursor: inherit; }
    .value { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: var(--_bk-text-field-fs); display: flex; align-items: center; gap: var(--bk-space-inline); }
    .value-text { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    .placeholder { color: var(--bk-field-placeholder, var(--bk-text-faint)); }
    bk-listbox-columns { display: block; }
  `];
	get control() {
		return this.renderRoot?.querySelector(".trigger") ?? null;
	}
	get columns() {
		return this.renderRoot?.querySelector("bk-listbox-columns") ?? null;
	}
	connectedCallback() {
		super.connectedCallback(), this.readData();
	}
	readData() {
		this.childItems = l(o(this));
	}
	willUpdate(e) {
		e.has("childOptions") && (this.childItems = l(o(this))), (e.has("childOptions") || e.has("childItems") || e.has("items")) && (this.flat = r(this.data).map((e) => ({
			value: e.value,
			label: e.label,
			disabled: e.disabled,
			icon: e.icon
		}))), super.willUpdate(e);
	}
	updated(e) {
		if (super.updated(e), e.has("expanded") && this.expanded) {
			let e = this.columns;
			e && (e.value = this.value, e.showPath(), e.focus());
		}
	}
	showPicker() {
		this.isDisabled || this.expanded || (this.expanded = !0);
	}
	closeToTrigger() {
		this.close(), this.control?.focus();
	}
	onColumnsChange(e) {
		e.stopPropagation(), this.commit([e.target.value]), this.closeToTrigger();
	}
	onKeydown(e) {
		this.isDisabled || this.expanded || [
			"ArrowDown",
			"Enter",
			" "
		].includes(e.key) && (e.preventDefault(), this.showPicker());
	}
	onPopupKeydown(e) {
		if (e.key === "Escape") {
			if (e.defaultPrevented) return;
			e.preventDefault(), this.closeToTrigger();
		} else e.key === "Tab" && (this.close(), this.control?.focus());
	}
	wasOpen = null;
	onBoxClick() {
		let e = this.wasOpen ?? this.expanded;
		this.wasOpen = null, this.isDisabled || (e ? this.closeToTrigger() : this.showPicker());
	}
	renderValue() {
		let u = this.pathLabels;
		return this.value ? e`<span class="value-text">${u.length ? u.join(" / ") : this.value}</span>` : e`<span class="placeholder">${this.placeholder ?? " "}</span>`;
	}
	render() {
		let u = this.showInvalid, n = `${this.key}-popup`, i = this.label ? void 0 : this.forwardedName;
		return e`<div class="field-root" @click=${(e) => e.target.matches?.("label") && this.control?.focus()}
        @focusout=${(e) => this.expanded && this.focusLeft(e) && this.close()}>
      ${this.renderField(e`<div class="${this.boxClass}${this.expanded ? " open" : ""}" part="box">
          <div class="trigger" part="trigger" id="control" role="combobox" tabindex=${this.isDisabled ? "-1" : "0"}
              aria-haspopup="dialog" aria-expanded=${this.expanded ? "true" : "false"} aria-controls=${n}
              aria-labelledby=${t(this.label ? "label value" : void 0)} aria-label=${t(i)}
              aria-describedby=${t(this.descriptionIds())} aria-required=${this.required ? "true" : "false"}
              aria-invalid=${u ? "true" : "false"} aria-disabled=${this.isDisabled ? "true" : "false"}
              @pointerdown=${() => this.wasOpen = this.expanded} @click=${this.onBoxClick} @keydown=${this.onKeydown}>
            ${this.renderStart()}
            ${this.renderPrefix()}
            <span class="value" part="value" id="value">${this.renderValue()}</span>
            ${this.renderSuffix()}
          </div>
          ${this.renderClear()}
          ${this.renderEnd()}
          <bk-icon class="chevron" part="chevron" name="chevron-down"></bk-icon>
        </div>`)}
      <div popover="auto" part="popup" role="dialog" id=${n} aria-label=${this.label || i || this.i18n.t("options")}
          @toggle=${this.onPopupToggle} @keydown=${this.onPopupKeydown}>
        <bk-listbox-columns part="columns" aria-label=${this.label || i || this.i18n.t("options")} .items=${this.data}
            .value=${this.value} @change=${this.onColumnsChange} @input=${(e) => e.stopPropagation()}></bk-listbox-columns>
      </div>
      <slot></slot>
    </div>`;
	}
};
a("bk-select-cascade", d);
export { d as BkSelectCascade };
