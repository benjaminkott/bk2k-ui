import { css, html, nothing, type PropertyValues } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { live } from "lit/directives/live.js";
import { ChoiceField, choiceFieldStyles } from "../internal/choice-field.js";
import { define } from "../internal/define.js";
import { emitDetail, emitToggle } from "../internal/events.js";
import { LoadingController } from "../internal/loading.js";
import { edgeOption, matchRanges, sameText, stepOption, type ListboxOption } from "../internal/options.js";
import { markMatches } from "../internal/match.js";
import { LateLoad } from "../internal/late.js";
import { lateParts } from "#bk/internal/late/bk-combobox.js";
import "./bk-icon.js";
import "./bk-spinner.js";
import { submitOnEnter } from "../internal/submit.js";
import { pastedTags, splitTags, TagSeparators, tagFieldStyles } from "../internal/tags.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/add.js";
import "../icons/set/chevron-down.js";
import "../icons/set/search.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-combobox.js";
import "#bk/i18n/parts/de/components/bk-combobox.js";
import "#bk/i18n/parts/load/components/bk-combobox.js";
// end of texts

export type { LoadMoreDetail } from "../internal/virtual.js";
export type { HighlightDetail } from "../internal/choice-field.js";

export { matchRanges } from "../internal/options.js";

/** One option: the same shape as a `<bk-select>` option (`value`, `label`, `disabled`, `icon`, `description`, `group`). */
export type ComboboxOption = ListboxOption;
export type { OptionTemplate } from "../internal/options.js";

/** Async option provider: called with the query (debounced) and a signal that aborts outdated calls. */
export type ComboboxSearch = (query: string, signal: AbortSignal) => Promise<ComboboxOption[]>;

/** Custom match: return true when `option` matches the typed `query`. */
export type ComboboxFilter = (option: ComboboxOption, query: string) => boolean;

/** `detail` of the `add` event: the free text that becomes a value. */
export type ComboboxAddDetail = { value: string };

/** A row of the list: an option, or the "Add …" row of `allow-custom` (`custom`). */
type Row = ComboboxOption & { custom?: boolean };

const tagParts = new LateLoad(lateParts, "bk-chip");

/**
 * A text field with a list of suggestions to pick from. Typing filters the options.
 *
 * WAI-ARIA APG "Combobox" with a listbox popup, list autocomplete. The combobox marks the matched text.
 *
 * ```html
 * <bk-combobox label="City" name="city" placeholder="Search…">
 *   <option value="ber">Berlin</option>
 *   <option value="zrh">Zürich</option>
 * </bk-combobox>
 * ```
 *
 * - **Options** are `<option>`/`<optgroup>` children (the combobox reads them as data; `data-icon` and `data-description`
 *   work as in `<bk-select>`; `data-avatar` sets the picture of a person: an address, or empty for the initials) or the `options` property.
 *   The built-in match ignores case and accents by the rules of the locale (`Intl.Collator` with `sensitivity: "base"`,
 *   `usage: "search"`: "zurich" finds "Zürich", but in Swedish "a" does not find "å"). It needs every typed word. `filter` replaces it.
 * - **Async**: set `search` to `async (query, signal) => options`. It runs debounced (`debounce`
 *   ms) when the query changes and when the list opens. Its result replaces the options. The combobox aborts outdated
 *   calls. The list is busy (`aria-busy`) from the keystroke until the search for the newest query ends, and it shows
 *   the empty row only for a query that a search answered. The spinner row waits for `--bk-loading-delay` and stays at
 *   least `--bk-loading-min`. In search mode, `options` and `<option>` children give the labels of the current value
 *   (for example a value from the server), but the list shows only the results. Apps that load options themselves set
 *   `loading` and `options`.
 * - **Custom rows**: `renderOption` draws the label part of each row, `(option, label) => html\`…\``, as in
 *   `<bk-listbox>`. `label` is the label with the matched text marked. The row keeps its role, id, marks and keys.
 *   The filter matches the `label` text, and the field shows the label text. The "Add" row of `allow-custom` keeps its text.
 * - **Open state**: `open` is true while the list shows. Set it to open or close the list from code, as on `<details>`.
 *   The combobox fires `toggle` (a `ToggleEvent`, no bubbling) after the list opens or closes.
 * - **Long lists and load more**: with more than 100 rows, the combobox renders only the rows in view. When the end of the
 *   list comes into view, the combobox fires a cancelable `loadmore` event (`{ count }`). Set `loading`
 *   while you append options. With options in the list, `loading` shows a skeleton row at the end.
 * - **Free text**: with `allow-custom` the typed text becomes the value when it matches no option
 *   (on Enter or when the field loses focus). A text that is the label or the value of an option picks that option.
 *   While the text matches no option exactly, the list ends with an "Add “text”" row that commits it (`add-label`
 *   overrides the text, and `{query}` is the typed text). Without `allow-custom`, the combobox discards text that
 *   matches no option on blur. No suggestion is highlighted while the user types, so Enter adds the typed text.
 *   `autoselect` highlights the first suggestion instead, so Enter and Tab pick it, as an address field that
 *   completes names does. Enter adds the typed text when no suggestion matches it.
 * - **Validation of free text**: before free text becomes a value, the combobox fires a cancelable `add` event
 *   (`detail.value`). Cancel it to refuse the text, for example an address that is not valid. The text then stays in
 *   the field, also when the field loses focus, and the value does not change. Set `error` to tell the user why.
 * - **Multiple**: `multiple` allows several values. They show as removable `<bk-chip>` tags before
 *   the text; the list stays open and marks chosen options. `max` limits the count. With
 *   `allow-custom` it is a tag input: Enter or a comma adds the typed text as a tag. A pasted
 *   list (parts with a comma, a semicolon or a line break between them) creates one tag for each
 *   part; without `allow-custom` only the parts that name an option. The parts that the app refuses stay in the field.
 *   `separators` sets the characters that end a value when the user types them and that split a pasted list, for
 *   example `separators=", ;"` for a list of addresses. A space in it stands for any white space. A pasted list also
 *   splits at line breaks and tabs.
 * - **Keyboard** (focus stays in the field, `aria-activedescendant` marks the option): ↓ opens
 *   and moves down, ↑ opens and moves up, Alt+↓ opens without moving, Alt+↑ closes, PageUp and
 *   PageDown jump, Enter picks, Tab picks the highlighted option and moves the focus on, Esc closes and then clears,
 *   Home/End move the caret, Backspace in an empty field removes the last tag. Esc on an open list closes only the
 *   list: a surrounding `<bk-dialog>` stays open.
 * - **Live preview**: `highlight` fires when another option is highlighted (pointer, keys, typing), with its value, and once
 *   with `undefined` when the list closes or no option is highlighted. The app shows `detail.value ?? el.value`. The
 *   chosen option, highlighted when the list opens, fires nothing. When the list opens on another option (nothing is chosen),
 *   that option fires. After a choice the order is `highlight` (`undefined`), `input`, `change`, `toggle`, and `value` is
 *   already the new one in the first of them. With `multiple`, the list stays open after a choice and the highlight stays.
 *   The rows that are no option (the "Add …" row of `allow-custom`) count as no option.
 * - **Forms**: form-associated like a native control: `name`, `value` (with `multiple`: `values`,
 *   one entry per value), `required`, reset, disabled fieldsets, `<label for>`. Fires `input` and
 *   `change` when the value changes (not on every keystroke; the typed text is `query`).
 * - **Search**: `type="search"` makes the field look like a search field, for example in the header of
 *   `<bk-shell-app>`. It shows a magnifier at the start (unless it has its own `icon`; `icon=""` shows none), no
 *   chevron, and a clear button while it has text (as `clearable`). The phone keyboard labels Enter "search". The role
 *   stays `combobox`. Without `multiple`, the rows have no check column: a search finds and goes to an option, so the
 *   meta text ends at the edge of the row.
 * - **Grid**: `layout="grid"` shows the options as tiles, the icon above the label. Use it when the user chooses by the
 *   picture, for example an icon for an entry. Typing filters the tiles, and the arrow keys move in both directions. The
 *   box shows the icon of the choice. A grid renders all its options: for more than a few hundred, use the list.
 * - **Box**: the shared text box of `<bk-input-text>`: the `icon` attribute and the `start` slot,
 *   `prefix` and `suffix` (with tags, the prefix comes before the tags), the `end` slot and
 *   `clearable`. The clear button shows while there is text or a chosen value. It is not in the
 *   tab order; it empties the value, the text and the tags, and fires `input` and `change` when
 *   the value changed.
 *
 * i18n keys: `comboboxLoading`, `comboboxNoResults`, `comboboxResults`, `comboboxSelected`,
 * `comboboxAdd`, `clear`, `removeItem`, `options`, `selectRequired`, `valueRequired`.
 * `clear-label`, `empty-text` and `add-label` override these texts per instance.
 *
 * @keyboard ↓, ↑ - Open the list and move down or up.
 * @keyboard Alt + ↓, Alt + ↑ - Open the list without moving the highlight; close the list.
 * @keyboard ←, → - With `layout="grid"` and an active tile: move in the row. Else the keys move the caret.
 * @keyboard PageUp, PageDown - Jump in the list.
 * @keyboard Enter - Pick the active option (or add the typed text with `allow-custom`).
 * @keyboard Tab - Pick the active option of the open list (with `multiple`: add it when it is not chosen), then move the focus on.
 * @keyboard Comma - With `multiple` and `allow-custom`: add the typed text as a tag. `separators` sets other keys.
 * @keyboard Escape - Close the list, then clear the text.
 * @keyboard Backspace - In an empty field, remove the last tag (`multiple`).
 * @a11y WAI-ARIA APG combobox with list autocomplete. Focus stays in the text field; `aria-activedescendant` marks the option. A live region announces the number of results.
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @tag bk-combobox
 * @slot - `<option>` and `<optgroup>` elements (read as data, not rendered).
 * @slot start - Leading content inside the box, for example a `<bk-icon>`.
 * @slot end - Trailing content inside the box, before the chevron (for example a `<bk-kbd>` hint).
 * @slot hint - Rich hint below the control, for example with inline `<code>`. It replaces the `hint` text. The control uses it as its description.
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The `<label>`.
 * @csspart box - The bordered box.
 * @csspart input - The text `<input>` (role=combobox).
 * @csspart tag - Each chosen value with `multiple` (a `<bk-chip>`).
 * @csspart prefix - The `prefix` text.
 * @csspart suffix - The `suffix` text.
 * @csspart clear-button - The clear button of `clearable` (before: `clear`).
 * @csspart chevron - The dropdown icon (not with `type="search"`).
 * @csspart popup - The popup surface.
 * @csspart listbox - The list inside the popup.
 * @csspart option - Each option (role=option). It has the value of the option in `data-value`.
 * @csspart group - Each group heading.
 * @csspart status - The loading and empty rows.
 * @csspart hint - Hint text under the box.
 * @csspart description - The `data-description` line of an option.
 * @csspart check - The check mark at the end of an option (none with `type="search"` without `multiple`).
 * @csspart loading - The skeleton row at the end while `loading` (with options in the list).
 * @csspart error - Error text.
 * @cssprop --bk-combobox-font-size - Text size in the box (default from `size`: --bk-type-small, --bk-type-body, --bk-type-lead).
 * @cssprop --bk-combobox-tag-gap - Space between the tags and the text (default --bk-space-1).
 * @cssprop --bk-combobox-tags-padding - Padding of the box with tags above, below and before the first chip (default the inset of a button in a field: --bk-field-button-inset, else --bk-space-0 / --bk-space-1 / --bk-space-1-5 by size).
 * @cssprop --bk-combobox-input-min-width - Narrowest text field next to the tags before it wraps (default --bk-target-min).
 * @cssprop --bk-combobox-chevron-color - Chevron colour (default --bk-text-muted).
 * @cssprop --bk-combobox-match-color - Colour of the matched text in the options (default --bk-accent-text).
 * @cssprop --bk-combobox-match-weight - Weight of the matched text (default --bk-weight-semibold).
 * @cssprop --bk-combobox-status-color - Text colour of the loading and empty rows (default --bk-text-muted).
 * @cssprop --bk-combobox-popup-bg - Popup background (default --bk-layer-overlay-bg).
 * @cssprop --bk-combobox-popup-border - Popup border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-combobox-popup-radius - Popup corner radius (default --bk-row-radius + the padding + the border: concentric with the rows).
 * @cssprop --bk-combobox-popup-shadow - Popup shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-combobox-popup-padding - Space between popup edge and options (default --bk-space-1).
 * @cssprop --bk-combobox-popup-offset - Gap between box and popup, read on open (default --bk-space-1).
 * @cssprop --bk-combobox-loadmore-distance - How near the end the list fires `loadmore` (default --bk-space-16).
 * @cssprop --bk-combobox-popup-max-height - Popup max height (default --bk-popup-height-sm, at most half the viewport).
 * @cssprop --bk-combobox-grid-width - With `layout="grid"`: width of the popup (default --bk-popup-width-md, at least the width of the box).
 * @cssprop --bk-combobox-grid-gap - With `layout="grid"`: space between the tiles (default --bk-space-1).
 * @cssprop --bk-combobox-tile-width - With `layout="grid"`: the smallest width of a tile (default 0.75 of --bk-width-2xs). The columns share the width of the popup.
 * @cssprop --bk-combobox-tile-icon-size - With `layout="grid"`: size of the icon of a tile (default --bk-icon-lg).
 * @cssprop --bk-listbox-option-* - The options are listbox rows: the `<bk-listbox>` option tokens apply (the selected background defaults to transparent here).
 * @cssprop --bk-field-* - Shared field tokens, see `<bk-input-text>`. The clear button reads `--bk-field-button-*` (they replace `--bk-combobox-clear-color` and `--bk-combobox-clear-hover-bg`).
 * @fires {Event} input - When the value changes by the user (pick, tag added or removed, cleared).
 * @fires {Event} change - When the value changes by the user.
 * @fires {CustomEvent<LoadMoreDetail>} loadmore - `CustomEvent<{ count }>` when the end of the list comes into view. Cancelable: cancel it when there is nothing more to load.
 * @fires {CustomEvent<ComboboxAddDetail>} add - Before free text of `allow-custom` becomes a value (Enter, a separator, a paste, the "Add" row, blur). `detail.value` is the text. Cancelable: cancel it to refuse the text; the text stays in the field. It bubbles and is composed.
 * @fires {CustomEvent<HighlightDetail>} highlight - `CustomEvent<{ value }>` when another option is highlighted in the open list, and once with `value: undefined` when no option is highlighted any more or the list closes. It fires before the `input` and `change` of a choice and before `toggle`. Bubbles, composed.
 * @fires {ToggleEvent} toggle - A `ToggleEvent` (`oldState`/`newState`) after the list opens or closes. Does not bubble.
 */
export class BkCombobox extends ChoiceField {
  static properties = {
    ...ChoiceField.properties,
    readonly: { type: Boolean, reflect: true },
    type: { reflect: true, useDefault: true },
    layout: { reflect: true, useDefault: true },
    allowCustom: { type: Boolean, reflect: true, attribute: "allow-custom" },
    autoselect: { type: Boolean, reflect: true },
    max: { type: Number },
    enterKeyHint: { attribute: "enterkeyhint" },
    loading: { type: Boolean, reflect: true },
    search: { attribute: false },
    filter: { attribute: false },
    debounce: { type: Number },
    emptyText: { attribute: "empty-text" },
    addLabel: { attribute: "add-label" },
    separators: {},
    open: { type: Boolean, reflect: true },
    query: { state: true },
    results: { state: true },
    text: { state: true },
    searching: { state: true },
  };

  /** Shows the value, but the user cannot change it. */
  declare readonly: boolean;
  /** `text` (default) or `search`: the look of a search field (a magnifier, no chevron, a clear button). The role stays `combobox`. */
  declare type: "text" | "search";
  /** `list` (default): one option in each row. `grid`: tiles with the icon above the label, for a choice by the picture. */
  declare layout: "list" | "grid";
  /**
   * Whether the list shows. Set it to open or close the list, as on `<details>`. The list shows only when it has
   * something to show (options, the loading row or the empty row), so `open` can stay false after you set it.
   */
  declare open: boolean;
  /** Typed text that matches no option becomes the value (with `multiple`: a tag). */
  declare allowCustom: boolean;
  /**
   * With `allow-custom`: while the user types, the first suggestion is highlighted, so Enter and Tab pick it. The
   * "Add" row and Enter on a text that no suggestion matches still add the typed text. Without `allow-custom` the first
   * match is always highlighted.
   */
  declare autoselect: boolean;
  /** With `multiple`: the most values the user can choose. */
  declare max: number | undefined;
  /** Label of the Enter key on a phone keyboard, like the native `enterkeyhint`: `enter`, `done`, `go`, `next`, `previous`, `search`, `send`. */
  declare enterKeyHint: string;
  /** Shows the loading row in the list. The combobox sets it while `search` runs; apps that load options themselves set it too. */
  declare loading: boolean;
  /** Async option provider, see the class description. */
  declare search: ComboboxSearch | undefined;
  /** Custom match instead of the built-in one. */
  declare filter: ComboboxFilter | undefined;
  /** Delay in ms before `search` runs (default 150). */
  declare debounce: number;
  /** Text of the empty row (default: i18n `comboboxNoResults`). */
  declare emptyText: string;
  /** Text of the `allow-custom` row that adds the typed text; `{query}` stands for it (default: i18n `comboboxAdd`, "Add “{query}”"). */
  declare addLabel: string;
  /**
   * With `multiple`: the characters that end a value when the user types them (with `allow-custom`), and that split a
   * pasted list. A space stands for any white space. Default: a typed comma; a pasted list splits at commas and
   * semicolons. A pasted list also splits at line breaks and tabs.
   */
  declare separators: string | undefined;
  /** The typed text that filters the options. */
  declare query: string;
  private declare results: ComboboxOption[];
  /** Content of the text field. */
  private declare text: string;
  /** A search is scheduled or runs: from the keystroke until the search for the newest query ends. */
  private declare searching: boolean;
  /** The query of the last search that ended (undefined before the first one). */
  private searched?: string;
  /** The label that the field put in the text. Other text is typed text, and new options do not replace it. */
  private shownLabel = "";
  /** The spinner row: it waits for `--bk-loading-delay` and stays at least `--bk-loading-min`. */
  private loader = new LoadingController(this);
  private split = new TagSeparators();

  /** Options that pass the filter, in list order (indexes of `activeIndex`). */
  private visible: Row[] = [];
  /** Labels of values that the user chose earlier, also when the option list has changed since then (async results). */
  private labelCache = new Map<string, string>();
  /** The options that match the query, kept while query and options stay the same. */
  private matched?: { q: string; opts: ComboboxOption[]; filter?: ComboboxFilter; locale: string; list: ComboboxOption[] };
  private timer?: ReturnType<typeof setTimeout>;
  private controller?: AbortController;

  constructor() {
    super();
    this.readonly = false;
    this.type = "text";
    this.layout = "list";
    this.open = false;
    this.allowCustom = false;
    this.autoselect = false;
    this.enterKeyHint = "";
    this.loading = false;
    this.debounce = 150;
    this.emptyText = "";
    this.addLabel = "";
    this.query = "";
    this.results = [];
    this.text = "";
    this.searching = false;
  }

  private get tiled() {
    return this.layout === "grid";
  }

  /** A search combobox shows a magnifier and a grid the icon of the choice, unless the field has its own `icon`; `icon=""` shows none. */
  protected get leadIcon(): string | undefined {
    return this.icon ?? (this.type === "search" ? "search" : this.chosenIcon);
  }

  /** In a grid the user chooses by the picture: the box shows the icon of the chosen option. */
  private get chosenIcon(): string | undefined {
    if (!this.tiled || this.multiple || !this.value) return undefined;
    return this.allOptions.find((o) => o.value === this.value)?.icon;
  }

  /** A search combobox always has the clear button. */
  protected get hasClear() {
    return this.clearable || this.type === "search";
  }

  protected get rowCheck() {
    return this.type !== "search" || this.multiple;
  }

  /** All options: the `search` results if a provider is set, else the children, else `options`. In search mode, the children and `options` give only labels (`labelOf`). */
  get allOptions(): ComboboxOption[] {
    return this.search ? this.results : super.allOptions;
  }

  protected get rows() {
    return this.visible;
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    clearTimeout(this.timer);
    this.controller?.abort();
    if (this.searching) {
      this.searching = false;
      this.loading = false;
    }
  }

  /** The list waits for options: a search is scheduled or runs, or the app set `loading`. */
  private get busy() {
    return this.loading || this.searching;
  }

  static styles = [...choiceFieldStyles("combobox"), tagFieldStyles("combobox"), css`
    :host { --_bk-text-field-font-size: var(--bk-combobox-font-size); }
    /* layout="grid": the options are tiles. The columns fill the width of the popup. */
    :host([layout="grid"]) [popover] { inline-size: var(--bk-combobox-grid-width, var(--bk-popup-width-md)); }
    .tiles, .tiles [role="group"] {
      display: grid; gap: var(--bk-combobox-grid-gap, var(--bk-space-1));
      grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--bk-combobox-tile-width, calc(var(--bk-width-2xs) * 0.75))), 1fr));
    }
    .tiles > :is([role="group"], .loading-row, .sentinel), .tiles .group-label { grid-column: 1 / -1; }
    .tiles [role="option"] {
      position: relative; flex-direction: column; justify-content: flex-start; gap: var(--bk-space-1);
      padding: var(--bk-space-2) var(--bk-space-1-5); text-align: center; white-space: normal;
    }
    .tiles [role="option"] .icon { --bk-icon-size: var(--bk-combobox-tile-icon-size, var(--bk-icon-lg)); }
    .tiles [role="option"] .text { flex: none; inline-size: 100%; }
    .tiles [role="option"] .label { font-size: var(--bk-type-small); overflow-wrap: anywhere; hyphens: auto; }
    .tiles [role="option"] .check { position: absolute; inset-block-start: var(--bk-space-1); inset-inline-end: var(--bk-space-1); }
    .tiles [role="option"][aria-selected="true"] { background: var(--bk-listbox-option-selected-bg, var(--bk-accent-soft)); }
    .tiles [role="option"][aria-selected="true"] .icon { color: inherit; }
    .tiles [role="option"].active { box-shadow: inset 0 0 0 var(--bk-border-width) var(--bk-line-hover); }
    mark {
      background: none; color: var(--bk-combobox-match-color, var(--bk-accent-text));
      font-weight: var(--bk-combobox-match-weight, var(--bk-weight-semibold));
    }
    .message-row {
      display: flex; align-items: center; gap: var(--bk-listbox-option-gap, var(--bk-row-gap));
      min-height: var(--_bk-opt-height);
      padding: var(--_bk-opt-pad-block) var(--bk-listbox-option-padding-inline, var(--bk-row-pad-inline));
      font-size: var(--bk-listbox-option-font-size, var(--bk-type-body)); line-height: var(--bk-line-height-tight);
      color: var(--bk-combobox-status-color, var(--bk-text-muted));
    }
    .message-row bk-spinner { --bk-spinner-size: var(--bk-icon-sm); }
    @media (forced-colors: active) { mark { color: Highlight; } }
  `];

  protected get control() {
    return this.renderRoot?.querySelector<HTMLInputElement>("input") ?? null;
  }

  protected resetValue() {
    super.resetValue();
    this.query = "";
    if (this.multiple) this.text = "";
    else this.showLabel();
  }

  /** Puts the label of the value in the text field. */
  private showLabel() {
    this.text = this.shownLabel = this.labelOf(this.value);
  }

  protected get changeable() {
    return super.changeable && !this.readonly;
  }

  /** There is typed text or a chosen value: the clear button of `clearable` shows. */
  protected get filled() {
    return !!this.text || this.selection.length > 0;
  }

  /** Empties the value, the text and the tags. Returns false when no value was chosen (the combobox removed only text). */
  protected emptyValue() {
    const had = this.selection.length > 0;
    this.query = "";
    this.text = "";
    if (had) this.values = [];
    return had ? undefined : false;
  }

  protected get requiredMessage() {
    return this.i18n.t(this.allowCustom ? "valueRequired" : "selectRequired");
  }

  /** Opens the list. */
  showPicker() {
    this.openList(0);
  }

  /** Opens the list; `move` 1 highlights the chosen or first option, -1 the last, 0 the chosen one only. */
  private openList(move: -1 | 0 | 1) {
    if (this.isDisabled || this.readonly) return;
    if (!this.expanded) {
      this.expanded = true;
      if (this.search) this.scheduleSearch();
    }
    this.visible = this.computeVisible();
    const chosen = this.multiple ? -1 : this.visible.findIndex((o) => o.value === this.value);
    this.activeIndex = chosen >= 0 && move >= 0 ? chosen : move === 0 ? -1 : edgeOption(this.visible, move);
  }

  /* ---------- data ---------- */

  /** The label of value `v`. In search mode, the children and `options` give the label of a value that no result has. */
  protected labelOf(v: string) {
    const find = (list: ComboboxOption[]) => list.find((o) => o.value === v)?.label;
    return find(this.allOptions) ?? this.labelCache.get(v) ?? (this.search ? find(super.allOptions) : undefined) ?? v;
  }

  private remember(o: ComboboxOption) {
    this.labelCache.set(o.value, o.label);
  }

  private get maxed() {
    return this.multiple && this.max !== undefined && this.max > 0 && this.selection.length >= this.max;
  }

  /**
   * Options that match the query. When `max` is reached, the options that are not chosen are disabled. With
   * `allow-custom`, when no option label equals the typed text, the combobox adds the "Add …" row at the end.
   */
  private computeVisible(): Row[] {
    const q = this.query.trim();
    let list: Row[] = this.allOptions;
    if (q && !this.search) {
      const locale = this.i18n.locale;
      const m = this.matched;
      if (m && m.q === q && m.opts === list && m.filter === this.filter && m.locale === locale) list = m.list;
      else {
        const opts = list;
        list = opts.filter((o) => (this.filter ? this.filter(o, q) : matchRanges(o.label, q, locale) !== null));
        this.matched = { q, opts, filter: this.filter, locale, list };
      }
    }
    if (this.maxed) list = list.map((o) => (this.selection.includes(o.value) || o.disabled ? o : { ...o, disabled: true }));
    if (this.allowCustom && q && !this.maxed && !this.busy && !this.resolve(q) && !this.selection.includes(q)) {
      const label = this.addLabel ? this.addLabel.replaceAll("{query}", q) : this.i18n.t("comboboxAdd", { query: q });
      list = [...list, { value: q, label, icon: "add", custom: true }];
    }
    return list;
  }

  /**
   * The option whose label equals `text` (case and accents ignored, by the rules of the locale). With `allow-custom`,
   * also the option whose value equals `text`: the free text would give the value of the option anyway.
   */
  private resolve(text: string) {
    const t = text.trim();
    if (!t) return undefined;
    const locale = this.i18n.locale;
    const enabled = this.allOptions.filter((o) => !o.disabled);
    return enabled.find((o) => sameText(o.label, t, locale)) ?? (this.allowCustom ? enabled.find((o) => sameText(o.value, t, locale)) : undefined);
  }

  /** With `multiple`, the field renders with its chips. */
  protected scheduleUpdate(): void | Promise<unknown> {
    const wait = this.multiple ? tagParts.start() : undefined;
    return wait ? wait.then(() => super.scheduleUpdate()) : super.scheduleUpdate();
  }

  protected willUpdate(changed: PropertyValues) {
    // The app sets `open`: the list follows. Else `open` follows the list (at the end of this method).
    if (changed.has("open") && this.open !== this.popupShown) {
      if (this.open) this.showPicker();
      else this.close();
    }
    super.willUpdate(changed);
    if (changed.has("separators")) this.split = new TagSeparators(this.separators);
    const optionsChanged = changed.has("options") || changed.has("childOptions") || changed.has("results") || changed.has("search");
    if (optionsChanged) for (const o of this.allOptions) if (this.selection.includes(o.value)) this.remember(o);
    // The field shows the chosen label. New options do not replace text that the user typed or cleared.
    if (!this.multiple && (changed.has("value") || changed.has("values") || (optionsChanged && this.text === this.shownLabel))) this.showLabel();
    this.loader.set(this.busy);
    this.visible = this.computeVisible();
    if (this.activeIndex >= this.visible.length) this.activeIndex = -1;
    this.frameRows(changed.has("activeIndex") || changed.has("expanded") || changed.has("query"));
    this.open = this.popupShown;
  }

  protected popupToggled(open: boolean) {
    emitToggle(this, open);
  }

  private scheduleSearch() {
    clearTimeout(this.timer);
    this.controller?.abort();
    if (!this.search) {
      if (this.searching) this.searching = this.loading = false;
      return;
    }
    this.searching = true;
    this.loading = true;
    const q = this.query.trim();
    this.timer = setTimeout(() => this.runSearch(q), Math.max(0, this.debounce));
  }

  private async runSearch(q: string) {
    const controller = (this.controller = new AbortController());
    try {
      const found = await this.search!(q, controller.signal);
      if (controller.signal.aborted) return;
      this.results = Array.isArray(found) ? found : [];
    } catch {
      if (controller.signal.aborted) return;
      this.results = [];
    }
    // Only the newest search gets here: a new keystroke aborts the older one.
    this.searched = q;
    this.searching = false;
    this.loading = false;
    if (this.expanded) this.activeIndex = this.typedHighlight(this.computeVisible());
  }

  /* ---------- value ---------- */

  /** Picks the visible option `i`: single sets it and closes, multiple toggles it and stays open. */
  protected pickRow(i: number) {
    const o = this.visible[i];
    if (!o || o.disabled) return;
    if (o.custom) {
      // The "Add …" row commits the typed text.
      this.text = o.value;
      if (this.multiple) {
        // A refused text stays, and the Add row with it.
        this.addTyped();
        this.visible = this.computeVisible();
        this.activeIndex = this.text ? this.visible.findIndex((v) => v.custom) : -1;
      } else {
        this.commitText();
        this.close();
      }
      return;
    }
    this.remember(o);
    if (!this.multiple) {
      this.query = "";
      this.commit([o.value]);
      this.text = o.label;
      this.close();
      return;
    }
    this.toggleValue(o.value);
    this.query = "";
    this.text = "";
    this.visible = this.computeVisible();
    this.activeIndex = this.visible.findIndex((v) => v.value === o.value);
  }

  /**
   * Adds the typed text as tags (`multiple`): each part between typed separators that names an option, or free text
   * with `allow-custom`. Returns the parts that did not become a tag: `refused` (the app cancelled `add`), `kept`
   * (refused, or no option and no `allow-custom`, or `max` reached), in their order.
   */
  private addTyped() {
    const result = this.addParts(splitTags(this.text, this.split.split));
    this.text = this.split.join(result.kept);
    this.query = this.text;
    return result;
  }

  /** Adds `parts` as tags, as `addTyped()` describes. Fires `input` and `change` once when the values changed. */
  private addParts(parts: string[]) {
    const next = [...this.selection];
    const kept: string[] = [];
    const refused: string[] = [];
    for (const t of parts) {
      if (this.max !== undefined && this.max > 0 && next.length >= this.max) {
        kept.push(t);
        continue;
      }
      const v = this.tagFor(t, next);
      if (v === null) refused.push(t);
      if (v === undefined || v === null) kept.push(t);
      else if (!next.includes(v)) next.push(v);
    }
    if (next.length !== this.selection.length) this.commit(next);
    return { kept, refused };
  }

  /**
   * The value that a text gives as a tag: the option with that label, else the text with `allow-custom`. Free text
   * that is not in `taken` yet fires a cancelable `add`: null when the app cancelled it, undefined when nothing matches.
   */
  private tagFor(text: string, taken: string[]): string | null | undefined {
    const o = this.resolve(text);
    if (o) {
      this.remember(o);
      return o.value;
    }
    if (!this.allowCustom) return undefined;
    return taken.includes(text) || this.allowAdd(text) ? text : null;
  }

  /** Asks the app to accept free text as a value: a cancelable `add`. False when the app cancelled it. */
  private allowAdd(value: string) {
    return emitDetail<ComboboxAddDetail>(this, "add", { value }, true);
  }

  /** A pasted list becomes one tag for each part. The parts that the app refused stay in the field. A text without a separator pastes as text. */
  private onPaste(e: ClipboardEvent) {
    if (!this.multiple || this.isDisabled || this.readonly) return;
    const parts = pastedTags(e, this.text, this.split);
    if (!parts) return;
    this.text = this.split.join(this.addParts(parts).refused);
    this.query = this.text;
    this.visible = this.computeVisible();
  }

  /** Single: the typed text becomes the value (an option with that label, free text, or nothing). */
  private commitText() {
    const t = this.text.trim();
    this.query = "";
    if (!t) {
      if (this.selection.length) this.commit([]);
      this.text = "";
      return;
    }
    const o = this.resolve(t);
    if (o) {
      this.remember(o);
      this.commit([o.value]);
      this.text = o.label;
    } else if (this.allowCustom) {
      // A refused text stays in the field; the value does not change.
      if (t === this.value || this.allowAdd(t)) this.commit([t]);
      this.text = t;
    } else this.showLabel();
  }

  private removeValue(v: string) {
    if (this.isDisabled || this.readonly) return;
    this.commit(this.selection.filter((x) => x !== v));
  }

  /**
   * The row to highlight after the user typed: the first match, unless the typed text may become a value
   * (`allow-custom` without `autoselect`). With `autoselect` the first suggestion, never the "Add" row.
   */
  private typedHighlight(rows: Row[]): number {
    if (!this.query.trim()) return -1;
    if (!this.allowCustom) return edgeOption(rows, 1);
    if (!this.autoselect) return -1;
    return rows.findIndex((r) => !r.custom && !r.disabled);
  }

  /* ---------- events ---------- */

  private onInput(e: Event) {
    // The native input event is composed; the host fires `input` only when the value changes.
    e.stopPropagation();
    this.text = (e.target as HTMLInputElement).value;
    this.query = this.text;
    if (!this.expanded) this.openList(0);
    this.visible = this.computeVisible();
    this.activeIndex = this.typedHighlight(this.visible);
    if (this.search) this.scheduleSearch();
  }

  private onKeydown(e: KeyboardEvent) {
    if (this.isDisabled || this.readonly || e.isComposing) return;
    const k = e.key;
    switch (k) {
      case "ArrowDown":
      case "ArrowUp":
        if (e.altKey || !this.expanded) {
          e.preventDefault();
          if (!e.altKey) this.openList(k === "ArrowDown" ? 1 : -1);
          else if (k === "ArrowDown") this.openList(0);
          else this.close();
          return;
        }
        if (this.tiled && this.activeIndex >= 0) {
          e.preventDefault();
          this.moveRow(k === "ArrowDown" ? 1 : -1);
        } else this.listKey(e, false);
        return;
      case "ArrowLeft":
      case "ArrowRight": {
        // In a grid with an active tile the keys move in the row, also right to left. Else they move the caret.
        if (!this.tiled || !this.popupShown || this.activeIndex < 0 || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey) return;
        e.preventDefault();
        const forward = (k === "ArrowRight") !== this.matches(":dir(rtl)");
        this.activeIndex = stepOption(this.visible, this.activeIndex, forward ? 1 : -1);
        return;
      }
      case "PageDown":
      case "PageUp":
        this.listKey(e, false);
        return;
      case "Enter": {
        if (this.expanded && this.activeIndex >= 0) {
          e.preventDefault();
          this.pickRow(this.activeIndex);
          return;
        }
        if (this.multiple) {
          if (this.text.trim()) {
            e.preventDefault();
            this.addTyped();
            this.visible = this.computeVisible();
            return;
          }
        } else if (this.text !== this.labelOf(this.value)) {
          e.preventDefault();
          this.commitText();
          this.close();
          return;
        }
        if (this.expanded) {
          e.preventDefault();
          this.close();
          return;
        }
        // Implicit submission, like a native single-line input.
        submitOnEnter(e, this.internals.form);
        return;
      }
      case "Tab": {
        // APG: Tab takes the highlighted option, then the focus moves on (no preventDefault). Free text of the Add row
        // needs no pick: the blur commits it. With `multiple`, Tab adds an option but never removes a chosen one.
        const o = this.popupShown && !e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey ? this.visible[this.activeIndex] : undefined;
        if (o && !o.custom && !(this.multiple && this.selection.includes(o.value))) this.pickRow(this.activeIndex);
        return;
      }
      case "Backspace":
        if (this.multiple && !this.text && this.selection.length) {
          e.preventDefault();
          this.removeValue(this.selection[this.selection.length - 1]);
        }
        return;
      case "Escape":
        // An open list takes the key (`preventDefault()`): a surrounding dialog stays open.
        if (this.escape(e)) return;
        if ((this.text || (!this.multiple && this.selection.length)) && !e.defaultPrevented) {
          e.preventDefault();
          this.query = "";
          this.text = "";
          if (!this.multiple) this.commit([]);
        }
        return;
    }
    if (this.multiple && this.allowCustom && this.split.ends(k) && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      this.addTyped();
      this.visible = this.computeVisible();
    }
  }

  /** Moves to the tile above or below: the nearest enabled one in the next row that has one. Reads the layout only on the key press. */
  private moveRow(dir: 1 | -1) {
    const box = (i: number) => this.renderRoot.querySelector(`#${this.key}-opt-${i}`)?.getBoundingClientRect();
    const from = box(this.activeIndex);
    if (!from) return;
    const centre = from.left + from.width / 2;
    let best = -1, row: number | undefined, distance = Infinity;
    for (let i = this.activeIndex + dir; i >= 0 && i < this.visible.length; i += dir) {
      const r = box(i);
      if (!r || this.visible[i].disabled || Math.abs(r.top - from.top) < 1) continue;
      if (row !== undefined && Math.abs(r.top - row) >= 1) break;
      row = r.top;
      const d = Math.abs(r.left + r.width / 2 - centre);
      if (d < distance) [best, distance] = [i, d];
    }
    if (best >= 0) this.activeIndex = best;
  }

  /** The tiles of a grid differ in height and stand side by side: a grid renders all its options. */
  protected frameRows(reveal: boolean) {
    if (this.tiled) this.virtual.setCount(0);
    else super.frameRows(reveal);
  }

  private onFocusOut(e: FocusEvent) {
    if (!this.focusLeft(e)) return;
    this.close();
    if (this.multiple) {
      // Text that the app refused stays in the field; text that names no option goes.
      this.text = this.split.join(this.addTyped().refused);
      this.query = "";
    } else if (this.text !== this.labelOf(this.value) || this.query) this.commitText();
  }

  private onBoxClick(e: MouseEvent) {
    if (this.isDisabled || this.readonly) return;
    const path = e.composedPath();
    // Tags, the clear button and the `end` slot content have their own action.
    if (path.some((n) => n instanceof Element && (n.localName === "bk-chip" || n.classList.contains("clear") || (n.parentElement === this && n.slot === "end")))) return;
    const onChevron = path.some((n) => n instanceof Element && n.classList.contains("chevron"));
    this.control?.focus();
    if (onChevron && this.expanded) this.close();
    else if (!this.expanded) this.openList(0);
  }

  private onTagRemove(e: Event, v: string) {
    e.stopPropagation(); // the chip's remove event is internal; the host fires input and change
    this.removeValue(v);
    this.control?.focus();
  }

  /* ---------- popup ---------- */

  /**
   * The empty row shows: no option matches the query, and the answer is complete. With `search`, a search for this
   * query has ended. Before that, the list is busy and shows no empty row.
   */
  private get noResults() {
    const q = this.query.trim();
    return !this.busy && !this.visible.length && !!q && !this.allowCustom && (!this.search || this.searched === q);
  }

  /** Something to show: options, the spinner row, or the empty row. */
  private get hasContent() {
    return this.loader.visible || this.visible.length > 0 || this.noResults;
  }

  protected get popupShown() {
    return this.expanded && this.hasContent;
  }

  /** The "Add …" row is typed text, not an option. */
  protected get highlighted(): ListboxOption | undefined {
    const row: Row | undefined = super.highlighted;
    return row?.custom ? undefined : row;
  }

  /* ---------- render ---------- */

  /** The label with the matched text marked, in the app's `renderOption` when it has one. The "Add" row keeps its text. */
  private rowLabel = (o: ListboxOption) => {
    if ((o as Row).custom) return o.label;
    return this.renderOption ? this.renderOption(o, this.markLabel(o)) : this.markLabel(o);
  };

  private markLabel = (o: ListboxOption) => markMatches(o.label, this.query, this.i18n.locale);

  private renderTags() {
    if (!this.multiple || !this.selection.length) return nothing;
    const removable = !this.isDisabled && !this.readonly;
    return html`<span class="tags">${this.selection.map((v) => html`<bk-chip part="tag" size=${this.size} ?removable=${removable}
        @remove=${(e: Event) => this.onTagRemove(e, v)}>${this.labelOf(v)}</bk-chip>`)}</span>
      <span class="sr-only" id="tags-text">${this.i18n.t("comboboxSelected", { items: this.selection.map((v) => this.labelOf(v)).join(", ") })}</span>`;
  }

  private get announcement() {
    if (!this.expanded) return "";
    if (this.busy) return this.loader.visible ? this.i18n.t("comboboxLoading") : "";
    if (!this.query.trim()) return "";
    const count = this.visible.filter((o) => !o.custom).length;
    const add = this.visible.find((o) => o.custom);
    if (!count && add) return add.label;
    return count ? this.i18n.t("comboboxResults", { count }) : this.noResults ? this.emptyText || this.i18n.t("comboboxNoResults") : "";
  }

  render() {
    const invalid = this.showInvalid;
    const tags = this.multiple && this.selection.length > 0;
    const desc = this.descriptionIds(tags ? "tags-text" : undefined);
    const listId = `${this.key}-list`;
    const name = this.label ? undefined : this.forwardedName;
    const expanded = this.popupShown;
    const opts = this.visible;
    const busy = this.busy;
    const empty = this.noResults;
    // Busy with options in the list: more are on the way (a skeleton row at the end). Without: the spinner row.
    const more = busy && opts.length > 0;

    return html`<div class="field-root" @focusout=${this.onFocusOut}>
      ${this.renderField(html`<div class="${this.boxClass}${tags ? " has-tags" : ""}${tags && !this.hasLead ? " tags-first" : ""}${expanded ? " open" : ""}" part="box" @click=${this.onBoxClick}>
          ${this.renderStart()}
          ${this.renderPrefix()}
          <div class="values">
            ${this.renderTags()}
            <input part="input" id="control" type="text" role="combobox" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint=${ifDefined(this.enterKeyHint || (this.type === "search" ? "search" : undefined))}
              .value=${live(this.text)} placeholder=${ifDefined(tags ? undefined : this.placeholder)}
              ?disabled=${this.isDisabled} ?readonly=${this.readonly}
              aria-autocomplete="list" aria-expanded=${expanded ? "true" : "false"} aria-controls=${listId}
              aria-activedescendant=${ifDefined(this.activeId)} aria-label=${ifDefined(name)}
              aria-describedby=${ifDefined(desc)} aria-required=${this.required ? "true" : "false"}
              aria-invalid=${invalid ? "true" : "false"}
              @input=${this.onInput} @paste=${this.onPaste} @change=${(e: Event) => e.stopPropagation()} @keydown=${this.onKeydown} />
          </div>
          ${this.renderSuffix()}
          ${this.renderClear()}
          ${this.renderEnd()}
          ${this.type === "search" ? nothing : html`<bk-icon class="chevron" part="chevron" name="chevron-down"></bk-icon>`}
        </div>`)}
      <div popover="manual" part="popup" @toggle=${this.onPopupToggle} @mousedown=${(e: Event) => e.preventDefault()}>
        ${this.loader.visible && !opts.length && !empty ? html`<div class="message-row" part="status"><bk-spinner></bk-spinner>${this.i18n.t("comboboxLoading")}</div>` : nothing}
        <div class=${this.tiled ? "tiles" : nothing} role="listbox" part="listbox" id=${listId} aria-label=${this.label || name || this.i18n.t("options")}
            aria-multiselectable=${this.multiple ? "true" : nothing} aria-busy=${busy ? "true" : nothing}>
          ${this.renderRows(this.rowLabel, more)}
        </div>
        ${empty ? html`<div class="message-row" part="status">${this.emptyText || this.i18n.t("comboboxNoResults")}</div>` : nothing}
      </div>
      <div class="sr-only" role="status">${this.announcement}</div>
      <slot></slot>
    </div>`;
  }
}

define("bk-combobox", BkCombobox);

declare global {
  interface HTMLElementTagNameMap { "bk-combobox": BkCombobox; }
}
