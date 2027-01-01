import { css, html, unsafeCSS } from "lit";
import { dataChanged, sameData } from "./same-data.js";
import { atLeastAsWide, showAnchored, showPopup } from "./anchor.js";
import { emit, emitDetail } from "./events.js";
import { edgeOption, optionRows, optionStyles, readOptions, renderListEnd, renderOptions, rowOfOption, stepOption } from "./options.js";
import { popupAsSheet, sheetStyles } from "./sheet.js";
import { popupMotion, popupSurface } from "./styles.js";
import { TextField } from "./text-field.js";
import { revealInside, revealSoon } from "./scroll.js";
import { LoadMoreController, VirtualController } from "./virtual.js";
import { mutationObserver } from "./server.js";
import "#bk/i18n/parts/en/internal/choice-field.js";
import "#bk/i18n/parts/de/internal/choice-field.js";
let uid = 0;
function choiceFieldStyles(prefix) {
  const p = unsafeCSS(`--bk-${prefix}`);
  return [TextField.styles, optionStyles, popupSurface, popupMotion, sheetStyles, css`
    :host {
      display: block;
      /* The popup rows keep the compact look of a dropdown and read the shared listbox tokens. */
      --_bk-opt-height: var(--bk-listbox-option-height, var(--bk-row-height));
      --_bk-opt-pad-block: var(--bk-listbox-row-pad, var(--bk-space-1));
      --_bk-opt-hover: var(--bk-listbox-option-hover-bg, var(--bk-hover));
      --_bk-opt-active: var(--bk-listbox-option-hover-bg, var(--bk-hover));
      --_bk-opt-pressed: var(--bk-listbox-option-pressed-bg, var(--bk-pressed));
      --_bk-opt-selected-fg: var(--bk-listbox-option-selected-fg, var(--bk-accent-text));
      --_bk-opt-selected-bg: var(--bk-listbox-option-selected-bg, transparent);
    }
    .box { padding-inline-end: var(--bk-space-2); }
    :host([disabled]) .box { cursor: not-allowed; }
    .chevron {
      flex: none; cursor: pointer; color: var(${p}-chevron-color, var(--bk-text-muted)); --bk-icon-size: var(--_bk-control-icon);
      transition: rotate var(--bk-duration-fast) var(--bk-ease);
    }
    .box.open .chevron { rotate: 180deg; }
    [popover] { --_bk-loadmore-distance: var(${p}-loadmore-distance); }
    :host([disabled]) .chevron, :host([readonly]) .chevron { cursor: inherit; }
    slot:not([name]) { display: none; }
    [popover] {
      --_bk-popup-bg: var(${p}-popup-bg);
      --_bk-popup-fg: initial;
      --_bk-popup-border: var(${p}-popup-border);
      --_bk-popup-radius: var(${p}-popup-radius, var(--_bk-popup-row-radius));
      --_bk-popup-shadow: var(${p}-popup-shadow);
      --_bk-popup-padding: var(${p}-popup-padding);
      --_bk-popup-offset: var(${p}-popup-offset);
      --_bk-popup-max-width: initial;
      --_bk-popup-max-height: min(var(${p}-popup-max-height, var(--bk-popup-height-sm)), 50vh);
    }
  `];
}
class ChoiceField extends TextField {
  static properties = {
    ...TextField.properties,
    value: { noAccessor: true },
    values: { attribute: false, noAccessor: true },
    options: { attribute: false, hasChanged: dataChanged },
    placeholder: {},
    multiple: { type: Boolean, reflect: true },
    loading: { type: Boolean, reflect: true },
    renderOption: { attribute: false },
    expanded: { state: true },
    activeIndex: { state: true },
    childOptions: { state: true, hasChanged: dataChanged }
  };
  /** Initial values, restored on form reset. */
  defaultValues = [];
  /** The content of a label: the app's `renderOption`, or none (the label text). */
  get optionLabel() {
    const own = this.renderOption;
    return own ? (o) => own(o, o.label) : void 0;
  }
  /** The values that the app or the user set, also a value that no option has (yet). */
  requested = [];
  /** Id prefix of the rows: `${key}-opt-${i}`; the list is `${key}-list`. */
  key = `${this.localName}-${++uid}`;
  observer = mutationObserver(() => this.childOptions = readOptions(this));
  stopAnchor;
  virtual = new VirtualController(this, {
    scroller: () => this.popup,
    track: () => this.renderRoot?.querySelector(".vtrack") ?? null,
    rowHeight: "var(--_bk-options-vrow)"
  });
  /** The rows of a virtual list (`optionRows`), set in `willUpdate`. */
  rowLayout = [];
  /** The value of the last `highlight` event. */
  toldHighlight;
  constructor() {
    super();
    new LoadMoreController(this, {
      sentinel: () => this.renderRoot?.querySelector("[popover] .sentinel") ?? null,
      loading: () => this.loading,
      count: () => this.allOptions.length
    });
    this.options = [];
    this.multiple = false;
    this.loading = false;
    this.expanded = false;
    this.activeIndex = -1;
    this.childOptions = [];
  }
  /** The chosen values: the requested values that count (`knownValues()`). */
  get selection() {
    return this.knownValues(this.requested);
  }
  set selection(v) {
    this.requested = v;
  }
  /** The values of `list` that count as chosen. Default: all of them (a combobox takes free text). bk-select keeps the values of its options. */
  knownValues(list) {
    return list;
  }
  /** The value (with `multiple`: the first value), or "". */
  get value() {
    return this.selection[0] ?? "";
  }
  set value(v) {
    const old = this.value;
    this.selection = v === void 0 || v === null || v === "" ? [] : [String(v)];
    this.requestUpdate("value", old);
  }
  /** All values, in the order the user chose them. */
  get values() {
    return [...this.selection];
  }
  set values(v) {
    const old = this.values;
    const list = [...new Set((v ?? []).map(String))];
    const next = this.multiple ? list : list.slice(0, 1);
    if (this.hasUpdated && sameData(next, this.selection))
      return;
    this.selection = next;
    this.requestUpdate("values", old);
    this.requestUpdate("value", old[0] ?? "");
  }
  /** All options, from children if present, else from the `options` property. */
  get allOptions() {
    return this.childOptions.length ? this.childOptions : this.options;
  }
  /** A value is chosen: the clear button of `clearable` shows. */
  get filled() {
    return this.selection.length > 0;
  }
  /** Empties all values (the clear button of `clearable`). */
  emptyValue() {
    this.values = [];
  }
  /** The values to start with when none is set: the `selected` options (single: the first one). */
  initialSelection() {
    const chosen = [...this.querySelectorAll("option")].filter((o) => o.hasAttribute("selected")).map((o) => o.value);
    return this.multiple ? chosen : chosen.slice(0, 1);
  }
  connectedCallback() {
    super.connectedCallback();
    this.childOptions = readOptions(this);
    if (!this.requested.length)
      this.selection = this.initialSelection();
    if (!this.defaultValues.length)
      this.defaultValues = [...this.selection];
    this.observer.observe(this, { childList: true, subtree: true, attributes: true, characterData: true });
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
    this.stopAnchoring();
    this.tellHighlight(void 0);
  }
  /* ---------- form ---------- */
  formValue() {
    if (!this.multiple)
      return this.value || null;
    if (!this.name || !this.selection.length)
      return null;
    const data = new FormData();
    for (const v of this.selection)
      data.append(this.name, v);
    return data;
  }
  formState(value) {
    return this.multiple ? JSON.stringify(this.selection) : typeof value === "string" ? value : void 0;
  }
  resetValue() {
    this.values = [...this.defaultValues];
  }
  restoreValue(state) {
    if (!this.multiple) {
      this.value = state;
      return;
    }
    try {
      const list = JSON.parse(state);
      if (Array.isArray(list))
        this.values = list;
    } catch {
      this.value = state;
    }
  }
  /** The message of a missing required value. */
  get requiredMessage() {
    return this.i18n.t("selectRequired");
  }
  computeValidity() {
    return this.required && !this.selection.length ? { flags: { valueMissing: true }, message: this.requiredMessage } : { flags: {}, message: "" };
  }
  focus(options) {
    this.control?.focus(options);
  }
  blur() {
    this.control?.blur();
  }
  /* ---------- value ---------- */
  /**
   * Whether value `v` is chosen. Like a native select, the empty value chooses an option with
   * `value=""` (a "Default" or "None" choice).
   */
  isChosen(v) {
    return this.selection.includes(v) || v === "" && !this.multiple && !this.selection.length;
  }
  /** The label of value `v` (the value itself if no option has it). */
  labelOf(v) {
    return this.allOptions.find((o) => o.value === v)?.label ?? v;
  }
  /** Sets the selection; fires `input` and `change` when it changed. */
  commit(next) {
    const before = this.selection.join("\0");
    const old = this.values;
    this.selection = next;
    this.requestUpdate("values", old);
    this.requestUpdate("value", old[0] ?? "");
    if (next.join("\0") === before)
      return;
    if (!this.multiple)
      this.tellHighlight(void 0);
    emit(this, "input");
    emit(this, "change");
  }
  /** `multiple`: adds `v` to the values or removes it. */
  toggleValue(v) {
    this.commit(this.selection.includes(v) ? this.selection.filter((x) => x !== v) : [...this.selection, v]);
  }
  /* ---------- popup ---------- */
  get popup() {
    return this.renderRoot?.querySelector("[popover]") ?? null;
  }
  /** Whether the popup shows: while `expanded` (the combobox also needs something to show). */
  get popupShown() {
    return this.expanded;
  }
  /** Id of the active row for `aria-activedescendant`, while the list shows. */
  get activeId() {
    return this.popupShown && this.activeIndex >= 0 ? `${this.key}-opt-${this.activeIndex}` : void 0;
  }
  close() {
    this.expanded = false;
    this.activeIndex = -1;
  }
  /** The highlighted option while the list shows. None for a row that is no option of the list ("Select all"). */
  get highlighted() {
    const row = this.popupShown ? this.rows[this.activeIndex] : void 0;
    return row?.all ? void 0 : row;
  }
  /**
   * Fires `highlight` when the value differs from the last one. The highlight that starts on the chosen value (the list
   * opens there) fires nothing: the app shows this value already.
   */
  tellHighlight(value) {
    const last = this.toldHighlight;
    if (value === last || last === void 0 && !this.multiple && value === this.value)
      return;
    this.toldHighlight = value;
    emitDetail(this, "highlight", { value });
  }
  willUpdate(changed) {
    super.willUpdate(changed);
    this.frameRows(changed.has("activeIndex") || changed.has("expanded"));
  }
  /** Sets the rows of a virtual list; `reveal` moves its window to the active row. Subclasses that change `rows` in `willUpdate` call it again. */
  frameRows(reveal) {
    const rows = this.rows;
    this.rowLayout = rows.length > 100 ? optionRows(rows) : [];
    this.virtual.setCount(this.rowLayout.length || rows.length);
    if (reveal)
      this.virtual.reveal(this.rowLayout.length ? rowOfOption(this.rowLayout, this.activeIndex) : this.activeIndex);
  }
  updated(changed) {
    super.updated(changed);
    const popup = this.popup;
    if (popup) {
      const show = this.popupShown;
      const open = popup.matches(":popover-open");
      if (show && !open)
        this.openPopup(popup);
      else if (!show && open) {
        popup.hidePopover();
        this.stopAnchoring();
      }
    }
    if ((changed.has("activeIndex") || changed.has("expanded")) && this.expanded && this.activeIndex >= 0) {
      const row = () => this.renderRoot.querySelector(`#${this.key}-opt-${this.activeIndex}`);
      if (this.virtual.active)
        revealInside(row(), this);
      else
        revealSoon(this, row);
    }
    queueMicrotask(() => this.isConnected && this.tellHighlight(this.highlighted?.value));
  }
  /** Shows the popup under the box (flipping above when there is no room), at least as wide as the box. */
  openPopup(popup) {
    const box = this.renderRoot.querySelector(".box");
    const sheet = popupAsSheet(popup, this.popupSheet);
    this.stopAnchoring();
    if (sheet)
      return showPopup(popup);
    atLeastAsWide(popup, box);
    this.stopAnchor = showAnchored(popup, box, { placement: "bottom-start" });
  }
  /** Sheet mode of the popup on a narrow screen (`auto`, `never`, `always`). `never` unless a subclass offers it. */
  get popupSheet() {
    return "never";
  }
  stopAnchoring() {
    this.stopAnchor?.();
    this.stopAnchor = void 0;
  }
  /** `toggle` of the popup: a light dismiss (outside click) closes a `popover="auto"` without us. */
  onPopupToggle = (e) => {
    if (e.newState === "closed")
      this.tellHighlight(void 0);
    this.popupToggled(e.newState === "open");
    if (e.newState !== "closed")
      return;
    this.stopAnchoring();
    if (this.expanded && e.target.popover === "auto")
      this.close();
  };
  /** After the popup opened or closed. A field with a public `open` fires `toggle` here (bk-select, bk-combobox). */
  popupToggled(_open) {
  }
  /** `focusout` of the field: true when focus left the field (not to the popup or a slotted child). */
  focusLeft(e) {
    const to = e.relatedTarget;
    return !(to && (this.renderRoot.contains(to) || this.contains(to)));
  }
  /* ---------- keyboard ---------- */
  /**
   * The list keys while the list is open: ↓/↑ move (from no highlight: to the first/last option),
   * PageDown/PageUp jump 10, Home/End go to the ends when `homeEnd` is set. The list skips disabled
   * options. Returns true when it handled the key.
   */
  listKey(e, homeEnd) {
    if (!this.expanded || e.altKey)
      return false;
    const rows = this.rows;
    const from = this.activeIndex;
    let to;
    switch (e.key) {
      case "ArrowDown":
      case "ArrowUp": {
        const dir = e.key === "ArrowDown" ? 1 : -1;
        to = from < 0 ? edgeOption(rows, dir) : stepOption(rows, from, dir);
        break;
      }
      case "PageDown":
      case "PageUp": {
        const dir = e.key === "PageDown" ? 1 : -1;
        to = from < 0 ? stepOption(rows, edgeOption(rows, dir), dir, 9) : stepOption(rows, from, dir, 10);
        break;
      }
      case "Home":
      case "End":
        if (!homeEnd)
          return false;
        to = edgeOption(rows, e.key === "Home" ? 1 : -1);
        break;
      default:
        return false;
    }
    e.preventDefault();
    this.activeIndex = to;
    return true;
  }
  /** Escape on an open list: closes it and keeps the key from a surrounding dialog. */
  escape(e) {
    if (!this.expanded)
      return false;
    e.preventDefault();
    this.close();
    return true;
  }
  /* ---------- rows ---------- */
  onRowClick(i) {
    if (this.rows[i]?.disabled)
      return;
    this.pickRow(i);
    this.control?.focus();
  }
  /** State of the "Select all" row, if `rows` has one: all, some or none of the enabled options are chosen. */
  get allState() {
    const chosen = new Set(this.selection);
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
  /** Chooses all enabled options, or none when all are chosen (the "Select all" row). */
  toggleAll() {
    const enabled = this.allOptions.filter((o) => !o.disabled).map((o) => o.value);
    if (this.allState === "true") {
      const drop = new Set(enabled);
      this.commit(this.selection.filter((v) => !drop.has(v)));
    } else
      this.commit([.../* @__PURE__ */ new Set([...this.selection, ...enabled])]);
  }
  /**
   * The option rows of `rows`, grouped; a click picks, the pointer moves the highlight. Ends with the loading row and the
   * load-more sentinel. `label` gives the content of a label; without it the rows show `renderOption`, else the label text.
   */
  /** The rows show a check column. A field that never shows a selection in its list returns false. */
  get rowCheck() {
    return true;
  }
  renderRows(label = this.optionLabel, loadingRow = this.loading) {
    const rows = this.rows;
    const chosen = new Set(this.selection);
    const none = !this.multiple && !this.selection.length;
    return html`${renderOptions(rows, {
      prefix: this.key,
      active: this.popupShown ? this.activeIndex : -1,
      selected: (o) => chosen.has(o.value) || none && o.value === "",
      pick: (i) => this.onRowClick(i),
      hover: (i) => !rows[i]?.disabled && this.activeIndex !== i && (this.activeIndex = i),
      label,
      check: this.rowCheck,
      allState: rows[0]?.all ? this.allState : void 0,
      virtual: this.virtual.active ? this.virtual : void 0,
      rows: this.rowLayout
    })}${renderListEnd(loadingRow)}`;
  }
}
export {
  ChoiceField,
  choiceFieldStyles
};
//# sourceMappingURL=choice-field.js.map
