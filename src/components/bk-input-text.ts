import { css, html, nothing, type PropertyValues } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { live } from "lit/directives/live.js";
import { styleMap } from "../internal/style-map.js";
import { define } from "../internal/define.js";
import { CounterState } from "../internal/counter.js";
import { emit } from "../internal/events.js";
import { maskCaret, maskFormat, maskIsNumeric, maskLength, maskRaw } from "../internal/mask.js";
import { TextField } from "../internal/text-field.js";
import { ariaKeyShortcuts, getShortcut, onShortcut, registerShortcuts, subscribeShortcuts } from "../shortcuts.js";
import "./bk-icon.js";
import { submitImplicitly } from "../internal/submit.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/search.js";
import "../icons/set/visibility.js";
import "../icons/set/visibility-off.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-input-text.js";
import "#bk/i18n/parts/de/components/bk-input-text.js";
import "#bk/i18n/parts/load/components/bk-input-text.js";
// end of texts

/** A number for the id of the own shortcut of each field. */
let shortcutCount = 0;

/** The types bk-input-text renders. Every other native type shows unstyled browser UI. */
const TEXT_TYPES = new Set(["text", "email", "password", "search", "url", "tel"]);

/** The component to use instead of a native input type that bk-input-text does not render. */
const REPLACEMENTS: Record<string, string> = {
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
  radio: "<bk-radio-group>",
};

/** Types that the component already warned about, so each one warns once. */
const warned = new Set<string>();

/**
 * Text input with optional label, hint and error. Set `multiline` for a textarea.
 *
 * The element is form-associated. `name`, `required`, `minlength`, `pattern` and the other native
 * constraints work in form submit and validation like on a native input. It fires native-style
 * `input` and `change` events. Read `event.target.value`.
 *
 * `type` accepts the text types of the native input: `text` (default), `email`, `password`,
 * `search`, `url`, `tel`. A `search` field shows a magnifier at the start. Its own `icon` replaces
 * it. `icon=""` removes it. The other native types show browser UI that cannot be styled.
 * bk-input-text renders them as `text` and warns once for each type. Use the component for the
 * value
 * instead: `<bk-input-number>` (number), `<bk-input-date>` (date, month, week),
 * `<bk-input-time>` (time), `<bk-input-date>` and `<bk-input-time>` side by side
 * (datetime-local), `<bk-input-color>` (color), `<bk-input-slider>` (range), `<bk-input-file>` (file),
 * `<bk-checkbox>` (checkbox), `<bk-radio-group>` (radio).
 *
 * Extras inside the box (the shared text field extras, also on `bk-input-number`,
 * `bk-input-time`, `bk-input-date`, `bk-input-date-range` and `bk-input-color`):
 * - `clearable` shows a clear button while the field has a value. The button is not in the tab
 *   order (like the native search cancel button and the steppers of `bk-input-number`). Keyboard
 *   users clear a `type="search"` field with Escape, or select all and delete. Escape clears a
 *   search field with or without `clearable`, like the native search field. The native cancel
 *   button of search fields never shows, because it is unstyled browser UI.
 * - `prefix` and `suffix` show short fixed text (`€`, `mm`, `https://`) next to the value. The text
 *   is not part of the value. Screen readers read it as part of the field description. For icons or
 *   buttons use the `start` and `end` slots. The field does not show them with `multiline`.
 *
 * Extras of bk-input-text only:
 * - `type="password"` always shows a reveal toggle (a toggle button with `aria-pressed`), as Edge
 *   does natively. The component hides the reveal button of Edge. The toggle is in the tab order,
 *   because
 *   keyboard users have no other way to show the password. There is no option for it
 *   (composable over configurable). To remove it, hide the part: `bk-input-text::part(reveal-button) { display: none }`.
 *   Form reset hides the password again.
 * - `counter` shows the number of characters below the box, at the end: `12 / 80` with
 *   `maxlength`, else only the count. The counter turns to the warning colour from 90 % of `maxlength`
 *   and to the danger colour at the limit. Screen readers read the count in the description and
 *   announce "N characters left" once at 90 % and once at the limit.
 * - `autogrow` (with `multiline`) makes the textarea grow with its content from `rows` lines
 *   (default 2) up to `max-rows`. Then the textarea scrolls.
 *
 * - `mask` turns the box into a masked input: a pattern with `9` (digit), `a` (letter), `*` (any
 *   character that is not a space) and fixed text (a backslash makes the next character fixed). The
 *   user types the raw characters and the field adds the fixed text. Paste and autofill work with
 *   or without it. The field removes characters that do not fit. The caret stays where the user
 *   edits. `value` and the form value are the raw
 *   characters; `formattedValue` is the text in the box. `pattern` checks the text in the box. A value that
 *   does not fill the mask is invalid (i18n `maskIncomplete`). A mask of digits sets `inputmode="numeric"`
 *   unless `inputmode` is set. `maxlength` does not apply.
 *   `<bk-input-text name="card" mask="9999 9999 9999 9999" label="Card number">`.
 *
 * @slot start - Leading content inside the box, for example a `<bk-icon>`.
 * @slot end - Trailing content inside the box, for example a `<bk-button variant="ghost">`.
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The `<label>`.
 * @csspart box - The bordered box.
 * The native `spellcheck` attribute of the host passes to the inner control: `spellcheck="false"` switches the
 * browser spell checker off. With `mono` the checker is off by default, since code is not prose. `spellcheck="true"`
 * switches it on again.
 *
 * @csspart input - The native `<input>` or `<textarea>`.
 * @csspart prefix - The `prefix` text.
 * @csspart suffix - The `suffix` text.
 * @csspart clear-button - The clear button of `clearable`.
 * @csspart reveal-button - The show-password toggle of `type="password"`.
 * @csspart counter - The character counter of `counter`.
 * @csspart hint - Hint text.
 * @csspart error - Error text.
 * @cssprop --bk-input-font-size - Text size inside the box (default from `size`: --bk-type-small, --bk-type-body, --bk-type-lead).
 * @cssprop --bk-input-mono-font - Font of the value with `mono` (default --bk-font-mono).
 * @cssprop --bk-input-textarea-min-height - Minimum textarea height (default 5lh; with `autogrow` the `rows` lines).
 * @cssprop --bk-input-affix-color - Colour of the `prefix` and `suffix` text (default --bk-field-affix-color, else --bk-text-muted).
 * @cssprop --bk-input-button-size - Size of the clear and reveal buttons (default --bk-field-button-size, else the height of the box minus the border and --bk-field-button-inset on each side).
 * @cssprop --bk-input-button-fg - Icon colour of the clear and reveal buttons (default --bk-field-button-fg, else --bk-text-muted).
 * @cssprop --bk-input-button-hover-bg - Hover background of the buttons (default --bk-field-button-hover-bg, else --bk-hover).
 * @cssprop --bk-input-button-pressed-bg - Pressed background of the buttons (default --bk-field-button-pressed-bg, else --bk-pressed).
 * @cssprop --bk-input-button-radius - Corner radius of the buttons (default --bk-field-button-radius, else the radius of the box minus the border and the inset).
 * @cssprop --bk-input-counter-color - Colour of the character counter (default --bk-text-muted).
 * @cssprop --bk-input-counter-warning-color - Colour of the counter from 90 % of `maxlength` (default --bk-warning-text).
 * @cssprop --bk-input-counter-limit-color - Colour of the counter at or over `maxlength` (default --bk-danger-text).
 * @cssprop --bk-field-width - Inline size of every form field (`bk-input-*`, `bk-select*`, `bk-combobox`), at most the width of the container (default: the automatic width). The field resets it for the fields inside it.
 * @cssprop --bk-field-* - Shared field tokens of every text box: bg (default --bk-surface), fg, border, border-hover (default --bk-line-hover), border-focus (default: unchanged), focus-ring (default --bk-focus-ring), radius, border-width, height-{sm|md|lg} (default --bk-control-*), padding-*, gap-inline, placeholder, disabled-bg (default --bk-layer-sunken-bg), label-*, required-color, hint-color, error-color, affix-color (default --bk-text-muted), button-{size|fg|hover-bg|pressed-bg|radius} (the clear button), multiline-radius (corners with `multiline`; default the field radius, at most --bk-radius-lg).
 * @cssprop --bk-field-label-width - Width of the label column with `label-position="start"` (default --bk-measure-min). A long label wraps.
 * @cssprop --bk-field-label-gap - Gap between the label column and the control with `label-position="start"` (default --bk-space-3).
 * @fires {Event} input - On every edit.
 * @fires {Event} change - When the user commits an edit (blur or Enter), and when the field is cleared.
 *
 * @keyboard Enter - Commit the edit (fires `change`). In a form, submit the form.
 * @keyboard Escape - Clear a `type="search"` field.
 * @a11y A native `<input>` or `<textarea>` with its `<label>`. Hint, error, prefix, suffix and the character count are in the description. The field announces the characters left once at 90 % and once at the limit. The clear button is not in the tab order. The reveal toggle of a password is in the tab order (`aria-pressed`).
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. Replaces the `hint` text. The control uses it as its description.
 * @tag bk-input-text
 */
export class BkInputText extends TextField {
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
    autofocus: { type: Boolean },
    revealLabel: { attribute: "reveal-label" },
    counter: { type: Boolean, reflect: true },
    autogrow: { type: Boolean, reflect: true },
    maxRows: { type: Number, attribute: "max-rows" },
    revealed: { state: true },
  };

  /** The current value. */
  declare value: string;
  /** Text type of the native input: `text` (default), `email`, `password`, `search`, `url`, `tel`. Other types render as `text` (see the class description). */
  declare type: string;

  /** A search field shows a magnifier unless it has its own `icon`. `icon=""` shows none. */
  protected get leadIcon(): string | undefined {
    return this.icon ?? (this.type === "search" ? "search" : undefined);
  }
  /** Hint text that shows while the field is empty. */
  declare placeholder: string | undefined;
  /** The user cannot change the value, but can still focus and select it. */
  declare readonly: boolean;
  /** Renders a `<textarea>`. */
  declare multiline: boolean;
  /** Shows the value in the monospace font, with tabular numbers: code, keys, IDs, hashes. */
  declare mono: boolean;
  /** Number of visible lines with `multiline`. */
  declare rows: number | undefined;
  /** Autofill hint for the browser, like the native `autocomplete`. */
  declare autocomplete: AutoFill | undefined;
  /** Virtual keyboard hint, like the native `inputmode`. */
  declare inputmode: string | undefined;
  /** Minimum number of characters for a valid value. */
  declare minlength: number | undefined;
  /** Maximum number of characters the user can enter. */
  declare maxlength: number | undefined;
  /** Regular expression that a valid value must match. */
  declare pattern: string | undefined;
  /**
   * Label of the Enter key on a phone keyboard, like the native `enterkeyhint`: `enter`, `done`, `go`, `next`,
   * `previous`, `search` or `send`.
   */
  declare enterKeyHint: string;
  /**
   * The keyboard shortcut that moves the focus into the field: the id of a shortcut in the registry
   * (`registerShortcuts`) or keys (`/`, `Mod+K`). The field binds the keys while it is connected. A press moves the focus
   * into the field, but not while the user types in another field (unless the shortcut in the registry is `global` or
   * `fields`). A hidden or disabled field passes the press on. The field sets `aria-keyshortcuts` on its native control,
   * so a screen reader says the keys. Show the keys with `<bk-kbd slot="end" shortcut="…">`.
   */
  declare shortcut: string | undefined;
  /** Input mask, see the class description: `9` digit, `a` letter, `*` any character, the rest is fixed text. */
  declare mask: string | undefined;
  /** Focuses the field when it connects. */
  declare autofocus: boolean;
  /** Accessible name of the show-password toggle (default: i18n `showPassword`). */
  declare revealLabel: string | undefined;
  /** Shows the character count below the box (`12 / 80` with `maxlength`). */
  declare counter: boolean;
  /** With `multiline`: the textarea grows with its content up to `max-rows`. */
  declare autogrow: boolean;
  /** With `autogrow`: the most lines before the textarea scrolls. */
  declare maxRows: number | undefined;
  /** The password shows as plain text. */
  private declare revealed: boolean;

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
    this.revealed = false;
  }

  /** The host attribute `spellcheck` reaches the inner control. It is not a property: the platform has `HTMLElement.spellcheck`. */
  static get observedAttributes() { return [...super.observedAttributes, "spellcheck"]; }

  attributeChangedCallback(name: string, old: string | null, value: string | null) {
    super.attributeChangedCallback(name, old, value);
    if (name === "spellcheck") this.requestUpdate();
  }

  /** `spellcheck` of the inner control: the host attribute, else off for `mono`, else the default of the browser. */
  private get spellcheckAttr(): string | undefined {
    const a = this.getAttribute?.("spellcheck");
    if (a != null) return a === "false" ? "false" : "true";
    return this.mono ? "false" : undefined;
  }

  /** Follows the registry: a shortcut can get other keys, or register after the field. */
  private unsubscribeShortcuts?: () => void;

  connectedCallback() {
    super.connectedCallback();
    if (!this.defaultValue) this.defaultValue = this.getAttribute("value") ?? "";
    this.unsubscribeShortcuts = subscribeShortcuts(() => {
      if (!this.shortcut) return;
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

  protected updated(changed: PropertyValues<this>) {
    super.updated(changed);
    if (changed.has("shortcut")) this.bindShortcut();
  }

  /** The shortcut that the field binds now: the id in the registry, or the keys under an id of its own ("" for none). */
  private boundShortcut = "";
  private unbindShortcut?: () => void;
  private readonly ownShortcutId = `bk-input-text-shortcut-${++shortcutCount}`;

  /**
   * Binds `shortcut`: a shortcut of the registry under its id, other keys under an id of the field (hidden in
   * `bk-kbd-shortcuts`). Binds again when the shortcut or the registry changes.
   */
  private bindShortcut() {
    const value = this.isConnected ? this.shortcut?.trim() ?? "" : "";
    const known = !!value && !!getShortcut(value);
    const bound = value ? `${known ? "id" : "keys"}:${value}` : "";
    if (bound === this.boundShortcut) return;
    this.unbindShortcut?.();
    this.unbindShortcut = undefined;
    this.boundShortcut = bound;
    if (!value) return;
    const id = known ? value : this.ownShortcutId;
    const unregister = known ? undefined : registerShortcuts([{ id, keys: value, label: this.label || value, hidden: true }]);
    const stop = onShortcut(id, this.onShortcut);
    this.unbindShortcut = () => {
      stop();
      unregister?.();
    };
  }

  /** Moves the focus into the field. A hidden or disabled field passes the press on to an older handler. */
  private onShortcut = () => {
    if (this.disabled || !this.checkVisibility()) return false;
    this.focus();
    return undefined;
  };

  static styles = [TextField.styles, css`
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
    .foot-end .warn { color: var(--bk-input-counter-warning-color, var(--bk-warning-text)); }
    .foot-end .limit { color: var(--bk-input-counter-limit-color, var(--bk-danger-text)); }
    .foot-end { color: var(--bk-input-counter-color, var(--bk-field-hint-color, var(--bk-text-muted))); font-variant-numeric: tabular-nums; }
    @media (forced-colors: active) { .action { color: ButtonText; } .action:disabled { color: GrayText; } }
  `];

  protected get control() {
    return this.renderRoot?.querySelector<HTMLInputElement | HTMLTextAreaElement>("input, textarea") ?? null;
  }

  protected formValue() {
    return this.value;
  }

  /** The text in the box: with a `mask` the raw `value` with the fixed text, else the value. */
  get formattedValue() {
    return this.mask ? maskFormat(this.value, this.mask) : this.value;
  }

  /** A mask of digits requests the numeric keyboard. */
  private get maskInputmode() {
    return this.mask && maskIsNumeric(this.mask) ? "numeric" : undefined;
  }

  protected computeValidity() {
    const result = super.computeValidity();
    if (this.mask && this.value && [...this.value].length < maskLength(this.mask) && !result.flags.patternMismatch) {
      return { flags: { ...result.flags, patternMismatch: true }, message: this.i18n.t("maskIncomplete") };
    }
    return result;
  }

  protected resetValue() {
    this.value = this.defaultValue;
    this.revealed = false;
  }

  protected restoreValue(state: string) {
    this.value = state;
  }

  protected get filled() {
    return !!this.value;
  }

  protected get changeable() {
    return super.changeable && !this.readonly;
  }

  protected get showAffixes() {
    return !this.multiline;
  }

  protected emptyValue() {
    this.value = "";
    const el = this.native;
    if (el) el.value = "";
    this.growFallback();
  }

  /** The native type: a text type, else `text`. */
  private get nativeType() {
    return TEXT_TYPES.has(this.type) ? this.type : "text";
  }

  private counterState = new CounterState();

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    if (this.counter) this.counterState.update(this.i18n, this.value.length, this.maxlength, this.hasUpdated);
    // A value set with the fixed text ("4111 1111") is the raw value without it.
    if (this.mask && (changed.has("value") || changed.has("mask"))) {
      const raw = maskRaw(this.value, this.mask);
      if (raw !== this.value) this.value = raw;
    }
    if (changed.has("type") && !TEXT_TYPES.has(this.type) && !warned.has(this.type)) {
      warned.add(this.type);
      const use = REPLACEMENTS[this.type];
      console.warn(`<bk-input-text type="${this.type}"> renders as type="text": bk-input-text takes only text types (${[...TEXT_TYPES].join(", ")}).${use ? ` Use ${use} instead.` : ""}`, this);
    }
  }

  private get native() {
    return this.control as HTMLInputElement | HTMLTextAreaElement | null;
  }

  /** Focuses the native control. */
  focus(options?: FocusOptions) {
    this.native?.focus(options);
  }

  blur() {
    this.native?.blur();
  }

  /** Selects all text. */
  select() {
    this.native?.select();
  }

  get selectionStart() { return this.native?.selectionStart ?? null; }
  get selectionEnd() { return this.native?.selectionEnd ?? null; }
  setSelectionRange(start: number, end: number, direction?: "forward" | "backward" | "none") {
    this.native?.setSelectionRange(start, end, direction);
  }
  setRangeText(text: string, start?: number, end?: number, mode?: SelectionMode) {
    const n = this.native;
    if (!n) return;
    start === undefined ? n.setRangeText(text) : n.setRangeText(text, start, end ?? start, mode);
    this.value = n.value;
  }

  private onInput(e: Event) {
    // The native input event is composed already and reaches outside listeners itself;
    // this listener runs first, so they read the new value from the host.
    const el = e.target as HTMLInputElement;
    if (this.mask) this.applyMask(el);
    else this.value = el.value;
    this.growFallback();
  }

  /** Reads the raw characters from the typed text, shows them formatted and sets the caret after the same characters. */
  private applyMask(el: HTMLInputElement) {
    const mask = this.mask!;
    const caret = el.selectionStart ?? el.value.length;
    const before = [...maskRaw(el.value.slice(0, caret), mask)].length;
    this.value = maskRaw(el.value, mask);
    const text = maskFormat(this.value, mask);
    if (el.value === text) return;
    el.value = text;
    try { el.setSelectionRange(maskCaret(text, mask, before), maskCaret(text, mask, before)); } catch { /* a type without a caret */ }
  }

  /** Browsers without `field-sizing` (Firefox): set the textarea height from its content. */
  private growFallback() {
    if (!this.autogrow || !this.multiline || BkInputText.fieldSizing) return;
    const el = this.native as HTMLTextAreaElement | null;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }
  private static fieldSizing = typeof CSS !== "undefined" && CSS.supports("field-sizing", "content");

  protected firstUpdated() {
    this.growFallback();
  }

  /** Switches the password between hidden and plain text and leaves the caret and the selection as they are. */
  private toggleReveal() {
    const el = this.native as HTMLInputElement | null;
    const start = el?.selectionStart ?? null;
    const end = el?.selectionEnd ?? null;
    const dir = el?.selectionDirection ?? undefined;
    this.revealed = !this.revealed;
    this.updateComplete.then(() => {
      if (el && start !== null && end !== null) el.setSelectionRange(start, end, dir);
    });
  }

  /** Enter submits the form, like a native single-line input (implicit submission). Escape clears a search field. */
  private onKeydown(e: KeyboardEvent) {
    if (e.key === "Escape" && this.type === "search" && this.value && !this.readonly && !e.isComposing && !e.defaultPrevented) {
      // Handled here so every browser does the same; an empty field lets Escape through (closes a dialog).
      e.preventDefault();
      e.stopPropagation();
      this.clear();
      return;
    }
    if (e.key !== "Enter" || this.multiline || e.isComposing || e.defaultPrevented) return;
    const form = this.internals.form;
    if (!form) return;
    // Deferred so the browser's own change-on-Enter fires before submit, as with native inputs.
    setTimeout(() => submitImplicitly(form));
  }

  private onChange() {
    emit(this, "change");
  }

  render() {
    const counter = this.counter ? this.counterState : undefined;
    const desc = this.descriptionIds(counter ? "counter" : undefined);
    const ariaLabel = this.label ? undefined : this.forwardedName;
    const password = this.type === "password" && !this.multiline;
    const type = password && this.revealed ? "text" : this.nativeType;
    const rows = this.autogrow ? { "--_bk-input-text-rows": String(this.rows ?? 2), "--_bk-input-text-max-rows": this.maxRows ? String(this.maxRows) : "none" } : {};
    const disabled = this.isDisabled;
    const invalid = this.showInvalid ? "true" : "false";
    const keys = this.shortcut ? ariaKeyShortcuts(this.shortcut) || undefined : undefined;
    const control = this.multiline
      ? html`<textarea part="input" id="control" .value=${live(this.value)} name=${ifDefined(this.name || undefined)}
          placeholder=${ifDefined(this.placeholder)} rows=${ifDefined(this.rows)} style=${styleMap(rows)} ?disabled=${disabled}
          ?readonly=${this.readonly} ?required=${this.required} ?autofocus=${this.autofocus}
          minlength=${ifDefined(this.minlength)} maxlength=${ifDefined(this.maxlength)}
          autocomplete=${ifDefined(this.autocomplete)} aria-invalid=${invalid} spellcheck=${ifDefined(this.spellcheckAttr)}
          aria-describedby=${ifDefined(desc)} aria-label=${ifDefined(ariaLabel)} enterkeyhint=${ifDefined(this.enterKeyHint || undefined)}
          aria-keyshortcuts=${ifDefined(keys)} @input=${this.onInput} @change=${this.onChange}></textarea>`
      : html`<input part="input" id="control" .value=${live(this.formattedValue)} type=${type}
          placeholder=${ifDefined(this.placeholder)} ?disabled=${disabled} ?readonly=${this.readonly}
          ?required=${this.required} ?autofocus=${this.autofocus} minlength=${ifDefined(this.minlength)}
          maxlength=${ifDefined(this.mask ? undefined : this.maxlength)} pattern=${ifDefined(this.pattern)} autocomplete=${ifDefined(this.autocomplete)}
          inputmode=${ifDefined(this.inputmode ?? this.maskInputmode)} enterkeyhint=${ifDefined(this.enterKeyHint || undefined)} aria-invalid=${invalid}
          spellcheck=${ifDefined(this.spellcheckAttr)} aria-describedby=${ifDefined(desc)} aria-label=${ifDefined(ariaLabel)} aria-keyshortcuts=${ifDefined(keys)}
          @input=${this.onInput} @change=${this.onChange} @keydown=${this.onKeydown} />`;

    return this.renderField(html`<div class=${this.boxClass} part="box">
        ${this.renderStart()}
        ${this.renderPrefix()}
        ${control}
        ${this.renderSuffix()}
        ${this.renderClear()}
        ${password ? html`<button class="action interactive reveal" part="reveal-button" type="button"
          aria-label=${this.revealLabel || this.i18n.t("showPassword")} aria-pressed=${this.revealed ? "true" : "false"} ?disabled=${disabled}
          @pointerdown=${this.keepFocus} @click=${this.toggleReveal}><bk-icon name=${this.revealed ? "visibility-off" : "visibility"}></bk-icon></button>` : nothing}
        ${this.renderEnd()}
      </div>`, {
      footEnd: counter ? html`<span class=${counter.level === 2 ? "limit" : counter.level === 1 ? "warn" : ""} part="counter" aria-hidden="true">${counter.visible}</span>
        <span class="sr-only" id="counter">${counter.label}</span><span class="sr-only" aria-live="polite">${counter.live}</span>` : undefined,
    });
  }
}

define("bk-input-text", BkInputText);

declare global {
  interface HTMLElementTagNameMap { "bk-input-text": BkInputText; }
}
