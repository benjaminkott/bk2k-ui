import { css, html, nothing, type PropertyValues } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { dataChanged, sameData } from "../internal/same-data.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { emit } from "../internal/events.js";
import { describedBy, fieldTemplate } from "../internal/field.js";
import { FormControl } from "../internal/form-control.js";
import { edgeOption, optionRows, optionStyles, readOptions, renderListEnd, renderOptions, rowOfOption, stepOption, type ListboxOption, type OptionRow, type OptionTemplate } from "../internal/options.js";
import { base, fieldStyles } from "../internal/styles.js";
import { Typeahead } from "../internal/typeahead.js";
import { LoadMoreController, VirtualController } from "../internal/virtual.js";
import "./bk-icon.js";
import { revealInside, revealSoon } from "../internal/scroll.js";
import { mutationObserver } from "../internal/server.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-listbox.js";
import "#bk/i18n/parts/de/components/bk-listbox.js";
import "#bk/i18n/parts/load/components/bk-listbox.js";
// end of texts

// The shared option rows live in internal/options.ts (no element registration); re-exported for the public API.
export { edgeOption, optionStyles, readOptions, renderOptions, stepOption, type ListboxOption, type OptionRenderContext, type OptionTemplate } from "../internal/options.js";
export type { LoadMoreDetail } from "../internal/virtual.js";

let uid = 0;

/**
 * An inline list from which the user chooses one or several options.
 *
 * It follows the WAI-ARIA APG "Listbox" pattern. It is content, not a container. It draws no surface, so put it in a
 * `<bk-surface>`, a card or a panel. `<bk-select>` shows the same option rows in its popup.
 *
 * ```html
 * <bk-listbox label="Role" name="role" value="viewer">
 *   <option value="viewer" data-icon="visibility" data-description="Can open and read">Viewer</option>
 *   <option value="editor" data-description="Can change content">Editor</option>
 *   <optgroup label="Admin"><option value="owner" disabled>Owner</option></optgroup>
 * </bk-listbox>
 * ```
 *
 * - **Options** are `<option>`/`<optgroup>` children (read as data) or the `options` property.
 *   `data-icon` adds an icon, `data-description` a second line (`description` in the data);
 *   the list skips disabled options.
 *   `data-meta` adds quiet text at the end of the row (for example the location of an item),
 *   `data-badge` adds a short tag (the kind of an item), `data-status` adds a status dot in that
 *   tone before the label. The dot
 *   only adds colour: say the status in the label or description too.
 * - **Select all**: `select-all` with `multiple` adds a "Select all" row on top. Its check shows
 *   whether all, some (a dash, `aria-checked="mixed"`) or none of the enabled options are chosen.
 *   Space, Enter or a click chooses all or none.
 * - **Long lists**: above 100 options the list renders only the rows in view (fixed row height,
 *   `--bk-listbox-virtual-row-height`) and scrolls inside `--bk-listbox-max-height` (default
 *   --bk-popup-height-md). The group headings are then rows of their own. Each option has its place
 *   in the list (`aria-posinset`/`aria-setsize`). The keyboard can move to every option.
 * - **Custom rows**: `renderOption` draws the label part of each row, `(option, label) => html\`…\``, for example each
 *   font of a font picker in its own face. `label` is the default content. The row still has its
 *   role, id, icon, description, selection mark and keyboard model. Typing still matches the
 *   `label` text. Keep the label text in the result, because the option uses it as its accessible
 *   name. A long list has a fixed row height, so the content must fit.
 * - **Load more**: when the end of the list becomes visible, the list fires a cancelable `loadmore`
 *   (`{ count }`). Set `loading` while you fetch the next options and append them. `loading` shows
 *   a skeleton row at the end, sets `aria-busy` and announces "Loading more…". Cancel the event
 *   when there is nothing more.
 * - **Keyboard** (the focus stays on the list, `aria-activedescendant` marks the option): ↑/↓ move.
 *   Home/End and PageUp/PageDown move to the ends or by a page. Typing moves to a matching option.
 *   Space/Enter select. With `multiple`: Space/Enter toggle. Shift+↑/↓/Home/End/PageUp/PageDown
 *   select the range from the last toggled option (Ctrl/⌘ adds the range to the selection).
 *   Ctrl/⌘+A selects all (a second press: none). Mouse: a click selects (toggles with `multiple`).
 *   Shift+click selects a range.
 * - **Forms**: form-associated like a native `<select size>`: `name`, `value` (or `values` with
 *   `multiple`, submitted as one entry per value), `required`, reset, disabled fieldsets,
 *   `<label for>`. It fires `input` and `change` when the user changes the selection.
 *
 * i18n keys: `options` (list name without label), `selectRequired` (valueMissing message),
 * `selectAll` (`select-all-label` overrides it), `loadingMore`.
 *
 * @keyboard ↑, ↓ - Move the active option.
 * @keyboard Home, End, PageUp, PageDown - Jump to the ends or by a page.
 * @keyboard Any letter - Jump to the next option that starts with the typed text.
 * @keyboard Space, Enter - Select the active option (`multiple`: toggle it).
 * @keyboard Shift + ↑, Shift + ↓ - Extend the selection (`multiple`).
 * @a11y WAI-ARIA APG listbox. The focus stays on the list. `aria-activedescendant` marks the active option. Name it with `label` or `aria-label`.
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @tag bk-listbox
 * @slot - `<option>` and `<optgroup>` elements (read as data, not rendered).
 * @slot hint - Rich hint below the control, for example with inline `<code>`. Replaces the `hint` text. The control uses it as its description.
 * @csspart field - Wrapper of label, list and hint.
 * @csspart label - The label.
 * @csspart listbox - The list (role=listbox).
 * @csspart option - Each option (role=option). It has the value of the option in `data-value`.
 * @csspart group - Each group heading.
 * @csspart hint - The hint under the list.
 * @csspart description - The `data-description` line of an option.
 * @csspart loading - The skeleton row at the end while `loading`.
 * @csspart meta - The `data-meta` text at the end of an option.
 * @csspart badge - The `data-badge` tag of an option.
 * @csspart check - The check mark at the end of an option.
 * @csspart error - Error text.
 * @cssprop --bk-listbox-max-height - Height after which the list scrolls (default none).
 * @cssprop --bk-listbox-row-pad - Block padding of the options (default --bk-row-pad).
 * @cssprop --bk-listbox-option-height - Minimum option height (default from `size`: --bk-control-sm, --bk-row-height, --bk-control-lg).
 * @cssprop --bk-listbox-option-padding-inline - Inline padding of the options (default --bk-row-pad-inline).
 * @cssprop --bk-listbox-option-gap - Gap between icon, text and check (default --bk-row-gap).
 * @cssprop --bk-listbox-option-spacing - Space between options (default --bk-row-spacing).
 * @cssprop --bk-listbox-option-radius - Option corner radius (default --bk-row-radius).
 * @cssprop --bk-listbox-option-font-size - Option text size (default from `size`: --bk-type-small, --bk-type-body, --bk-type-lead).
 * @cssprop --bk-listbox-option-icon-color - Option icon colour (default --bk-text-muted).
 * @cssprop --bk-listbox-option-description-color - Colour of the `data-description` line (default --bk-text-muted).
 * @cssprop --bk-listbox-option-meta-color - Colour of the `data-meta` text (default --bk-text-muted).
 * @cssprop --bk-listbox-option-badge-fg - Text colour of the `data-badge` tag (default --bk-text-muted).
 * @cssprop --bk-listbox-option-badge-bg - Background of the `data-badge` tag (default --bk-neutral-soft).
 * @cssprop --bk-listbox-option-status-size - Size of the `data-status` dot (default --bk-space-2).
 * @cssprop --bk-listbox-option-hover-bg - Hovered and keyboard-highlighted option background (default --bk-hover).
 * @cssprop --bk-listbox-option-pressed-bg - Option background while pressed (default --bk-pressed).
 * @cssprop --bk-listbox-option-selected-bg - Selected option background (default --bk-selected).
 * @cssprop --bk-listbox-option-selected-fg - Selected option text and check colour (default --bk-accent-text).
 * @cssprop --bk-listbox-virtual-row-height - Height of every row of a long (virtual) list (default the option height; with descriptions one line more).
 * @cssprop --bk-listbox-select-all-font-weight - Weight of the "Select all" row (default --bk-weight-medium).
 * @cssprop --bk-listbox-loading-width - Width of the skeleton in the loading row (default 60%).
 * @cssprop --bk-listbox-loadmore-distance - How near the end the list fires `loadmore` (default --bk-space-16).
 * @cssprop --bk-listbox-group-color - Group heading colour (default --bk-group-label-color, else --bk-text-muted).
 * @cssprop --bk-group-label-* - Global group heading knobs (transform, tracking, weight, size, colour), see `tokens.ts`.
 * @cssprop --bk-field-* - Shared field tokens (label, hint, error), see `<bk-input-text>`.
 * @fires {Event} input - When the user changes the selection.
 * @fires {Event} change - When the user changes the selection.
 * @fires {CustomEvent<LoadMoreDetail>} loadmore - `CustomEvent<{ count }>` when the end of the list becomes visible. Cancelable. Cancel it when there is nothing more to load.
 */
export class BkListbox extends FormControl {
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
    hasFocus: { state: true },
  };

  /** Allows selecting several options; read them from `values`. */
  declare multiple: boolean;
  /** Options as data; used when there are no `<option>` children. */
  declare options: ListboxOption[];
  /** Visible label of the list. Also its accessible name. */
  declare label: string;
  /** Help text below the list. */
  declare hint: string;
  /** Marks the field as one that may stay empty: "(optional)" after the label. A `required` field does not show it. */
  declare optional: boolean;
  /** Error text below the list; also marks it invalid. */
  declare error: string;
  /** Text size and option height: `sm`, `md` (default), `lg`. */
  declare size: "sm" | "md" | "lg";
  /** With `multiple`: a "Select all" row on top that chooses all or none of the enabled options. */
  declare selectAll: boolean;
  /** Text of the "Select all" row (default: i18n `selectAll`). */
  declare selectAllLabel: string;
  /** The list is loading more options. It shows a skeleton row at the end, sets `aria-busy` and announces the state. */
  declare loading: boolean;
  /** Draws the label part of each option row, for example each font in its own face: `(option, label) => html\`…\``. See "Custom rows". */
  declare renderOption: OptionTemplate | undefined;
  private declare childOptions: ListboxOption[];
  /** Index in `rows` of the highlighted option, -1 for none. */
  private declare activeIndex: number;
  private declare hasFocus: boolean;

  /** Initial selection, restored on form reset. */
  defaultValues: string[] = [];

  private selection: string[] = [];
  /** Where Shift ranges start: the option toggled last. */
  private anchor = -1;
  private readonly key = `bk-listbox-${++uid}`;
  private observer = mutationObserver(() => (this.childOptions = readOptions(this)));
  private typeahead = new Typeahead();
  private i18n = new LocalizeController(this);
  private virtual = new VirtualController(this, {
    scroller: () => this.control,
    track: () => this.renderRoot?.querySelector<HTMLElement>(".vtrack") ?? null,
    rowHeight: "var(--_bk-options-vrow)",
    gap: "var(--_bk-options-gap)",
  });
  /** The rows of a virtual list (`optionRows`), set in `willUpdate`. */
  private layout: OptionRow[] = [];
  private rowCache?: { opts: ListboxOption[]; all: boolean; label: string; rows: ListboxOption[] };
  private chosenCache?: { from: string[]; set: Set<string> };

  constructor() {
    super();
    // Fires `loadmore` when the end of the list comes into view.
    new LoadMoreController(this, {
      sentinel: () => this.renderRoot?.querySelector(".sentinel") ?? null,
      loading: () => this.loading,
      count: () => this.allOptions.length,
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

  set value(v: string) {
    const old = this.value;
    this.selection = v === undefined || v === null || v === "" ? [] : [String(v)];
    this.requestUpdate("value", old);
  }

  /** All selected values, in option order. */
  get values(): string[] {
    const order = new Map<string, number>();
    this.allOptions.forEach((o, i) => order.has(o.value) || order.set(o.value, i));
    const at = (v: string) => order.get(v) ?? Number.MAX_SAFE_INTEGER;
    return [...this.selection].sort((a, b) => at(a) - at(b));
  }

  set values(v: string[]) {
    const old = this.values;
    const list = [...new Set((v ?? []).map(String))];
    const next = this.multiple ? list : list.slice(0, 1);
    if (this.hasUpdated && sameData(next, this.selection)) return;
    this.selection = next;
    this.requestUpdate("values", old);
  }

  /** The `value` of the option that has the active descendant (the highlighted row while the list has focus), else `undefined`. Read-only. */
  get activeValue(): string | undefined {
    const row = this.hasFocus && this.activeIndex >= 0 ? this.rows[this.activeIndex] : undefined;
    return row && !row.all ? row.value : undefined;
  }

  /** All options, from children if present, else from the `options` property. */
  get allOptions(): ListboxOption[] {
    return this.childOptions.length ? this.childOptions : this.options;
  }

  /** Index of the (first) selected option, -1 if none. */
  get selectedIndex() {
    const chosen = this.chosen;
    return this.allOptions.findIndex((o) => chosen.has(o.value));
  }

  /** The rows in list order: the "Select all" row (with `select-all` and `multiple`), then the options. */
  private get rows(): ListboxOption[] {
    const opts = this.allOptions;
    const all = this.multiple && this.selectAll;
    const label = this.selectAllLabel || this.i18n.t("selectAll");
    const c = this.rowCache;
    if (c && c.opts === opts && c.all === all && c.label === label) return c.rows;
    const rows = all ? [{ value: "", label, all: true }, ...opts] : opts;
    this.rowCache = { opts, all, label, rows };
    return rows;
  }

  /** The selected values as a set (for the rows of long lists). */
  private get chosen() {
    if (this.chosenCache?.from !== this.selection) this.chosenCache = { from: this.selection, set: new Set(this.selection) };
    return this.chosenCache.set;
  }

  /** All, some or none of the enabled options are selected (the check of "Select all"). */
  private get allState(): "true" | "mixed" | "false" {
    const chosen = this.chosen;
    let some = false, every = true;
    for (const o of this.allOptions) {
      if (o.disabled) continue;
      if (chosen.has(o.value)) some = true;
      else every = false;
    }
    return some && every ? "true" : some ? "mixed" : "false";
  }

  connectedCallback() {
    super.connectedCallback();
    this.childOptions = readOptions(this);
    if (!this.selection.length) {
      const chosen = [...this.querySelectorAll<HTMLOptionElement>("option")].filter((o) => o.hasAttribute("selected")).map((o) => o.value);
      if (chosen.length) this.selection = this.multiple ? chosen : chosen.slice(0, 1);
    }
    if (!this.defaultValues.length) this.defaultValues = [...this.selection];
    this.observer.observe(this, { childList: true, subtree: true, attributes: true, characterData: true });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
  }

  static styles = [base, fieldStyles, optionStyles, css`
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
      display: grid; gap: var(--bk-listbox-option-spacing, var(--bk-row-spacing)); max-height: var(--bk-listbox-max-height, none); overflow: auto; overscroll-behavior: contain;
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

  protected get control() {
    return this.renderRoot?.querySelector<HTMLElement>(".listbox") ?? null;
  }

  protected formValue(): string | FormData | null {
    if (!this.multiple) return this.value || null;
    if (!this.name || !this.selection.length) return null;
    const data = new FormData();
    for (const v of this.values) data.append(this.name, v);
    return data;
  }

  protected resetValue() {
    this.selection = this.multiple ? [...this.defaultValues] : this.defaultValues.slice(0, 1);
    this.requestUpdate();
  }

  protected restoreValue(state: string) {
    this.value = state;
  }

  protected computeValidity() {
    return this.required && !this.selection.length
      ? { flags: { valueMissing: true } as ValidityStateFlags, message: this.i18n.t("selectRequired") }
      : { flags: {}, message: "" };
  }

  focus(options?: FocusOptions) {
    this.control?.focus(options);
  }

  blur() {
    this.control?.blur();
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    const rows = this.rows;
    this.layout = rows.length > 100 ? optionRows(rows) : [];
    this.virtual.setCount(this.layout.length || rows.length);
    // The active descendant must be a row in the DOM: the window moves to it first.
    if (changed.has("activeIndex") || changed.has("hasFocus")) this.virtual.reveal(this.layout.length ? rowOfOption(this.layout, this.activeIndex) : this.activeIndex);
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    if ((changed.has("activeIndex") || changed.has("hasFocus")) && this.activeIndex >= 0 && this.hasFocus) {
      const row = () => this.renderRoot.querySelector(`#${this.key}-opt-${this.activeIndex}`);
      // structure-ok: a window of rows follows the scroll position: a scroll in the next frame could come after the row is gone again.
      if (this.virtual.active) revealInside(row(), this);
      else revealSoon(this, row);
    }
  }

  /* ---------- selection ---------- */

  private isSelected = (o: ListboxOption) => this.chosen.has(o.value);

  /** The content of a label: the app's `renderOption`, or none (the label text). */
  private get optionLabel(): ((o: ListboxOption) => unknown) | undefined {
    const own = this.renderOption;
    return own ? (o) => own(o, o.label) : undefined;
  }

  private commit(next: string[]) {
    const before = this.values.join("\u0000");
    this.selection = next;
    this.requestUpdate();
    if (this.values.join("\u0000") === before) return;
    emit(this, "input");
    emit(this, "change");
  }

  private choose(i: number) {
    const o = this.rows[i];
    if (!o || o.disabled || o.all) return;
    this.anchor = i;
    this.commit([o.value]);
  }

  private toggle(i: number) {
    const o = this.rows[i];
    if (!o || o.disabled) return;
    if (o.all) {
      this.toggleAll();
      return;
    }
    this.anchor = i;
    this.commit(this.chosen.has(o.value) ? this.selection.filter((v) => v !== o.value) : [...this.selection, o.value]);
  }

  /** Selects all enabled options, or none when all are selected. Disabled options do not change. */
  private toggleAll() {
    const enabled = this.allOptions.filter((o) => !o.disabled).map((o) => o.value);
    if (this.allState === "true") {
      const drop = new Set(enabled);
      this.commit(this.selection.filter((v) => !drop.has(v)));
    } else this.commit([...new Set([...this.selection, ...enabled])]);
  }

  /** Selects the enabled options between the anchor and `to`; With `add`, the current selection stays. */
  private selectRange(to: number, add: boolean) {
    const rows = this.rows;
    const from = this.anchor >= 0 ? this.anchor : to;
    const [a, b] = from < to ? [from, to] : [to, from];
    const range = rows.slice(a, b + 1).filter((o) => !o.disabled && !o.all).map((o) => o.value);
    this.commit(add ? [...new Set([...this.selection, ...range])] : range);
  }

  private pick = (i: number, e: MouseEvent) => {
    if (this.isDisabled || this.rows[i]?.disabled) return;
    this.activeIndex = i;
    if (!this.multiple) this.choose(i);
    else if (e.shiftKey && !this.rows[i]?.all) this.selectRange(i, e.ctrlKey || e.metaKey);
    else this.toggle(i);
  };

  /* ---------- keyboard ---------- */

  private onFocus() {
    this.hasFocus = true;
    const rows = this.rows;
    if (this.activeIndex < 0 || rows[this.activeIndex]?.disabled) {
      const chosen = this.chosen;
      const sel = rows.findIndex((o) => !o.all && chosen.has(o.value));
      this.activeIndex = sel >= 0 ? sel : edgeOption(rows, 1);
    }
  }

  private onKeydown(e: KeyboardEvent) {
    if (this.isDisabled) return;
    const opts = this.rows;
    if (!opts.length) return;
    const k = e.key;
    const mod = e.ctrlKey || e.metaKey;
    const from = this.activeIndex;
    let next: number | undefined;
    switch (k) {
      case "ArrowDown": next = from < 0 ? edgeOption(opts, 1) : stepOption(opts, from, 1); break;
      case "ArrowUp": next = from < 0 ? edgeOption(opts, -1) : stepOption(opts, from, -1); break;
      case "PageDown": next = stepOption(opts, from, 1, 10); break;
      case "PageUp": next = stepOption(opts, Math.max(from, 0), -1, 10); break;
      case "Home": next = edgeOption(opts, 1); break;
      case "End": next = edgeOption(opts, -1); break;
      case " ":
      case "Enter":
        if (k === " " && this.typeahead.active) {
          // A space inside a typed string ("New York") belongs to the search.
          e.preventDefault();
          const i = this.findTyped(" ");
          if (i >= 0) this.activeIndex = i;
          return;
        }
        if (from < 0) return;
        e.preventDefault();
        if (!this.multiple) this.choose(from);
        else if (e.shiftKey && !opts[from]?.all) this.selectRange(from, mod);
        else this.toggle(from);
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
    if (next < 0) return;
    this.activeIndex = next;
    if (this.multiple && e.shiftKey && !opts[next].all) {
      if (this.anchor < 0 || opts[this.anchor]?.all) this.anchor = from >= 0 && !opts[from]?.all ? from : next;
      this.selectRange(next, mod);
    }
  }

  private findTyped(char: string) {
    const opts = this.rows;
    return this.typeahead.find(char, opts.map((o) => o.label), this.activeIndex, (i) => !opts[i].disabled);
  }

  private onLabelClick() {
    this.control?.focus();
  }

  render() {
    const error = this.error || this.validationText;
    const desc = describedBy(this.fieldHint(this.hint), error);
    const name = this.label ? undefined : (this.forwardedName ?? this.i18n.t("options"));
    const active = this.hasFocus ? this.activeIndex : -1;
    const invalid = this.invalid || !!this.error;
    const rows = this.rows;
    const virtual = this.virtual.active;
    return html`<div @click=${(e: Event) => (e.target as Element).matches?.("label") && this.onLabelClick()}>
      ${fieldTemplate({
        label: this.label, hint: this.fieldHint(this.hint), error, required: this.required, requiredText: this.requiredText, optional: this.optional, optionalText: this.optionalText, labelFor: "control",
        control: html`<div class="listbox ${active >= 0 ? "has-active" : ""} ${virtual ? "virtual" : ""}" part="listbox" id="control"
            role="listbox" tabindex=${this.isDisabled ? "-1" : "0"}
            aria-multiselectable=${this.multiple ? "true" : nothing}
            aria-activedescendant=${ifDefined(active >= 0 ? `${this.key}-opt-${active}` : undefined)}
            aria-labelledby=${ifDefined(this.label ? "label" : undefined)} aria-label=${ifDefined(name)}
            aria-describedby=${ifDefined(desc)} aria-required=${this.required ? "true" : nothing}
            aria-invalid=${invalid ? "true" : nothing} aria-disabled=${this.isDisabled ? "true" : nothing}
            aria-busy=${this.loading ? "true" : nothing}
            @keydown=${this.onKeydown} @focus=${this.onFocus} @blur=${() => (this.hasFocus = false)}>
          ${renderOptions(rows, {
            prefix: this.key, active, selected: this.isSelected, pick: this.pick, allState: rows[0]?.all ? this.allState : undefined, label: this.optionLabel,
            virtual: virtual ? this.virtual : undefined, rows: this.layout,
          })}
          ${renderListEnd(this.loading)}
        </div>`,
      })}
      <div class="sr-only" role="status">${this.loading ? this.i18n.t("loadingMore") : ""}</div>
      <slot></slot>
    </div>`;
  }
}

define("bk-listbox", BkListbox);

declare global {
  interface HTMLElementTagNameMap { "bk-listbox": BkListbox; }
}
