import { css, html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { LocalizeController } from "../i18n.js";
import { dataChanged } from "../internal/same-data.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { describedBy, fieldTemplate } from "../internal/field.js";
import { FormControl } from "../internal/form-control.js";
import { matchesText, readOptions } from "../internal/options.js";
import { base, fieldStyles, srOnly } from "../internal/styles.js";
import "./bk-button.js";
import "./bk-input-text.js";
import "./bk-listbox.js";
import { mutationObserver } from "../internal/server.js";
import "../icons/set/arrow-down.js";
import "../icons/set/arrow-up.js";
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "../icons/set/keyboard-double-arrow-left.js";
import "../icons/set/keyboard-double-arrow-right.js";
import "#bk/i18n/parts/en/components/bk-listbox-transfer.js";
import "#bk/i18n/parts/de/components/bk-listbox-transfer.js";
class BkListboxTransfer extends FormControl {
  static properties = {
    ...FormControl.properties,
    optional: { type: Boolean, reflect: true },
    values: { attribute: false, noAccessor: true },
    options: { attribute: false, hasChanged: dataChanged },
    label: {},
    hint: {},
    error: {},
    size: { reflect: true, useDefault: true },
    reorder: { type: Boolean, reflect: true },
    filter: { type: Boolean, reflect: true },
    availableLabel: { attribute: "available-label" },
    chosenLabel: { attribute: "chosen-label" },
    childOptions: { state: true, hasChanged: dataChanged },
    queries: { state: true },
    marked: { state: true, hasChanged: dataChanged },
    announcement: { state: true }
  };
  /** Initial values, restored on form reset. */
  defaultValues = [];
  chosen = [];
  observer = mutationObserver(() => this.childOptions = readOptions(this));
  i18n = new LocalizeController(this);
  constructor() {
    super();
    this.options = [];
    this.label = "";
    this.hint = "";
    this.error = "";
    this.optional = false;
    this.size = "md";
    this.reorder = false;
    this.filter = false;
    this.availableLabel = "";
    this.chosenLabel = "";
    this.childOptions = [];
    this.queries = { available: "", chosen: "" };
    this.marked = { available: 0, chosen: 0 };
    this.announcement = "";
  }
  /** All options, from children if present, else from the `options` property. */
  get allOptions() {
    return this.childOptions.length ? this.childOptions : this.options;
  }
  /** The chosen values: in the order of the chosen list (the user's order with `reorder`, else the option order). */
  get values() {
    if (this.reorder)
      return [...this.chosen];
    const set = new Set(this.chosen);
    return this.allOptions.filter((o) => set.has(o.value)).map((o) => o.value);
  }
  set values(v) {
    const old = this.values;
    this.chosen = [...new Set((v ?? []).map(String))];
    this.requestUpdate("values", old);
  }
  connectedCallback() {
    super.connectedCallback();
    this.childOptions = readOptions(this);
    if (!this.chosen.length) {
      this.chosen = [...this.querySelectorAll("option")].filter((o) => o.hasAttribute("selected")).map((o) => o.value);
    }
    if (!this.defaultValues.length)
      this.defaultValues = [...this.chosen];
    this.observer.observe(this, { childList: true, subtree: true, attributes: true, characterData: true });
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
  }
  static styles = [base, fieldStyles, srOnly, css`
    :host { display: block; }
    slot:not([name]) { display: none; }
    .transfer {
      display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: stretch;
      gap: var(--bk-listbox-transfer-gap, var(--bk-space-3));
    }
    .pane {
      display: flex; flex-direction: column; gap: var(--bk-space-1); min-width: 0; padding: var(--bk-listbox-transfer-pane-padding, var(--bk-space-1-5));
      background: var(--bk-field-bg, var(--bk-field-surface)); color: var(--bk-field-fg, var(--bk-text));
      border: var(--bk-field-border-width, var(--bk-border-width)) solid var(--bk-field-border, var(--bk-line-strong));
      border-radius: var(--bk-field-radius, var(--bk-radius-control, var(--bk-radius-md)));
    }
    .pane.has-error { border-color: var(--bk-danger-solid); }
    bk-listbox { --bk-listbox-max-height: var(--bk-listbox-transfer-list-height, var(--bk-popup-height-sm)); }
    .actions, .order { display: flex; flex-direction: column; justify-content: center; gap: var(--bk-space-1); }
    .order { flex-direction: row; justify-content: flex-end; }
    :host(:dir(rtl)) .actions bk-button { scale: -1 1; }
    :host([disabled]) .transfer { opacity: var(--bk-disabled-opacity); }
    @container (max-width: 480px) {
      .transfer { grid-template-columns: minmax(0, 1fr); }
      .actions { flex-direction: row; justify-content: center; }
      .actions bk-button { rotate: 90deg; }
      :host(:dir(rtl)) .actions bk-button { rotate: -90deg; }
    }
  `];
  get control() {
    return this.renderRoot?.querySelector("bk-listbox") ?? null;
  }
  formValue() {
    if (!this.name || !this.chosen.length)
      return null;
    const data = new FormData();
    for (const v of this.values)
      data.append(this.name, v);
    return data;
  }
  formState() {
    return JSON.stringify(this.values);
  }
  resetValue() {
    this.values = [...this.defaultValues];
  }
  restoreValue(state) {
    try {
      const list = JSON.parse(state);
      if (Array.isArray(list))
        this.values = list;
    } catch {
    }
  }
  computeValidity() {
    return this.required && !this.chosen.length ? { flags: { valueMissing: true }, message: this.i18n.t("selectRequired") } : { flags: {}, message: "" };
  }
  focus(options) {
    this.control?.focus(options);
  }
  /* ---------- the two lists ---------- */
  paneLabel(pane) {
    return pane === "available" ? this.availableLabel || this.i18n.t("transferAvailable") : this.chosenLabel || this.i18n.t("transferChosen");
  }
  /** The options of a list that the filter shows: the chosen ones in their order, the others in option order. */
  shown(pane) {
    const all = this.allOptions;
    const set = new Set(this.chosen);
    const list = pane === "chosen" ? this.values.map((v) => all.find((o) => o.value === v) ?? { value: v, label: v }) : all.filter((o) => !set.has(o.value));
    const q = this.queries[pane].trim();
    return q ? list.filter((o) => matchesText(o.label, q, this.i18n.locale)) : list;
  }
  listOf(pane) {
    return this.renderRoot?.querySelector(`bk-listbox[data-pane="${pane}"]`) ?? null;
  }
  /** The values selected in a list, only those it shows. */
  selectedIn(pane) {
    const shown = new Set(this.shown(pane).map((o) => o.value));
    return (this.listOf(pane)?.values ?? []).filter((v) => shown.has(v));
  }
  /** The row that has the active descendant in a list. */
  activeIn(pane) {
    return this.listOf(pane)?.activeValue;
  }
  /** What a key or a double click acts on: the selection when the row is in it, else the row. */
  targetsFor(pane, row) {
    const selected = this.selectedIn(pane);
    if (row === void 0)
      return selected;
    return selected.includes(row) ? selected : [row];
  }
  syncMarked() {
    this.marked = { available: this.selectedIn("available").length, chosen: this.selectedIn("chosen").length };
  }
  /** Clears the selection of a list (the rows moved to the other list). */
  clearSelection(pane) {
    const list = this.listOf(pane);
    if (list)
      list.values = [];
  }
  changed() {
    emit(this, "input");
    emit(this, "change");
  }
  labelOf(v) {
    return this.allOptions.find((o) => o.value === v)?.label ?? v;
  }
  announceMove(values, to) {
    this.announcement = this.i18n.t("transferMoved", { count: values.length, label: this.labelOf(values[0]), list: this.paneLabel(to) });
  }
  /** Adds values to the chosen list (at the end), or removes them. */
  move(values, to) {
    const movable = values.filter((v) => !this.allOptions.find((o) => o.value === v)?.disabled);
    if (!movable.length || this.isDisabled)
      return;
    if (to === "chosen")
      this.values = [...this.values, ...movable.filter((v) => !this.chosen.includes(v))];
    else {
      const drop = new Set(movable);
      this.values = this.values.filter((v) => !drop.has(v));
    }
    this.clearSelection(to === "chosen" ? "available" : "chosen");
    this.announceMove(movable, to);
    this.changed();
    this.syncMarked();
  }
  /** Moves the rows one place up or down in the chosen list (`reorder`). */
  shift(values, dir) {
    if (!this.reorder || !values.length || this.isDisabled)
      return;
    const list = [...this.chosen];
    const set = new Set(values);
    const order = dir === -1 ? list.keys() : [...list.keys()].reverse();
    let moved = false;
    for (const i of order) {
      const j = i + dir;
      if (!set.has(list[i]) || j < 0 || j >= list.length || set.has(list[j]))
        continue;
      [list[i], list[j]] = [list[j], list[i]];
      moved = true;
    }
    if (!moved)
      return;
    this.values = list;
    this.announcement = this.i18n.t("transferReordered", { label: this.labelOf(values[0]), position: list.indexOf(values[0]) + 1, count: list.length });
    this.changed();
  }
  onKeydown(e, pane) {
    if (e.target instanceof HTMLInputElement)
      return;
    if (e.key === "Enter") {
      e.preventDefault();
      e.stopPropagation();
      this.move(this.targetsFor(pane, this.activeIn(pane)), pane === "available" ? "chosen" : "available");
    } else if (pane === "chosen" && this.reorder && e.altKey && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
      e.preventDefault();
      e.stopPropagation();
      this.shift(this.targetsFor(pane, this.activeIn(pane)), e.key === "ArrowUp" ? -1 : 1);
    }
  }
  onDblClick(e, pane) {
    const row = e.composedPath().find((n) => n instanceof HTMLElement && n.getAttribute("role") === "option");
    const i = row ? Number(/-opt-(\d+)$/.exec(row.id)?.[1]) : NaN;
    const value = this.shown(pane)[i]?.value;
    if (value !== void 0)
      this.move(this.targetsFor(pane, value), pane === "available" ? "chosen" : "available");
  }
  setQuery(pane, q) {
    this.queries = { ...this.queries, [pane]: q };
  }
  updated(changed) {
    super.updated(changed);
    if (changed.has("queries") || changed.has("childOptions"))
      this.syncMarked();
  }
  /* ---------- rendering ---------- */
  renderPane(pane) {
    const shown = this.shown(pane);
    const total = pane === "chosen" ? this.chosen.length : this.allOptions.length - this.chosen.length;
    const count = new Intl.NumberFormat(this.i18n.locale).format(this.queries[pane].trim() ? shown.length : total);
    const title = `${this.paneLabel(pane)} (${count})`;
    return html`<div class="pane ${this.invalid || this.error ? "has-error" : ""}" part=${pane} @keydown=${(e) => this.onKeydown(e, pane)} @dblclick=${(e) => this.onDblClick(e, pane)}>
      ${this.filter ? html`<bk-input-text part="filter" type="search" size="sm" clearable .value=${this.queries[pane]}
          placeholder=${this.i18n.t("listSearchPlaceholder")} aria-label=${`${this.i18n.t("listSearchLabel")}: ${this.paneLabel(pane)}`}
          @input=${(e) => {
      e.stopPropagation();
      this.setQuery(pane, e.target.value);
    }}
          @change=${(e) => e.stopPropagation()}></bk-input-text>` : nothing}
      <bk-listbox part="list" id=${ifDefined(pane === "available" ? "available" : void 0)} data-pane=${pane} multiple label=${title} size=${this.size} .options=${shown}
          ?disabled=${this.isDisabled} @input=${(e) => e.stopPropagation()}
          @change=${(e) => {
      e.stopPropagation();
      this.syncMarked();
    }}></bk-listbox>
      ${pane === "chosen" && this.reorder ? html`<div class="order" part="order">
        <bk-button size="sm" variant="ghost" icon="arrow-up" label=${this.i18n.t("transferMoveUp")} ?disabled=${this.isDisabled || !this.marked.chosen}
          @click=${() => this.shift(this.selectedIn("chosen"), -1)}></bk-button>
        <bk-button size="sm" variant="ghost" icon="arrow-down" label=${this.i18n.t("transferMoveDown")} ?disabled=${this.isDisabled || !this.marked.chosen}
          @click=${() => this.shift(this.selectedIn("chosen"), 1)}></bk-button>
      </div>` : nothing}
    </div>`;
  }
  render() {
    const error = this.error || this.validationText;
    const desc = describedBy(this.fieldHint(this.hint), error);
    const enabledAvailable = this.shown("available").some((o) => !o.disabled);
    const enabledChosen = this.shown("chosen").some((o) => !o.disabled);
    const off = this.isDisabled;
    return html`<div role="group" aria-labelledby=${ifDefined(this.label ? "label" : void 0)} aria-label=${ifDefined(this.label ? void 0 : this.forwardedName)}
        aria-describedby=${ifDefined(desc)} aria-invalid=${this.invalid || this.error ? "true" : nothing}>
      ${fieldTemplate({
      label: this.label,
      hint: this.fieldHint(this.hint),
      error,
      required: this.required,
      requiredText: this.requiredText,
      optional: this.optional,
      optionalText: this.optionalText,
      labelFor: "available",
      control: html`<div class="transfer">
          ${this.renderPane("available")}
          <div class="actions" part="actions">
            <bk-button variant="outline" icon="chevron-right" label=${this.i18n.t("transferAdd")} ?disabled=${off || !this.marked.available} @click=${() => this.move(this.selectedIn("available"), "chosen")}></bk-button>
            <bk-button variant="outline" icon="keyboard-double-arrow-right" label=${this.i18n.t("transferAddAll")} ?disabled=${off || !enabledAvailable} @click=${() => this.move(this.shown("available").filter((o) => !o.disabled).map((o) => o.value), "chosen")}></bk-button>
            <bk-button variant="outline" icon="chevron-left" label=${this.i18n.t("transferRemove")} ?disabled=${off || !this.marked.chosen} @click=${() => this.move(this.selectedIn("chosen"), "available")}></bk-button>
            <bk-button variant="outline" icon="keyboard-double-arrow-left" label=${this.i18n.t("transferRemoveAll")} ?disabled=${off || !enabledChosen} @click=${() => this.move(this.shown("chosen").filter((o) => !o.disabled).map((o) => o.value), "available")}></bk-button>
          </div>
          ${this.renderPane("chosen")}
        </div>`
    })}
      <div class="sr-only" role="status" aria-live="polite">${this.announcement}</div>
      <slot></slot>
    </div>`;
  }
}
define("bk-listbox-transfer", BkListboxTransfer);
export {
  BkListboxTransfer
};
//# sourceMappingURL=bk-listbox-transfer.js.map
