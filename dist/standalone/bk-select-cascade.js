import "./chunks/anchor-CTm-xIGo.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-B97Ikipr.js";
import "./chunks/styles-QZza-cKi.js";
import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/host-vars-B8vg3QrR.js";
import "./chunks/slots-BtFY2vtW.js";
import "./chunks/hue-Di9wAlus.js";
import "./chunks/registry-CABGb7ur.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/info-Cb2yzy2W.js";
import "./chunks/warning-Bdzw586k.js";
import "./bk-status-dot.js";
import "./chunks/check-Bjv5OWln.js";
import "./chunks/image-DcNEJc8Y.js";
import "./chunks/person-CMs4L3gV.js";
import "./chunks/remove-BfjZtp2L.js";
import "./chunks/schedule-D9xA-iaL.js";
import "./bk-avatar.js";
import "./chunks/loading-D_ZNj2WS.js";
import "./bk-skeleton.js";
import "./chunks/description-D14tq06x.js";
import "./chunks/label-Cuj7cYQj.js";
import "./chunks/match-DAlKN8fk.js";
import "./chunks/options-CC4ffUE9.js";
import "./chunks/sheet-Bmfw20qP.js";
import "./chunks/field-Dju4ZVjT.js";
import "./chunks/form-control-DprpWYED.js";
import "./chunks/close-ARPw07wz.js";
import "./chunks/text-field-CKVEMEuH.js";
import "./chunks/scroll-CoHdMkkf.js";
import "./chunks/virtual-7hZu_TX-.js";
import "./chunks/typeahead-CTUSPo-a.js";
import "./chunks/chevron-left-FISOVZJl.js";
import "./chunks/chevron-right-Bzx5RJhM.js";
import { a as e, u as t } from "./chunks/lit-DhzMfPbw.js";
import { t as n } from "./chunks/if-defined-Cl56BkEC.js";
import { n as r, t as i } from "./chunks/choice-field-YOLLsY9l.js";
import { i as a, t as o } from "./chunks/define-C0eNrWwq.js";
import { pathOf as s, readColumnItems as c } from "./bk-listbox-columns.js";
import "./chunks/bk-icon-S07KCBiH.js";
import "./bk-listbox-item.js";
import "./chunks/chevron-down-BFe97OTE.js";
import { c as l, l as u } from "./chunks/i18n-Bmm0-lrE.js";
// dist/i18n/parts/load/components/bk-select-cascade.js
u("en", "components/bk-select-cascade", {
	dialog: "Dialog",
	options: "Options"
}), l("components/bk-select-cascade", { de: () => import("./chunks/bk-select-cascade-BHC-7oOx.js") });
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
		return e`<div class="field-root" @click=${(e) => e.target.matches?.("label") && this.control?.focus()}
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
