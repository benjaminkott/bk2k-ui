import { css, html, nothing, type PropertyValues } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { ChoiceField, choiceFieldStyles } from "../internal/choice-field.js";
import { define } from "../internal/define.js";
import { emitToggle } from "../internal/events.js";
import { edgeOption, type ListboxOption } from "../internal/options.js";
import { Typeahead } from "../internal/typeahead.js";
import { collapseRules, visuallyHidden } from "../internal/styles.js";
import "./bk-icon.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/chevron-down.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-select.js";
import "#bk/i18n/parts/de/components/bk-select.js";
import "#bk/i18n/parts/load/components/bk-select.js";
// end of texts

export type { LoadMoreDetail } from "../internal/virtual.js";
export type { HighlightDetail } from "../internal/choice-field.js";

/** One option: `value`, `label`, optional `disabled`, `icon`, `description` (second line) and `group`. */
export type SelectOption = ListboxOption;
export type { OptionTemplate } from "../internal/options.js";

/** Draws the chosen option in the closed box of `bk-select`: `(option) => html\`…\``. */
export type SelectValueTemplate = (option: SelectOption) => unknown;

/**
 * A select with a fully styled dropdown, in every browser.
 *
 * The element behaves like a native `<select>`. It is form-associated (`name`, `required`, reset,
 * disabled fieldsets, `<label for>`), fires native-style `input` and `change` events, and has the
 * keyboard model of the WAI-ARIA "select-only combobox" pattern. Enter/Space/Alt+↓ open the list.
 * ↑/↓/Home/End/PageUp/PageDown move. Typing moves to a matching option. Enter/Space/Tab choose.
 * Alt+↑ chooses and closes. Esc closes. While the list is closed, ↑/↓ open it, and typing opens it
 * with the matching option highlighted. The value changes only when the user chooses (Enter, Space,
 * Tab or a click), as in the APG pattern.
 *
 * Options are plain `<option>`/`<optgroup>` children (composable, works from any template
 * language) or through the `options` property. `data-icon` on an `<option>` adds an icon (also in the closed field, for each chosen option of a `multiple` select),
 * `data-description` a second line of muted text (`description` in the data). The list opens in the top layer, so it is never
 * clipped by dialogs or cards.
 *
 * A value that no option has does not count, as on a native select. `value` is `""`, the form
 * receives nothing and the box shows the placeholder. The field stores the value that the app set,
 * so the option is chosen when an option with that value is added later (options that load after
 * the value).
 *
 * `multiple` allows several values, like `<select multiple>` in a dropdown. The list is
 * multi-selectable. Enter, Space and a click toggle an option and the list stays open. Tab and Esc
 * close it. The box shows the chosen labels as one list ("Viewer, Editor"; `Intl.ListFormat`). The
 * form receives one entry for each value, and `values` contains them. For removable tags or search,
 * use `<bk-combobox multiple>`. `select-all` adds a "Select all" row on top of the list. Its check
 * shows whether all, some (a dash, `aria-checked="mixed"`) or none of the enabled options are
 * chosen. The row chooses all or none.
 *
 * Custom rows: `renderOption` draws the label part of each row, `(option, label) => html\`…\``, as in `<bk-listbox>`.
 * The row still has its role, id, marks and keys. Typing matches the `label` text. The box shows the label text.
 * `renderValue` draws the chosen option in the closed box, `(option) => html\`…\``: for example the chosen font in its
 * own face. It is a separate template because a row can have more than one line, and the box has one. Its text is part
 * of the name of the box, so keep the label in it. With `multiple`, the box still shows the list of labels.
 *
 * `open` shows whether the list is open. Set it to open or close the list from code, as on `<details>`. The select
 * fires `toggle` (a `ToggleEvent`, no bubbling) after the list opened or closed.
 *
 * **Live preview**: `highlight` fires when another option is highlighted (pointer, keys, typing), with its value, and once
 * with `undefined` when the list closes or no option is highlighted. The app shows `detail.value ?? el.value`. The
 * chosen option, highlighted when the list opens, fires nothing. When the list opens on another option (nothing is chosen),
 * that option fires. After a choice the order is `highlight` (`undefined`), `input`, `change`, `toggle`, and `value` is
 * already the new one in the first of them. With `multiple`, the list stays open after a choice and the highlight stays.
 * The rows that are no option ("Select all") count as no option.
 *
 * Long lists: above 100 options the list renders only the rows in view; the keyboard can move to
 * every option. When the end of the list becomes visible, the select fires a cancelable `loadmore`
 * (`{ count }`). Set `loading` while you append options (a skeleton row at the end, `aria-busy`).
 * Cancel the event when there is nothing more.
 *
 * The box is the shared text box of `<bk-input-text>`: the `icon` attribute and the `start` slot,
 * `prefix` and `suffix` (short fixed text next to the value), the `end` slot and `clearable`.
 * A trigger (role=combobox) covers the box, so a click anywhere opens the list. The clear button is
 * next to the trigger. It shows while a value is chosen, is not in the tab order, empties the value
 * (with `multiple`: all values) and fires `input` and `change`.
 *
 * Below the width `--bk-sheet-below` (default 40rem) the list opens as a bottom sheet over a scrim, like `<bk-popover>`. `sheet="never"` keeps the list anchored. `sheet="always"` makes it a sheet at every width.
 *
 * `collapse` reduces the box to its icon and chevron when the nearest size container is narrow. It
 * works like `<bk-button collapse>` (below 640px; `"sm"`: 480px, `"lg"`: 960px). Use it for a sort
 * or view menu in a toolbar that has too little room. The chosen option stays the accessible value
 * and becomes the
 * tooltip. It needs an icon (`icon` or the `start` slot).
 *
 * The popup is the overlay surface (layer `overlay` tokens) around the same option rows as the
 * inline `<bk-listbox>` (shared template and styles, `--bk-listbox-option-*` tokens apply too).
 * The rows are in the shadow root of the select because the combobox has the DOM focus and
 * `aria-activedescendant` points at the rows. ARIA id references cannot point into a nested shadow
 * root.
 *
 * @keyboard Enter, Space, Alt + ↓ - Open the list.
 * @keyboard ↑, ↓, Home, End, PageUp, PageDown - Move the active option.
 * @keyboard Any letter - Jump to the next option that starts with the typed text (opens the list while closed).
 * @keyboard Enter, Space, Tab - Choose the active option (`multiple`: Enter and Space toggle it).
 * @keyboard Alt + ↑ - Choose and close.
 * @keyboard Escape - Close the list without a change.
 * @a11y WAI-ARIA APG select-only combobox: the trigger is `role="combobox"`, the list a `role="listbox"`, and `aria-activedescendant` marks the active option. The focus stays on the trigger.
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @tag bk-select
 * @slot - `<option>` and `<optgroup>` elements (read as data, not rendered).
 * @slot start - Leading content inside the box, for example a `<bk-icon>`.
 * @slot end - Trailing content inside the box, before the chevron.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. Replaces the `hint` text. The control uses it as its description.
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The `<label>`.
 * @csspart box - The bordered box. It contains the trigger, the clear button, the `end` slot and the chevron.
 * @csspart trigger - The focusable element with role=combobox. It covers the whole box, except the clear button and the `end` slot. (Before, the `box` part had this role.)
 * @csspart value - The selected option's text.
 * @csspart prefix - The `prefix` text.
 * @csspart suffix - The `suffix` text.
 * @csspart clear-button - The clear button of `clearable`.
 * @csspart chevron - The dropdown icon.
 * @csspart listbox - The dropdown list.
 * @csspart option - Each option (role=option). It has the value of the option in `data-value`.
 * @csspart group - Each group heading.
 * @csspart hint - Hint text under the box.
 * @csspart description - The `data-description` line of an option.
 * @csspart check - The check mark at the end of an option.
 * @csspart loading - The skeleton row at the end while `loading`.
 * @csspart error - Error text.
 * @cssprop --bk-select-chevron-color - Chevron colour (default --bk-text-muted).
 * @cssprop --bk-select-popup-bg - Popup background (default --bk-layer-overlay-bg).
 * @cssprop --bk-select-popup-border - Popup border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-select-popup-radius - Popup corner radius (default --bk-row-radius + the padding + the border: concentric with the rows).
 * @cssprop --bk-select-popup-shadow - Popup shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-select-popup-padding - Space between popup edge and options (default --bk-space-1).
 * @cssprop --bk-select-popup-offset - Gap between box and popup, read on open (default --bk-space-1).
 * @cssprop --bk-select-loadmore-distance - How near the end the list fires `loadmore` (default --bk-space-16).
 * @cssprop --bk-select-popup-max-height - Popup max height (default --bk-popup-height-sm, at most half the viewport).
 * @cssprop --bk-listbox-option-* - The options are listbox rows: the `<bk-listbox>` option tokens apply (height, padding, radius, font size, hover, pressed and selected colours, icon and hint colour; the selected background defaults to transparent here).
 * @cssprop --bk-select-list-icon-gap - Space between the icon and the label of a chosen option in the closed field of a `multiple` select (default --bk-space-1).
 * @cssprop --bk-field-* - Shared field tokens, see `<bk-input-text>`.
 * @cssprop --bk-field-label-width - Width of the label column with `label-position="start"` (default --bk-measure-min). A long label wraps.
 * @cssprop --bk-field-label-gap - Gap between the label column and the control with `label-position="start"` (default --bk-space-3).
 * @fires {Event} input - When the user chooses a different option, and when the field is cleared.
 * @fires {Event} change - When the user chooses a different option, and when the field is cleared.
 * @fires {CustomEvent<LoadMoreDetail>} loadmore - `CustomEvent<{ count }>` when the end of the list becomes visible. Cancelable. Cancel it when there is nothing more to load.
 * @fires {CustomEvent<HighlightDetail>} highlight - `CustomEvent<{ value }>` when another option is highlighted in the open list, and once with `value: undefined` when no option is highlighted any more or the list closes. It fires before the `input` and `change` of a choice and before `toggle`. Bubbles, composed.
 * @fires {ToggleEvent} toggle - A `ToggleEvent` (`oldState`/`newState`) after the list opened or closed. Does not bubble.
 */
export class BkSelect extends ChoiceField {
  static properties = {
    ...ChoiceField.properties,
    collapse: { reflect: true },
    sheet: { reflect: true, useDefault: true },
    selectAll: { type: Boolean, reflect: true, attribute: "select-all" },
    selectAllLabel: { attribute: "select-all-label" },
    fit: { type: Boolean, reflect: true },
    open: { type: Boolean, reflect: true },
    renderValue: { attribute: false },
  };

  /** Fold to icon and chevron when the nearest size container is narrow: `""`/`md` (640px), `sm` (480px), `lg` (960px). */
  declare collapse: "" | "sm" | "md" | "lg" | null | undefined;
  /** On a narrow screen: `auto` (default): the list is a bottom sheet below `--bk-sheet-below`. `never`: the list stays anchored. `always`: the list is a sheet. */
  declare sheet: "auto" | "never" | "always";
  /** With `multiple`: a "Select all" row on top of the list that chooses all or none of the enabled options. */
  declare selectAll: boolean;
  /** Text of the "Select all" row (default: i18n `selectAll`). */
  declare selectAllLabel: string;
  /** The box is as wide as its longest option: no option is cut, also in a table cell or a row of controls. */
  declare fit: boolean;
  /** Whether the list is open. Set it to open or close the list, as on `<details>`. */
  declare open: boolean;
  /** Draws the chosen option in the closed box, for example a font in its own face. Unset: the label text. Not used with `multiple`. */
  declare renderValue: SelectValueTemplate | undefined;

  private typeahead = new Typeahead();
  private known?: { opts: ListboxOption[]; values: Set<string> };
  private rowCache?: { opts: ListboxOption[]; all: boolean; label: string; rows: ListboxOption[] };

  constructor() {
    super();
    this.selectAll = false;
    this.sheet = "auto";
    this.selectAllLabel = "";
    this.fit = false;
    this.open = false;
  }

  protected willUpdate(changed: PropertyValues) {
    // The app sets `open`: the list follows. Else `open` follows the list.
    if (changed.has("open") && this.open !== this.expanded) {
      if (this.open) this.showPicker();
      else this.close();
    }
    super.willUpdate(changed);
    this.open = this.expanded;
  }

  protected popupToggled(open: boolean) {
    emitToggle(this, open);
  }

  /**
   * Like a native select, a value that no option has does not count: `value`, the form value and
   * the box are empty. The field stores the value that the app set. When an option with that value
   * is added (options that load later), the option is chosen.
   */
  protected knownValues(list: string[]) {
    if (!list.length) return list;
    const opts = this.allOptions;
    if (this.known?.opts !== opts) this.known = { opts, values: new Set(opts.map((o) => o.value)) };
    const values = this.known.values;
    return list.every((v) => values.has(v)) ? list : list.filter((v) => values.has(v));
  }

  /** Initial value, restored on form reset (with `multiple`: the first of `defaultValues`). */
  get defaultValue() {
    return this.defaultValues[0] ?? "";
  }

  set defaultValue(v: string) {
    this.defaultValues = v ? [v] : [];
  }

  /** The options in list order, after the "Select all" row (with `select-all` and `multiple`). */
  protected get popupSheet() {
    return this.sheet;
  }

  protected get rows() {
    const opts = this.allOptions;
    const all = this.multiple && this.selectAll;
    const label = this.selectAllLabel || this.i18n.t("selectAll");
    const c = this.rowCache;
    if (c && c.opts === opts && c.all === all && c.label === label) return c.rows;
    const rows: ListboxOption[] = all ? [{ value: "", label, all: true }, ...opts] : opts;
    this.rowCache = { opts, all, label, rows };
    return rows;
  }

  /** The selected option (with `multiple`: the first one), if any. */
  get selectedOption() {
    return this.allOptions.find((o) => o.value === this.value);
  }

  /** Index in `rows` of the selected option (-1 if none). */
  private rowOfValue() {
    return this.rows.findIndex((o) => !o.all && o.value === this.value);
  }

  /** Index of the selected option (-1 if none), like HTMLSelectElement.selectedIndex. */
  get selectedIndex() {
    return this.allOptions.findIndex((o) => o.value === this.value);
  }

  /** Like a native select: the `selected` option, else the first enabled one (none with a placeholder or `multiple`). */
  protected initialSelection() {
    const chosen = super.initialSelection();
    if (chosen.length || this.multiple || this.placeholder !== undefined) return chosen;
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

  protected get control() {
    return this.renderRoot?.querySelector<HTMLElement>(".trigger") ?? null;
  }

  /** Opens the list. */
  showPicker() {
    if (this.isDisabled || this.expanded) return;
    const rows = this.rows;
    const idx = this.rowOfValue();
    this.activeIndex = idx >= 0 ? idx : edgeOption(rows, 1);
    this.expanded = true;
  }

  /** Single: sets the value of row `i`; `multiple`: toggles it. */
  private choose(i: number) {
    const o = this.rows[i];
    if (!o || o.disabled) return;
    if (o.all) this.toggleAll();
    else if (this.multiple) this.toggleValue(o.value);
    else this.commit([o.value]);
  }

  protected pickRow(i: number) {
    this.choose(i);
    if (!this.multiple) this.close();
  }

  /** Typeahead: repeated first letters cycle, longer strings match prefixes. */
  private findTyped(char: string) {
    const opts = this.rows;
    const start = this.expanded ? this.activeIndex : this.rowOfValue();
    return this.typeahead.find(char, opts.map((o) => o.label), start, (i) => !opts[i].disabled);
  }

  private onKeydown(e: KeyboardEvent) {
    if (this.isDisabled) return;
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
        // APG select-only combobox: typing opens the list and moves the highlight to the match.
        // It never changes the value while closed (no `change` that the user did not confirm).
        e.preventDefault();
        const i = this.findTyped(k);
        this.showPicker();
        if (i >= 0) this.activeIndex = i;
      }
      return;
    }
    if (k === "ArrowUp" && e.altKey) {
      e.preventDefault();
      if (!this.multiple) this.choose(this.activeIndex);
      this.close();
      return;
    }
    if (this.listKey(e, true) || (k === "Escape" && this.escape(e))) return;
    switch (k) {
      case "Enter":
      case " ":
        e.preventDefault();
        if (k === " " && this.typeahead.active) this.activeIndex = Math.max(this.findTyped(" "), this.activeIndex);
        else this.pickRow(this.activeIndex);
        break;
      case "Tab":
        if (!this.multiple) this.choose(this.activeIndex);
        this.close();
        break;
      default:
        if (Typeahead.accepts(e)) {
          const i = this.findTyped(k);
          if (i >= 0) this.activeIndex = i;
        }
    }
  }

  private onBoxClick() {
    if (this.isDisabled) return;
    this.expanded ? this.close() : this.showPicker();
  }

  private renderBoxValue() {
    if (!this.fit) return this.renderShown();
    // Every label lies in the same cell of a grid, hidden: the cell takes the width of the longest one.
    const own = this.multiple ? undefined : this.renderValue;
    const option = (o: ListboxOption) => html`<span class="sizer" aria-hidden="true">${o.icon ? html`<bk-icon class="lead" name=${o.icon}></bk-icon>` : nothing}<span>${own ? own(o) : o.label}</span></span>`;
    return html`<span class="fit"><span class="shown">${this.renderShown()}</span>${this.allOptions.map(option)}${this.placeholder
      ? html`<span class="sizer" aria-hidden="true">${this.placeholder}</span>` : nothing}</span>`;
  }

  private renderShown() {
    if (this.multiple && this.selection.length) {
      const list = new Intl.ListFormat(this.i18n.locale, { type: "unit", style: "short" });
      const chosen = this.selection.map((v) => this.allOptions.find((o) => o.value === v));
      const labels = this.selection.map((v) => this.labelOf(v));
      if (!chosen.some((o) => o?.icon)) return html`<span class="value-text">${list.format(labels)}</span>`;
      // Each chosen option keeps its icon (a flag) before its label. The list format of the locale gives the separators.
      let at = 0;
      return html`<span class="value-text">${list.formatToParts(labels).map((part) => {
        if (part.type !== "element") return part.value;
        const icon = chosen[at++]?.icon;
        return html`${icon ? html`<bk-icon class="lead in-list" name=${icon}></bk-icon>` : nothing}${part.value}`;
      })}</span>`;
    }
    const sel = this.multiple ? undefined : this.selectedOption;
    return sel
      ? html`${sel.icon ? html`<bk-icon class="lead" name=${sel.icon}></bk-icon>` : nothing}<span class="value-text">${this.renderValue ? this.renderValue(sel) : sel.label}</span>`
      : html`<span class="placeholder">${this.placeholder ?? " "}</span>`;
  }

  render() {
    const invalid = this.showInvalid;
    const listId = `${this.key}-list`;
    const name = this.label ? undefined : this.forwardedName;

    return html`<div class="field-root" @click=${(e: Event) => (e.target as Element).matches?.("label") && this.control?.focus()}
        @focusout=${(e: FocusEvent) => this.expanded && this.focusLeft(e) && this.close()}>
      ${this.renderField(html`<div class="${this.boxClass}${this.expanded ? " open" : ""}" part="box">
          <div class="trigger" part="trigger" id="control" role="combobox" tabindex=${this.isDisabled ? "-1" : "0"}
              aria-haspopup="listbox" aria-expanded=${this.expanded ? "true" : "false"} aria-controls=${listId}
              aria-activedescendant=${ifDefined(this.activeId)}
              aria-labelledby=${ifDefined(this.label ? "label value" : undefined)} aria-label=${ifDefined(name)}
              aria-describedby=${ifDefined(this.descriptionIds())} aria-required=${this.required ? "true" : "false"}
              aria-invalid=${invalid ? "true" : "false"} aria-disabled=${this.isDisabled ? "true" : "false"}
              title=${ifDefined(this.collapse != null ? this.selectedOption?.label : undefined)}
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
          @toggle=${this.onPopupToggle} @mousedown=${(e: Event) => e.preventDefault()}>
        ${this.renderRows()}
      </div>
      <slot></slot>
    </div>`;
  }
}

define("bk-select", BkSelect);

declare global {
  interface HTMLElementTagNameMap { "bk-select": BkSelect; }
}
