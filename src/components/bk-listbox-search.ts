import { css, html, nothing, type PropertyValues } from "lit";
import { LocalizeController } from "../i18n.js";
import { dataChanged } from "../internal/same-data.js";
import { announce } from "../internal/announcer.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { FormControl } from "../internal/form-control.js";
import { matchRanges, readOptions, type ListboxOption } from "../internal/options.js";
import { base } from "../internal/styles.js";
import type { BkListbox } from "./bk-listbox.js";
import "./bk-button.js";
import "./bk-input-text.js";
import "./bk-listbox.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-listbox-search.js";
import "#bk/i18n/parts/de/components/bk-listbox-search.js";
import "#bk/i18n/parts/load/components/bk-listbox-search.js";
// end of texts

/**
 * A long list from which the user chooses several values. It has a search field, a count, and Reset
 * and Apply buttons. It is the content of a filter panel. It has no surface. It can go inline or in
 * a `<bk-popover>`.
 *
 * ```html
 * <bk-popover>
 *   <bk-button slot="trigger" icon-end="chevron-down">Labels</bk-button>
 *   <bk-listbox-search label="Labels">
 *     <option value="bug">Bug</option>
 *     <option value="docs">Docs</option>
 *   </bk-listbox-search>
 * </bk-popover>
 * ```
 *
 * It composes a `<bk-input-text type="search">`, a multiple
 * `<bk-listbox>` and two buttons. Options are `<option>`/`<optgroup>` children or the `options` property
 * (see `<bk-listbox>`).
 *
 * - **Search**: typing filters the options with the match of `<bk-combobox>`. The match ignores
 *   accent and case by the rules of the locale, and every typed word must match. The component
 *   announces the number of matches.
 * - **Keyboard**: the focus starts in the search field (`focus()`). ↓ moves into the list. ↑ on the
 *   first option goes back to the field. The list has the keyboard of `<bk-listbox>`. Escape in the
 *   field clears it. A second Escape closes a popover around it.
 * - **Values**: `values` contains all chosen values, also those that the search hides. `input` fires on each
 *   change. `change` fires on Apply and on Reset, so a filter changes the page once. Reset clears `values`.
 * - **Selected options**: `pin-selected` lists the chosen options first.
 * - **Form**: it is a form field like `<bk-listbox>`. With `name` the field submits each chosen
 *   value under that name (also the values that the search hides). `required` needs one chosen
 *   value. A form reset returns to the first `values`. `disabled` (also of a fieldset) turns the
 *   search and the list off.
 *
 * i18n keys: `selectRequired` (the required message), `listSearchPlaceholder`, `listSearchLabel`, `listSearchResults`, `listSearchNone`,
 * `listSearchReset`, `listSearchApply`, `selectedCount`. `placeholder`, `reset-label` and `apply-label` override them.
 *
 * @keyboard ↓ - From the field into the list.
 * @keyboard ↑ - From the first option back to the field.
 * @slot - `<option>` and `<optgroup>` elements (read as data, not rendered).
 * @csspart search - The search field.
 * @csspart listbox - The list.
 * @csspart footer - The row with the count, Reset and Apply.
 * @csspart count - The "n selected" text.
 * @cssprop --bk-listbox-search-gap - Space between search, list and footer (default --bk-space-2).
 * @cssprop --bk-listbox-search-max-height - Height after which the list scrolls (default --bk-popup-height-md).
 * @cssprop --bk-listbox-search-count-fg - Colour of the count (default --bk-text-muted).
 * @cssprop --bk-listbox-* - List tokens, see `<bk-listbox>`.
 * @cssprop --bk-field-* - Shared field tokens (label, hint, error), see `<bk-input-text>`.
 * @fires {Event} input - On each change of the selection. `values` has the new values.
 * @fires {Event} change - On Apply and on Reset.
 *
 * @tag bk-listbox-search
 */
export class BkListboxSearch extends FormControl {
  static properties = {
    ...FormControl.properties,
    label: {},
    options: { attribute: false, hasChanged: dataChanged },
    values: { attribute: false, hasChanged: dataChanged },
    size: { reflect: true, useDefault: true },
    pinSelected: { type: Boolean, reflect: true, attribute: "pin-selected" },
    placeholder: {},
    resetLabel: { attribute: "reset-label" },
    applyLabel: { attribute: "apply-label" },
    query: { state: true },
    childOptions: { state: true, hasChanged: dataChanged },
  };

  /** Name of the list and of the search field (default: i18n `listSearchLabel`). Also its accessible name. */
  declare label: string;
  /** Options as data; used when there are no `<option>` children. */
  declare options: ListboxOption[];
  /** The values of the chosen options, also those that the search hides. */
  declare values: string[];
  /** Text size and option height: `sm`, `md` (default), `lg`. */
  declare size: "sm" | "md" | "lg";
  /** The list shows the chosen options first. */
  declare pinSelected: boolean;
  /** Placeholder of the search field (default: i18n `listSearchPlaceholder`). */
  declare placeholder: string;
  /** Text of the Reset button (default: i18n `listSearchReset`). */
  declare resetLabel: string;
  /** Text of the Apply button (default: i18n `listSearchApply`). */
  declare applyLabel: string;
  private declare query: string;
  private declare childOptions: ListboxOption[];

  private i18n = new LocalizeController(this);
  /** The first `values`, restored on form reset. */
  private defaultValues: string[] | null = null;
  private matched: ListboxOption[] = [];
  private shown: ListboxOption[] = [];
  private lastAnnounced = "";

  constructor() {
    super();
    this.label = "";
    this.options = [];
    this.values = [];
    this.size = "md";
    this.pinSelected = false;
    this.placeholder = "";
    this.resetLabel = "";
    this.applyLabel = "";
    this.query = "";
    this.childOptions = [];
  }

  /** All options, from the children if present, else from `options`. */
  get allOptions(): ListboxOption[] {
    return this.childOptions.length ? this.childOptions : this.options;
  }

  /** Focuses the search field. */
  focus(options?: FocusOptions) {
    this.renderRoot.querySelector<HTMLElement>("bk-input-text")?.focus(options);
  }

  protected get control() {
    return this.renderRoot?.querySelector<HTMLElement>("bk-listbox") ?? null;
  }

  protected formValue(): FormData | null {
    if (!this.name || !this.values.length) return null;
    const data = new FormData();
    for (const v of this.values) data.append(this.name, v);
    return data;
  }

  protected formState() {
    return this.values.length ? JSON.stringify(this.values) : undefined;
  }

  protected resetValue() {
    this.values = [...(this.defaultValues ?? [])];
  }

  protected restoreValue(state: string) {
    try {
      const v = JSON.parse(state);
      if (Array.isArray(v)) this.values = v.map(String);
    } catch { /* not ours */ }
  }

  protected computeValidity() {
    return this.required && !this.values.length
      ? { flags: { valueMissing: true } as ValidityStateFlags, message: this.i18n.t("selectRequired") }
      : { flags: {}, message: "" };
  }

  connectedCallback() {
    super.connectedCallback();
    this.defaultValues ??= [...this.values];
  }

  static styles = [base, css`
    :host { display: flex; flex-direction: column; gap: var(--bk-listbox-search-gap, var(--bk-space-2)); min-width: 0; }
    bk-listbox { --bk-listbox-max-height: var(--bk-listbox-search-max-height, var(--bk-popup-height-md)); overflow-y: auto; max-height: var(--bk-listbox-max-height); }
    .footer { display: flex; align-items: center; flex-wrap: wrap; gap: var(--bk-space-cluster); }
    .count { flex: 1; min-width: 0; color: var(--bk-listbox-search-count-fg, var(--bk-text-muted)); font-size: var(--bk-type-small); }
    .empty { padding: var(--bk-row-pad) var(--bk-row-pad-inline); color: var(--bk-text-muted); font-size: var(--bk-type-small); }
    .empty[hidden], bk-listbox[hidden] { display: none; }
  `];

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("options") || changed.has("childOptions") || changed.has("query") || changed.has("values") || changed.has("pinSelected")) {
      const q = this.query.trim();
      const locale = this.i18n.locale;
      const all = this.allOptions;
      let list = q ? all.filter((o) => matchRanges(o.label, q, locale) !== null) : all;
      this.matched = list;
      if (this.pinSelected) {
        const chosen = new Set(this.values);
        list = [...list.filter((o) => chosen.has(o.value)), ...list.filter((o) => !chosen.has(o.value))];
      }
      this.shown = list;
    }
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    if (changed.has("query") && changed.get("query") !== undefined) {
      const text = this.matched.length ? this.i18n.t("listSearchResults", { count: this.matched.length }) : this.i18n.t("listSearchNone");
      if (text !== this.lastAnnounced || this.query) announce(text);
      this.lastAnnounced = text;
    }
  }

  private readChildren = () => {
    this.childOptions = readOptions(this);
  };

  private onSearch = (e: Event) => {
    e.stopPropagation();
    this.query = (e.target as HTMLInputElement & { value: string }).value ?? "";
  };

  /** The list reports the chosen options among the shown options. The hidden chosen options stay chosen. */
  private onList = (e: Event) => {
    e.stopPropagation();
    const list = e.target as BkListbox;
    const visible = new Set(this.shown.map((o) => o.value));
    const keep = this.values.filter((v) => !visible.has(v));
    const next = new Set([...keep, ...list.values.filter((v) => visible.has(v))]);
    this.setValues(this.allOptions.map((o) => o.value).filter((v) => next.has(v)));
    emit(this, "input");
  };

  private setValues(values: string[]) {
    this.values = [...new Set(values)];
  }

  private reset = () => {
    if (this.isDisabled) return;
    this.setValues([]);
    emit(this, "input");
    emit(this, "change");
  };

  private apply = () => { if (!this.isDisabled) emit(this, "change"); };

  /** ↓ in the field moves into the list; ↑ on the first option moves back. */
  private onSearchKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowDown" || e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
    const list = this.renderRoot.querySelector<BkListbox>("bk-listbox");
    if (!list || !this.shown.length) return;
    e.preventDefault();
    list.focus();
  };

  private onListKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowUp" || e.shiftKey || e.altKey || e.ctrlKey || e.metaKey) return;
    const list = e.currentTarget as BkListbox;
    const box = list.shadowRoot?.querySelector("[role=listbox]");
    const active = box?.getAttribute("aria-activedescendant");
    const first = box?.querySelector("[role=option]:not([aria-disabled=true])");
    if (!active || first?.id === active) {
      e.preventDefault();
      e.stopPropagation();
      this.focus();
    }
  };

  render() {
    const name = this.label || this.i18n.t("listSearchLabel");
    const chosen = new Set(this.values);
    const visibleValues = this.shown.filter((o) => chosen.has(o.value)).map((o) => o.value);
    const count = this.values.length;
    return html`<slot @slotchange=${this.readChildren} hidden></slot>
      <bk-input-text part="search" type="search" size=${this.size} aria-label=${name} .value=${this.query} ?disabled=${this.isDisabled}
        placeholder=${this.placeholder || this.i18n.t("listSearchPlaceholder")} autocomplete="off"
        @input=${this.onSearch} @keydown=${this.onSearchKey}></bk-input-text>
      <bk-listbox part="listbox" multiple label=${name} size=${this.size} ?hidden=${!this.shown.length}
        ?disabled=${this.isDisabled} ?required=${this.required} error=${this.invalid ? this.validationText : ""}
        .options=${this.shown} .values=${visibleValues} @input=${this.onList} @change=${(e: Event) => e.stopPropagation()}
        @keydown=${this.onListKey}></bk-listbox>
      ${this.shown.length ? nothing : html`<div class="empty" role="status">${this.i18n.t("listSearchNone")}</div>`}
      <div class="footer" part="footer">
        <span class="count" part="count">${count ? this.i18n.t("selectedCount", { count }) : nothing}</span>
        <bk-button variant="ghost" size="sm" ?disabled=${!count || this.isDisabled} @click=${this.reset}>${this.resetLabel || this.i18n.t("listSearchReset")}</bk-button>
        <bk-button variant="solid" tone="accent" size="sm" ?disabled=${this.isDisabled} @click=${this.apply}>${this.applyLabel || this.i18n.t("listSearchApply")}</bk-button>
      </div>`;
  }
}

define("bk-listbox-search", BkListboxSearch);

declare global {
  interface HTMLElementTagNameMap { "bk-listbox-search": BkListboxSearch; }
}
