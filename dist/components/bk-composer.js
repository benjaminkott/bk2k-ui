import { css, html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { live } from "lit/directives/live.js";
import { styleMap } from "../internal/style-map.js";
import { LocalizeController } from "../i18n.js";
import { anchorPopover, popupOffset } from "../internal/anchor.js";
import { announce } from "../internal/announcer.js";
import { edgeOption, optionStyles, renderOptions, stepOption } from "../internal/options.js";
import { define } from "../internal/define.js";
import { announceRecording, dictateLabel, dictationRecording, keepDictationPlace, showDictationEnd, waveformStyles, waveformTemplate } from "../internal/dictation.js";
import { emit, emitDetail, emitLifecycle } from "../internal/events.js";
import { FormControl } from "../internal/form-control.js";
import { SlotController } from "../internal/slots.js";
import { StateController } from "../internal/state.js";
import { base, controlBox, fieldStyles, popupSurface } from "../internal/styles.js";
import "./bk-button.js";
import { revealInside } from "../internal/scroll.js";
import { submitImplicitly } from "../internal/submit.js";
import "../icons/set/mic.js";
import "../icons/set/send.js";
import "../icons/set/stop.js";
import "#bk/i18n/parts/en/components/bk-composer.js";
import "#bk/i18n/parts/de/components/bk-composer.js";
import "#bk/i18n/parts/load/components/bk-composer.js";
const HISTORY_SIZE = 50;
let uid = 0;
class BkComposer extends FormControl {
  static properties = {
    ...FormControl.properties,
    value: {},
    placeholder: {},
    enterKeyHint: { attribute: "enterkeyhint" },
    label: {},
    busy: { type: Boolean, reflect: true },
    sending: { type: Boolean, reflect: true },
    attached: { type: Boolean, reflect: true },
    optional: { type: Boolean, reflect: true },
    sendOn: { attribute: "send-on", reflect: true, useDefault: true },
    hideSend: { type: Boolean, attribute: "hide-send", reflect: true },
    rows: { type: Number },
    maxRows: { type: Number, attribute: "max-rows" },
    maxlength: { type: Number },
    sendLabel: { attribute: "send-label" },
    stopLabel: { attribute: "stop-label" },
    dictation: { reflect: true },
    levels: { attribute: false },
    dictateLabel: { attribute: "dictate-label" },
    dictateStopLabel: { attribute: "dictate-stop-label" },
    autofocus: { type: Boolean },
    cancelable: { type: Boolean, reflect: true },
    cancelLabel: { attribute: "cancel-label" },
    triggers: {},
    inline: { type: Boolean, reflect: true },
    completions: { attribute: false },
    history: { type: Boolean, reflect: true },
    historyKey: { attribute: "history-key" },
    suggestions: { state: true },
    tokenList: { state: true },
    active: { state: true },
    dropping: { state: true }
  };
  /** The text the token positions are for. */
  tokenText = "";
  /** The history without `history-key`. */
  sent = [];
  stored = new StateController(this, () => this.historyKey && `composer-history:${this.historyKey}`);
  /** The position of the user in the history (-1: at the draft), and the draft. */
  recall = -1;
  draft = "";
  /** The trigger and query the suggestions are for. */
  token = null;
  /** The composer ignores answers of earlier queries that arrive late. */
  ask = 0;
  /** The number of suggestions that the last announcement named (0: none showed). */
  announced = 0;
  stopAnchor;
  /** The next update scrolls the active option into view (the arrow keys set it). */
  reveal = false;
  key = `bk-composer-${++uid}`;
  i18n = new LocalizeController(this);
  slots = new SlotController(this);
  /** Initial value. A form reset restores it. It defaults to the `value` attribute. */
  defaultValue = "";
  constructor() {
    super();
    this.value = "";
    this.busy = false;
    this.enterKeyHint = "";
    this.sending = false;
    this.inline = false;
    this.attached = false;
    this.optional = false;
    this.sendOn = "enter";
    this.hideSend = false;
    this.rows = 1;
    this.maxRows = 12;
    this.triggers = "";
    this.suggestions = [];
    this.tokenList = [];
    this.active = -1;
    this.dropping = false;
    this.history = false;
    this.autofocus = false;
    this.cancelable = false;
    this.levels = [];
  }
  /** The tokens in the text (mentions, files, commands), in order. */
  get tokens() {
    return this.tokenList.map((t) => ({ ...t }));
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.stopAnchor?.();
    this.stopAnchor = void 0;
  }
  connectedCallback() {
    super.connectedCallback();
    if (!this.defaultValue)
      this.defaultValue = this.getAttribute("value") ?? "";
    if (this.hasUpdated && this.autofocus)
      this.updateComplete.then(() => this.focus());
  }
  static styles = [base, fieldStyles, controlBox, popupSurface, optionStyles, waveformStyles, css`
    :host { display: block; min-width: 0; }
    .box {
      display: grid; grid-template-columns: minmax(0, 1fr); align-items: stretch; gap: var(--bk-composer-gap, var(--bk-space-1));
      min-height: 0; padding: var(--bk-composer-padding, var(--bk-space-2));
      background: var(--bk-composer-bg, var(--bk-field-bg, var(--bk-field-surface)));
      border-color: var(--bk-composer-border, var(--bk-field-border, var(--bk-line-strong)));
      border-radius: var(--bk-composer-radius, var(--bk-radius-lg));
      box-shadow: var(--bk-composer-shadow, var(--bk-field-shadow, var(--bk-shadow-control)));
      cursor: text;
    }
    .box:focus-within {
      box-shadow: var(--bk-field-focus-ring, var(--bk-ring-focus)), var(--bk-composer-shadow, var(--bk-field-shadow, var(--bk-shadow-control)));
    }
    /* Focus shows once: the box shows it while the field has focus; a focused button in the toolbar rings itself. */
    .box:focus-within:not(:has(textarea:focus)) {
      border-color: var(--bk-composer-border, var(--bk-field-border, var(--bk-line-strong)));
      box-shadow: var(--bk-composer-shadow, var(--bk-field-shadow, var(--bk-shadow-control)));
    }
    textarea {
      display: block; width: 100%; min-width: 0; margin: 0; border: 0; outline: 0; background: none; resize: none;
      padding: var(--bk-composer-input-padding-block, var(--bk-space-1)) var(--bk-composer-input-padding-inline, var(--bk-space-2));
      color: inherit; font: inherit; font-size: var(--bk-composer-font-size, var(--bk-type-body)); line-height: var(--bk-line-height-body);
      field-sizing: content; overflow-y: auto;
      min-height: calc(var(--_bk-composer-rows) * 1lh + 2 * var(--bk-composer-input-padding-block, var(--bk-space-1)));
      max-height: calc(var(--_bk-composer-max-rows) * 1lh + 2 * var(--bk-composer-input-padding-block, var(--bk-space-1)));
    }
    textarea:disabled { cursor: not-allowed; }
    .box.has-error, .box.has-error:focus-within:not(:has(textarea:focus)) { border-color: var(--bk-danger-solid); }
    .error { margin-block-start: var(--bk-composer-gap, var(--bk-space-1)); }
    /* Tokens: the text shows in a mirror under the field, with the tokens tinted; the field keeps the caret and the
       selection on top. Both have the same box, font and gutter, so the lines break at the same places. */
    .field { position: relative; display: grid; min-width: 0; }
    textarea, .mirror { scrollbar-gutter: stable; }
    .mirror {
      position: absolute; inset: 0; margin: 0; overflow: hidden; pointer-events: none;
      padding: var(--bk-composer-input-padding-block, var(--bk-space-1)) var(--bk-composer-input-padding-inline, var(--bk-space-2));
      font: inherit; font-size: var(--bk-composer-font-size, var(--bk-type-body)); line-height: var(--bk-line-height-body);
      white-space: pre-wrap; overflow-wrap: break-word; color: inherit;
    }
    .mirror[hidden] { display: none; }
    textarea.tokens { color: transparent; caret-color: var(--bk-field-fg, var(--bk-text)); }
    textarea.tokens::selection { color: transparent; background: color-mix(in oklch, var(--bk-accent-solid) 30%, transparent); }
    .token {
      border-radius: var(--bk-radius-xs); box-decoration-break: clone; -webkit-box-decoration-break: clone;
      background: var(--bk-composer-token-bg, var(--bk-prose-mention-bg, var(--bk-accent-soft)));
      color: var(--bk-composer-token-fg, var(--bk-prose-mention-fg, var(--bk-accent-text)));
    }
    @media (forced-colors: active) { textarea.tokens { color: CanvasText; } .mirror { display: none; } .token { background: Mark; } }
    /* The strip above the field: a tray under the field. It fills the box to its edges, so it takes back the padding
       of the box and follows the corners of the box inside the border. The field lies on it like a card: the cap at
       the end of the strip has the surface of the box, its border in each state (inherit) and its top corners. */
    .above {
      --_bk-composer-pad: var(--bk-composer-padding, var(--bk-space-2));
      --_bk-composer-line: var(--bk-field-border-width, var(--bk-border-width));
      --_bk-composer-r: var(--bk-composer-radius, var(--bk-radius-lg));
      position: relative;
      /* The cap is the top padding of the field: no gap comes on top of it. */
      margin: calc(-1 * var(--_bk-composer-pad)) calc(-1 * var(--_bk-composer-pad)) calc(-1 * var(--bk-composer-gap, var(--bk-space-1)));
      /* Text at the start stands above the text of the field; a control at the end stands above the send button. */
      padding-block: var(--bk-composer-above-padding-block, var(--bk-space-1-5)) calc(var(--bk-composer-above-padding-block, var(--bk-space-1-5)) + var(--_bk-composer-r));
      padding-inline: var(--bk-composer-above-padding-inline, calc(var(--_bk-composer-pad) + var(--bk-composer-input-padding-inline, var(--bk-space-2))))
        var(--bk-composer-above-padding-inline, var(--_bk-composer-pad));
      background: var(--bk-composer-above-bg, var(--bk-layer-sunken-bg)); color: var(--bk-composer-above-fg, var(--bk-text-muted));
      border: 0 solid; border-color: inherit;
      border-start-start-radius: calc(var(--_bk-composer-r) - var(--_bk-composer-line)); border-start-end-radius: calc(var(--_bk-composer-r) - var(--_bk-composer-line));
      font-size: var(--bk-type-small); cursor: default; min-width: 0;
    }
    .above::after {
      content: ""; position: absolute; inset-block-end: 0; inset-inline: calc(-1 * var(--_bk-composer-line));
      box-sizing: border-box; block-size: var(--_bk-composer-r);
      border: var(--_bk-composer-line) solid; border-color: inherit; border-block-end-width: 0;
      border-start-start-radius: var(--_bk-composer-r); border-start-end-radius: var(--_bk-composer-r);
      background: var(--bk-composer-bg, var(--bk-field-bg, var(--bk-field-surface)));
      pointer-events: none;
    }
    .box.dropping .above::after { background: var(--bk-composer-drop-bg, var(--bk-accent-soft)); }
    :host([disabled]) .above::after { background: var(--bk-field-disabled-bg, var(--bk-layer-sunken-bg)); }
    .header { display: flex; flex-wrap: wrap; gap: var(--bk-composer-header-gap, var(--bk-space-cluster)); cursor: default; }
    /* A size container, so the controls in it give way by its width; still too wide, the end group wraps to a row of its own. */
    .toolbar { container-type: inline-size; display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-composer-toolbar-gap, var(--bk-space-1)); min-width: 0; cursor: default; }
    .toolbar[hidden] { display: none; }
    .start, .end { display: flex; align-items: center; gap: var(--bk-composer-toolbar-gap, var(--bk-space-1)); min-width: 0; }
    .start { flex: 1 1 auto; }
    .end { flex: 1 0 auto; flex-wrap: wrap; justify-content: flex-end; max-width: 100%; }
    ::slotted([slot="start"]), ::slotted([slot="end"]) { color: inherit; }
    /* A dictation: the text is not final, and the waveform takes the free space of the toolbar. */
    .recording .field { font-style: italic; color: var(--bk-composer-dictation-fg, var(--bk-text-muted)); }
    .recording .start, .recording .end { flex: none; max-width: 100%; }
    .recording .end { margin-inline-start: auto; }
    .recording .end slot { display: none; }
    .waveform {
      --_bk-dictation-waveform-gap: var(--bk-composer-waveform-gap, var(--bk-space-1));
      --_bk-dictation-waveform-fg: var(--bk-composer-waveform-fg, var(--bk-text-muted));
      /* With less room than this, the buttons wrap to a row of their own. */
      flex: 1 1 var(--bk-space-16); height: var(--bk-control-sm); padding-inline: var(--bk-space-1);
    }
    /* Files dragged over the box: it is the drop target. */
    .box.dropping { border-color: var(--bk-composer-drop-border, var(--bk-accent-solid)); background: var(--bk-composer-drop-bg, var(--bk-accent-soft)); }
    .completions {
      --_bk-popup-max-height: var(--bk-composer-completions-max-height, var(--bk-popup-height-md));
      --_bk-popup-max-width: var(--bk-composer-completions-max-width, var(--bk-popup-width-lg));
      --_bk-popup-offset: var(--bk-space-1);
      min-width: max(var(--bk-popup-min-width), min(var(--_bk-composer-box-width, 0px), var(--bk-composer-completions-max-width, var(--bk-popup-width-lg))));
    }
    /* In the box: rows under the field, no surface of their own; a line parts them from the text. */
    .completions.inline {
      min-width: 0; max-height: var(--bk-composer-completions-max-height, var(--bk-popup-height-md));
      overflow: auto; overscroll-behavior: contain; cursor: default;
      padding-block-start: var(--bk-composer-gap, var(--bk-space-1));
      border-block-start: var(--bk-border-width) solid var(--bk-composer-completions-border, var(--bk-line));
    }
    .completions [role="option"].active { background: var(--bk-listbox-option-active-bg, var(--bk-hover)); }
    .completions .check { display: none; }
  `];
  get control() {
    return this.renderRoot?.querySelector("textarea") ?? null;
  }
  formValue() {
    return this.value;
  }
  resetValue() {
    this.value = this.defaultValue;
  }
  restoreValue(state) {
    this.value = state;
  }
  /** Focuses the field. */
  focus(options) {
    this.control?.focus(options);
  }
  blur() {
    this.control?.blur();
  }
  /** Start of the selection in the text, like `HTMLTextAreaElement.selectionStart`. */
  get selectionStart() {
    return this.control?.selectionStart ?? null;
  }
  /** End of the selection in the text, like `HTMLTextAreaElement.selectionEnd`. */
  get selectionEnd() {
    return this.control?.selectionEnd ?? null;
  }
  /** Selects a range of the text or sets the caret, like `HTMLTextAreaElement.setSelectionRange()`. */
  setSelectionRange(start, end, direction) {
    this.control?.setSelectionRange(start, end, direction);
  }
  /** Selects all of the text. */
  select() {
    this.control?.select();
  }
  /**
   * Replaces a range of the text, like `HTMLTextAreaElement.setRangeText()`. Without `start` and `end`, it replaces the
   * selection. `selectionMode` (`select`, `start`, `end`, `preserve`) places the selection after the change. Tokens
   * after the range move with their text; a token in the range becomes text. As on the platform, the composer fires no
   * `input` and does not cut the text at `maxlength`.
   */
  setRangeText(replacement, start, end, selectionMode = "preserve") {
    const before = this.value;
    const el = this.control;
    let after;
    if (el) {
      if (start === void 0 || end === void 0)
        el.setRangeText(replacement);
      else
        el.setRangeText(replacement, start, end, selectionMode);
      after = el.value;
    } else {
      const a = Math.min(start ?? before.length, before.length);
      after = before.slice(0, a) + replacement + before.slice(Math.max(a, Math.min(end ?? a, before.length)));
    }
    this.moveTokens(before, after);
    this.value = after;
    this.recall = -1;
    this.growFallback();
  }
  /** Sends the text like Enter. It fires `send`, then empties the field unless the app cancelled the event. Returns false if the composer sent nothing. */
  send() {
    const value = this.value.trim();
    if (!value && !this.attached && !this.optional && !this.recording || this.isDisabled || this.sending || this.dictation === "finishing")
      return false;
    const lead = this.value.length - this.value.trimStart().length;
    const tokens = this.tokenList.map((t) => ({ ...t, start: t.start - lead, end: t.end - lead })).filter((t) => t.start >= 0 && t.end <= value.length);
    if (!emitDetail(this, "send", { value, tokens }, true))
      return false;
    if (this.history && value)
      this.remember(value);
    this.recall = -1;
    this.value = "";
    this.growFallback();
    return true;
  }
  onInput(e) {
    const el = e.target;
    this.moveTokens(this.value, el.value);
    this.value = el.value;
    this.recall = -1;
    this.growFallback();
    this.findToken(el);
  }
  /** Keeps the tokens on their text after an edit. Tokens after the edit move. A token that the edit changes becomes text. */
  moveTokens(before, after) {
    if (!this.tokenList.length || before === after)
      return;
    let p = 0;
    while (p < before.length && p < after.length && before[p] === after[p])
      p++;
    let q = 0;
    while (q < before.length - p && q < after.length - p && before[before.length - 1 - q] === after[after.length - 1 - q])
      q++;
    const editEnd = before.length - q;
    const delta = after.length - before.length;
    const kept = [];
    for (const t of this.tokenList) {
      if (t.end <= p)
        kept.push(t);
      else if (t.start >= editEnd)
        kept.push({ ...t, start: t.start + delta, end: t.end + delta });
      else
        announce(this.i18n.t("composerTokenRemoved", { label: t.label }));
    }
    this.tokenList = kept;
    this.tokenText = after;
  }
  /** The token at the caret: one that ends at it (`before`), starts at it (`after`) or contains it (`inside`). */
  tokenAt(caret, side) {
    return this.tokenList.find((t) => side === "before" ? t.end === caret : side === "after" ? t.start === caret : t.start < caret && caret < t.end);
  }
  /** Removes a token as one unit, like an edit of the user (undo works where the browser allows it). */
  removeToken(el, t) {
    el.setSelectionRange(t.start, t.end);
    if (!document.execCommand?.("delete")) {
      el.setRangeText("", t.start, t.end, "end");
      el.dispatchEvent(new InputEvent("input", { bubbles: true, composed: true, inputType: "deleteContentBackward" }));
    }
  }
  /** A caret inside a token moves to the nearest end of the token. */
  snapCaret() {
    const el = this.control;
    if (!el || !this.tokenList.length || el.selectionStart !== el.selectionEnd)
      return;
    const t = this.tokenAt(el.selectionStart, "inside");
    if (!t)
      return;
    const to = el.selectionStart - t.start < t.end - el.selectionStart ? t.start : t.end;
    el.setSelectionRange(to, to);
  }
  /** The history: newest last. */
  get past() {
    return (this.historyKey ? this.stored.value : this.sent) ?? [];
  }
  remember(value) {
    const list = this.past.filter((v) => v !== value);
    list.push(value);
    const next = list.slice(-HISTORY_SIZE);
    if (this.historyKey)
      this.stored.set(next);
    else
      this.sent = next;
  }
  /** Shows an entry of the history (or the draft) as if the user typed it. */
  showRecall(el, text) {
    const recall = this.recall;
    this.value = text;
    this.tokenList = [];
    el.value = text;
    el.setSelectionRange(text.length, text.length);
    el.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    this.recall = recall;
  }
  /** ↑ / ↓ in the history. Returns true when it handled the key. */
  walkHistory(el, dir) {
    const past = this.past;
    if (!this.history || !past.length || this.dictating || el.selectionStart !== el.selectionEnd)
      return false;
    const caret = el.selectionStart;
    const text = el.value;
    if (dir === -1) {
      if (caret > 0 && text.lastIndexOf("\n", caret - 1) !== -1)
        return false;
      if (this.recall < 0) {
        this.draft = text;
        this.recall = past.length;
      }
      if (this.recall === 0)
        return true;
      this.recall--;
      this.showRecall(el, past[this.recall]);
      return true;
    }
    if (this.recall < 0 || text.indexOf("\n", caret) !== -1)
      return false;
    const next = this.recall + 1;
    this.showRecall(el, next >= past.length ? this.draft : past[next]);
    this.recall = next >= past.length ? -1 : next;
    return true;
  }
  /** The trigger word that contains the caret, if any: a trigger at the start of the text or after a space, then no spaces. */
  findToken(el) {
    if (!this.triggers || !this.completions || el.selectionStart !== el.selectionEnd)
      return this.closeSuggestions();
    const caret = el.selectionStart ?? el.value.length;
    const before = el.value.slice(0, caret);
    const start = Math.max(before.lastIndexOf(" "), before.lastIndexOf("\n"), before.lastIndexOf("	")) + 1;
    const word = before.slice(start);
    if (!word || !this.triggers.includes(word[0]))
      return this.closeSuggestions();
    const token = { trigger: word[0], query: word.slice(1), start };
    this.token = token;
    const ask = ++this.ask;
    Promise.resolve(this.completions(token)).then((list) => {
      if (ask !== this.ask)
        return;
      this.suggestions = list ?? [];
      this.active = edgeOption(this.suggestions, 1);
    }, () => {
      if (ask === this.ask)
        this.closeSuggestions();
    });
  }
  closeSuggestions() {
    this.ask++;
    this.token = null;
    this.suggestions = [];
    this.active = -1;
  }
  get suggesting() {
    return this.suggestions.length > 0;
  }
  /** Chooses a completion. It fires `complete`, then replaces the trigger word with the value. */
  choose(i) {
    const option = this.suggestions[i];
    const token = this.token;
    const el = this.control;
    if (!option || option.disabled || !token || !el)
      return;
    this.closeSuggestions();
    if (!emitDetail(this, "complete", { ...token, option }, true))
      return;
    const end = token.start + 1 + token.query.length;
    const insert = `${option.value} `;
    const text = this.value.slice(0, token.start) + insert + this.value.slice(end);
    const max = this.maxlength !== void 0 && this.maxlength >= 0 ? this.maxlength : Infinity;
    const before = this.value;
    this.value = text.slice(0, max);
    this.moveTokens(before, this.value);
    if (option.token && token.start + option.value.length <= this.value.length) {
      const t = { trigger: token.trigger, value: option.value, label: option.label, start: token.start, end: token.start + option.value.length };
      this.tokenList = [...this.tokenList, t].sort((a, b) => a.start - b.start);
      this.tokenText = this.value;
      announce(this.i18n.t("composerTokenAdded", { label: option.label }));
    }
    el.value = this.value;
    const caret = Math.min(token.start + insert.length, this.value.length);
    el.setSelectionRange(caret, caret);
    el.focus();
    el.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
  }
  onPaste(e) {
    const files = [...e.clipboardData?.files ?? []];
    if (!files.length)
      return;
    if (!e.clipboardData?.getData("text/plain"))
      e.preventDefault();
    emitDetail(this, "attach", { files });
  }
  hasFiles(e) {
    return [...e.dataTransfer?.types ?? []].includes("Files");
  }
  onDragOver(e) {
    if (!this.hasFiles(e) || this.isDisabled)
      return;
    e.preventDefault();
    if (e.dataTransfer)
      e.dataTransfer.dropEffect = "copy";
    this.dropping = true;
  }
  onDragLeave(e) {
    if (!e.currentTarget.contains(e.relatedTarget))
      this.dropping = false;
  }
  onDrop(e) {
    this.dropping = false;
    const files = [...e.dataTransfer?.files ?? []];
    if (!files.length || this.isDisabled)
      return;
    e.preventDefault();
    emitDetail(this, "attach", { files });
  }
  onChange() {
    emit(this, "change");
  }
  onKeydown(e) {
    if (this.suggesting && !e.isComposing) {
      const step = (dir) => {
        e.preventDefault();
        const next = stepOption(this.suggestions, this.active, dir);
        this.active = next === this.active ? edgeOption(this.suggestions, dir === 1 ? 1 : -1) : next;
        this.reveal = true;
      };
      if (e.key === "ArrowDown")
        return step(1);
      if (e.key === "ArrowUp")
        return step(-1);
      if ((e.key === "Enter" || e.key === "Tab") && this.active >= 0 && !e.shiftKey) {
        const t = this.token;
        if (e.key === "Enter" && !this.hideSend && t && t.trigger + t.query === this.suggestions[this.active]?.value) {
          this.closeSuggestions();
        } else {
          e.preventDefault();
          this.choose(this.active);
          return;
        }
      }
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        this.closeSuggestions();
        return;
      }
    }
    const el = e.target;
    const plain = !e.isComposing && !e.defaultPrevented && !e.altKey && !e.ctrlKey && !e.metaKey;
    if (plain && this.tokenList.length && el.selectionStart === el.selectionEnd) {
      const caret = el.selectionStart;
      const rtl = getComputedStyle(el).direction === "rtl";
      const back = rtl ? "ArrowRight" : "ArrowLeft";
      const fwd = rtl ? "ArrowLeft" : "ArrowRight";
      const hit = e.key === "Backspace" ? this.tokenAt(caret, "before") ?? this.tokenAt(caret, "inside") : e.key === "Delete" ? this.tokenAt(caret, "after") ?? this.tokenAt(caret, "inside") : void 0;
      if (hit) {
        e.preventDefault();
        this.removeToken(el, hit);
        return;
      }
      const over = !e.shiftKey && (e.key === back ? this.tokenAt(caret, "before") : e.key === fwd ? this.tokenAt(caret, "after") : void 0);
      if (over) {
        e.preventDefault();
        const to = e.key === back ? over.start : over.end;
        el.setSelectionRange(to, to);
        return;
      }
    }
    if (plain && !e.shiftKey && this.history && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
      if (this.walkHistory(el, e.key === "ArrowUp" ? -1 : 1)) {
        e.preventDefault();
        return;
      }
    }
    if (e.key === "Escape" && this.recall >= 0 && !e.isComposing) {
      e.preventDefault();
      e.stopPropagation();
      this.showRecall(el, this.draft);
      this.recall = -1;
      return;
    }
    if (e.key === "Escape" && this.cancelable && !e.isComposing && !e.defaultPrevented) {
      e.preventDefault();
      this.onCancel();
      return;
    }
    if (e.key !== "Enter" || e.isComposing || e.defaultPrevented)
      return;
    const mod = e.ctrlKey || e.metaKey;
    if (this.hideSend) {
      if (!mod || !this.internals.form)
        return;
      e.preventDefault();
      if (this.dictation !== "finishing")
        submitImplicitly(this.internals.form);
      return;
    }
    const sends = this.sendOn === "mod-enter" ? mod : !e.shiftKey && !mod && !e.altKey;
    if (!sends)
      return;
    e.preventDefault();
    this.send();
  }
  /** The send button. After sending, the caret moves back to the (now empty) field. */
  onSendClick() {
    if (this.send())
      this.focus();
  }
  /** A dictation writes into the field, or is about to. */
  get dictating() {
    return this.recording || this.dictation === "starting";
  }
  get recording() {
    return dictationRecording(this.dictation);
  }
  /** The microphone button, or the button that stops the recording. The caret moves to the field, so Enter sends. */
  onDictate() {
    emitDetail(this, "dictate", { active: !this.recording });
    this.focus();
  }
  onStop() {
    emit(this, "stop");
  }
  /** Esc or the Cancel button of `cancelable`: a lifecycle event, as the `cancel` of `<dialog>` (no bubbling). */
  onCancel() {
    emitLifecycle(this, "cancel");
  }
  /** A click on the empty parts of the box moves the caret into the field. */
  onBoxPointerDown(e) {
    if (e.target !== e.currentTarget)
      return;
    e.preventDefault();
    this.control?.focus();
  }
  /** In browsers without `field-sizing` (Firefox): sets the height from the content. */
  growFallback() {
    if (BkComposer.fieldSizing)
      return;
    this.updateComplete.then(() => {
      const el = this.control;
      if (!el)
        return;
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight}px`;
    });
  }
  static fieldSizing = typeof CSS !== "undefined" && CSS.supports("field-sizing", "content");
  firstUpdated(changed) {
    super.firstUpdated(changed);
    this.growFallback();
  }
  /**
   * A textarea has no combobox role (ARIA in HTML), so it cannot set `aria-expanded`. A polite
   * announcement says that suggestions show and how many, each time the number changes.
   */
  announceCount() {
    const count = this.suggestions.length;
    if (count && count !== this.announced)
      announce(this.i18n.t("comboboxResults", { count }));
    this.announced = count;
  }
  updated(changed) {
    super.updated(changed);
    if (changed.has("autofocus") && this.autofocus)
      this.focus();
    if (changed.has("dictation") && this.dictation === "recording") {
      announceRecording(this.i18n);
      showDictationEnd(this.control);
    }
    const panel = this.renderRoot.querySelector(".completions");
    const box = this.renderRoot.querySelector(".box");
    if (!panel || !box)
      return;
    if (!changed.has("suggestions") && !changed.has("inline")) {
      if (this.reveal)
        revealInside(panel.querySelector(".active"), this);
      this.reveal = false;
      return;
    }
    this.reveal = false;
    this.announceCount();
    if (this.inline) {
      this.stopAnchor?.();
      this.stopAnchor = void 0;
    } else if (this.suggesting && !panel.matches(":popover-open")) {
      panel.showPopover();
      panel.style.setProperty("--_bk-composer-box-width", `${box.offsetWidth}px`);
      this.stopAnchor = anchorPopover(panel, box, { placement: "top-start", offset: popupOffset(panel) });
    } else if (!this.suggesting && panel.matches(":popover-open")) {
      panel.hidePopover();
      this.stopAnchor?.();
      this.stopAnchor = void 0;
    }
    if (this.suggesting)
      revealInside(panel.querySelector(".active"), this);
  }
  /** The text with the tokens marked, for the mirror under the field. */
  renderMirror() {
    if (!this.tokenList.length)
      return nothing;
    const parts = [];
    let at = 0;
    for (const t of this.tokenList) {
      parts.push(this.value.slice(at, t.start), html`<span class="token" part="token">${this.value.slice(t.start, t.end)}</span>`);
      at = t.end;
    }
    parts.push(`${this.value.slice(at)}\u200B`);
    return parts;
  }
  onScroll(e) {
    const mirror = this.renderRoot.querySelector(".mirror");
    if (mirror)
      mirror.scrollTop = e.target.scrollTop;
  }
  willUpdate(changed) {
    super.willUpdate?.(changed);
    if (changed.has("value") && this.value !== this.tokenText && this.tokenList.length) {
      this.tokenList = this.tokenList.filter((t) => this.value.slice(t.start, t.end) === t.value);
      this.tokenText = this.value;
    }
    const was = changed.has("dictation") ? changed.get("dictation") : this.dictation;
    const wasRecording = dictationRecording(was);
    if (changed.has("value") && (wasRecording || this.recording))
      this.keepPlace(this.recording && !wasRecording);
    if (changed.has("dictation") && this.dictating)
      this.recall = -1;
    if (this.recording && !wasRecording)
      this.keepFocus();
  }
  /** New dictated text leaves the caret and the view where they are (`keepDictationPlace`). */
  keepPlace(starts) {
    const el = this.control;
    if (!el || el.value === this.value)
      return;
    this.growFallback();
    keepDictationPlace(el, this.value, this.updateComplete, starts);
  }
  /** A recording hides the `end` slot and the stop button: a focus in them moves to the field. */
  keepFocus() {
    const inEnd = [...this.querySelectorAll(':scope > [slot="end"]')].some((el) => el.matches(":focus-within"));
    if (inEnd || this.shadowRoot?.activeElement?.classList.contains("stop"))
      this.focus();
  }
  render() {
    const recording = this.recording;
    const finishing = this.dictation === "finishing";
    const empty = !this.value.trim() && !this.attached && !this.optional && !recording;
    const disabled = this.isDisabled;
    const rows = { "--_bk-composer-rows": String(this.rows || 1), "--_bk-composer-max-rows": String(this.maxRows || 12) };
    const name = this.forwardedName || this.label || this.i18n.t("composerLabel");
    const listId = `${this.key}-completions`;
    const error = this.invalid ? this.validationText : "";
    const errorId = `${this.key}-error`;
    const message = error ? html`<div class="error" part="error" id=${errorId}>${error}</div>` : nothing;
    const toolbar = !this.hideSend || recording || this.busy || this.cancelable || !!this.dictation || this.slots.has("start") || this.slots.has("end");
    const activeId = this.suggesting && this.active >= 0 ? `${this.key}-opt-${this.active}` : void 0;
    const options = () => renderOptions(this.suggestions, {
      prefix: this.key,
      active: this.active,
      selected: () => false,
      check: false,
      pick: (i) => this.choose(i),
      hover: (i) => {
        if (!this.suggestions[i]?.disabled)
          this.active = i;
      }
    });
    const keepFocus = (e) => e.preventDefault();
    return html`<div class="box ${this.dropping ? "dropping" : ""} ${recording ? "recording" : ""} ${error ? "has-error" : ""}" part="box" @pointerdown=${this.onBoxPointerDown}
        @dragover=${this.onDragOver} @dragleave=${this.onDragLeave} @drop=${this.onDrop}>
      <div class="above" part="above" ?hidden=${!this.slots.has("above")}><slot name="above"></slot></div>
      <div class="header" part="header" ?hidden=${!this.slots.has("header")}><slot name="header"></slot></div>
      <div class="field">
      <div class="mirror" aria-hidden="true" ?hidden=${!this.tokenList.length}>${this.renderMirror()}</div>
      <textarea part="input" id="control" class=${this.tokenList.length ? "tokens" : ""} .value=${live(this.value)} name=${ifDefined(this.name || void 0)}
        rows=${this.rows || 1} style=${styleMap(rows)} placeholder=${ifDefined(this.placeholder)} ?disabled=${disabled} ?required=${this.required}
        maxlength=${ifDefined(this.maxlength)}
        aria-label=${name} enterkeyhint=${this.enterKeyHint || (this.hideSend ? "enter" : "send")}
        aria-invalid=${error ? "true" : nothing} aria-describedby=${error ? errorId : nothing}
        aria-autocomplete=${this.triggers ? "list" : nothing} aria-controls=${this.triggers ? listId : nothing}
        aria-haspopup=${this.triggers && !this.inline ? "listbox" : nothing}
        aria-activedescendant=${ifDefined(activeId)}
        @input=${this.onInput} @change=${this.onChange} @keydown=${this.onKeydown} @paste=${this.onPaste}
        @click=${this.snapCaret} @keyup=${this.snapCaret} @scroll=${this.onScroll}
        @blur=${() => this.closeSuggestions()}></textarea>
      </div>
      ${this.triggers && this.inline ? html`<div class="completions inline" part="completions" id=${listId} role="listbox"
        aria-label=${this.i18n.t("composerCompletions")} ?hidden=${!this.suggesting} @pointerdown=${keepFocus}>${options()}</div>` : nothing}
      <div class="toolbar" part="toolbar" ?hidden=${!toolbar} @pointerdown=${this.onBoxPointerDown}>
        <div class="start" @pointerdown=${this.onBoxPointerDown}><slot name="start"></slot></div>
        ${recording ? waveformTemplate(this.levels) : nothing}
        <div class="end" @pointerdown=${this.onBoxPointerDown}>
          <slot name="end"></slot>
          ${this.dictation ? html`<bk-button part="dictate-button" class="dictate" icon=${recording ? "stop" : "mic"} variant=${recording ? "soft" : "ghost"} size="sm"
            label=${dictateLabel(this.i18n, this.dictation, this.dictateLabel, this.dictateStopLabel)}
            ?disabled=${disabled || finishing} ?loading=${this.dictation === "starting" || this.hideSend && finishing} @click=${this.onDictate}></bk-button>` : nothing}
          ${this.busy && !recording ? html`<bk-button part="stop-button" class="stop" icon="stop" variant="outline" size="sm"
            label=${this.stopLabel || this.i18n.t("composerStop")} ?disabled=${disabled} @click=${this.onStop}></bk-button>` : ""}
          ${this.cancelable ? html`<bk-button part="cancel-button" class="cancel" variant="ghost" size="sm"
            ?disabled=${disabled} @click=${this.onCancel}>${this.cancelLabel || this.i18n.t("cancel")}</bk-button>` : nothing}
          ${this.hideSend ? nothing : html`<bk-button part="send-button" class="send" icon="send" variant="solid" tone="accent" size="sm"
            label=${this.sendLabel || this.i18n.t("composerSend")} ?disabled=${disabled || empty && !this.sending} ?loading=${this.sending || finishing} @click=${this.onSendClick}></bk-button>`}
        </div>
      </div>
    </div>
    ${message}
    ${this.triggers && !this.inline ? html`<div class="completions" part="completions" id=${listId} popover="manual" role="listbox"
        aria-label=${this.i18n.t("composerCompletions")} @pointerdown=${keepFocus}>${options()}</div>` : nothing}`;
  }
}
define("bk-composer", BkComposer);
export {
  BkComposer
};
//# sourceMappingURL=bk-composer.js.map
