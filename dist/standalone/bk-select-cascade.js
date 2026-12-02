import { p as e, t, u as n } from "./chunks/define-D5nfJz_H.js";
import { t as r } from "./chunks/if-defined-BC5fIZRc.js";
import { n as i, t as a } from "./chunks/choice-field-CshQxT9N.js";
import { pathOf as o, readColumnItems as s } from "./bk-listbox-columns.js";
import "./chunks/bk-icon-sjDnBMdf.js";
import "./bk-listbox-item.js";
// dist/components/bk-select-cascade.js
var c = (e) => e.flatMap((e) => e.children?.length ? c(e.children) : [e]), l = class extends a {
	static properties = {
		...a.properties,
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
	static styles = [...i("select-cascade"), e`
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
		this.childItems = s(this);
	}
	willUpdate(e) {
		e.has("childOptions") && (this.childItems = s(this)), (e.has("childOptions") || e.has("childItems") || e.has("items")) && (this.flat = c(this.data).map((e) => ({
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
		e.key === "Escape" ? (e.preventDefault(), e.stopPropagation(), this.closeToTrigger()) : e.key === "Tab" && (this.close(), this.control?.focus());
	}
	wasOpen = null;
	onBoxClick() {
		let e = this.wasOpen ?? this.expanded;
		this.wasOpen = null, this.isDisabled || (e ? this.closeToTrigger() : this.showPicker());
	}
	renderValue() {
		let e = this.pathLabels;
		return this.value ? n`<span class="value-text">${e.length ? e.join(" / ") : this.value}</span>` : n`<span class="placeholder">${this.placeholder ?? " "}</span>`;
	}
	render() {
		let e = this.showInvalid, t = `${this.key}-popup`, i = this.label ? void 0 : this.forwardedName;
		return n`<div @click=${(e) => e.target.matches?.("label") && this.control?.focus()}
        @focusout=${(e) => this.expanded && this.focusLeft(e) && this.close()}>
      ${this.renderField(n`<div class="${this.boxClass}${this.expanded ? " open" : ""}" part="box">
          <div class="trigger" part="trigger" id="control" role="combobox" tabindex=${this.isDisabled ? "-1" : "0"}
              aria-haspopup="dialog" aria-expanded=${this.expanded ? "true" : "false"} aria-controls=${t}
              aria-labelledby=${r(this.label ? "label value" : void 0)} aria-label=${r(i)}
              aria-describedby=${r(this.descriptionIds())} aria-required=${this.required ? "true" : "false"}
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
      <div popover="auto" part="popup" role="dialog" id=${t} aria-label=${this.label || i || this.i18n.t("options")}
          @toggle=${this.onPopupToggle} @keydown=${this.onPopupKeydown}>
        <bk-listbox-columns part="columns" aria-label=${this.label || i || this.i18n.t("options")} .items=${this.data}
            .value=${this.value} @change=${this.onColumnsChange} @input=${(e) => e.stopPropagation()}></bk-listbox-columns>
      </div>
      <slot></slot>
    </div>`;
	}
};
t("bk-select-cascade", l);
export { l as BkSelectCascade };
