import { css, html, unsafeCSS, type PropertyValues, type TemplateResult } from "lit";
import { dataChanged, sameData } from "./same-data.js";
import { atLeastAsWide, showAnchored } from "./anchor.js";
import { emit, emitDetail } from "./events.js";
import { edgeOption, optionRows, optionStyles, readOptions, renderListEnd, renderOptions, rowOfOption, stepOption, type ListboxOption, type OptionRow, type OptionTemplate } from "./options.js";
import { popupAsSheet, sheetStyles } from "./sheet.js";
import { popupMotion, popupSurface } from "./styles.js";
import { TextField } from "./text-field.js";
import { revealInside, revealSoon } from "./scroll.js";
import { LoadMoreController, VirtualController } from "./virtual.js";
import { mutationObserver } from "./server.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/internal/choice-field.js";
import "#bk/i18n/parts/de/internal/choice-field.js";
import "#bk/i18n/parts/load/internal/choice-field.js";
// end of texts

/*
 * The shared part of <bk-select> (select-only combobox) and <bk-combobox> (editable combobox):
 * a form control that chooses one or more values from a list of options in an anchored popup.
 *
 * - Text box: a TextField, so `label`, `hint`, `error`, `size`, `icon`, the `start`/`end` slots,
 *   `prefix`/`suffix` and `clearable` work as in `<bk-input-text>`. By default the clear button
 *   empties all values (`filled`: a value is chosen; `emptyValue()`).
 * - Options: `<option>`/`<optgroup>` children (observed) or the `options` property.
 * - Value: `value`, and with `multiple` `values`; form value (one entry per value), state restore,
 *   reset, `required`; `commit()` fires `input` and `change` when the value changes.
 * - Popup: shows and hides the `[popover]` of the shadow root, anchors it under `.box`, keeps
 *   `expanded` in sync after a light dismiss, scrolls the active option into view.
 * - Keyboard: the list keys of the active-descendant model (`listKey()`), Escape (`escape()`).
 * - Rows: `renderRows()` renders `rows` with the shared listbox template (options.ts). The rows
 *   live in this shadow root because the focused control points `aria-activedescendant` at them.
 *   Above 100 rows only the rows in view render (`VirtualController`); the active row always does.
 * - Highlight: `highlight` fires when the value of the highlighted option changes (`tellHighlight()`).
 * - Load more: `loadmore` fires when the end of the list comes into view (`LoadMoreController`);
 *   `loading` shows a skeleton row at the end (`renderListEnd()`) and sets `aria-busy`.
 *
 * The subclass renders the box (`.box`, class `open` while the list shows) and the `[popover]`,
 * gives `rows` (the options in list order) and `pickRow()` (what a click or Enter on a row does),
 * and handles the keys that differ between the two patterns.
 */

let uid = 0;

/** Detail of the `highlight` event: the value of the highlighted option, `undefined` when no option is highlighted any more. */
export interface HighlightDetail {
  value: string | undefined;
}

/**
 * Styles of a choice field: the text field styles, popup surface and motion, option rows. `prefix`
 * names the public tokens: `--bk-<prefix>-chevron-color` and `--bk-<prefix>-popup-*`.
 */
export function choiceFieldStyles(prefix: string) {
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

export abstract class ChoiceField extends TextField {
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
    childOptions: { state: true, hasChanged: dataChanged },
  };

  /** Options as data; used when there are no `<option>` children. */
  declare options: ListboxOption[];
  /** Text shown while nothing is chosen. */
  declare placeholder: string | undefined;
  /** Keeps several values; read them from `values`. */
  declare multiple: boolean;
  /** Options are on the way: a loading row in the list, `aria-busy`. */
  declare loading: boolean;
  /** Draws the label part of each option row, for example each font in its own face: `(option, label) => html\`…\``. See `OptionTemplate`. */
  declare renderOption: OptionTemplate | undefined;
  protected declare expanded: boolean;
  /** Index in `rows` of the highlighted option (the active descendant), -1 for none. */
  protected declare activeIndex: number;
  protected declare childOptions: ListboxOption[];

  /** Initial values, restored on form reset. */
  defaultValues: string[] = [];

  /** The content of a label: the app's `renderOption`, or none (the label text). */
  protected get optionLabel(): ((o: ListboxOption) => unknown) | undefined {
    const own = this.renderOption;
    return own ? (o) => own(o, o.label) : undefined;
  }

  /** The values that the app or the user set, also a value that no option has (yet). */
  private requested: string[] = [];
  /** Id prefix of the rows: `${key}-opt-${i}`; the list is `${key}-list`. */
  protected readonly key = `${this.localName}-${++uid}`;
  private observer = mutationObserver(() => (this.childOptions = readOptions(this)));
  private stopAnchor?: () => void;
  protected virtual = new VirtualController(this, {
    scroller: () => this.popup,
    track: () => this.renderRoot?.querySelector<HTMLElement>(".vtrack") ?? null,
    rowHeight: "var(--_bk-options-vrow)",
  });
  /** The rows of a virtual list (`optionRows`), set in `willUpdate`. */
  private rowLayout: OptionRow[] = [];
  /** The value of the last `highlight` event. */
  private toldHighlight: string | undefined;

  constructor() {
    super();
    // Fires `loadmore` when the end of the list comes into view.
    new LoadMoreController(this, {
      sentinel: () => this.renderRoot?.querySelector("[popover] .sentinel") ?? null,
      loading: () => this.loading,
      count: () => this.allOptions.length,
    });
    this.options = [];
    this.multiple = false;
    this.loading = false;
    this.expanded = false;
    this.activeIndex = -1;
    this.childOptions = [];
  }

  /** The chosen values: the requested values that count (`knownValues()`). */
  protected get selection(): string[] {
    return this.knownValues(this.requested);
  }

  protected set selection(v: string[]) {
    this.requested = v;
  }

  /** The values of `list` that count as chosen. Default: all of them (a combobox takes free text). bk-select keeps the values of its options. */
  protected knownValues(list: string[]): string[] {
    return list;
  }

  /** The value (with `multiple`: the first value), or "". */
  get value() {
    return this.selection[0] ?? "";
  }

  set value(v: string) {
    const old = this.value;
    this.selection = v === undefined || v === null || v === "" ? [] : [String(v)];
    this.requestUpdate("value", old);
  }

  /** All values, in the order the user chose them. */
  get values(): string[] {
    return [...this.selection];
  }

  set values(v: string[]) {
    const old = this.values;
    const list = [...new Set((v ?? []).map(String))];
    const next = this.multiple ? list : list.slice(0, 1);
    if (this.hasUpdated && sameData(next, this.selection)) return;
    this.selection = next;
    this.requestUpdate("values", old);
    this.requestUpdate("value", old[0] ?? "");
  }

  /** All options, from children if present, else from the `options` property. */
  get allOptions(): ListboxOption[] {
    return this.childOptions.length ? this.childOptions : this.options;
  }

  /** A value is chosen: the clear button of `clearable` shows. */
  protected get filled() {
    return this.selection.length > 0;
  }

  /** Empties all values (the clear button of `clearable`). */
  protected emptyValue(): void | false {
    this.values = [];
  }

  /** The options in list order; `activeIndex` and the row ids count in it. */
  protected abstract get rows(): ListboxOption[];

  /** Click or Enter on row `i` (an enabled row). */
  protected abstract pickRow(i: number): void;

  /** The values to start with when none is set: the `selected` options (single: the first one). */
  protected initialSelection(): string[] {
    const chosen = [...this.querySelectorAll<HTMLOptionElement>("option")].filter((o) => o.hasAttribute("selected")).map((o) => o.value);
    return this.multiple ? chosen : chosen.slice(0, 1);
  }

  connectedCallback() {
    super.connectedCallback();
    this.childOptions = readOptions(this);
    if (!this.requested.length) this.selection = this.initialSelection();
    if (!this.defaultValues.length) this.defaultValues = [...this.selection];
    this.observer.observe(this, { childList: true, subtree: true, attributes: true, characterData: true });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
    this.stopAnchoring();
    this.tellHighlight(undefined);
  }

  /* ---------- form ---------- */

  protected formValue(): string | FormData | null {
    if (!this.multiple) return this.value || null;
    if (!this.name || !this.selection.length) return null;
    const data = new FormData();
    for (const v of this.selection) data.append(this.name, v);
    return data;
  }

  protected formState(value: string | File | FormData | null) {
    return this.multiple ? JSON.stringify(this.selection) : typeof value === "string" ? value : undefined;
  }

  protected resetValue() {
    this.values = [...this.defaultValues];
  }

  protected restoreValue(state: string) {
    if (!this.multiple) {
      this.value = state;
      return;
    }
    try {
      const list = JSON.parse(state);
      if (Array.isArray(list)) this.values = list;
    } catch {
      this.value = state;
    }
  }

  /** The message of a missing required value. */
  protected get requiredMessage() {
    return this.i18n.t("selectRequired");
  }

  protected computeValidity() {
    return this.required && !this.selection.length
      ? { flags: { valueMissing: true } as ValidityStateFlags, message: this.requiredMessage }
      : { flags: {}, message: "" };
  }

  focus(options?: FocusOptions) {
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
  protected isChosen(v: string) {
    return this.selection.includes(v) || (v === "" && !this.multiple && !this.selection.length);
  }

  /** The label of value `v` (the value itself if no option has it). */
  protected labelOf(v: string) {
    return this.allOptions.find((o) => o.value === v)?.label ?? v;
  }

  /** Sets the selection; fires `input` and `change` when it changed. */
  protected commit(next: string[]) {
    const before = this.selection.join("\u0000");
    const old = this.values;
    this.selection = next;
    this.requestUpdate("values", old);
    this.requestUpdate("value", old[0] ?? "");
    if (next.join("\u0000") === before) return;
    // A choice ends the highlight before `input` and `change`. With `multiple`, the list stays open and the highlight stays.
    if (!this.multiple) this.tellHighlight(undefined);
    emit(this, "input");
    emit(this, "change");
  }

  /** `multiple`: adds `v` to the values or removes it. */
  protected toggleValue(v: string) {
    this.commit(this.selection.includes(v) ? this.selection.filter((x) => x !== v) : [...this.selection, v]);
  }

  /* ---------- popup ---------- */

  protected get popup() {
    return this.renderRoot?.querySelector<HTMLElement>("[popover]") ?? null;
  }

  /** Whether the popup shows: while `expanded` (the combobox also needs something to show). */
  protected get popupShown() {
    return this.expanded;
  }

  /** Id of the active row for `aria-activedescendant`, while the list shows. */
  protected get activeId() {
    return this.popupShown && this.activeIndex >= 0 ? `${this.key}-opt-${this.activeIndex}` : undefined;
  }

  protected close() {
    this.expanded = false;
    this.activeIndex = -1;
  }

  /** The highlighted option while the list shows. None for a row that is no option of the list ("Select all"). */
  protected get highlighted(): ListboxOption | undefined {
    const row = this.popupShown ? this.rows[this.activeIndex] : undefined;
    return row?.all ? undefined : row;
  }

  /**
   * Fires `highlight` when the value differs from the last one. The highlight that starts on the chosen value (the list
   * opens there) fires nothing: the app shows this value already.
   */
  private tellHighlight(value: string | undefined) {
    const last = this.toldHighlight;
    if (value === last || (last === undefined && !this.multiple && value === this.value)) return;
    this.toldHighlight = value;
    emitDetail<HighlightDetail>(this, "highlight", { value });
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    this.frameRows(changed.has("activeIndex") || changed.has("expanded"));
  }

  /** Sets the rows of a virtual list; `reveal` moves its window to the active row. Subclasses that change `rows` in `willUpdate` call it again. */
  protected frameRows(reveal: boolean) {
    const rows = this.rows;
    this.rowLayout = rows.length > 100 ? optionRows(rows) : [];
    this.virtual.setCount(this.rowLayout.length || rows.length);
    if (reveal) this.virtual.reveal(this.rowLayout.length ? rowOfOption(this.rowLayout, this.activeIndex) : this.activeIndex);
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    const popup = this.popup;
    if (popup) {
      const show = this.popupShown;
      const open = popup.matches(":popover-open");
      if (show && !open) this.openPopup(popup);
      else if (!show && open) {
        popup.hidePopover();
        this.stopAnchoring();
      }
    }
    if ((changed.has("activeIndex") || changed.has("expanded")) && this.expanded && this.activeIndex >= 0) {
      const row = () => this.renderRoot.querySelector(`#${this.key}-opt-${this.activeIndex}`);
      // structure-ok: a window of rows follows the scroll position: a scroll in the next frame could come after the row is gone again.
      if (this.virtual.active) revealInside(row(), this);
      else revealSoon(this, row);
    }
    // After the update: a listener of the app can change this field at once, and Lit warns about a change in an update.
    queueMicrotask(() => this.isConnected && this.tellHighlight(this.highlighted?.value));
  }

  /** Shows the popup under the box (flipping above when there is no room), at least as wide as the box. */
  private openPopup(popup: HTMLElement) {
    const box = this.renderRoot.querySelector<HTMLElement>(".box")!;
    const sheet = popupAsSheet(popup, this.popupSheet);
    this.stopAnchoring();
    if (sheet) return popup.showPopover();
    atLeastAsWide(popup, box);
    this.stopAnchor = showAnchored(popup, box, { placement: "bottom-start" });
  }

  /** Sheet mode of the popup on a narrow screen (`auto`, `never`, `always`). `never` unless a subclass offers it. */
  protected get popupSheet(): string | undefined {
    return "never";
  }

  private stopAnchoring() {
    this.stopAnchor?.();
    this.stopAnchor = undefined;
  }

  /** `toggle` of the popup: a light dismiss (outside click) closes a `popover="auto"` without us. */
  protected onPopupToggle = (e: ToggleEvent) => {
    // After a light dismiss, the highlight ends here, before `toggle`.
    if (e.newState === "closed") this.tellHighlight(undefined);
    this.popupToggled(e.newState === "open");
    if (e.newState !== "closed") return;
    this.stopAnchoring();
    if (this.expanded && (e.target as HTMLElement).popover === "auto") this.close();
  };

  /** After the popup opened or closed. A field with a public `open` fires `toggle` here (bk-select, bk-combobox). */
  protected popupToggled(_open: boolean) {}

  /** `focusout` of the field: true when focus left the field (not to the popup or a slotted child). */
  protected focusLeft(e: FocusEvent) {
    const to = e.relatedTarget as Node | null;
    return !(to && (this.renderRoot.contains(to) || this.contains(to)));
  }

  /* ---------- keyboard ---------- */

  /**
   * The list keys while the list is open: ↓/↑ move (from no highlight: to the first/last option),
   * PageDown/PageUp jump 10, Home/End go to the ends when `homeEnd` is set. The list skips disabled
   * options. Returns true when it handled the key.
   */
  protected listKey(e: KeyboardEvent, homeEnd: boolean) {
    if (!this.expanded || e.altKey) return false;
    const rows = this.rows;
    const from = this.activeIndex;
    let to: number;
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
        if (!homeEnd) return false;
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
  protected escape(e: KeyboardEvent) {
    if (!this.expanded) return false;
    e.preventDefault(); // a surrounding dialog or popover sees `defaultPrevented` and stays open
    this.close();
    return true;
  }

  /* ---------- rows ---------- */

  private onRowClick(i: number) {
    if (this.rows[i]?.disabled) return;
    this.pickRow(i);
    this.control?.focus();
  }

  /** State of the "Select all" row, if `rows` has one: all, some or none of the enabled options are chosen. */
  protected get allState(): "true" | "mixed" | "false" {
    const chosen = new Set(this.selection);
    let some = false, every = true;
    for (const o of this.allOptions) {
      if (o.disabled) continue;
      if (chosen.has(o.value)) some = true;
      else every = false;
    }
    return some && every ? "true" : some ? "mixed" : "false";
  }

  /** Chooses all enabled options, or none when all are chosen (the "Select all" row). */
  protected toggleAll() {
    const enabled = this.allOptions.filter((o) => !o.disabled).map((o) => o.value);
    if (this.allState === "true") {
      const drop = new Set(enabled);
      this.commit(this.selection.filter((v) => !drop.has(v)));
    } else this.commit([...new Set([...this.selection, ...enabled])]);
  }

  /**
   * The option rows of `rows`, grouped; a click picks, the pointer moves the highlight. Ends with the loading row and the
   * load-more sentinel. `label` gives the content of a label; without it the rows show `renderOption`, else the label text.
   */
  /** The rows show a check column. A field that never shows a selection in its list returns false. */
  protected get rowCheck(): boolean {
    return true;
  }

  protected renderRows(label = this.optionLabel, loadingRow = this.loading): TemplateResult {
    const rows = this.rows;
    const chosen = new Set(this.selection);
    const none = !this.multiple && !this.selection.length;
    return html`${renderOptions(rows, {
      prefix: this.key, active: this.popupShown ? this.activeIndex : -1, selected: (o) => chosen.has(o.value) || (none && o.value === ""),
      pick: (i) => this.onRowClick(i), hover: (i) => !rows[i]?.disabled && this.activeIndex !== i && (this.activeIndex = i),
      label, check: this.rowCheck, allState: rows[0]?.all ? this.allState : undefined, virtual: this.virtual.active ? this.virtual : undefined, rows: this.rowLayout,
    })}${renderListEnd(loadingRow)}`;
  }
}
