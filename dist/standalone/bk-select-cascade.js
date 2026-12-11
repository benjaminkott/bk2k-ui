import "./chunks/anchor-CNX3nt2F.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-BMvn17E7.js";
import "./chunks/styles-R5Ao6OjN.js";
import "./chunks/tokens-DG-CTQUZ.js";
import "./chunks/host-vars-DTKbhBPu.js";
import "./chunks/slots-KIBWtW6G.js";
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
import "./chunks/options-Db1QT79W.js";
import "./chunks/sheet-BFSt2x3d.js";
import "./chunks/field-DkBkSgJI.js";
import "./chunks/form-control-D2cms1F3.js";
import "./chunks/close-CcDDKPf9.js";
import "./chunks/text-field-Dme1Jil3.js";
import "./chunks/scroll-CB6-StUs.js";
import "./chunks/virtual-DO5YxvE5.js";
import "./chunks/typeahead-CTUSPo-a.js";
import "./chunks/chevron-left-BHF34JzQ.js";
import "./chunks/chevron-right-CxqvZ6TS.js";
import { a as e, u as t } from "./chunks/lit-D8x-qXgH.js";
import { t as n } from "./chunks/if-defined-z_20pBRr.js";
import { n as r, t as i } from "./chunks/choice-field-o2cfb1_Y.js";
import { i as a, t as o } from "./chunks/define-DLf_4gxE.js";
import { pathOf as s, readColumnItems as c } from "./bk-listbox-columns.js";
import "./chunks/bk-icon-CQXAArPQ.js";
import "./bk-listbox-item.js";
import "./chunks/chevron-down-CpVEjEyi.js";
import { c as l, l as u } from "./chunks/i18n-C25ICsGB.js";
// dist/i18n/parts/load/components/bk-select-cascade.js
u("en", "components/bk-select-cascade", {
	dialog: "Dialog",
	options: "Options"
}), l("components/bk-select-cascade", { de: () => import("./chunks/bk-select-cascade-DAomMyVK.js") });
// dist/components/bk-select-cascade.js
var d = (e) => e.flatMap((e) => e.children?.length ? d(e.children) : [e]), f = class extends i {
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
		let e = [], t = this.data;
		for (let n of this.path) {
			let r = t.find((e) => e.value === n);
			if (!r) break;
			e.push(r.label), t = r.children ?? [];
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
	static styles = [...r("select-cascade"), t`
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
		this.childItems = c(a(this));
	}
	willUpdate(e) {
		e.has("childOptions") && (this.childItems = c(a(this))), (e.has("childOptions") || e.has("childItems") || e.has("items")) && (this.flat = d(this.data).map((e) => ({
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
		let t = this.pathLabels;
		return this.value ? e`<span class="value-text">${t.length ? t.join(" / ") : this.value}</span>` : e`<span class="placeholder">${this.placeholder ?? " "}</span>`;
	}
	render() {
		let t = this.showInvalid, r = `${this.key}-popup`, i = this.label ? void 0 : this.forwardedName;
		return e`<div @click=${(e) => e.target.matches?.("label") && this.control?.focus()}
        @focusout=${(e) => this.expanded && this.focusLeft(e) && this.close()}>
      ${this.renderField(e`<div class="${this.boxClass}${this.expanded ? " open" : ""}" part="box">
          <div class="trigger" part="trigger" id="control" role="combobox" tabindex=${this.isDisabled ? "-1" : "0"}
              aria-haspopup="dialog" aria-expanded=${this.expanded ? "true" : "false"} aria-controls=${r}
              aria-labelledby=${n(this.label ? "label value" : void 0)} aria-label=${n(i)}
              aria-describedby=${n(this.descriptionIds())} aria-required=${this.required ? "true" : "false"}
              aria-invalid=${t ? "true" : "false"} aria-disabled=${this.isDisabled ? "true" : "false"}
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
      <div popover="auto" part="popup" role="dialog" id=${r} aria-label=${this.label || i || this.i18n.t("options")}
          @toggle=${this.onPopupToggle} @keydown=${this.onPopupKeydown}>
        <bk-listbox-columns part="columns" aria-label=${this.label || i || this.i18n.t("options")} .items=${this.data}
            .value=${this.value} @change=${this.onColumnsChange} @input=${(e) => e.stopPropagation()}></bk-listbox-columns>
      </div>
      <slot></slot>
    </div>`;
	}
};
o("bk-select-cascade", f);
export { f as BkSelectCascade };
