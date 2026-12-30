import { css, html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { live } from "lit/directives/live.js";
import { styleMap } from "../internal/style-map.js";
import { define } from "../internal/define.js";
import { counterStyles, CounterState, counterTemplate } from "../internal/counter.js";
import { announceRecording, dictateLabel, dictationRecording, keepDictationPlace, showDictationEnd, waveformStyles, waveformTemplate } from "../internal/dictation.js";
import { emit, emitDetail } from "../internal/events.js";
import { LateLoad } from "../internal/late.js";
import { LoadingController } from "../internal/loading.js";
import { maskCaret, maskFormat, maskIsNumeric, maskLength, maskRaw } from "../internal/mask.js";
import { ResultsKeys } from "../internal/results-keys.js";
import { TextField } from "../internal/text-field.js";
import { ariaKeyShortcuts, getShortcut, onShortcut, registerShortcuts, subscribeShortcuts } from "../shortcuts.js";
import "./bk-icon.js";
import { submitOnEnter } from "../internal/submit.js";
import { lateParts } from "#bk/internal/late/bk-input-text.js";
import "../icons/set/mic.js";
import "../icons/set/search.js";
import "../icons/set/stop.js";
import "../icons/set/visibility.js";
import "../icons/set/visibility-off.js";
import "#bk/i18n/parts/en/components/bk-input-text.js";
import "#bk/i18n/parts/de/components/bk-input-text.js";
import "#bk/i18n/parts/load/components/bk-input-text.js";
const dictationParts = new LateLoad(lateParts, "bk-spinner");
const WAVEFORM_LINES = 48;
let shortcutCount = 0;
const TEXT_TYPES = /* @__PURE__ */ new Set(["text", "email", "password", "search", "url", "tel"]);
const REPLACEMENTS = {
  number: "<bk-input-number>",
  date: "<bk-input-date>",
  time: "<bk-input-time>",
  "datetime-local": "<bk-input-date> and <bk-input-time>",
  month: "<bk-input-date>",
  week: "<bk-input-date>",
  color: "<bk-input-color>",
  range: "<bk-input-slider>",
  file: "<bk-input-file>",
  checkbox: "<bk-checkbox>",
  radio: "<bk-radio-group>"
};
const warned = /* @__PURE__ */ new Set();
class BkInputText extends TextField {
  static properties = {
    ...TextField.properties,
    value: {},
    type: { reflect: true, useDefault: true },
    placeholder: {},
    readonly: { type: Boolean, reflect: true },
    multiline: { type: Boolean, reflect: true },
    mono: { type: Boolean, reflect: true },
    rows: { type: Number },
    autocomplete: {},
    inputmode: {},
    minlength: { type: Number },
    maxlength: { type: Number },
    pattern: {},
    mask: {},
    enterKeyHint: { attribute: "enterkeyhint" },
    shortcut: {},
    resultsId: { attribute: "results" },
    autofocus: { type: Boolean },
    revealLabel: { attribute: "reveal-label" },
    counter: { type: Boolean, reflect: true },
    autogrow: { type: Boolean, reflect: true },
    maxRows: { type: Number, attribute: "max-rows" },
    dictation: { reflect: true },
    levels: { attribute: false },
    dictateLabel: { attribute: "dictate-label" },
    dictateStopLabel: { attribute: "dictate-stop-label" },
    revealed: { state: true }
  };
  /** A search field shows a magnifier unless it has its own `icon`. `icon=""` shows none. */
  get leadIcon() {
    return this.icon ?? (this.type === "search" ? "search" : void 0);
  }
  /** Initial value, restored on form reset. Defaults to the `value` attribute. */
  defaultValue = "";
  constructor() {
    super();
    this.value = "";
    this.type = "text";
    this.readonly = false;
    this.multiline = false;
    this.mono = false;
    this.autofocus = false;
    this.enterKeyHint = "";
    this.counter = false;
    this.autogrow = false;
    this.levels = [];
    this.revealed = false;
  }
  /** The host attribute `spellcheck` reaches the inner control. It is not a property: the platform has `HTMLElement.spellcheck`. */
  static get observedAttributes() {
    return [...super.observedAttributes, "spellcheck"];
  }
  attributeChangedCallback(name, old, value) {
    super.attributeChangedCallback(name, old, value);
    if (name === "spellcheck")
      this.requestUpdate();
  }
  /** `spellcheck` of the inner control: the host attribute, else off for `mono`, else the default of the browser. */
  get spellcheckAttr() {
    const a = this.getAttribute?.("spellcheck");
    if (a != null)
      return a === "false" ? "false" : "true";
    return this.mono ? "false" : void 0;
  }
  /** Follows the registry: a shortcut can get other keys, or register after the field. */
  unsubscribeShortcuts;
  connectedCallback() {
    super.connectedCallback();
    if (!this.defaultValue)
      this.defaultValue = this.getAttribute("value") ?? "";
    this.unsubscribeShortcuts = subscribeShortcuts(() => {
      if (!this.shortcut)
        return;
      this.bindShortcut();
      this.requestUpdate();
    });
    this.bindShortcut();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.unsubscribeShortcuts?.();
    this.bindShortcut();
  }
  updated(changed) {
    super.updated(changed);
    if (changed.has("shortcut"))
      this.bindShortcut();
    if (changed.has("dictation") && this.dictation === "recording") {
      announceRecording(this.i18n);
      showDictationEnd(this.native);
    }
  }
  async getUpdateComplete() {
    const done = await super.getUpdateComplete();
    if (this.dictation)
      await dictationParts.start();
    return done;
  }
  /** The shortcut that the field binds now: the id in the registry, or the keys under an id of its own ("" for none). */
  boundShortcut = "";
  unbindShortcut;
  ownShortcutId = `bk-input-text-shortcut-${++shortcutCount}`;
  /**
   * Binds `shortcut`: a shortcut of the registry under its id, other keys under an id of the field (hidden in
   * `bk-kbd-shortcuts`). Binds again when the shortcut or the registry changes.
   */
  bindShortcut() {
    const value = this.isConnected ? this.shortcut?.trim() ?? "" : "";
    const known = !!value && !!getShortcut(value);
    const bound = value ? `${known ? "id" : "keys"}:${value}` : "";
    if (bound === this.boundShortcut)
      return;
    this.unbindShortcut?.();
    this.unbindShortcut = void 0;
    this.boundShortcut = bound;
    if (!value)
      return;
    const id = known ? value : this.ownShortcutId;
    const unregister = known ? void 0 : registerShortcuts([{ id, keys: value, label: this.label || value, hidden: true }]);
    const stop = onShortcut(id, this.onShortcut);
    this.unbindShortcut = () => {
      stop();
      unregister?.();
    };
  }
  /** Moves the focus into the field. A hidden or disabled field passes the press on to an older handler. */
  onShortcut = () => {
    if (this.disabled || !this.checkVisibility())
      return false;
    this.focus();
    return void 0;
  };
  static styles = [TextField.styles, counterStyles, waveformStyles, css`
    :host { --_bk-text-field-font-size: var(--bk-input-font-size); }
    :host([mono]) :is(input, textarea) { font-family: var(--bk-input-mono-font, var(--bk-font-mono)); font-variant-numeric: tabular-nums; }
    /* Round controls stay round in one line only: a text box with several lines caps its corners. */
    :host([multiline]) .box {
      align-items: flex-start; padding-block: var(--bk-space-2);
      border-radius: var(--bk-field-multiline-radius, min(var(--bk-field-radius, var(--bk-radius-control, var(--bk-radius-md))), var(--bk-radius-lg)));
    }
    textarea { resize: vertical; min-height: var(--bk-input-textarea-min-height, 5lh); line-height: var(--bk-line-height-body); }
    /* Unstyled browser UI: the clear and reveal buttons replace it. */
    input::-webkit-search-cancel-button, input::-webkit-search-decoration { appearance: none; display: none; }
    input::-ms-clear, input::-ms-reveal { display: none; }
    :host([autogrow]) textarea {
      field-sizing: content; resize: none; overflow-y: auto;
      min-height: var(--bk-input-textarea-min-height, calc(var(--_bk-input-text-rows) * 1lh)); max-height: calc(var(--_bk-input-text-max-rows) * 1lh);
    }
    .affix { color: var(--bk-input-affix-color, var(--bk-field-affix-color, var(--bk-text-muted))); }
    .action {
      --_bk-interactive-hover: var(--bk-input-button-hover-bg, var(--bk-field-button-hover-bg, var(--bk-hover)));
      --_bk-interactive-pressed: var(--bk-input-button-pressed-bg, var(--bk-field-button-pressed-bg, var(--bk-pressed)));
      --_bk-text-field-size: var(--bk-input-button-size, var(--bk-field-button-size, var(--_bk-control-box-button-size)));
      border-radius: var(--bk-input-button-radius, var(--bk-field-button-radius, var(--_bk-control-box-button-radius)));
      color: var(--bk-input-button-fg, var(--bk-field-button-fg, var(--bk-text-muted)));
    }
    :host(:not([multiline])) .box:has(.action) { padding-inline-end: var(--_bk-control-box-inset); }
    /* A button in the end slot sits as close to the edge as the clear and reveal buttons. */
    :host { --_bk-input-text-end-pad: var(--bk-field-padding-md, var(--bk-space-3)); }
    :host([size="sm"]) { --_bk-input-text-end-pad: var(--bk-field-padding-sm, var(--bk-space-2)); }
    :host([size="lg"]) { --_bk-input-text-end-pad: var(--bk-field-padding-lg, var(--bk-space-4)); }
    :host(:not([multiline])) .box:not(:has(.action)) ::slotted(bk-button[slot="end"]),
    :host(:not([multiline])) .box:not(:has(.action)) ::slotted(bk-button-copy[slot="end"]) { margin-inline-end: calc(var(--_bk-control-box-inset) - var(--_bk-input-text-end-pad)); }
    /* The buttons of a field with several lines stay on the first line, also a button in the end slot: each one has its centre on the centre of the line. */
    :host([multiline]) .action, :host([multiline]) .waveform,
    :host([multiline]) ::slotted(:is(bk-button, bk-button-copy)[slot="end"]) {
      font-size: max(var(--_bk-text-field-fs), var(--bk-field-font-min, 0px)); line-height: var(--bk-line-height-body);
      /* Whole pixels: the two margins are the difference to the line, so a button adds no height to the box. */
      --_bk-input-text-rise: round(down, calc((1lh - var(--_bk-input-text-tool)) / 2), 1px);
      margin-block: var(--_bk-input-text-rise) calc(1lh - var(--_bk-input-text-tool) - var(--_bk-input-text-rise));
    }
    .action { --_bk-input-text-tool: var(--_bk-text-field-size); }
    /* A button in the end slot has the size, the corner and the icon of the buttons of the field, for each size of its own. */
    :host([multiline]) .box { --_bk-input-text-icon: var(--_bk-control-icon); }
    :host([multiline]) ::slotted(:is(bk-button, bk-button-copy)[slot="end"]) {
      --_bk-input-text-tool: var(--bk-input-button-size, var(--bk-field-button-size, var(--_bk-control-box-button-size)));
      --bk-button-height-sm: var(--_bk-input-text-tool); --bk-button-height-md: var(--_bk-input-text-tool); --bk-button-height-lg: var(--_bk-input-text-tool);
      --bk-button-radius: var(--bk-input-button-radius, var(--bk-field-button-radius, var(--_bk-control-box-button-radius)));
      --bk-button-icon-size: var(--_bk-input-text-icon);
      flex: none;
    }
    /* The last button is as far from the end of the box as from its top. */
    :host([multiline]) ::slotted(:is(bk-button, bk-button-copy):nth-last-child(1 of [slot="end"]:not([hidden]))),
    :host([multiline]) .box:not(.has-end) .action:last-of-type { margin-inline-end: calc(var(--bk-space-2) + var(--_bk-input-text-rise) - var(--_bk-input-text-end-pad)); }
    .dictate.active {
      --_bk-interactive-bg: var(--bk-input-dictate-active-bg, var(--bk-neutral-soft));
      color: var(--bk-input-dictate-active-fg, var(--bk-text));
    }
    /* The button waits: it keeps the focus and shows the pulse line at full strength. */
    .dictate[aria-busy="true"] { opacity: 1; cursor: progress; }
    .dictate bk-spinner { --bk-spinner-size: var(--_bk-control-icon); }
    .dictate bk-spinner:not(:defined) { display: none; }
    /* The text is not final. It keeps its width: with less room, the waveform gets narrower first. */
    .recording :is(input, textarea) {
      flex-basis: var(--bk-input-dictation-text-width, var(--bk-width-sm));
      font-style: italic; color: var(--bk-input-dictation-fg, var(--bk-text-muted));
    }
    .waveform {
      --_bk-dictation-waveform-gap: var(--bk-input-waveform-gap, var(--bk-space-1));
      --_bk-dictation-waveform-fg: var(--bk-input-waveform-fg, var(--bk-text-muted));
      --_bk-input-text-tool: var(--bk-input-button-size, var(--bk-field-button-size, var(--_bk-control-box-button-size)));
      flex: 0 999 var(--bk-input-waveform-width, var(--bk-space-16)); height: var(--_bk-input-text-tool);
    }
    @media (forced-colors: active) {
      .action { color: ButtonText; } .action:disabled { color: GrayText; }
      .dictate.active { color: ButtonText; }
    }
  `];
  get control() {
    return this.renderRoot?.querySelector("input, textarea") ?? null;
  }
  formValue() {
    return this.value;
  }
  /** The text in the box: with a `mask` the raw `value` with the fixed text, else the value. */
  get formattedValue() {
    return this.mask ? maskFormat(this.value, this.mask) : this.value;
  }
  /** A mask of digits requests the numeric keyboard. */
  get maskInputmode() {
    return this.mask && maskIsNumeric(this.mask) ? "numeric" : void 0;
  }
  computeValidity() {
    const result = super.computeValidity();
    if (this.mask && this.value && [...this.value].length < maskLength(this.mask) && !result.flags.patternMismatch) {
      return { flags: { ...result.flags, patternMismatch: true }, message: this.i18n.t("maskIncomplete") };
    }
    return result;
  }
  resetValue() {
    this.value = this.defaultValue;
    this.revealed = false;
  }
  restoreValue(state) {
    this.value = state;
  }
  get filled() {
    return !!this.value;
  }
  get changeable() {
    return super.changeable && !this.readonly;
  }
  get showAffixes() {
    return !this.multiline;
  }
  emptyValue() {
    this.value = "";
    const el = this.native;
    if (el)
      el.value = "";
    this.growFallback();
  }
  /** The native type: a text type, else `text`. */
  get nativeType() {
    return TEXT_TYPES.has(this.type) ? this.type : "text";
  }
  counterState = new CounterState();
  resultsKeys = new ResultsKeys(this);
  /** The pulse line of the dictation button shows after `--bk-loading-delay` and stays for `--bk-loading-min`. */
  dictationLoader = new LoadingController(this);
  /** The app waits for the microphone or for the last words: the dictation button takes no press. */
  get dictationBusy() {
    return this.dictation === "starting" || this.dictation === "finishing";
  }
  /** The microphone button, or the button that stops the recording. The caret moves to the field, so the user can type on. */
  onDictate() {
    if (this.dictationBusy || !this.changeable)
      return;
    emitDetail(this, "dictate", { active: !dictationRecording(this.dictation) });
    this.focus();
  }
  willUpdate(changed) {
    super.willUpdate(changed);
    if (this.dictation)
      void dictationParts.start();
    if (changed.has("dictation"))
      this.dictationLoader.set(this.dictationBusy);
    const was = changed.has("dictation") ? changed.get("dictation") : this.dictation;
    if (changed.has("value") && (dictationRecording(was) || dictationRecording(this.dictation))) {
      keepDictationPlace(this.native, this.formattedValue, this.updateComplete, !dictationRecording(was));
    }
    if (this.counter)
      this.counterState.update(this.i18n, this.value.length, this.maxlength, this.hasUpdated);
    if (this.mask && (changed.has("value") || changed.has("mask"))) {
      const raw = maskRaw(this.value, this.mask);
      if (raw !== this.value)
        this.value = raw;
    }
    if (changed.has("type") && !TEXT_TYPES.has(this.type) && !warned.has(this.type)) {
      warned.add(this.type);
      const use = REPLACEMENTS[this.type];
      console.warn(`<bk-input-text type="${this.type}"> renders as type="text": bk-input-text takes only text types (${[...TEXT_TYPES].join(", ")}).${use ? ` Use ${use} instead.` : ""}`, this);
    }
  }
  get native() {
    return this.control;
  }
  /** Focuses the native control. */
  focus(options) {
    this.native?.focus(options);
  }
  blur() {
    this.native?.blur();
  }
  /** Selects all text. */
  select() {
    this.native?.select();
  }
  get selectionStart() {
    return this.native?.selectionStart ?? null;
  }
  get selectionEnd() {
    return this.native?.selectionEnd ?? null;
  }
  setSelectionRange(start, end, direction) {
    this.native?.setSelectionRange(start, end, direction);
  }
  setRangeText(text, start, end, mode) {
    const n = this.native;
    if (!n)
      return;
    start === void 0 ? n.setRangeText(text) : n.setRangeText(text, start, end ?? start, mode);
    this.value = n.value;
  }
  onInput(e) {
    const el = e.target;
    if (this.mask)
      this.applyMask(el);
    else
      this.value = el.value;
    this.growFallback();
  }
  /** Reads the raw characters from the typed text, shows them formatted and sets the caret after the same characters. */
  applyMask(el) {
    const mask = this.mask;
    const caret = el.selectionStart ?? el.value.length;
    const before = [...maskRaw(el.value.slice(0, caret), mask)].length;
    this.value = maskRaw(el.value, mask);
    const text = maskFormat(this.value, mask);
    if (el.value === text)
      return;
    el.value = text;
    try {
      el.setSelectionRange(maskCaret(text, mask, before), maskCaret(text, mask, before));
    } catch {
    }
  }
  /** Browsers without `field-sizing` (Firefox): set the textarea height from its content. */
  growFallback() {
    if (!this.autogrow || !this.multiline || BkInputText.fieldSizing)
      return;
    const el = this.native;
    if (!el)
      return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }
  static fieldSizing = typeof CSS !== "undefined" && CSS.supports("field-sizing", "content");
  firstUpdated() {
    this.growFallback();
  }
  /** Switches the password between hidden and plain text and leaves the caret and the selection as they are. */
  toggleReveal() {
    const el = this.native;
    const start = el?.selectionStart ?? null;
    const end = el?.selectionEnd ?? null;
    const dir = el?.selectionDirection ?? void 0;
    this.revealed = !this.revealed;
    this.updateComplete.then(() => {
      if (el && start !== null && end !== null)
        el.setSelectionRange(start, end, dir);
    });
  }
  /** Enter submits the form, like a native single-line input (implicit submission). Escape clears a search field. */
  onKeydown(e) {
    if (this.resultsKeys.enter(e))
      return;
    if (e.key === "Escape" && this.type === "search" && this.value && !this.readonly && !e.isComposing && !e.defaultPrevented) {
      e.preventDefault();
      e.stopPropagation();
      this.clear();
      return;
    }
    if (e.key !== "Enter" || this.multiline || e.isComposing || e.defaultPrevented)
      return;
    submitOnEnter(e, this.internals.form);
  }
  onChange() {
    emit(this, "change");
  }
  /** The waveform of a recording and the button that starts or stops the dictation. */
  renderDictation() {
    if (!this.dictation)
      return nothing;
    const recording = dictationRecording(this.dictation);
    const busy = this.dictationBusy;
    const label = dictateLabel(this.i18n, this.dictation, this.dictateLabel, this.dictateStopLabel);
    return html`${recording ? waveformTemplate(this.levels, WAVEFORM_LINES) : nothing}
      <button class="action interactive dictate ${recording ? "filled active" : ""}" part="dictate-button" type="button" aria-label=${label} title=${label}
        ?disabled=${!this.changeable} aria-disabled=${ifDefined(busy ? "true" : void 0)} aria-busy=${ifDefined(busy ? "true" : void 0)}
        @pointerdown=${this.keepFocus} @click=${this.onDictate}>${this.dictationLoader.visible ? html`<bk-spinner variant="pulse"></bk-spinner>` : html`<bk-icon name=${recording ? "stop" : "mic"}></bk-icon>`}</button>`;
  }
  render() {
    const counter = this.counter ? this.counterState : void 0;
    const desc = this.descriptionIds(counter ? "counter" : void 0);
    const ariaLabel = this.label ? void 0 : this.forwardedName;
    const password = this.type === "password" && !this.multiline;
    const type = password && this.revealed ? "text" : this.nativeType;
    const rows = this.autogrow ? { "--_bk-input-text-rows": String(this.rows ?? 2), "--_bk-input-text-max-rows": this.maxRows ? String(this.maxRows) : "none" } : {};
    const disabled = this.isDisabled;
    const invalid = this.showInvalid ? "true" : "false";
    const keys = this.shortcut ? ariaKeyShortcuts(this.shortcut) || void 0 : void 0;
    const control = this.multiline ? html`<textarea part="input" id="control" .value=${live(this.value)} name=${ifDefined(this.name || void 0)}
          placeholder=${ifDefined(this.placeholder)} rows=${ifDefined(this.rows)} style=${styleMap(rows)} ?disabled=${disabled}
          ?readonly=${this.readonly} ?required=${this.required} ?autofocus=${this.autofocus}
          minlength=${ifDefined(this.minlength)} maxlength=${ifDefined(this.maxlength)}
          autocomplete=${ifDefined(this.autocomplete)} aria-invalid=${invalid} spellcheck=${ifDefined(this.spellcheckAttr)}
          aria-describedby=${ifDefined(desc)} aria-label=${ifDefined(ariaLabel)} enterkeyhint=${ifDefined(this.enterKeyHint || void 0)}
          aria-keyshortcuts=${ifDefined(keys)} @input=${this.onInput} @change=${this.onChange}></textarea>` : html`<input part="input" id="control" .value=${live(this.formattedValue)} type=${type}
          placeholder=${ifDefined(this.placeholder)} ?disabled=${disabled} ?readonly=${this.readonly}
          ?required=${this.required} ?autofocus=${this.autofocus} minlength=${ifDefined(this.minlength)}
          maxlength=${ifDefined(this.mask ? void 0 : this.maxlength)} pattern=${ifDefined(this.pattern)} autocomplete=${ifDefined(this.autocomplete)}
          inputmode=${ifDefined(this.inputmode ?? this.maskInputmode)} enterkeyhint=${ifDefined(this.enterKeyHint || void 0)} aria-invalid=${invalid}
          spellcheck=${ifDefined(this.spellcheckAttr)} aria-describedby=${ifDefined(desc)} aria-label=${ifDefined(ariaLabel)} aria-keyshortcuts=${ifDefined(keys)}
          @input=${this.onInput} @change=${this.onChange} @keydown=${this.onKeydown} />`;
    return this.renderField(html`<div class="${this.boxClass}${dictationRecording(this.dictation) ? " recording" : ""}${this.hasSlotted("end") ? " has-end" : ""}" part="box">
        ${this.renderStart()}
        ${this.renderPrefix()}
        ${control}
        ${this.renderSuffix()}
        ${this.renderClear()}
        ${password ? html`<button class="action interactive reveal" part="reveal-button" type="button"
          aria-label=${this.revealLabel || this.i18n.t("showPassword")} aria-pressed=${this.revealed ? "true" : "false"} ?disabled=${disabled}
          @pointerdown=${this.keepFocus} @click=${this.toggleReveal}><bk-icon name=${this.revealed ? "visibility-off" : "visibility"}></bk-icon></button>` : nothing}
        ${this.renderDictation()}
        ${this.renderEnd()}
      </div>`, {
      footEnd: counter ? counterTemplate(counter) : void 0
    });
  }
}
define("bk-input-text", BkInputText);
export {
  BkInputText
};
//# sourceMappingURL=bk-input-text.js.map
