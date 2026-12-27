import { css, html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { ChoiceField, choiceFieldStyles } from "../internal/choice-field.js";
import { define } from "../internal/define.js";
import { emitToggle } from "../internal/events.js";
import { edgeOption } from "../internal/options.js";
import { Typeahead } from "../internal/typeahead.js";
import { collapseRules, visuallyHidden } from "../internal/styles.js";
import "./bk-icon.js";
import "../icons/set/chevron-down.js";
import "#bk/i18n/parts/en/components/bk-select.js";
import "#bk/i18n/parts/de/components/bk-select.js";
import "#bk/i18n/parts/load/components/bk-select.js";
class BkSelect extends ChoiceField {
  static properties = {
    ...ChoiceField.properties,
    collapse: { reflect: true },
    sheet: { reflect: true, useDefault: true },
    selectAll: { type: Boolean, reflect: true, attribute: "select-all" },
    selectAllLabel: { attribute: "select-all-label" },
    fit: { type: Boolean, reflect: true },
    open: { type: Boolean, reflect: true },
    renderValue: { attribute: false }
  };
  typeahead = new Typeahead();
  known;
  rowCache;
  constructor() {
    super();
    this.selectAll = false;
    this.sheet = "auto";
    this.selectAllLabel = "";
    this.fit = false;
    this.open = false;
  }
  willUpdate(changed) {
    if (changed.has("open") && this.open !== this.expanded) {
      if (this.open)
        this.showPicker();
      else
        this.close();
    }
    super.willUpdate(changed);
    this.open = this.expanded;
  }
  popupToggled(open) {
    emitToggle(this, open);
  }
  /**
   * Like a native select, a value that no option has does not count: `value`, the form value and
   * the box are empty. The field stores the value that the app set. When an option with that value
   * is added (options that load later), the option is chosen.
   */
  knownValues(list) {
    if (!list.length)
      return list;
    const opts = this.allOptions;
    if (this.known?.opts !== opts)
      this.known = { opts, values: new Set(opts.map((o) => o.value)) };
    const values = this.known.values;
    return list.every((v) => values.has(v)) ? list : list.filter((v) => values.has(v));
  }
  /** Initial value, restored on form reset (with `multiple`: the first of `defaultValues`). */
  get defaultValue() {
    return this.defaultValues[0] ?? "";
  }
  set defaultValue(v) {
    this.defaultValues = v ? [v] : [];
  }
  /** The options in list order, after the "Select all" row (with `select-all` and `multiple`). */
  get popupSheet() {
    return this.sheet;
  }
  get rows() {
    const opts = this.allOptions;
    const all = this.multiple && this.selectAll;
    const label = this.selectAllLabel || this.i18n.t("selectAll");
    const c = this.rowCache;
    if (c && c.opts === opts && c.all === all && c.label === label)
      return c.rows;
    const rows = all ? [{ value: "", label, all: true }, ...opts] : opts;
    this.rowCache = { opts, all, label, rows };
    return rows;
  }
  /** The selected option (with `multiple`: the first one), if any. */
  get selectedOption() {
    return this.allOptions.find((o) => o.value === this.value);
  }
  /** Index in `rows` of the selected option (-1 if none). */
  rowOfValue() {
    return this.rows.findIndex((o) => !o.all && o.value === this.value);
  }
  /** Index of the selected option (-1 if none), like HTMLSelectElement.selectedIndex. */
  get selectedIndex() {
    return this.allOptions.findIndex((o) => o.value === this.value);
  }
  /** Like a native select: the `selected` option, else the first enabled one (none with a placeholder or `multiple`). */
  initialSelection() {
    const chosen = super.initialSelection();
    if (chosen.length || this.multiple || this.placeholder !== void 0)
      return chosen;
    const first = this.allOptions.find((o) => !o.disabled);
    return first ? [first.value] : [];
  }
  static styles = [...choiceFieldStyles("select"), css`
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
  `, collapseRules((host) => `${host} .value-text, ${host} .placeholder { ${visuallyHidden} } ${host} .value { flex: none; }`)];
  get control() {
    return this.renderRoot?.querySelector(".trigger") ?? null;
  }
  /** Opens the list. */
  showPicker() {
    if (this.isDisabled || this.expanded)
      return;
    const rows = this.rows;
    const idx = this.rowOfValue();
    this.activeIndex = idx >= 0 ? idx : edgeOption(rows, 1);
    this.expanded = true;
  }
  /** Single: sets the value of row `i`; `multiple`: toggles it. */
  choose(i) {
    const o = this.rows[i];
    if (!o || o.disabled)
      return;
    if (o.all)
      this.toggleAll();
    else if (this.multiple)
      this.toggleValue(o.value);
    else
      this.commit([o.value]);
  }
  pickRow(i) {
    this.choose(i);
    if (!this.multiple)
      this.close();
  }
  /** Typeahead: repeated first letters cycle, longer strings match prefixes. */
  findTyped(char) {
    const opts = this.rows;
    const start = this.expanded ? this.activeIndex : this.rowOfValue();
    return this.typeahead.find(char, opts.map((o) => o.label), start, (i) => !opts[i].disabled);
  }
  onKeydown(e) {
    if (this.isDisabled)
      return;
    const k = e.key;
    if (!this.expanded) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(k)) {
        e.preventDefault();
        this.showPicker();
      } else if (k === "Home" || k === "End") {
        e.preventDefault();
        this.showPicker();
        this.activeIndex = edgeOption(this.rows, k === "Home" ? 1 : -1);
      } else if (Typeahead.accepts(e)) {
        e.preventDefault();
        const i = this.findTyped(k);
        this.showPicker();
        if (i >= 0)
          this.activeIndex = i;
      }
      return;
    }
    if (k === "ArrowUp" && e.altKey) {
      e.preventDefault();
      if (!this.multiple)
        this.choose(this.activeIndex);
      this.close();
      return;
    }
    if (this.listKey(e, true) || k === "Escape" && this.escape(e))
      return;
    switch (k) {
      case "Enter":
      case " ":
        e.preventDefault();
        if (k === " " && this.typeahead.active)
          this.activeIndex = Math.max(this.findTyped(" "), this.activeIndex);
        else
          this.pickRow(this.activeIndex);
        break;
      case "Tab":
        if (!this.multiple)
          this.choose(this.activeIndex);
        this.close();
        break;
      default:
        if (Typeahead.accepts(e)) {
          const i = this.findTyped(k);
          if (i >= 0)
            this.activeIndex = i;
        }
    }
  }
  onBoxClick() {
    if (this.isDisabled)
      return;
    this.expanded ? this.close() : this.showPicker();
  }
  renderBoxValue() {
    if (!this.fit)
      return this.renderShown();
    const own = this.multiple ? void 0 : this.renderValue;
    const option = (o) => html`<span class="sizer" aria-hidden="true">${o.icon ? html`<bk-icon class="lead" name=${o.icon}></bk-icon>` : nothing}<span>${own ? own(o) : o.label}</span></span>`;
    return html`<span class="fit"><span class="shown">${this.renderShown()}</span>${this.allOptions.map(option)}${this.placeholder ? html`<span class="sizer" aria-hidden="true">${this.placeholder}</span>` : nothing}</span>`;
  }
  renderShown() {
    if (this.multiple && this.selection.length) {
      const list = new Intl.ListFormat(this.i18n.locale, { type: "unit", style: "short" });
      const chosen = this.selection.map((v) => this.allOptions.find((o) => o.value === v));
      const labels = this.selection.map((v) => this.labelOf(v));
      if (!chosen.some((o) => o?.icon))
        return html`<span class="value-text">${list.format(labels)}</span>`;
      let at = 0;
      return html`<span class="value-text">${list.formatToParts(labels).map((part) => {
        if (part.type !== "element")
          return part.value;
        const icon = chosen[at++]?.icon;
        return html`${icon ? html`<bk-icon class="lead in-list" name=${icon}></bk-icon>` : nothing}${part.value}`;
      })}</span>`;
    }
    const sel = this.multiple ? void 0 : this.selectedOption;
    return sel ? html`${sel.icon ? html`<bk-icon class="lead" name=${sel.icon}></bk-icon>` : nothing}<span class="value-text">${this.renderValue ? this.renderValue(sel) : sel.label}</span>` : html`<span class="placeholder">${this.placeholder ?? " "}</span>`;
  }
  render() {
    const invalid = this.showInvalid;
    const listId = `${this.key}-list`;
    const name = this.label ? void 0 : this.forwardedName;
    return html`<div class="field-root" @click=${(e) => e.target.matches?.("label") && this.control?.focus()}
        @focusout=${(e) => this.expanded && this.focusLeft(e) && this.close()}>
      ${this.renderField(html`<div class="${this.boxClass}${this.expanded ? " open" : ""}" part="box">
          <div class="trigger" part="trigger" id="control" role="combobox" tabindex=${this.isDisabled ? "-1" : "0"}
              aria-haspopup="listbox" aria-expanded=${this.expanded ? "true" : "false"} aria-controls=${listId}
              aria-activedescendant=${ifDefined(this.activeId)}
              aria-labelledby=${ifDefined(this.label ? "label value" : void 0)} aria-label=${ifDefined(name)}
              aria-describedby=${ifDefined(this.descriptionIds())} aria-required=${this.required ? "true" : "false"}
              aria-invalid=${invalid ? "true" : "false"} aria-disabled=${this.isDisabled ? "true" : "false"}
              title=${ifDefined(this.collapse != null ? this.selectedOption?.label : void 0)}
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
      <div popover="auto" part="listbox" role="listbox" id=${listId} tabindex="-1" aria-label=${this.label || name || this.i18n.t("options")}
          aria-multiselectable=${this.multiple ? "true" : nothing}
          @toggle=${this.onPopupToggle} @mousedown=${(e) => e.preventDefault()}>
        ${this.renderRows()}
      </div>
      <slot></slot>
    </div>`;
  }
}
define("bk-select", BkSelect);
export {
  BkSelect
};
//# sourceMappingURL=bk-select.js.map
