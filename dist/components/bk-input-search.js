import { css, html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { live } from "lit/directives/live.js";
import { ChoiceField, choiceFieldStyles } from "../internal/choice-field.js";
import { define } from "../internal/define.js";
import { emit, emitDetail } from "../internal/events.js";
import { edgeOption, matchesText } from "../internal/options.js";
import "./bk-chip.js";
import "./bk-icon.js";
import "./bk-spinner.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/search.js";
/** The words of a query: runs of text where a quoted part keeps its spaces. */
function splitWords(text) {
    return text.match(/(?:[^\s"]|"[^"]*"?)+/g) ?? [];
}
/** A value for a query: in quotes when it holds a space or a quote. */
function quote(value) {
    return /[\s"]/.test(value) ? `"${value.replace(/"/g, "")}"` : value;
}
/** The query text of one filter. */
export function clauseText(c) {
    return `${c.negated ? "-" : ""}${c.key}:${quote(c.value)}`;
}
/** What the suggestion rows carry: a qualifier to complete, or a value to take. */
const QUALIFIER = "q:";
const VALUE = "v:";
/**
 * A search field with query syntax: `status:open owner:"Alex Rivera" invoice`. Typed filters turn into
 * removable tokens, the list suggests the qualifiers and their values, and the field says what it
 * understood. It replaces the string parsing that apps do by hand.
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
 *   or leaves the field, or takes a suggestion. A value with spaces goes in quotes (`owner:"Alex Rivera"`). A `-` before the
 *   key excludes (`-status:closed`). A word with an unknown key stays text.
 * - **Suggestions** (combobox, list autocomplete): the word that the caret ends names a qualifier, so the list
 *   offers the qualifiers; after the colon it offers the values (`values` of the qualifier, and `suggest` for values
 *   from a server). ↓ opens the list with all qualifiers.
 * - **Search**: Enter without a highlighted suggestion fires a cancelable `search` with `{ query, clauses, text }`.
 *   If nobody cancels it, a form around the field submits. `input` and `change` fire like in `bk-input-text`; `change`
 *   also when a token is added or removed.
 * - **Backspace** in an empty field turns the last token back into text that the user can edit.
 * - The field announces the number of filters (i18n `searchFilters`).
 *
 * i18n keys: `searchFilters`, `removeItem`, `clear`, `searchQualifiers`, `searchSuggestions`, `valueRequired`.
 * `clear-label` overrides per instance.
 *
 * @keyboard ↓, ↑ - Open the suggestions and move down or up.
 * @keyboard Enter - Take the highlighted suggestion, else make tokens and search.
 * @keyboard Escape - Close the suggestions.
 * @keyboard Backspace - In an empty field, turn the last token into text.
 * @a11y WAI-ARIA APG combobox with list autocomplete. Focus stays in the text field; `aria-activedescendant` marks the suggestion. Tokens are chips with a remove button; a live region announces the number of filters.
 * @slot start - Leading content inside the box. The field shows a magnifier unless it has an `icon` (`icon=""` shows none).
 * @slot end - Trailing content inside the box.
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. Replaces the `hint` text. The control takes it as its description.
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
 * @cssprop --bk-input-search-popup-radius - Popup corner radius (default --bk-radius-md).
 * @cssprop --bk-input-search-popup-shadow - Popup shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-input-search-popup-padding - Space between popup edge and rows (default --bk-space-1).
 * @cssprop --bk-input-search-popup-offset - Gap between box and popup (default --bk-space-1).
 * @cssprop --bk-input-search-popup-max-height - Popup max height (default --bk-popup-height-sm, at most half the viewport).
 * @cssprop --bk-listbox-option-* - The suggestions are listbox rows: the `<bk-listbox>` option tokens apply.
 * @cssprop --bk-field-* - Shared field tokens, see `<bk-input-text>`.
 * @fires {Event} input - On every edit of the text, and when a token is removed or the field is cleared.
 * @fires {Event} change - When the user commits: Enter, leaving the field, a token added or removed, cleared.
 * @fires {CustomEvent<SearchDetail>} search - `CustomEvent<SearchDetail>`. Cancelable: cancel it to keep a form from submitting.
 * @tag bk-input-search
 */
export class BkInputSearch extends ChoiceField {
    static properties = {
        ...ChoiceField.properties,
        qualifiers: { attribute: false },
        enterKeyHint: { attribute: "enterkeyhint" },
        suggest: { attribute: false },
        tokens: { state: true },
        text: { state: true },
        results: { state: true },
    };
    /** Initial value, restored on form reset. */
    defaultValue = "";
    visible = [];
    committed = "";
    timer;
    controller;
    asked = "";
    constructor() {
        super();
        this.qualifiers = [];
        this.enterKeyHint = "";
        this.tokens = [];
        this.text = "";
        this.results = [];
    }
    static styles = [...choiceFieldStyles("input-search"), css `
    :host { --_bk-text-field-font-size: var(--bk-input-search-font-size); }
    .box { cursor: text; padding-inline-end: var(--bk-field-padding-md, var(--bk-space-3)); }
    :host([size="sm"]) .box { padding-inline-end: var(--bk-field-padding-sm, var(--bk-space-2)); }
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
      align-self: flex-start; margin-block-start: calc((var(--_bk-search-line) - var(--_bk-control-icon)) / 2);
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
    set value(v) {
        const old = this.value;
        const { tokens, text } = this.parse(v === undefined || v === null ? "" : String(v));
        this.tokens = tokens;
        this.text = text;
        this.requestUpdate("value", old);
    }
    /** The qualifier with this key, ignoring case. */
    qualifier(key) {
        const k = key.toLowerCase();
        return this.qualifiers.find((q) => q.key.toLowerCase() === k);
    }
    /** The filter that a word stands for, or undefined (unknown key, no value yet). */
    asClause(word) {
        const m = /^(-?)([^\s:"]+):(.+)$/.exec(word);
        const q = m && this.qualifier(m[2]);
        if (!m || !q)
            return undefined;
        const value = m[3].replace(/^"/, "").replace(/"$/, "");
        return value ? { key: q.key, value, negated: m[1] === "-" } : undefined;
    }
    /** A query string as tokens and free text. */
    parse(query) {
        const tokens = [];
        const free = [];
        for (const word of splitWords(query)) {
            const c = this.asClause(word);
            if (c)
                tokens.push(c);
            else
                free.push(word);
        }
        return { tokens, text: free.join(" ") };
    }
    formValue() {
        return this.value || null;
    }
    resetValue() {
        this.value = this.defaultValue;
        this.committed = this.value;
    }
    restoreValue(state) {
        this.value = state;
    }
    computeValidity() {
        return this.required && !this.value
            ? { flags: { valueMissing: true }, message: this.i18n.t("valueRequired") }
            : { flags: {}, message: "" };
    }
    get filled() {
        return this.tokens.length > 0 || !!this.text;
    }
    emptyValue() {
        this.tokens = [];
        this.text = "";
        this.results = [];
        this.committed = "";
    }
    get leadIcon() {
        return this.icon ?? "search";
    }
    get control() {
        return this.renderRoot?.querySelector("input") ?? null;
    }
    connectedCallback() {
        super.connectedCallback();
        if (!this.defaultValue)
            this.defaultValue = this.getAttribute("value") ?? "";
        this.committed = this.value;
    }
    disconnectedCallback() {
        super.disconnectedCallback();
        clearTimeout(this.timer);
        this.controller?.abort();
    }
    /* ---------- suggestions ---------- */
    get rows() {
        return this.visible;
    }
    get popupShown() {
        return this.expanded && this.visible.length > 0;
    }
    /** The word at the end of the text: the one the user is typing. */
    get word() {
        return /\s$/.test(this.text) ? "" : splitWords(this.text).at(-1) ?? "";
    }
    static normalize(values) {
        return (values ?? []).map((v) => (typeof v === "string" ? { value: v, label: v } : { value: v.value, label: v.label ?? v.value }));
    }
    /** The rows for the current word: qualifiers, or the values of the qualifier before the colon. */
    computeRows() {
        const m = /^(-?)([^\s:"]*)(?::(.*))?$/.exec(this.word);
        if (!m)
            return [];
        const locale = this.i18n.locale;
        if (m[3] !== undefined) {
            const q = this.qualifier(m[2]);
            if (!q)
                return [];
            const typed = m[3].replace(/^"/, "").replace(/"$/, "");
            const own = BkInputSearch.normalize(q.type === "boolean" && !q.values ? ["true", "false"] : q.values);
            const list = [...own, ...this.results.map((o) => ({ value: o.value, label: o.label }))];
            return list
                .filter((v, i) => list.findIndex((x) => x.value === v.value) === i && (!typed || matchesText(v.label, typed, locale) || matchesText(v.value, typed, locale)))
                .map((v) => ({ value: `${VALUE}${q.key}\u0000${v.value}`, label: v.label }));
        }
        const typed = m[2];
        return this.qualifiers
            .filter((q) => !typed || matchesText(q.key, typed, locale) || (!!q.label && matchesText(q.label, typed, locale)))
            .map((q) => ({ value: `${QUALIFIER}${q.key}`, label: `${q.key}:`, description: q.label }));
    }
    willUpdate(changed) {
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
        if (this.activeIndex >= this.visible.length)
            this.activeIndex = -1;
        this.frameRows(changed.has("activeIndex") || changed.has("expanded") || changed.has("text"));
    }
    /** Asks `suggest` for the values of the word after the colon. */
    scheduleSuggest() {
        const m = /^-?([^\s:"]+):(.*)$/.exec(this.word);
        const q = m && this.qualifier(m[1]);
        clearTimeout(this.timer);
        this.controller?.abort();
        if (!this.suggest || !q) {
            if (this.results.length)
                this.results = [];
            this.asked = "";
            return;
        }
        const typed = m[2].replace(/^"/, "").replace(/"$/, "");
        const ask = `${q.key}\u0000${typed}`;
        if (ask === this.asked)
            return;
        this.asked = ask;
        this.loading = true;
        this.timer = setTimeout(async () => {
            const controller = (this.controller = new AbortController());
            try {
                const found = await this.suggest(q.key, typed, controller.signal);
                if (controller.signal.aborted)
                    return;
                this.results = (found ?? []).map((v) => (typeof v === "string" ? { value: v, label: v } : { value: v.value, label: v.label ?? v.value }));
            }
            catch {
                if (!controller.signal.aborted)
                    this.results = [];
            }
            if (!controller.signal.aborted)
                this.loading = false;
        }, 150);
    }
    /** Click or Enter on a row: a qualifier completes the word to `key:`, a value makes the token. */
    pickRow(i) {
        const o = this.visible[i];
        if (!o || o.disabled)
            return;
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
        const [key, value] = o.value.slice(VALUE.length).split("\u0000");
        this.text = head.trimEnd() ? `${head.trimEnd()} ` : "";
        this.addTokens([{ key, value, negated }]);
        this.close();
    }
    /* ---------- tokens ---------- */
    addTokens(list) {
        const fresh = list.filter((c) => !this.tokens.some((t) => clauseText(t) === clauseText(c)));
        if (fresh.length)
            this.tokens = [...this.tokens, ...fresh];
        this.commit();
    }
    /** Turns the finished words of the text into tokens. Returns true when it made one. */
    extractTokens() {
        const keep = [];
        const made = [];
        for (const word of splitWords(this.text)) {
            const c = this.asClause(word);
            if (c)
                made.push(c);
            else
                keep.push(word);
        }
        if (!made.length)
            return false;
        const trailing = /\s$/.test(this.text) && keep.length > 0;
        this.text = keep.join(" ") + (trailing ? " " : "");
        this.addTokens(made);
        return true;
    }
    removeToken(i) {
        if (!this.changeable)
            return;
        this.tokens = this.tokens.filter((_, n) => n !== i);
        emit(this, "input");
        this.commit();
    }
    /** Fires `change` when the query differs from the last commit. */
    commit() {
        if (this.value === this.committed)
            return;
        this.committed = this.value;
        emit(this, "change");
    }
    runSearch() {
        this.extractTokens();
        const detail = { query: this.value, clauses: [...this.tokens], text: this.text.trim() };
        this.commit();
        const go = emitDetail(this, "search", detail, true);
        const form = this.internals.form;
        if (go && form)
            setTimeout(() => form.requestSubmit());
    }
    /* ---------- events ---------- */
    onInput(e) {
        // The native input event is composed and reaches outside listeners itself, after this runs: they read the new value.
        this.text = e.target.value;
        if (/\s$/.test(this.text) && (this.text.match(/"/g)?.length ?? 0) % 2 === 0) {
            this.extractTokens();
        }
        this.expanded = !!this.word;
        this.activeIndex = -1;
        this.scheduleSuggest();
    }
    open(move) {
        if (!this.changeable)
            return;
        this.expanded = true;
        this.visible = this.computeRows();
        this.activeIndex = edgeOption(this.visible, move);
    }
    onKeydown(e) {
        if (!this.changeable || e.isComposing)
            return;
        switch (e.key) {
            case "ArrowDown":
            case "ArrowUp":
                if (!this.expanded) {
                    e.preventDefault();
                    this.open(e.key === "ArrowDown" ? 1 : -1);
                }
                else
                    this.listKey(e, false);
                return;
            case "PageDown":
            case "PageUp":
                this.listKey(e, false);
                return;
            case "Enter":
                e.preventDefault();
                if (this.popupShown && this.activeIndex >= 0)
                    this.pickRow(this.activeIndex);
                else {
                    this.close();
                    this.runSearch();
                }
                return;
            case "Backspace": {
                const el = e.target;
                if (this.text === "" && el.selectionStart === 0 && this.tokens.length) {
                    e.preventDefault();
                    const last = this.tokens.at(-1);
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
    onFocusOut(e) {
        if (!this.focusLeft(e))
            return;
        this.close();
        this.extractTokens();
        this.commit();
    }
    onBoxClick(e) {
        if (!this.changeable)
            return;
        const path = e.composedPath();
        if (path.some((n) => n instanceof Element && (n.localName === "bk-chip" || n.classList.contains("clear") || (n.parentElement === this && n.slot === "end"))))
            return;
        this.control?.focus();
    }
    onTokenRemove(e, i) {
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
        return html `<div @focusout=${this.onFocusOut}>
      ${this.renderField(html `<div class="${this.boxClass}${has ? " has-tokens" : ""}${expanded ? " open" : ""}" part="box" @click=${this.onBoxClick}>
          ${this.renderStart()}
          <div class="values">
            <span class="tokens">${this.tokens.map((t, i) => html `<bk-chip part="token" size=${this.size} ?removable=${removable}
              remove-label=${this.i18n.t("removeItem", { item: clauseText(t) })} @remove=${(e) => this.onTokenRemove(e, i)}>${clauseText(t)}</bk-chip>`)}</span>
            <input part="input" id="control" type="search" role="combobox" autocomplete="off" autocapitalize="off" spellcheck="false"
              enterkeyhint=${this.enterKeyHint || "search"} .value=${live(this.text)} placeholder=${ifDefined(has ? undefined : this.placeholder)}
              ?disabled=${this.isDisabled}
              aria-autocomplete="list" aria-expanded=${expanded ? "true" : "false"} aria-controls=${listId}
              aria-activedescendant=${ifDefined(this.activeId)} aria-label=${ifDefined(name)}
              aria-describedby=${ifDefined(desc)} aria-required=${this.required ? "true" : "false"}
              aria-invalid=${this.showInvalid ? "true" : "false"}
              @input=${this.onInput} @change=${(e) => e.stopPropagation()} @keydown=${this.onKeydown} />
          </div>
          ${this.renderClear()}
          ${this.renderEnd()}
        </div>`)}
      <div popover="manual" part="popup" @toggle=${this.onPopupToggle} @mousedown=${(e) => e.preventDefault()}>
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
//# sourceMappingURL=bk-input-search.js.map