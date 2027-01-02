import { css, html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { dataChanged, sameData } from "../internal/same-data.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { emit } from "../internal/events.js";
import { describedBy, fieldTemplate } from "../internal/field.js";
import { FormControl } from "../internal/form-control.js";
import { edgeOption, optionRows, optionStyles, readOptions, renderListEnd, renderOptions, rowOfOption, stepOption } from "../internal/options.js";
import { base, fieldStyles, containScroll } from "../internal/styles.js";
import { Typeahead } from "../internal/typeahead.js";
import { LoadMoreController, VirtualController } from "../internal/virtual.js";
import "./bk-icon.js";
import { revealInside, revealSoon } from "../internal/scroll.js";
import { mutationObserver } from "../internal/server.js";
import "#bk/i18n/parts/en/components/bk-listbox.js";
import "#bk/i18n/parts/de/components/bk-listbox.js";
import { edgeOption as edgeOption2, optionStyles as optionStyles2, readOptions as readOptions2, renderOptions as renderOptions2, stepOption as stepOption2 } from "../internal/options.js";
let uid = 0;
class BkListbox extends FormControl {
  static properties = {
    ...FormControl.properties,
    optional: { type: Boolean, reflect: true },
    value: { noAccessor: true },
    values: { attribute: false, noAccessor: true },
    multiple: { type: Boolean, reflect: true },
    options: { attribute: false, hasChanged: dataChanged },
    label: {},
    hint: {},
    error: {},
    size: { reflect: true, useDefault: true },
    selectAll: { type: Boolean, reflect: true, attribute: "select-all" },
    selectAllLabel: { attribute: "select-all-label" },
    loading: { type: Boolean, reflect: true },
    renderOption: { attribute: false },
    childOptions: { state: true, hasChanged: dataChanged },
    activeIndex: { state: true },
    hasFocus: { state: true }
  };
  /** Initial selection, restored on form reset. */
  defaultValues = [];
  selection = [];
  /** Where Shift ranges start: the option toggled last. */
  anchor = -1;
  key = `bk-listbox-${++uid}`;
  observer = mutationObserver(() => this.childOptions = readOptions(this));
  typeahead = new Typeahead();
  i18n = new LocalizeController(this);
  virtual = new VirtualController(this, {
    scroller: () => this.control,
    track: () => this.renderRoot?.querySelector(".vtrack") ?? null,
    rowHeight: "var(--_bk-options-vrow)",
    gap: "var(--_bk-options-gap)"
  });
  /** The rows of a virtual list (`optionRows`), set in `willUpdate`. */
  layout = [];
  rowCache;
  chosenCache;
  constructor() {
    super();
    new LoadMoreController(this, {
      sentinel: () => this.renderRoot?.querySelector(".sentinel") ?? null,
      loading: () => this.loading,
      count: () => this.allOptions.length
    });
    this.optional = false;
    this.multiple = false;
    this.options = [];
    this.label = "";
    this.hint = "";
    this.error = "";
    this.size = "md";
    this.selectAll = false;
    this.selectAllLabel = "";
    this.loading = false;
    this.childOptions = [];
    this.activeIndex = -1;
    this.hasFocus = false;
  }
  /** The selected value (the first one with `multiple`), or "". */
  get value() {
    return this.selection[0] ?? "";
  }
  set value(v) {
    const old = this.value;
    this.selection = v === void 0 || v === null || v === "" ? [] : [String(v)];
    this.requestUpdate("value", old);
  }
  /** All selected values, in option order. */
  get values() {
    const order = /* @__PURE__ */ new Map();
    this.allOptions.forEach((o, i) => order.has(o.value) || order.set(o.value, i));
    const at = (v) => order.get(v) ?? Number.MAX_SAFE_INTEGER;
    return [...this.selection].sort((a, b) => at(a) - at(b));
  }
  set values(v) {
    const old = this.values;
    const list = [...new Set((v ?? []).map(String))];
    const next = this.multiple ? list : list.slice(0, 1);
    if (this.hasUpdated && sameData(next, this.selection))
      return;
    this.selection = next;
    this.requestUpdate("values", old);
  }
  /** The `value` of the option that has the active descendant (the highlighted row while the list has focus), else `undefined`. Read-only. */
  get activeValue() {
    const row = this.hasFocus && this.activeIndex >= 0 ? this.rows[this.activeIndex] : void 0;
    return row && !row.all ? row.value : void 0;
  }
  /** All options, from children if present, else from the `options` property. */
  get allOptions() {
    return this.childOptions.length ? this.childOptions : this.options;
  }
  /** Index of the (first) selected option, -1 if none. */
  get selectedIndex() {
    const chosen = this.chosen;
    return this.allOptions.findIndex((o) => chosen.has(o.value));
  }
  /** The rows in list order: the "Select all" row (with `select-all` and `multiple`), then the options. */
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
  /** The selected values as a set (for the rows of long lists). */
  get chosen() {
    if (this.chosenCache?.from !== this.selection)
      this.chosenCache = { from: this.selection, set: new Set(this.selection) };
    return this.chosenCache.set;
  }
  /** All, some or none of the enabled options are selected (the check of "Select all"). */
  get allState() {
    const chosen = this.chosen;
    let some = false, every = true;
    for (const o of this.allOptions) {
      if (o.disabled)
        continue;
      if (chosen.has(o.value))
        some = true;
      else
        every = false;
    }
    return some && every ? "true" : some ? "mixed" : "false";
  }
  connectedCallback() {
    super.connectedCallback();
    this.childOptions = readOptions(this);
    if (!this.selection.length) {
      const chosen = [...this.querySelectorAll("option")].filter((o) => o.hasAttribute("selected")).map((o) => o.value);
      if (chosen.length)
        this.selection = this.multiple ? chosen : chosen.slice(0, 1);
    }
    if (!this.defaultValues.length)
      this.defaultValues = [...this.selection];
    this.observer.observe(this, { childList: true, subtree: true, attributes: true, characterData: true });
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
  }
  static styles = [base, fieldStyles, optionStyles, containScroll(".listbox"), css`
    :host {
      display: block;
      --_bk-opt-height: var(--bk-listbox-option-height, var(--bk-row-height));
      --_bk-opt-pad-block: var(--bk-listbox-row-pad, var(--bk-row-pad));
      --_bk-opt-font: var(--bk-listbox-option-font-size, var(--bk-type-body));
      --_bk-opt-hover: var(--bk-listbox-option-hover-bg, var(--bk-hover));
      --_bk-opt-active: var(--bk-listbox-option-hover-bg, var(--bk-hover));
      --_bk-opt-pressed: var(--bk-listbox-option-pressed-bg, var(--bk-pressed));
      --_bk-opt-selected-fg: var(--bk-listbox-option-selected-fg, var(--bk-accent-text));
      --_bk-opt-selected-bg: var(--bk-listbox-option-selected-bg, var(--bk-selected));
      --_bk-options-gap: var(--bk-listbox-option-spacing, var(--bk-row-spacing));
      --_bk-loadmore-distance: var(--bk-listbox-loadmore-distance);
    }
    /* A size wins over the default height. */
    :host([size="sm"]) { --_bk-opt-height: var(--bk-listbox-option-height, var(--bk-control-sm)); --_bk-opt-font: var(--bk-listbox-option-font-size, var(--bk-type-small)); }
    :host([size="lg"]) { --_bk-opt-height: var(--bk-listbox-option-height, var(--bk-control-lg)); --_bk-opt-font: var(--bk-listbox-option-font-size, var(--bk-type-lead)); }
    slot:not([name]) { display: none; }
    .listbox {
      display: grid; gap: var(--bk-listbox-option-spacing, var(--bk-row-spacing)); max-height: var(--bk-listbox-max-height, none); overflow: auto;
      border-radius: var(--bk-listbox-option-radius, var(--bk-row-radius)); color: var(--bk-text);
    }
    /* The list has no box: label, hint and error line up with the option content, not the row edge. */
    .field > .label-row, .field > .hint, .field > .error { padding-inline: var(--bk-listbox-option-padding-inline, var(--bk-row-pad-inline)); }
    .listbox.virtual { max-height: var(--bk-listbox-max-height, var(--bk-popup-height-md)); }
    .listbox:focus { outline: none; }
    /* Keyboard focus: the ring sits on the highlighted option (inset, the list can scroll), or on the list while none is. */
    .listbox:focus-visible .active { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .listbox:focus-visible:not(.has-active) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    :host([disabled]) .listbox { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    :host([disabled]) [role="option"] { pointer-events: none; }
    @media (forced-colors: active) { .listbox:focus-visible .active { outline: 2px solid Highlight; } }
  `];
  get control() {
    return this.renderRoot?.querySelector(".listbox") ?? null;
  }
  formValue() {
    if (!this.multiple)
      return this.value || null;
    if (!this.name || !this.selection.length)
      return null;
    const data = new FormData();
    for (const v of this.values)
      data.append(this.name, v);
    return data;
  }
  resetValue() {
    this.selection = this.multiple ? [...this.defaultValues] : this.defaultValues.slice(0, 1);
    this.requestUpdate();
  }
  restoreValue(state) {
    this.value = state;
  }
  computeValidity() {
    return this.required && !this.selection.length ? { flags: { valueMissing: true }, message: this.i18n.t("selectRequired") } : { flags: {}, message: "" };
  }
  focus(options) {
    this.control?.focus(options);
  }
  blur() {
    this.control?.blur();
  }
  willUpdate(changed) {
    super.willUpdate(changed);
    const rows = this.rows;
    this.layout = rows.length > 100 ? optionRows(rows) : [];
    this.virtual.setCount(this.layout.length || rows.length);
    if (changed.has("activeIndex") || changed.has("hasFocus"))
      this.virtual.reveal(this.layout.length ? rowOfOption(this.layout, this.activeIndex) : this.activeIndex);
  }
  updated(changed) {
    super.updated(changed);
    if ((changed.has("activeIndex") || changed.has("hasFocus")) && this.activeIndex >= 0 && this.hasFocus) {
      const row = () => this.renderRoot.querySelector(`#${this.key}-opt-${this.activeIndex}`);
      if (this.virtual.active)
        revealInside(row(), this);
      else
        revealSoon(this, row);
    }
  }
  /* ---------- selection ---------- */
  isSelected = (o) => this.chosen.has(o.value);
  /** The content of a label: the app's `renderOption`, or none (the label text). */
  get optionLabel() {
    const own = this.renderOption;
    return own ? (o) => own(o, o.label) : void 0;
  }
  commit(next) {
    const before = this.values.join("\0");
    this.selection = next;
    this.requestUpdate();
    if (this.values.join("\0") === before)
      return;
    emit(this, "input");
    emit(this, "change");
  }
  choose(i) {
    const o = this.rows[i];
    if (!o || o.disabled || o.all)
      return;
    this.anchor = i;
    this.commit([o.value]);
  }
  toggle(i) {
    const o = this.rows[i];
    if (!o || o.disabled)
      return;
    if (o.all) {
      this.toggleAll();
      return;
    }
    this.anchor = i;
    this.commit(this.chosen.has(o.value) ? this.selection.filter((v) => v !== o.value) : [...this.selection, o.value]);
  }
  /** Selects all enabled options, or none when all are selected. Disabled options do not change. */
  toggleAll() {
    const enabled = this.allOptions.filter((o) => !o.disabled).map((o) => o.value);
    if (this.allState === "true") {
      const drop = new Set(enabled);
      this.commit(this.selection.filter((v) => !drop.has(v)));
    } else
      this.commit([.../* @__PURE__ */ new Set([...this.selection, ...enabled])]);
  }
  /** Selects the enabled options between the anchor and `to`; With `add`, the current selection stays. */
  selectRange(to, add) {
    const rows = this.rows;
    const from = this.anchor >= 0 ? this.anchor : to;
    const [a, b] = from < to ? [from, to] : [to, from];
    const range = rows.slice(a, b + 1).filter((o) => !o.disabled && !o.all).map((o) => o.value);
    this.commit(add ? [.../* @__PURE__ */ new Set([...this.selection, ...range])] : range);
  }
  pick = (i, e) => {
    if (this.isDisabled || this.rows[i]?.disabled)
      return;
    this.activeIndex = i;
    if (!this.multiple)
      this.choose(i);
    else if (e.shiftKey && !this.rows[i]?.all)
      this.selectRange(i, e.ctrlKey || e.metaKey);
    else
      this.toggle(i);
  };
  /* ---------- keyboard ---------- */
  onFocus() {
    this.hasFocus = true;
    const rows = this.rows;
    if (this.activeIndex < 0 || rows[this.activeIndex]?.disabled) {
      const chosen = this.chosen;
      const sel = rows.findIndex((o) => !o.all && chosen.has(o.value));
      this.activeIndex = sel >= 0 ? sel : edgeOption(rows, 1);
    }
  }
  onKeydown(e) {
    if (this.isDisabled)
      return;
    const opts = this.rows;
    if (!opts.length)
      return;
    const k = e.key;
    const mod = e.ctrlKey || e.metaKey;
    const from = this.activeIndex;
    let next;
    switch (k) {
      case "ArrowDown":
        next = from < 0 ? edgeOption(opts, 1) : stepOption(opts, from, 1);
        break;
      case "ArrowUp":
        next = from < 0 ? edgeOption(opts, -1) : stepOption(opts, from, -1);
        break;
      case "PageDown":
        next = stepOption(opts, from, 1, 10);
        break;
      case "PageUp":
        next = stepOption(opts, Math.max(from, 0), -1, 10);
        break;
      case "Home":
        next = edgeOption(opts, 1);
        break;
      case "End":
        next = edgeOption(opts, -1);
        break;
      case " ":
      case "Enter":
        if (k === " " && this.typeahead.active) {
          e.preventDefault();
          const i = this.findTyped(" ");
          if (i >= 0)
            this.activeIndex = i;
          return;
        }
        if (from < 0)
          return;
        e.preventDefault();
        if (!this.multiple)
          this.choose(from);
        else if (e.shiftKey && !opts[from]?.all)
          this.selectRange(from, mod);
        else
          this.toggle(from);
        return;
      default:
        if (this.multiple && mod && k.toLowerCase() === "a") {
          e.preventDefault();
          this.toggleAll();
          return;
        }
        if (Typeahead.accepts(e)) {
          const i = this.findTyped(k);
          if (i >= 0) {
            e.preventDefault();
            this.activeIndex = i;
          }
        }
        return;
    }
    e.preventDefault();
    if (next < 0)
      return;
    this.activeIndex = next;
    if (this.multiple && e.shiftKey && !opts[next].all) {
      if (this.anchor < 0 || opts[this.anchor]?.all)
        this.anchor = from >= 0 && !opts[from]?.all ? from : next;
      this.selectRange(next, mod);
    }
  }
  findTyped(char) {
    const opts = this.rows;
    return this.typeahead.find(char, opts.map((o) => o.label), this.activeIndex, (i) => !opts[i].disabled);
  }
  onLabelClick() {
    this.control?.focus();
  }
  render() {
    const error = this.error || this.validationText;
    const desc = describedBy(this.fieldHint(this.hint), error);
    const name = this.label ? void 0 : this.forwardedName ?? this.i18n.t("options");
    const active = this.hasFocus ? this.activeIndex : -1;
    const invalid = this.invalid || !!this.error;
    const rows = this.rows;
    const virtual = this.virtual.active;
    return html`<div @click=${(e) => e.target.matches?.("label") && this.onLabelClick()}>
      ${fieldTemplate({
      label: this.label,
      hint: this.fieldHint(this.hint),
      error,
      required: this.required,
      requiredText: this.requiredText,
      optional: this.optional,
      optionalText: this.optionalText,
      labelFor: "control",
      control: html`<div class="listbox ${active >= 0 ? "has-active" : ""} ${virtual ? "virtual" : ""}" part="listbox" id="control"
            role="listbox" tabindex=${this.isDisabled ? "-1" : "0"}
            aria-multiselectable=${this.multiple ? "true" : nothing}
            aria-activedescendant=${ifDefined(active >= 0 ? `${this.key}-opt-${active}` : void 0)}
            aria-labelledby=${ifDefined(this.label ? "label" : void 0)} aria-label=${ifDefined(name)}
            aria-describedby=${ifDefined(desc)} aria-required=${this.required ? "true" : nothing}
            aria-invalid=${invalid ? "true" : nothing} aria-disabled=${this.isDisabled ? "true" : nothing}
            aria-busy=${this.loading ? "true" : nothing}
            @keydown=${this.onKeydown} @focus=${this.onFocus} @blur=${() => this.hasFocus = false}>
          ${renderOptions(rows, {
        prefix: this.key,
        active,
        selected: this.isSelected,
        pick: this.pick,
        allState: rows[0]?.all ? this.allState : void 0,
        label: this.optionLabel,
        virtual: virtual ? this.virtual : void 0,
        rows: this.layout
      })}
          ${renderListEnd(this.loading)}
        </div>`
    })}
      <div class="sr-only" role="status">${this.loading ? this.i18n.t("loadingMore") : ""}</div>
      <slot></slot>
    </div>`;
  }
}
define("bk-listbox", BkListbox);
export {
  BkListbox,
  edgeOption2 as edgeOption,
  optionStyles2 as optionStyles,
  readOptions2 as readOptions,
  renderOptions2 as renderOptions,
  stepOption2 as stepOption
};
//# sourceMappingURL=bk-listbox.js.map
