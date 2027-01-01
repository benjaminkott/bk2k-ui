import { css, html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { live } from "lit/directives/live.js";
import { ChoiceField, choiceFieldStyles } from "../internal/choice-field.js";
import { define } from "../internal/define.js";
import { emit, emitDetail } from "../internal/events.js";
import { edgeOption, matchesText } from "../internal/options.js";
import { ResultsKeys } from "../internal/results-keys.js";
import { LateLoad } from "../internal/late.js";
import { lateParts } from "#bk/internal/late/bk-input-search.js";
import "./bk-icon.js";
import "./bk-spinner.js";
import { submitImplicitly } from "../internal/submit.js";
import "../icons/set/search.js";
import "#bk/i18n/parts/en/components/bk-input-search.js";
import "#bk/i18n/parts/de/components/bk-input-search.js";
function splitWords(text) {
  return text.match(/(?:[^\s"]|"[^"]*"?)+/g) ?? [];
}
function quote(value) {
  return /[\s"]/.test(value) ? `"${value.replace(/"/g, "")}"` : value;
}
function clauseText(c) {
  return `${c.negated ? "-" : ""}${c.key}:${quote(c.value)}`;
}
const QUALIFIER = "q:";
const VALUE = "v:";
const tokenParts = new LateLoad(lateParts, "bk-chip");
class BkInputSearch extends ChoiceField {
  static properties = {
    ...ChoiceField.properties,
    qualifiers: { attribute: false },
    enterKeyHint: { attribute: "enterkeyhint" },
    suggest: { attribute: false },
    resultsId: { attribute: "results" },
    tokens: { state: true },
    text: { state: true },
    results: { state: true }
  };
  /** Initial value, restored on form reset. */
  defaultValue = "";
  visible = [];
  committed = "";
  timer;
  controller;
  asked = "";
  resultsKeys = new ResultsKeys(this);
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
  set value(v) {
    const old = this.value;
    const { tokens, text } = this.parse(v === void 0 || v === null ? "" : String(v));
    this.tokens = tokens;
    this.text = text;
    this.requestUpdate("value", old);
  }
  /** The qualifier with this key, ignoring case. */
  qualifier(key) {
    const k = key.toLowerCase();
    return this.qualifiers.find((q) => q.key.toLowerCase() === k);
  }
  /** The filter that a word means, or undefined (unknown key, no value yet). */
  asClause(word) {
    const m = /^(-?)([^\s:"]+):(.+)$/.exec(word);
    const q = m && this.qualifier(m[2]);
    if (!m || !q)
      return void 0;
    const value = m[3].replace(/^"/, "").replace(/"$/, "");
    return value ? { key: q.key, value, negated: m[1] === "-" } : void 0;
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
    return this.required && !this.value ? { flags: { valueMissing: true }, message: this.i18n.t("valueRequired") } : { flags: {}, message: "" };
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
  /** A suggestion is a part of the query, not a value of the field: no `highlight` event. */
  get highlighted() {
    return void 0;
  }
  /** The word at the end of the text: the one the user is typing. */
  get word() {
    return /\s$/.test(this.text) ? "" : splitWords(this.text).at(-1) ?? "";
  }
  static normalize(values) {
    return (values ?? []).map((v) => typeof v === "string" ? { value: v, label: v } : { value: v.value, label: v.label ?? v.value });
  }
  /** The rows for the current word: qualifiers, or the values of the qualifier before the colon. */
  computeRows() {
    const m = /^(-?)([^\s:"]*)(?::(.*))?$/.exec(this.word);
    if (!m)
      return [];
    const locale = this.i18n.locale;
    if (m[3] !== void 0) {
      const q = this.qualifier(m[2]);
      if (!q)
        return [];
      const typed2 = m[3].replace(/^"/, "").replace(/"$/, "");
      const own = BkInputSearch.normalize(q.type === "boolean" && !q.values ? ["true", "false"] : q.values);
      const list = [...own, ...this.results.map((o) => ({ value: o.value, label: o.label }))];
      return list.filter((v, i) => list.findIndex((x) => x.value === v.value) === i && (!typed2 || matchesText(v.label, typed2, locale) || matchesText(v.value, typed2, locale))).map((v) => ({ value: `${VALUE}${q.key}\0${v.value}`, label: v.label }));
    }
    const typed = m[2];
    return this.qualifiers.filter((q) => !typed || matchesText(q.key, typed, locale) || !!q.label && matchesText(q.label, typed, locale)).map((q) => ({ value: `${QUALIFIER}${q.key}`, label: `${q.key}:`, description: q.label }));
  }
  /** With `qualifiers`, the field renders with its chips. */
  renderParts() {
    return this.qualifiers?.length ? tokenParts.start() : void 0;
  }
  willUpdate(changed) {
    super.willUpdate(changed);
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
    const ask = `${q.key}\0${typed}`;
    if (ask === this.asked)
      return;
    this.asked = ask;
    this.loading = true;
    this.timer = setTimeout(async () => {
      const controller = this.controller = new AbortController();
      try {
        const found = await this.suggest(q.key, typed, controller.signal);
        if (controller.signal.aborted)
          return;
        this.results = (found ?? []).map((v) => typeof v === "string" ? { value: v, label: v } : { value: v.value, label: v.label ?? v.value });
      } catch {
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
    const [key, value] = o.value.slice(VALUE.length).split("\0");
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
      setTimeout(() => submitImplicitly(form));
  }
  /* ---------- events ---------- */
  onInput(e) {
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
    if (!this.popupShown && this.resultsKeys.enter(e))
      return;
    switch (e.key) {
      case "ArrowDown":
      case "ArrowUp":
        if (!this.expanded) {
          e.preventDefault();
          this.open(e.key === "ArrowDown" ? 1 : -1);
        } else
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
    if (path.some((n) => n instanceof Element && (n.localName === "bk-chip" || n.classList.contains("clear") || n.parentElement === this && n.slot === "end")))
      return;
    this.control?.focus();
  }
  onTokenRemove(e, i) {
    e.stopPropagation();
    this.removeToken(i);
    this.control?.focus();
  }
  /* ---------- render ---------- */
  render() {
    const has = this.tokens.length > 0;
    const count = this.i18n.t("searchFilters", { count: this.tokens.length });
    const desc = this.descriptionIds(has ? "count" : void 0);
    const listId = `${this.key}-list`;
    const name = this.label ? void 0 : this.forwardedName;
    const expanded = this.popupShown;
    const removable = this.changeable;
    return html`<div class="field-root" @focusout=${this.onFocusOut}>
      ${this.renderField(html`<div class="${this.boxClass}${has ? " has-tokens" : ""}${expanded ? " open" : ""}" part="box" @click=${this.onBoxClick}>
          ${this.renderStart()}
          <div class="values">
            <span class="tokens">${this.tokens.map((t, i) => html`<bk-chip part="token" size=${this.size} ?removable=${removable}
              remove-label=${this.i18n.t("removeItem", { item: clauseText(t) })} @remove=${(e) => this.onTokenRemove(e, i)}>${clauseText(t)}</bk-chip>`)}</span>
            <input part="input" id="control" type="search" role="combobox" autocomplete="off" autocapitalize="off" spellcheck="false"
              enterkeyhint=${this.enterKeyHint || "search"} .value=${live(this.text)} placeholder=${ifDefined(has ? void 0 : this.placeholder)}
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
export {
  BkInputSearch,
  clauseText
};
//# sourceMappingURL=bk-input-search.js.map
