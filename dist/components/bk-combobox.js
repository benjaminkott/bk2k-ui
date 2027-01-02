import { css, html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { live } from "lit/directives/live.js";
import { ChoiceField, choiceFieldStyles } from "../internal/choice-field.js";
import { define } from "../internal/define.js";
import { emitDetail, emitToggle } from "../internal/events.js";
import { LoadingController } from "../internal/loading.js";
import { edgeOption, matchRanges, sameText, stepOption } from "../internal/options.js";
import { markMatches } from "../internal/match.js";
import { LateLoad } from "../internal/late.js";
import { lateParts } from "#bk/internal/late/bk-combobox.js";
import "./bk-icon.js";
import "./bk-spinner.js";
import { submitOnEnter } from "../internal/submit.js";
import { pastedTags, splitTags, TagSeparators, tagFieldStyles } from "../internal/tags.js";
import "../icons/set/add.js";
import "../icons/set/chevron-down.js";
import "../icons/set/search.js";
import "#bk/i18n/parts/en/components/bk-combobox.js";
import "#bk/i18n/parts/de/components/bk-combobox.js";
import { matchRanges as matchRanges2 } from "../internal/options.js";
const tagParts = new LateLoad(lateParts, "bk-chip");
class BkCombobox extends ChoiceField {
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
    searching: { state: true }
  };
  /** The query of the last search that ended (undefined before the first one). */
  searched;
  /** The label that the field put in the text. Other text is typed text, and new options do not replace it. */
  shownLabel = "";
  /** The spinner row: it waits for `--bk-loading-delay` and stays at least `--bk-loading-min`. */
  loader = new LoadingController(this);
  split = new TagSeparators();
  /** Options that pass the filter, in list order (indexes of `activeIndex`). */
  visible = [];
  /** Labels of values that the user chose earlier, also when the option list has changed since then (async results). */
  labelCache = /* @__PURE__ */ new Map();
  /** The options that match the query, kept while query and options stay the same. */
  matched;
  timer;
  controller;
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
  get tiled() {
    return this.layout === "grid";
  }
  /** A search combobox shows a magnifier and a grid the icon of the choice, unless the field has its own `icon`; `icon=""` shows none. */
  get leadIcon() {
    return this.icon ?? (this.type === "search" ? "search" : this.chosenIcon);
  }
  /** In a grid the user chooses by the picture: the box shows the icon of the chosen option. */
  get chosenIcon() {
    if (!this.tiled || this.multiple || !this.value)
      return void 0;
    return this.allOptions.find((o) => o.value === this.value)?.icon;
  }
  /** A search combobox always has the clear button. */
  get hasClear() {
    return this.clearable || this.type === "search";
  }
  get rowCheck() {
    return this.type !== "search" || this.multiple;
  }
  /** All options: the `search` results if a provider is set, else the children, else `options`. In search mode, the children and `options` give only labels (`labelOf`). */
  get allOptions() {
    return this.search ? this.results : super.allOptions;
  }
  get rows() {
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
  get busy() {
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
  get control() {
    return this.renderRoot?.querySelector("input") ?? null;
  }
  resetValue() {
    super.resetValue();
    this.query = "";
    if (this.multiple)
      this.text = "";
    else
      this.showLabel();
  }
  /** Puts the label of the value in the text field. */
  showLabel() {
    this.text = this.shownLabel = this.labelOf(this.value);
  }
  get changeable() {
    return super.changeable && !this.readonly;
  }
  /** There is typed text or a chosen value: the clear button of `clearable` shows. */
  get filled() {
    return !!this.text || this.selection.length > 0;
  }
  /** Empties the value, the text and the tags. Returns false when no value was chosen (the combobox removed only text). */
  emptyValue() {
    const had = this.selection.length > 0;
    this.query = "";
    this.text = "";
    if (had)
      this.values = [];
    return had ? void 0 : false;
  }
  get requiredMessage() {
    return this.i18n.t(this.allowCustom ? "valueRequired" : "selectRequired");
  }
  /** Opens the list. */
  showPicker() {
    this.openList(0);
  }
  /** Opens the list; `move` 1 highlights the chosen or first option, -1 the last, 0 the chosen one only. */
  openList(move) {
    if (this.isDisabled || this.readonly)
      return;
    if (!this.expanded) {
      this.expanded = true;
      if (this.search)
        this.scheduleSearch();
    }
    this.visible = this.computeVisible();
    const chosen = this.multiple ? -1 : this.visible.findIndex((o) => o.value === this.value);
    this.activeIndex = chosen >= 0 && move >= 0 ? chosen : move === 0 ? -1 : edgeOption(this.visible, move);
  }
  /* ---------- data ---------- */
  /** The label of value `v`. In search mode, the children and `options` give the label of a value that no result has. */
  labelOf(v) {
    const find = (list) => list.find((o) => o.value === v)?.label;
    return find(this.allOptions) ?? this.labelCache.get(v) ?? (this.search ? find(super.allOptions) : void 0) ?? v;
  }
  remember(o) {
    this.labelCache.set(o.value, o.label);
  }
  get maxed() {
    return this.multiple && this.max !== void 0 && this.max > 0 && this.selection.length >= this.max;
  }
  /**
   * Options that match the query. When `max` is reached, the options that are not chosen are disabled. With
   * `allow-custom`, when no option label equals the typed text, the combobox adds the "Add …" row at the end.
   */
  computeVisible() {
    const q = this.query.trim();
    let list = this.allOptions;
    if (q && !this.search) {
      const locale = this.i18n.locale;
      const m = this.matched;
      if (m && m.q === q && m.opts === list && m.filter === this.filter && m.locale === locale)
        list = m.list;
      else {
        const opts = list;
        list = opts.filter((o) => this.filter ? this.filter(o, q) : matchRanges(o.label, q, locale) !== null);
        this.matched = { q, opts, filter: this.filter, locale, list };
      }
    }
    if (this.maxed)
      list = list.map((o) => this.selection.includes(o.value) || o.disabled ? o : { ...o, disabled: true });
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
  resolve(text) {
    const t = text.trim();
    if (!t)
      return void 0;
    const locale = this.i18n.locale;
    const enabled = this.allOptions.filter((o) => !o.disabled);
    return enabled.find((o) => sameText(o.label, t, locale)) ?? (this.allowCustom ? enabled.find((o) => sameText(o.value, t, locale)) : void 0);
  }
  /** With `multiple`, the field renders with its chips. */
  renderParts() {
    return this.multiple ? tagParts.start() : void 0;
  }
  willUpdate(changed) {
    if (changed.has("open") && this.open !== this.popupShown) {
      if (this.open)
        this.showPicker();
      else
        this.close();
    }
    super.willUpdate(changed);
    if (changed.has("separators"))
      this.split = new TagSeparators(this.separators);
    const optionsChanged = changed.has("options") || changed.has("childOptions") || changed.has("results") || changed.has("search");
    if (optionsChanged) {
      for (const o of this.allOptions)
        if (this.selection.includes(o.value))
          this.remember(o);
    }
    if (!this.multiple && (changed.has("value") || changed.has("values") || optionsChanged && this.text === this.shownLabel))
      this.showLabel();
    this.loader.set(this.busy);
    this.visible = this.computeVisible();
    if (this.activeIndex >= this.visible.length)
      this.activeIndex = -1;
    this.frameRows(changed.has("activeIndex") || changed.has("expanded") || changed.has("query"));
    this.open = this.popupShown;
  }
  popupToggled(open) {
    emitToggle(this, open);
  }
  scheduleSearch() {
    clearTimeout(this.timer);
    this.controller?.abort();
    if (!this.search) {
      if (this.searching)
        this.searching = this.loading = false;
      return;
    }
    this.searching = true;
    this.loading = true;
    const q = this.query.trim();
    this.timer = setTimeout(() => this.runSearch(q), Math.max(0, this.debounce));
  }
  async runSearch(q) {
    const controller = this.controller = new AbortController();
    try {
      const found = await this.search(q, controller.signal);
      if (controller.signal.aborted)
        return;
      this.results = Array.isArray(found) ? found : [];
    } catch {
      if (controller.signal.aborted)
        return;
      this.results = [];
    }
    this.searched = q;
    this.searching = false;
    this.loading = false;
    if (this.expanded)
      this.activeIndex = this.typedHighlight(this.computeVisible());
  }
  /* ---------- value ---------- */
  /** Picks the visible option `i`: single sets it and closes, multiple toggles it and stays open. */
  pickRow(i) {
    const o = this.visible[i];
    if (!o || o.disabled)
      return;
    if (o.custom) {
      this.text = o.value;
      if (this.multiple) {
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
  addTyped() {
    const result = this.addParts(splitTags(this.text, this.split.split));
    this.text = this.split.join(result.kept);
    this.query = this.text;
    return result;
  }
  /** Adds `parts` as tags, as `addTyped()` describes. Fires `input` and `change` once when the values changed. */
  addParts(parts) {
    const next = [...this.selection];
    const kept = [];
    const refused = [];
    for (const t of parts) {
      if (this.max !== void 0 && this.max > 0 && next.length >= this.max) {
        kept.push(t);
        continue;
      }
      const v = this.tagFor(t, next);
      if (v === null)
        refused.push(t);
      if (v === void 0 || v === null)
        kept.push(t);
      else if (!next.includes(v))
        next.push(v);
    }
    if (next.length !== this.selection.length)
      this.commit(next);
    return { kept, refused };
  }
  /**
   * The value that a text gives as a tag: the option with that label, else the text with `allow-custom`. Free text
   * that is not in `taken` yet fires a cancelable `add`: null when the app cancelled it, undefined when nothing matches.
   */
  tagFor(text, taken) {
    const o = this.resolve(text);
    if (o) {
      this.remember(o);
      return o.value;
    }
    if (!this.allowCustom)
      return void 0;
    return taken.includes(text) || this.allowAdd(text) ? text : null;
  }
  /** Asks the app to accept free text as a value: a cancelable `add`. False when the app cancelled it. */
  allowAdd(value) {
    return emitDetail(this, "add", { value }, true);
  }
  /** A pasted list becomes one tag for each part. The parts that the app refused stay in the field. A text without a separator pastes as text. */
  onPaste(e) {
    if (!this.multiple || this.isDisabled || this.readonly)
      return;
    const parts = pastedTags(e, this.text, this.split);
    if (!parts)
      return;
    this.text = this.split.join(this.addParts(parts).refused);
    this.query = this.text;
    this.visible = this.computeVisible();
  }
  /** Single: the typed text becomes the value (an option with that label, free text, or nothing). */
  commitText() {
    const t = this.text.trim();
    this.query = "";
    if (!t) {
      if (this.selection.length)
        this.commit([]);
      this.text = "";
      return;
    }
    const o = this.resolve(t);
    if (o) {
      this.remember(o);
      this.commit([o.value]);
      this.text = o.label;
    } else if (this.allowCustom) {
      if (t === this.value || this.allowAdd(t))
        this.commit([t]);
      this.text = t;
    } else
      this.showLabel();
  }
  removeValue(v) {
    if (this.isDisabled || this.readonly)
      return;
    this.commit(this.selection.filter((x) => x !== v));
  }
  /**
   * The row to highlight after the user typed: the first match, unless the typed text may become a value
   * (`allow-custom` without `autoselect`). With `autoselect` the first suggestion, never the "Add" row.
   */
  typedHighlight(rows) {
    if (!this.query.trim())
      return -1;
    if (!this.allowCustom)
      return edgeOption(rows, 1);
    if (!this.autoselect)
      return -1;
    return rows.findIndex((r) => !r.custom && !r.disabled);
  }
  /* ---------- events ---------- */
  onInput(e) {
    e.stopPropagation();
    this.text = e.target.value;
    this.query = this.text;
    if (!this.expanded)
      this.openList(0);
    this.visible = this.computeVisible();
    this.activeIndex = this.typedHighlight(this.visible);
    if (this.search)
      this.scheduleSearch();
  }
  onKeydown(e) {
    if (this.isDisabled || this.readonly || e.isComposing)
      return;
    const k = e.key;
    switch (k) {
      case "ArrowDown":
      case "ArrowUp":
        if (e.altKey || !this.expanded) {
          e.preventDefault();
          if (!e.altKey)
            this.openList(k === "ArrowDown" ? 1 : -1);
          else if (k === "ArrowDown")
            this.openList(0);
          else
            this.close();
          return;
        }
        if (this.tiled && this.activeIndex >= 0) {
          e.preventDefault();
          this.moveRow(k === "ArrowDown" ? 1 : -1);
        } else
          this.listKey(e, false);
        return;
      case "ArrowLeft":
      case "ArrowRight": {
        if (!this.tiled || !this.popupShown || this.activeIndex < 0 || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey)
          return;
        e.preventDefault();
        const forward = k === "ArrowRight" !== this.matches(":dir(rtl)");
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
        submitOnEnter(e, this.internals.form);
        return;
      }
      case "Tab": {
        const o = this.popupShown && !e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey ? this.visible[this.activeIndex] : void 0;
        if (o && !o.custom && !(this.multiple && this.selection.includes(o.value)))
          this.pickRow(this.activeIndex);
        return;
      }
      case "Backspace":
        if (this.multiple && !this.text && this.selection.length) {
          e.preventDefault();
          this.removeValue(this.selection[this.selection.length - 1]);
        }
        return;
      case "Escape":
        if (this.escape(e))
          return;
        if ((this.text || !this.multiple && this.selection.length) && !e.defaultPrevented) {
          e.preventDefault();
          this.query = "";
          this.text = "";
          if (!this.multiple)
            this.commit([]);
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
  moveRow(dir) {
    const box = (i) => this.renderRoot.querySelector(`#${this.key}-opt-${i}`)?.getBoundingClientRect();
    const from = box(this.activeIndex);
    if (!from)
      return;
    const centre = from.left + from.width / 2;
    let best = -1, row, distance = Infinity;
    for (let i = this.activeIndex + dir; i >= 0 && i < this.visible.length; i += dir) {
      const r = box(i);
      if (!r || this.visible[i].disabled || Math.abs(r.top - from.top) < 1)
        continue;
      if (row !== void 0 && Math.abs(r.top - row) >= 1)
        break;
      row = r.top;
      const d = Math.abs(r.left + r.width / 2 - centre);
      if (d < distance)
        [best, distance] = [i, d];
    }
    if (best >= 0)
      this.activeIndex = best;
  }
  /** The tiles of a grid differ in height and stand side by side: a grid renders all its options. */
  frameRows(reveal) {
    if (this.tiled)
      this.virtual.setCount(0);
    else
      super.frameRows(reveal);
  }
  onFocusOut(e) {
    if (!this.focusLeft(e))
      return;
    this.close();
    if (this.multiple) {
      this.text = this.split.join(this.addTyped().refused);
      this.query = "";
    } else if (this.text !== this.labelOf(this.value) || this.query)
      this.commitText();
  }
  onBoxClick(e) {
    if (this.isDisabled || this.readonly)
      return;
    const path = e.composedPath();
    if (path.some((n) => n instanceof Element && (n.localName === "bk-chip" || n.classList.contains("clear") || n.parentElement === this && n.slot === "end")))
      return;
    const onChevron = path.some((n) => n instanceof Element && n.classList.contains("chevron"));
    this.control?.focus();
    if (onChevron && this.expanded)
      this.close();
    else if (!this.expanded)
      this.openList(0);
  }
  onTagRemove(e, v) {
    e.stopPropagation();
    this.removeValue(v);
    this.control?.focus();
  }
  /* ---------- popup ---------- */
  /**
   * The empty row shows: no option matches the query, and the answer is complete. With `search`, a search for this
   * query has ended. Before that, the list is busy and shows no empty row.
   */
  get noResults() {
    const q = this.query.trim();
    return !this.busy && !this.visible.length && !!q && !this.allowCustom && (!this.search || this.searched === q);
  }
  /** Something to show: options, the spinner row, or the empty row. */
  get hasContent() {
    return this.loader.visible || this.visible.length > 0 || this.noResults;
  }
  get popupShown() {
    return this.expanded && this.hasContent;
  }
  /** The "Add …" row is typed text, not an option. */
  get highlighted() {
    const row = super.highlighted;
    return row?.custom ? void 0 : row;
  }
  /* ---------- render ---------- */
  /** The label with the matched text marked, in the app's `renderOption` when it has one. The "Add" row keeps its text. */
  rowLabel = (o) => {
    if (o.custom)
      return o.label;
    return this.renderOption ? this.renderOption(o, this.markLabel(o)) : this.markLabel(o);
  };
  markLabel = (o) => markMatches(o.label, this.query, this.i18n.locale);
  renderTags() {
    if (!this.multiple || !this.selection.length)
      return nothing;
    const removable = !this.isDisabled && !this.readonly;
    return html`<span class="tags">${this.selection.map((v) => html`<bk-chip part="tag" size=${this.size} ?removable=${removable}
        @remove=${(e) => this.onTagRemove(e, v)}>${this.labelOf(v)}</bk-chip>`)}</span>
      <span class="sr-only" id="tags-text">${this.i18n.t("comboboxSelected", { items: this.selection.map((v) => this.labelOf(v)).join(", ") })}</span>`;
  }
  get announcement() {
    if (!this.expanded)
      return "";
    if (this.busy)
      return this.loader.visible ? this.i18n.t("comboboxLoading") : "";
    if (!this.query.trim())
      return "";
    const count = this.visible.filter((o) => !o.custom).length;
    const add = this.visible.find((o) => o.custom);
    if (!count && add)
      return add.label;
    return count ? this.i18n.t("comboboxResults", { count }) : this.noResults ? this.emptyText || this.i18n.t("comboboxNoResults") : "";
  }
  render() {
    const invalid = this.showInvalid;
    const tags = this.multiple && this.selection.length > 0;
    const desc = this.descriptionIds(tags ? "tags-text" : void 0);
    const listId = `${this.key}-list`;
    const name = this.label ? void 0 : this.forwardedName;
    const expanded = this.popupShown;
    const opts = this.visible;
    const busy = this.busy;
    const empty = this.noResults;
    const more = busy && opts.length > 0;
    return html`<div class="field-root" @focusout=${this.onFocusOut}>
      ${this.renderField(html`<div class="${this.boxClass}${tags ? " has-tags" : ""}${tags && !this.hasLead ? " tags-first" : ""}${expanded ? " open" : ""}" part="box" @click=${this.onBoxClick}>
          ${this.renderStart()}
          ${this.renderPrefix()}
          <div class="values">
            ${this.renderTags()}
            <input part="input" id="control" type="text" role="combobox" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint=${ifDefined(this.enterKeyHint || (this.type === "search" ? "search" : void 0))}
              .value=${live(this.text)} placeholder=${ifDefined(tags ? void 0 : this.placeholder)}
              ?disabled=${this.isDisabled} ?readonly=${this.readonly}
              aria-autocomplete="list" aria-expanded=${expanded ? "true" : "false"} aria-controls=${listId}
              aria-activedescendant=${ifDefined(this.activeId)} aria-label=${ifDefined(name)}
              aria-describedby=${ifDefined(desc)} aria-required=${this.required ? "true" : "false"}
              aria-invalid=${invalid ? "true" : "false"}
              @input=${this.onInput} @paste=${this.onPaste} @change=${(e) => e.stopPropagation()} @keydown=${this.onKeydown} />
          </div>
          ${this.renderSuffix()}
          ${this.renderClear()}
          ${this.renderEnd()}
          ${this.type === "search" ? nothing : html`<bk-icon class="chevron" part="chevron" name="chevron-down"></bk-icon>`}
        </div>`)}
      <div popover="manual" part="popup" @toggle=${this.onPopupToggle} @mousedown=${(e) => e.preventDefault()}>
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
export {
  BkCombobox,
  matchRanges2 as matchRanges
};
//# sourceMappingURL=bk-combobox.js.map
