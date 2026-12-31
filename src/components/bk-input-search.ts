import { css, html, nothing, type PropertyValues } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { live } from "lit/directives/live.js";
import { ChoiceField, choiceFieldStyles } from "../internal/choice-field.js";
import { define } from "../internal/define.js";
import { emit, emitDetail } from "../internal/events.js";
import { edgeOption, matchesText, type ListboxOption } from "../internal/options.js";
import { ResultsKeys } from "../internal/results-keys.js";
import { LateLoad } from "../internal/late.js";
import { lateParts } from "#bk/internal/late/bk-input-search.js";
import "./bk-icon.js";
import "./bk-spinner.js";
import { submitImplicitly } from "../internal/submit.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/search.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-input-search.js";
import "#bk/i18n/parts/de/components/bk-input-search.js";
import "#bk/i18n/parts/load/components/bk-input-search.js";
// end of texts

/** A word the user can search by: `status:open`. */
export interface SearchQualifier {
  /** The word before the colon, no spaces. */
  key: string;
  /** What it means ("Invoice number"), shown next to the key in the suggestions. */
  label?: string;
  /** Values to suggest after the colon. A string is its own label. */
  values?: (string | { value: string; label?: string })[];
  /** The kind of value. `boolean` suggests `true` and `false`. */
  type?: "text" | "number" | "date" | "boolean";
}

/** One filter of the query. */
export interface SearchClause {
  key: string;
  value: string;
  /** The filter excludes the matches (`-status:open`). */
  negated: boolean;
}

/** Detail of the `search` event. */
export interface SearchDetail {
  /** The whole query as a string, like `value`. */
  query: string;
  /** The filters, in the order of the tokens. */
  clauses: SearchClause[];
  /** The free text that is no filter. */
  text: string;
}

/** A function that returns values for a qualifier. The field calls it (debounced) while the user types after the colon. */
export type SearchSuggest = (key: string, query: string, signal: AbortSignal) => Promise<(string | { value: string; label?: string })[]>;

/** The words of a query: runs of text. A quoted part can contain spaces. */
function splitWords(text: string) {
  return text.match(/(?:[^\s"]|"[^"]*"?)+/g) ?? [];
}

/** A value for a query: in quotes when it contains a space or a quote. */
function quote(value: string) {
  return /[\s"]/.test(value) ? `"${value.replace(/"/g, "")}"` : value;
}

/** The query text of one filter. */
export function clauseText(c: SearchClause) {
  return `${c.negated ? "-" : ""}${c.key}:${quote(c.value)}`;
}

/** The data of a suggestion row: a qualifier to complete, or a value to take. */
const QUALIFIER = "q:";
const VALUE = "v:";

const tokenParts = new LateLoad(lateParts, "bk-chip");

/**
 * A search field with query syntax: `status:open owner:"Alex Rivera" invoice`. Typed filters turn
 * into removable tokens. The list suggests the qualifiers and their values. The field announces the
 * filters that it found. It replaces the string parsing that apps do by hand.
 *
 * ```html
 * <bk-input-search name="q" label="Search" .qualifiers=${[
 *   { key: "status", label: "Status", values: ["open", "closed"] },
 *   { key: "owner", label: "Owner" },
 * ]}></bk-input-search>
 * ```
 *
 * - **Value**: the query as a string, tokens first, then the free text (`status:open invoice`). Set `value`
 *   with such a string to fill the field. The field is form-associated and submits `value` like a native search input.
 * - **Tokens**: a word `key:value` of a known qualifier becomes a token when the user types a space, presses Enter
 *   or leaves the field, or chooses a suggestion. Put a value with spaces in quotes (`owner:"Alex
 *   Rivera"`). A `-` before the key excludes the matches (`-status:closed`). A word with an unknown
 *   key stays text.
 * - **Suggestions** (combobox, list autocomplete): the word that ends at the caret is a qualifier
 *   name, so the list offers the qualifiers. After the colon, the list offers the values (`values`
 *   of the qualifier, and `suggest` for values from a server). ↓ opens the list with all
 *   qualifiers.
 * - **Search**: Enter without a highlighted suggestion fires a cancelable `search` with `{ query, clauses, text }`.
 *   If nobody cancels it, a form around the field submits. `input` and `change` fire as in
 *   `bk-input-text`. `change` also fires when the user adds or removes a token.
 * - **Backspace** in an empty field turns the last token back into text that the user can edit.
 * - The field announces the number of filters (i18n `searchFilters`).
 *
 * **A search as the start page.** The field takes its size from tokens: `size="lg"` with `--bk-field-height-lg`,
 * `--bk-field-padding-lg`, `--bk-field-radius`, `--bk-field-icon-size` and `--bk-input-search-font-size`. `results` names
 * the results by their `id`: ↓ in the field moves the focus to the first result, and ↑ in the first row of the results
 * moves it back. Results are the radios of a `<bk-radio-group>`, links (a `<bk-card href>`, a `<bk-item href>`, an `<a>`),
 * the rows of a selectable `<bk-item-group>` and elements with `tabindex="0"`. Between links and rows the arrow keys
 * move as in a grid. The results are in the same document or shadow root as the field.
 *
 * While the suggestions show, ↓ moves in them. With `results`, Alt + ↓ opens the suggestions.
 *
 * i18n keys: `searchFilters`, `removeItem`, `clear`, `searchQualifiers`, `searchSuggestions`, `valueRequired`.
 * `clear-label` overrides the text for one instance.
 *
 * @keyboard ↓, ↑ - Open the suggestions and move down or up.
 * @keyboard ↓ - With `results`, while no suggestions show: move the focus to the first result.
 * @keyboard ↑ - In the first row of the results: move the focus back to the field.
 * @keyboard Alt + ↓ - Open the suggestions, also with `results`.
 * @keyboard Enter - Choose the highlighted suggestion. Without a highlighted suggestion, make tokens and search.
 * @keyboard Escape - Close the suggestions.
 * @keyboard Backspace - In an empty field, turn the last token into text.
 * @a11y WAI-ARIA APG combobox with list autocomplete. The focus stays in the text field. `aria-activedescendant` marks the suggestion. Tokens are chips with a remove button. A live region announces the number of filters.
 * @slot start - Leading content inside the box. The field shows a magnifier unless it has an `icon` (`icon=""` shows none).
 * @slot end - Trailing content inside the box.
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. Replaces the `hint` text. The control uses it as its description.
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The `<label>`.
 * @csspart box - The bordered box.
 * @csspart token - Each filter token (a `<bk-chip>`).
 * @csspart input - The text `<input>` (role=combobox).
 * @csspart clear-button - The clear button of `clearable`.
 * @csspart popup - The suggestions popup surface.
 * @csspart listbox - The list inside the popup.
 * @csspart option - Each suggestion.
 * @csspart hint - Hint text.
 * @csspart error - Error text.
 * @cssprop --bk-input-search-token-gap - Space between the tokens and the text (default --bk-space-1).
 * @cssprop --bk-input-search-font-size - Text size in the box (default from `size`).
 * @cssprop --bk-input-search-input-min-width - Narrowest text field next to the tokens before it wraps (default 6ch).
 * @cssprop --bk-input-search-popup-bg - Popup background (default --bk-layer-overlay-bg).
 * @cssprop --bk-input-search-popup-border - Popup border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-input-search-popup-radius - Popup corner radius (default --bk-row-radius + the padding + the border: concentric with the rows).
 * @cssprop --bk-input-search-popup-shadow - Popup shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-input-search-popup-padding - Space between popup edge and rows (default --bk-space-1).
 * @cssprop --bk-input-search-popup-offset - Gap between box and popup (default --bk-space-1).
 * @cssprop --bk-input-search-popup-max-height - Popup max height (default --bk-popup-height-sm, at most half the viewport).
 * @cssprop --bk-listbox-option-* - The suggestions are listbox rows: the `<bk-listbox>` option tokens apply.
 * @cssprop --bk-field-* - Shared field tokens, see `<bk-input-text>`.
 * @fires {Event} input - On every edit of the text, and when a token is removed or the field is cleared.
 * @fires {Event} change - When the user commits: Enter, leaving the field, adding or removing a token, or clearing.
 * @fires {CustomEvent<SearchDetail>} search - `CustomEvent<SearchDetail>`. Cancelable. Cancel it to stop a form from submitting.
 * @tag bk-input-search
 */
export class BkInputSearch extends ChoiceField {
  static properties = {
    ...ChoiceField.properties,
    qualifiers: { attribute: false },
    enterKeyHint: { attribute: "enterkeyhint" },
    suggest: { attribute: false },
    resultsId: { attribute: "results" },
    tokens: { state: true },
    text: { state: true },
    results: { state: true },
  };

  /** Label of the Enter key on a phone keyboard (default `search`), like the native `enterkeyhint`. */
  declare enterKeyHint: string;
  /** The words the user can search by, see `SearchQualifier`. */
  declare qualifiers: SearchQualifier[];
  /** Async values after the colon, see `SearchSuggest`. */
  declare suggest: SearchSuggest | undefined;
  /** The `id` of the element with the results of a search: ↓ moves the focus from the field to the first result, ↑ in the first row moves it back. */
  declare resultsId: string | undefined;
  private declare tokens: SearchClause[];
  /** Content of the text field. */
  private declare text: string;
  /** Values from `suggest` for the current word. */
  private declare results: ListboxOption[];

  /** Initial value, restored on form reset. */
  defaultValue = "";

  private visible: ListboxOption[] = [];
  private committed = "";
  private timer?: ReturnType<typeof setTimeout>;
  private controller?: AbortController;
  private asked = "";
  private resultsKeys = new ResultsKeys(this);

  constructor() {
    super();
    this.qualifiers = [];
    this.enterKeyHint = "";
    this.tokens = [];
    this.text = "";
    this.results = [];
  }

  static styles = [...choiceFieldStyles("input-search"), css`
    :host { --_bk-text-field-font-size: var(--bk-input-search-font-size); }
    .box { cursor: text; padding-inline-end: var(--bk-field-padding-md, var(--bk-space-3)); }
    :host([size="sm"]) .box { padding-inline-end: var(--bk-field-padding-sm, var(--bk-space-2)); }
    /* The clear button is as far from the end of the box as from its top, as in bk-input-text. */
    :host .box:has(.action) { padding-inline-end: var(--_bk-control-box-inset); }
    .values { flex: 1; min-width: 0; display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-input-search-token-gap, var(--bk-space-1)); }
    .box.has-tokens { padding-block: var(--bk-space-1); }
    :host([size="sm"]) .box.has-tokens { padding-block: var(--bk-space-0); }
    /* With tokens that wrap, the lead icon stays on the middle of the first line, not of the whole box.
       The first line is as tall as the box with one line, without its padding and border. */
    .box.has-tokens {
      --_bk-search-line: calc(var(--bk-field-height-md, var(--bk-control-md)) - 2 * var(--bk-space-1) - 2 * var(--bk-field-border-width, var(--bk-border-width)));
    }
    :host([size="sm"]) .box.has-tokens {
      --_bk-search-line: calc(var(--bk-field-height-sm, var(--bk-control-sm)) - 2 * var(--bk-space-0) - 2 * var(--bk-field-border-width, var(--bk-border-width)));
    }
    :host([size="lg"]) .box.has-tokens {
      --_bk-search-line: calc(var(--bk-field-height-lg, var(--bk-control-lg)) - 2 * var(--bk-space-1) - 2 * var(--bk-field-border-width, var(--bk-border-width)));
    }
    .box.has-tokens bk-icon.lead, .box.has-tokens ::slotted(bk-icon[slot="start"]) {
      align-self: flex-start; margin-block-start: calc((var(--_bk-search-line) - var(--bk-field-icon-size, var(--_bk-control-icon))) / 2);
    }
    .tokens { display: contents; }
    bk-chip { max-width: 100%; }
    .has-tokens input { min-width: var(--bk-input-search-input-min-width, 6ch); width: auto; }
    input:disabled { cursor: not-allowed; }
    /* Disabled with chips: the chips keep their text contrast (a dimmed box fails 4.5:1); the sunken fill and the cursor show the state. */
    :host([disabled]) .box.has-tokens { opacity: 1; }
    :host([disabled]) .box.has-tokens input { opacity: var(--bk-disabled-opacity); }
    [role="option"] .label-text, [role="option"] [part="label"] { font-variant-numeric: tabular-nums; }
  `];

  /* ---------- value ---------- */

  /** The query: the tokens, then the free text. */
  get value() {
    return [...this.tokens.map(clauseText), this.text.trim()].filter(Boolean).join(" ");
  }

  set value(v: string) {
    const old = this.value;
    const { tokens, text } = this.parse(v === undefined || v === null ? "" : String(v));
    this.tokens = tokens;
    this.text = text;
    this.requestUpdate("value", old);
  }

  /** The qualifier with this key, ignoring case. */
  private qualifier(key: string) {
    const k = key.toLowerCase();
    return this.qualifiers.find((q) => q.key.toLowerCase() === k);
  }

  /** The filter that a word means, or undefined (unknown key, no value yet). */
  private asClause(word: string): SearchClause | undefined {
    const m = /^(-?)([^\s:"]+):(.+)$/.exec(word);
    const q = m && this.qualifier(m[2]!);
    if (!m || !q) return undefined;
    const value = m[3]!.replace(/^"/, "").replace(/"$/, "");
    return value ? { key: q.key, value, negated: m[1] === "-" } : undefined;
  }

  /** A query string as tokens and free text. */
  private parse(query: string) {
    const tokens: SearchClause[] = [];
    const free: string[] = [];
    for (const word of splitWords(query)) {
      const c = this.asClause(word);
      if (c) tokens.push(c);
      else free.push(word);
    }
    return { tokens, text: free.join(" ") };
  }

  protected formValue() {
    return this.value || null;
  }

  protected resetValue() {
    this.value = this.defaultValue;
    this.committed = this.value;
  }

  protected restoreValue(state: string) {
    this.value = state;
  }

  protected computeValidity() {
    return this.required && !this.value
      ? { flags: { valueMissing: true } as ValidityStateFlags, message: this.i18n.t("valueRequired") }
      : { flags: {}, message: "" };
  }

  protected get filled() {
    return this.tokens.length > 0 || !!this.text;
  }

  protected emptyValue() {
    this.tokens = [];
    this.text = "";
    this.results = [];
    this.committed = "";
  }

  protected get leadIcon() {
    return this.icon ?? "search";
  }

  protected get control() {
    return this.renderRoot?.querySelector<HTMLInputElement>("input") ?? null;
  }

  connectedCallback() {
    super.connectedCallback();
    if (!this.defaultValue) this.defaultValue = this.getAttribute("value") ?? "";
    this.committed = this.value;
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    clearTimeout(this.timer);
    this.controller?.abort();
  }

  /* ---------- suggestions ---------- */

  protected get rows() {
    return this.visible;
  }

  protected get popupShown() {
    return this.expanded && this.visible.length > 0;
  }

  /** A suggestion is a part of the query, not a value of the field: no `highlight` event. */
  protected get highlighted() {
    return undefined;
  }

  /** The word at the end of the text: the one the user is typing. */
  private get word() {
    return /\s$/.test(this.text) ? "" : splitWords(this.text).at(-1) ?? "";
  }

  private static normalize(values: SearchQualifier["values"] | undefined): { value: string; label: string }[] {
    return (values ?? []).map((v) => (typeof v === "string" ? { value: v, label: v } : { value: v.value, label: v.label ?? v.value }));
  }

  /** The rows for the current word: qualifiers, or the values of the qualifier before the colon. */
  private computeRows(): ListboxOption[] {
    const m = /^(-?)([^\s:"]*)(?::(.*))?$/.exec(this.word);
    if (!m) return [];
    const locale = this.i18n.locale;
    if (m[3] !== undefined) {
      const q = this.qualifier(m[2]!);
      if (!q) return [];
      const typed = m[3].replace(/^"/, "").replace(/"$/, "");
      const own = BkInputSearch.normalize(q.type === "boolean" && !q.values ? ["true", "false"] : q.values);
      const list = [...own, ...this.results.map((o) => ({ value: o.value, label: o.label }))];
      return list
        .filter((v, i) => list.findIndex((x) => x.value === v.value) === i && (!typed || matchesText(v.label, typed, locale) || matchesText(v.value, typed, locale)))
        .map((v) => ({ value: `${VALUE}${q.key}\u0000${v.value}`, label: v.label }));
    }
    const typed = m[2]!;
    return this.qualifiers
      .filter((q) => !typed || matchesText(q.key, typed, locale) || (!!q.label && matchesText(q.label, typed, locale)))
      .map((q) => ({ value: `${QUALIFIER}${q.key}`, label: `${q.key}:`, description: q.label }));
  }

  /** With `qualifiers`, the field renders with its chips. */
  protected scheduleUpdate(): void | Promise<unknown> {
    const wait = this.qualifiers?.length ? tokenParts.start() : undefined;
    return wait ? wait.then(() => super.scheduleUpdate()) : super.scheduleUpdate();
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    // Qualifiers that arrive after a `value` attribute turn its words into tokens.
    if (changed.has("qualifiers") && this.qualifiers.length) {
      const { tokens, text } = this.parse(this.value);
      if (tokens.length !== this.tokens.length) {
        this.tokens = tokens;
        this.text = text;
        this.committed = this.value;
      }
    }
    this.visible = this.computeRows();
    if (this.activeIndex >= this.visible.length) this.activeIndex = -1;
    this.frameRows(changed.has("activeIndex") || changed.has("expanded") || changed.has("text"));
  }

  /** Asks `suggest` for the values of the word after the colon. */
  private scheduleSuggest() {
    const m = /^-?([^\s:"]+):(.*)$/.exec(this.word);
    const q = m && this.qualifier(m[1]!);
    clearTimeout(this.timer);
    this.controller?.abort();
    if (!this.suggest || !q) {
      if (this.results.length) this.results = [];
      this.asked = "";
      return;
    }
    const typed = m![2]!.replace(/^"/, "").replace(/"$/, "");
    const ask = `${q.key}\u0000${typed}`;
    if (ask === this.asked) return;
    this.asked = ask;
    this.loading = true;
    this.timer = setTimeout(async () => {
      const controller = (this.controller = new AbortController());
      try {
        const found = await this.suggest!(q.key, typed, controller.signal);
        if (controller.signal.aborted) return;
        this.results = (found ?? []).map((v) => (typeof v === "string" ? { value: v, label: v } : { value: v.value, label: v.label ?? v.value }));
      } catch {
        if (!controller.signal.aborted) this.results = [];
      }
      if (!controller.signal.aborted) this.loading = false;
    }, 150);
  }

  /** Click or Enter on a row: a qualifier completes the word to `key:`, a value makes the token. */
  protected pickRow(i: number) {
    const o = this.visible[i];
    if (!o || o.disabled) return;
    const word = this.word;
    const head = this.text.slice(0, this.text.length - word.length);
    const negated = word.startsWith("-");
    if (o.value.startsWith(QUALIFIER)) {
      this.text = `${head}${negated ? "-" : ""}${o.value.slice(QUALIFIER.length)}:`;
      this.activeIndex = -1;
      this.expanded = true;
      this.scheduleSuggest();
      return;
    }
    const [key, value] = o.value.slice(VALUE.length).split("\u0000") as [string, string];
    this.text = head.trimEnd() ? `${head.trimEnd()} ` : "";
    this.addTokens([{ key, value, negated }]);
    this.close();
  }

  /* ---------- tokens ---------- */

  private addTokens(list: SearchClause[]) {
    const fresh = list.filter((c) => !this.tokens.some((t) => clauseText(t) === clauseText(c)));
    if (fresh.length) this.tokens = [...this.tokens, ...fresh];
    this.commit();
  }

  /** Turns the finished words of the text into tokens. Returns true when it made one. */
  private extractTokens() {
    const keep: string[] = [];
    const made: SearchClause[] = [];
    for (const word of splitWords(this.text)) {
      const c = this.asClause(word);
      if (c) made.push(c);
      else keep.push(word);
    }
    if (!made.length) return false;
    const trailing = /\s$/.test(this.text) && keep.length > 0;
    this.text = keep.join(" ") + (trailing ? " " : "");
    this.addTokens(made);
    return true;
  }

  private removeToken(i: number) {
    if (!this.changeable) return;
    this.tokens = this.tokens.filter((_, n) => n !== i);
    emit(this, "input");
    this.commit();
  }

  /** Fires `change` when the query differs from the last commit. */
  protected commit() {
    if (this.value === this.committed) return;
    this.committed = this.value;
    emit(this, "change");
  }

  private runSearch() {
    this.extractTokens();
    const detail: SearchDetail = { query: this.value, clauses: [...this.tokens], text: this.text.trim() };
    this.commit();
    const go = emitDetail(this, "search", detail, true);
    const form = this.internals.form;
    if (go && form) setTimeout(() => submitImplicitly(form));
  }

  /* ---------- events ---------- */

  private onInput(e: Event) {
    // The native input event is composed and reaches outside listeners itself, after this runs: they read the new value.
    this.text = (e.target as HTMLInputElement).value;
    if (/\s$/.test(this.text) && (this.text.match(/"/g)?.length ?? 0) % 2 === 0) {
      this.extractTokens();
    }
    this.expanded = !!this.word;
    this.activeIndex = -1;
    this.scheduleSuggest();
  }

  private open(move: -1 | 1) {
    if (!this.changeable) return;
    this.expanded = true;
    this.visible = this.computeRows();
    this.activeIndex = edgeOption(this.visible, move);
  }

  private onKeydown(e: KeyboardEvent) {
    if (!this.changeable || e.isComposing) return;
    // The suggestions come first. Without them, ↓ goes to the results.
    if (!this.popupShown && this.resultsKeys.enter(e)) return;
    switch (e.key) {
      case "ArrowDown":
      case "ArrowUp":
        if (!this.expanded) {
          e.preventDefault();
          this.open(e.key === "ArrowDown" ? 1 : -1);
        } else this.listKey(e, false);
        return;
      case "PageDown":
      case "PageUp":
        this.listKey(e, false);
        return;
      case "Enter":
        e.preventDefault();
        if (this.popupShown && this.activeIndex >= 0) this.pickRow(this.activeIndex);
        else {
          this.close();
          this.runSearch();
        }
        return;
      case "Backspace": {
        const el = e.target as HTMLInputElement;
        if (this.text === "" && el.selectionStart === 0 && this.tokens.length) {
          e.preventDefault();
          const last = this.tokens.at(-1)!;
          this.tokens = this.tokens.slice(0, -1);
          this.text = clauseText(last);
          emit(this, "input");
          this.commit();
          this.close();
        }
        return;
      }
      case "Escape":
        this.escape(e);
        return;
    }
  }

  private onFocusOut(e: FocusEvent) {
    if (!this.focusLeft(e)) return;
    this.close();
    this.extractTokens();
    this.commit();
  }

  private onBoxClick(e: MouseEvent) {
    if (!this.changeable) return;
    const path = e.composedPath();
    if (path.some((n) => n instanceof Element && (n.localName === "bk-chip" || n.classList.contains("clear") || (n.parentElement === this && n.slot === "end")))) return;
    this.control?.focus();
  }

  private onTokenRemove(e: Event, i: number) {
    e.stopPropagation(); // the chip's remove event is internal; the host fires input and change
    this.removeToken(i);
    this.control?.focus();
  }

  /* ---------- render ---------- */

  render() {
    const has = this.tokens.length > 0;
    const count = this.i18n.t("searchFilters", { count: this.tokens.length });
    const desc = this.descriptionIds(has ? "count" : undefined);
    const listId = `${this.key}-list`;
    const name = this.label ? undefined : this.forwardedName;
    const expanded = this.popupShown;
    const removable = this.changeable;
    return html`<div class="field-root" @focusout=${this.onFocusOut}>
      ${this.renderField(html`<div class="${this.boxClass}${has ? " has-tokens" : ""}${expanded ? " open" : ""}" part="box" @click=${this.onBoxClick}>
          ${this.renderStart()}
          <div class="values">
            <span class="tokens">${this.tokens.map((t, i) => html`<bk-chip part="token" size=${this.size} ?removable=${removable}
              remove-label=${this.i18n.t("removeItem", { item: clauseText(t) })} @remove=${(e: Event) => this.onTokenRemove(e, i)}>${clauseText(t)}</bk-chip>`)}</span>
            <input part="input" id="control" type="search" role="combobox" autocomplete="off" autocapitalize="off" spellcheck="false"
              enterkeyhint=${this.enterKeyHint || "search"} .value=${live(this.text)} placeholder=${ifDefined(has ? undefined : this.placeholder)}
              ?disabled=${this.isDisabled}
              aria-autocomplete="list" aria-expanded=${expanded ? "true" : "false"} aria-controls=${listId}
              aria-activedescendant=${ifDefined(this.activeId)} aria-label=${ifDefined(name)}
              aria-describedby=${ifDefined(desc)} aria-required=${this.required ? "true" : "false"}
              aria-invalid=${this.showInvalid ? "true" : "false"}
              @input=${this.onInput} @change=${(e: Event) => e.stopPropagation()} @keydown=${this.onKeydown} />
          </div>
          ${this.renderClear()}
          ${this.renderEnd()}
        </div>`)}
      <div popover="manual" part="popup" @toggle=${this.onPopupToggle} @mousedown=${(e: Event) => e.preventDefault()}>
        <div role="listbox" part="listbox" id=${listId} aria-label=${this.word.includes(":") ? this.i18n.t("searchSuggestions") : this.i18n.t("searchQualifiers")}
            aria-busy=${this.loading ? "true" : nothing}>
          ${this.renderRows()}
        </div>
      </div>
      <div class="sr-only" id="count" role="status">${has ? count : ""}</div>
      <slot></slot>
    </div>`;
  }
}

define("bk-input-search", BkInputSearch);

declare global {
  interface HTMLElementTagNameMap { "bk-input-search": BkInputSearch; }
}
