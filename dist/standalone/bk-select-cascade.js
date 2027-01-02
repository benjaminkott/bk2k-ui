import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/parts-wdcVs4U-.js";
import "./chunks/hue-B9O5xeaz.js";
import "./bk-status-dot.js";
import "./bk-avatar.js";
import "./bk-skeleton.js";
import "./chunks/match-BtieAuj3.js";
import "./chunks/options-BABcvuou.js";
import "./chunks/sheet-CE9Rpu9q.js";
import "./chunks/virtual-A2noZjyY.js";
import "./chunks/typeahead-CTUSPo-a.js";
import { Q as e, at as s, c, lt as r, q as i } from "./chunks/base-BHYrK8c5.js";
import { st as a } from "./chunks/common-DByvcmBg.js";
import { n, t } from "./chunks/choice-field-CnAhBV7a.js";
import { pathOf as o, readColumnItems as l } from "./bk-listbox-columns.js";
import "./bk-listbox-item.js";
import "./chunks/icons-shared-D12Y9uf9.js";
// dist/i18n/parts/en/components/bk-select-cascade.js
c("en", "components/bk-select-cascade", {
	dialog: "Dialog",
	options: "Options"
});
// dist/components/bk-select-cascade.js
var u = (e) => e.flatMap((e) => e.children?.length ? u(e.children) : [e]), d = class extends t {
	static properties = {
		...t.properties,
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
		return this.value ? o(this.data, this.value) : [];
	}
	get pathLabels() {
		let e = [], s = this.data;
		for (let c of this.path) {
			let r = s.find((e) => e.value === c);
			if (!r) break;
			e.push(r.label), s = r.children ?? [];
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
	static styles = [...n("select-cascade"), r`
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
		this.childItems = l(e(this));
	}
	willUpdate(s) {
		s.has("childOptions") && (this.childItems = l(e(this))), (s.has("childOptions") || s.has("childItems") || s.has("items")) && (this.flat = u(this.data).map((e) => ({
			value: e.value,
			label: e.label,
			disabled: e.disabled,
			icon: e.icon
		}))), super.willUpdate(s);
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
		let e = this.pathLabels;
		return this.value ? s`<span class="value-text">${e.length ? e.join(" / ") : this.value}</span>` : s`<span class="placeholder">${this.placeholder ?? " "}</span>`;
	}
	render() {
		let e = this.showInvalid, c = `${this.key}-popup`, r = this.label ? void 0 : this.forwardedName;
		return s`<div class="field-root" @click=${(e) => e.target.matches?.("label") && this.control?.focus()}
        @focusout=${(e) => this.expanded && this.focusLeft(e) && this.close()}>
      ${this.renderField(s`<div class="${this.boxClass}${this.expanded ? " open" : ""}" part="box">
          <div class="trigger" part="trigger" id="control" role="combobox" tabindex=${this.isDisabled ? "-1" : "0"}
              aria-haspopup="dialog" aria-expanded=${this.expanded ? "true" : "false"} aria-controls=${c}
              aria-labelledby=${a(this.label ? "label value" : void 0)} aria-label=${a(r)}
              aria-describedby=${a(this.descriptionIds())} aria-required=${this.required ? "true" : "false"}
              aria-invalid=${e ? "true" : "false"} aria-disabled=${this.isDisabled ? "true" : "false"}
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
      <div popover="auto" part="popup" role="dialog" id=${c} aria-label=${this.label || r || this.i18n.t("options")}
          @toggle=${this.onPopupToggle} @keydown=${this.onPopupKeydown}>
        <bk-listbox-columns part="columns" aria-label=${this.label || r || this.i18n.t("options")} .items=${this.data}
            .value=${this.value} @change=${this.onColumnsChange} @input=${(e) => e.stopPropagation()}></bk-listbox-columns>
      </div>
      <slot></slot>
    </div>`;
	}
};
i("bk-select-cascade", d);
export { d as BkSelectCascade };
