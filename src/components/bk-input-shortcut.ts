import { css, html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { live } from "lit/directives/live.js";
import { announce } from "../internal/announcer.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { submitImplicitly } from "../internal/submit.js";
import { TextField } from "../internal/text-field.js";
import { describeKeys, formatKeys, isApplePlatform, keysOfEvent, modifiersOfEvent, subscribeShortcuts } from "../shortcuts.js";
import "./bk-icon.js";
import "./bk-kbd.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-input-shortcut.js";
import "#bk/i18n/parts/de/components/bk-input-shortcut.js";
import "#bk/i18n/parts/load/components/bk-input-shortcut.js";
// end of texts

/** The keys that only change other keys. */
const MODIFIER_KEYS = new Set(["Control", "Shift", "Alt", "Meta", "AltGraph", "OS"]);

/**
 * A field that records a keyboard shortcut: the user presses the keys, and the field shows them as `<bk-kbd>` does.
 *
 * ```html
 * <bk-input-shortcut name="keys" label="Shortcut" value="Ctrl+Shift+M" clearable></bk-input-shortcut>
 * ```
 *
 * The value is a key string in the notation of `<bk-kbd>` and of `registerShortcuts()`: `Ctrl`, `Alt`, `Shift` and `Meta`,
 * then one key, joined by "+". An app can set every key string, also one with `Mod`. The field records the modifiers
 * that the user holds, never `Mod`. `keysOfEvent()` in `shortcuts.js` describes how the field names a key on other
 * keyboard layouts.
 *
 * The field listens only while it has the focus. Then it takes each key press: no shortcut of `onShortcut()` runs, and
 * the key press does not leave the field. Plain Tab, Shift+Tab and Escape are the way out: the field does not record them.
 * The browser and the system keep some keys for themselves, for example Ctrl+W or Alt+F4. No page receives these keys.
 *
 * A shortcut needs Ctrl, Alt or Meta. Shift is enough for a key that types no text (Shift+F5). With `single-key`, each
 * key is a shortcut on its own (F5, M, Space). Without `single-key`, Backspace and Delete empty the field, and Enter submits the form.
 * With `single-key`, the field records these keys, and the clear button of `clearable` is in the tab order.
 *
 * i18n keys: `shortcutPlaceholder`, `shortcutRequired`, `shortcutSet`, `shortcutRemoved`, `shortcutNeedsModifier`,
 * `shortcutKeyUnusable`, `clear`.
 *
 * @slot start - Content in the box before the keys, for example a `<bk-icon>`.
 * @slot end - Content in the box after the keys.
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. Replaces the `hint` text. The control uses it as its description.
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The label.
 * @csspart box - The bordered box.
 * @csspart input - The native `<input>` that has the focus. It covers the keys and is transparent.
 * @csspart keys - The keycaps, the held modifiers or the placeholder.
 * @csspart prefix - The `prefix` text.
 * @csspart suffix - The `suffix` text.
 * @csspart clear-button - The clear button of `clearable`.
 * @csspart hint - Hint text.
 * @csspart error - Error text, and the message after a key press that the field cannot record.
 * @cssprop --bk-input-shortcut-font-size - Text size of the placeholder (default from `size`: --bk-type-small, --bk-type-body, --bk-type-lead).
 * @cssprop --bk-kbd-* - The tokens of the keycaps, see `<bk-kbd>`.
 * @cssprop --bk-field-* - Shared field tokens, see `<bk-input-text>`.
 * @fires {Event} input - When the user records other keys, and when the field is cleared.
 * @fires {Event} change - When the user records other keys, and when the field is cleared.
 *
 * @tag bk-input-shortcut
 * @keyboard Ctrl, Alt, Meta + any key - Record the keys.
 * @keyboard Backspace, Delete - Empty the field (with `single-key`: record the key).
 * @keyboard Enter - In a form, submit the form (with `single-key`: record the key).
 * @keyboard Tab, Shift + Tab - Leave the field.
 * @keyboard Escape - Not recorded: it closes a dialog around the field.
 * @a11y A native text `<input>` with the name of the field. Its value is the keys in words. A live region announces the recorded keys, the removal, and the reason when the field cannot record a key.
 */
export class BkInputShortcut extends TextField {
  static properties = {
    ...TextField.properties,
    value: {},
    placeholder: {},
    readonly: { type: Boolean, reflect: true },
    singleKey: { type: Boolean, reflect: true, attribute: "single-key" },
    held: { state: true },
    note: { state: true },
  };

  /** The keys in the notation of `<bk-kbd>`: `Ctrl+Shift+M`. "" for no shortcut. */
  declare value: string;
  /** Text shown while the field is empty (default: i18n `shortcutPlaceholder`). */
  declare placeholder: string | undefined;
  /** Shows the keys, but the user cannot change them. */
  declare readonly: boolean;
  /** Also accepts one key without a modifier, for example F5 or M. */
  declare singleKey: boolean;
  /** The modifiers that the user holds now, before the key. */
  private declare held: string[];
  /** Why the field did not record the last key press. */
  private declare note: "" | "modifier" | "key";

  /** Initial value, restored on form reset. Defaults to the `value` attribute. */
  defaultValue = "";

  private unsubscribe?: () => void;

  constructor() {
    super();
    this.value = "";
    this.readonly = false;
    this.singleKey = false;
    this.held = [];
    this.note = "";
  }

  connectedCallback() {
    super.connectedCallback();
    if (!this.defaultValue) this.defaultValue = this.getAttribute("value") ?? "";
    this.unsubscribe = subscribeShortcuts(() => this.requestUpdate());
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.unsubscribe?.();
  }

  static styles = [TextField.styles, css`
    :host { --_bk-text-field-font-size: var(--bk-input-shortcut-font-size); }
    .record { position: relative; flex: 1; min-width: 0; align-self: stretch; display: flex; align-items: center; }
    /* The input has the focus, the name and the value for assistive technology. The keycaps below it show the value. */
    input { position: absolute; inset: 0; block-size: 100%; color: transparent; caret-color: transparent; cursor: default; }
    input::placeholder { color: transparent; }
    input::selection { background: none; color: transparent; }
    .keys { display: flex; align-items: center; gap: var(--bk-space-0); min-width: 0; overflow: hidden; white-space: nowrap; font-size: max(var(--_bk-text-field-fs), var(--bk-field-font-min, 0px)); }
    .placeholder { overflow: hidden; text-overflow: ellipsis; color: var(--bk-field-placeholder, var(--bk-text-faint)); }
    :host([disabled]) input { cursor: not-allowed; }
  `];

  protected get control() {
    return this.renderRoot?.querySelector<HTMLInputElement>("input") ?? null;
  }

  protected get changeable() {
    return super.changeable && !this.readonly;
  }

  protected get filled() {
    return !!this.value;
  }

  protected emptyValue() {
    this.value = "";
    this.note = "";
    announce(this.i18n.t("shortcutRemoved"), { source: this });
  }

  protected formValue() {
    return this.value || null;
  }

  protected resetValue() {
    this.note = "";
    this.value = this.defaultValue;
  }

  protected restoreValue(state: string) {
    this.value = state;
  }

  protected computeValidity() {
    return this.required && !this.value
      ? { flags: { valueMissing: true } as ValidityStateFlags, message: this.i18n.t("shortcutRequired") }
      : { flags: {}, message: "" };
  }

  /** The reason for a refused key press shows in the place of the error. */
  protected get errorText() {
    return this.error || (this.note && this.noteText) || super.errorText;
  }

  private get noteText() {
    if (this.note === "key") return this.i18n.t("shortcutKeyUnusable");
    const locale = this.i18n.locale;
    const apple = isApplePlatform();
    const names = ["Ctrl", "Alt", "Meta"].map((m) => formatKeys(`${m}+A`, { locale, apple })[0]);
    return this.i18n.t("shortcutNeedsModifier", { keys: new Intl.ListFormat(locale, { type: "disjunction" }).format(names) });
  }

  focus(options?: FocusOptions) {
    this.control?.focus(options);
  }

  blur() {
    this.control?.blur();
  }

  private refuse(note: "modifier" | "key") {
    this.note = note;
    announce(this.noteText, { source: this });
  }

  /** The key press is a shortcut: with a modifier that types no text, or any key with `single-key`. */
  private accepts(e: KeyboardEvent, held: string[]) {
    return this.singleKey || held.some((m) => m !== "Shift") || (held.length > 0 && [...e.key].length > 1 && e.key !== "Dead");
  }

  private onKeydown(e: KeyboardEvent) {
    if (!this.changeable || e.isComposing) return;
    const held = modifiersOfEvent(e);
    const plain = !held.length;
    // The way out of the field.
    if ((e.key === "Tab" && (plain || held.join() === "Shift")) || (e.key === "Escape" && plain)) return;
    if (!this.singleKey && plain && e.key === "Enter") {
      const form = this.internals.form;
      if (!form) return;
      e.preventDefault();
      if (!e.repeat) setTimeout(() => submitImplicitly(form));
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    if (e.repeat) return;
    this.note = "";
    if (MODIFIER_KEYS.has(e.key)) {
      this.held = held;
      return;
    }
    this.held = [];
    if (!this.singleKey && plain && (e.key === "Backspace" || e.key === "Delete")) {
      this.clear();
      return;
    }
    const keys = keysOfEvent(e);
    if (!keys) return this.refuse("key");
    if (!this.accepts(e, held)) return this.refuse("modifier");
    const changed = keys !== this.value;
    this.value = keys;
    announce(this.i18n.t("shortcutSet", { keys: this.spoken }), { source: this });
    if (!changed) return;
    emit(this, "input");
    emit(this, "change");
  }

  private onKeyup(e: KeyboardEvent) {
    if (this.held.length) this.held = modifiersOfEvent(e);
  }

  private onBlur() {
    this.held = [];
    this.note = "";
  }

  /** Text from the clipboard, a drop or a phone keyboard is not a shortcut. */
  private refuseText(e: Event) {
    e.preventDefault();
  }

  /** The keys in words. */
  private get spoken() {
    return this.value ? describeKeys(this.value, { locale: this.i18n.locale }) : "";
  }

  private renderKeys() {
    if (this.held.length) {
      // A key string needs a key: "A" gives the names of the modifiers alone.
      const names = formatKeys(`${this.held.join("+")}+A`, { locale: this.i18n.locale }).slice(0, -1);
      return html`${names.map((name) => html`<bk-kbd size=${this.size}>${name}</bk-kbd>`)}<span class="placeholder">…</span>`;
    }
    if (this.value) return html`<bk-kbd size=${this.size} keys=${this.value}></bk-kbd>`;
    return html`<span class="placeholder">${this.placeholder ?? this.i18n.t("shortcutPlaceholder")}</span>`;
  }

  /** With `single-key` no key empties the field, so the Tab key reaches the clear button. */
  protected get clearTabbable() {
    return this.singleKey;
  }

  render() {
    const name = this.label ? undefined : this.forwardedName;
    return this.renderField(html`<div class=${this.boxClass} part="box">
      ${this.renderStart()}
      ${this.renderPrefix()}
      <div class="record">
        <span class="keys" part="keys" aria-hidden="true">${this.renderKeys()}</span>
        <input part="input" id="control" type="text" inputmode="none" autocomplete="off" spellcheck="false"
          ?data-bk-records-keys=${this.changeable}
          .value=${live(this.spoken)} placeholder=${this.placeholder ?? this.i18n.t("shortcutPlaceholder")}
          ?disabled=${this.isDisabled} ?readonly=${this.readonly} aria-label=${ifDefined(name)}
          aria-describedby=${ifDefined(this.descriptionIds())} aria-required=${this.required ? "true" : "false"}
          aria-invalid=${this.showInvalid ? "true" : "false"}
          @beforeinput=${this.refuseText} @keydown=${this.onKeydown} @keyup=${this.onKeyup} @blur=${this.onBlur} />
      </div>
      ${this.renderSuffix()}
      ${this.renderClear()}
      ${this.renderEnd()}
    </div>`);
  }
}

define("bk-input-shortcut", BkInputShortcut);

declare global {
  interface HTMLElementTagNameMap { "bk-input-shortcut": BkInputShortcut; }
}
