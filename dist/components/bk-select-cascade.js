import { css, html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { ChoiceField, choiceFieldStyles } from "../internal/choice-field.js";
import { define } from "../internal/define.js";
import { readColumnItems, pathOf } from "./bk-listbox-columns.js";
import "./bk-icon.js";
import "./bk-listbox-columns.js";
import "./bk-listbox-item.js";
import { lightDom } from "../internal/server.js";
import "../icons/set/chevron-down.js";
import "#bk/i18n/parts/en/components/bk-select-cascade.js";
import "#bk/i18n/parts/de/components/bk-select-cascade.js";
import "#bk/i18n/parts/load/components/bk-select-cascade.js";
const leaves = (items) => items.flatMap((i) => i.children?.length ? leaves(i.children) : [i]);
class BkSelectCascade extends ChoiceField {
  static properties = {
    ...ChoiceField.properties,
    items: { attribute: false },
    childItems: { state: true }
  };
  flat = [];
  constructor() {
    super();
    this.items = [];
    this.childItems = [];
    this.multiple = false;
  }
  get defaultValue() {
    return this.defaultValues[0] ?? "";
  }
  set defaultValue(v) {
    this.defaultValues = v ? [v] : [];
  }
  /** The data: the children, else `items`. */
  get data() {
    return this.childItems.length ? this.childItems : this.items;
  }
  /** The leaves as options, in order. */
  get allOptions() {
    return this.flat;
  }
  /** The values from the top level down to the chosen leaf. */
  get path() {
    return this.value ? pathOf(this.data, this.value) : [];
  }
  /** The labels from the top level down to the chosen leaf. */
  get pathLabels() {
    const out = [];
    let list = this.data;
    for (const v of this.path) {
      const it = list.find((i) => i.value === v);
      if (!it)
        break;
      out.push(it.label);
      list = it.children ?? [];
    }
    return out;
  }
  get rows() {
    return [];
  }
  pickRow() {
  }
  initialSelection() {
    const sel = this.querySelector("bk-listbox-item[selected]");
    return sel ? [sel.getAttribute("value") ?? sel.getAttribute("label") ?? ""] : [];
  }
  static styles = [...choiceFieldStyles("select-cascade"), css`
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
    super.connectedCallback();
    this.readData();
  }
  readData() {
    this.childItems = readColumnItems(lightDom(this));
  }
  willUpdate(changed) {
    if (changed.has("childOptions"))
      this.childItems = readColumnItems(lightDom(this));
    if (changed.has("childOptions") || changed.has("childItems") || changed.has("items")) {
      this.flat = leaves(this.data).map((l) => ({ value: l.value, label: l.label, disabled: l.disabled, icon: l.icon }));
    }
    super.willUpdate(changed);
  }
  updated(changed) {
    super.updated(changed);
    if (changed.has("expanded") && this.expanded) {
      const cols = this.columns;
      if (cols) {
        cols.value = this.value;
        cols.showPath();
        cols.focus();
      }
    }
  }
  /** Opens the popup. */
  showPicker() {
    if (this.isDisabled || this.expanded)
      return;
    this.expanded = true;
  }
  closeToTrigger() {
    this.close();
    this.control?.focus();
  }
  onColumnsChange(e) {
    e.stopPropagation();
    this.commit([e.target.value]);
    this.closeToTrigger();
  }
  onKeydown(e) {
    if (this.isDisabled || this.expanded)
      return;
    if (["ArrowDown", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      this.showPicker();
    }
  }
  onPopupKeydown(e) {
    if (e.key === "Escape") {
      if (e.defaultPrevented)
        return;
      e.preventDefault();
      this.closeToTrigger();
    } else if (e.key === "Tab") {
      this.close();
      this.control?.focus();
    }
  }
  wasOpen = null;
  onBoxClick() {
    const was = this.wasOpen ?? this.expanded;
    this.wasOpen = null;
    if (this.isDisabled)
      return;
    was ? this.closeToTrigger() : this.showPicker();
  }
  renderValue() {
    const labels = this.pathLabels;
    if (!this.value)
      return html`<span class="placeholder">${this.placeholder ?? " "}</span>`;
    return html`<span class="value-text">${labels.length ? labels.join(" / ") : this.value}</span>`;
  }
  render() {
    const invalid = this.showInvalid;
    const popupId = `${this.key}-popup`;
    const name = this.label ? void 0 : this.forwardedName;
    return html`<div class="field-root" @click=${(e) => e.target.matches?.("label") && this.control?.focus()}
        @focusout=${(e) => this.expanded && this.focusLeft(e) && this.close()}>
      ${this.renderField(html`<div class="${this.boxClass}${this.expanded ? " open" : ""}" part="box">
          <div class="trigger" part="trigger" id="control" role="combobox" tabindex=${this.isDisabled ? "-1" : "0"}
              aria-haspopup="dialog" aria-expanded=${this.expanded ? "true" : "false"} aria-controls=${popupId}
              aria-labelledby=${ifDefined(this.label ? "label value" : void 0)} aria-label=${ifDefined(name)}
              aria-describedby=${ifDefined(this.descriptionIds())} aria-required=${this.required ? "true" : "false"}
              aria-invalid=${invalid ? "true" : "false"} aria-disabled=${this.isDisabled ? "true" : "false"}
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
      <div popover="auto" part="popup" role="dialog" id=${popupId} aria-label=${this.label || name || this.i18n.t("options")}
          @toggle=${this.onPopupToggle} @keydown=${this.onPopupKeydown}>
        <bk-listbox-columns part="columns" aria-label=${this.label || name || this.i18n.t("options")} .items=${this.data}
            .value=${this.value} @change=${this.onColumnsChange} @input=${(e) => e.stopPropagation()}></bk-listbox-columns>
      </div>
      <slot></slot>
    </div>`;
  }
}
define("bk-select-cascade", BkSelectCascade);
export {
  BkSelectCascade
};
//# sourceMappingURL=bk-select-cascade.js.map
