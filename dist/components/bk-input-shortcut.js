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
import "#bk/i18n/parts/en/components/bk-input-shortcut.js";
import "#bk/i18n/parts/de/components/bk-input-shortcut.js";
import "#bk/i18n/parts/load/components/bk-input-shortcut.js";
const MODIFIER_KEYS = /* @__PURE__ */ new Set(["Control", "Shift", "Alt", "Meta", "AltGraph", "OS"]);
class BkInputShortcut extends TextField {
  static properties = {
    ...TextField.properties,
    value: {},
    placeholder: {},
    readonly: { type: Boolean, reflect: true },
    singleKey: { type: Boolean, reflect: true, attribute: "single-key" },
    held: { state: true },
    note: { state: true }
  };
  /** Initial value, restored on form reset. Defaults to the `value` attribute. */
  defaultValue = "";
  unsubscribe;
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
    if (!this.defaultValue)
      this.defaultValue = this.getAttribute("value") ?? "";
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
  get control() {
    return this.renderRoot?.querySelector("input") ?? null;
  }
  get changeable() {
    return super.changeable && !this.readonly;
  }
  get filled() {
    return !!this.value;
  }
  emptyValue() {
    this.value = "";
    this.note = "";
    announce(this.i18n.t("shortcutRemoved"), { source: this });
  }
  formValue() {
    return this.value || null;
  }
  resetValue() {
    this.note = "";
    this.value = this.defaultValue;
  }
  restoreValue(state) {
    this.value = state;
  }
  computeValidity() {
    return this.required && !this.value ? { flags: { valueMissing: true }, message: this.i18n.t("shortcutRequired") } : { flags: {}, message: "" };
  }
  /** The reason for a refused key press shows in the place of the error. */
  get errorText() {
    return this.error || this.note && this.noteText || super.errorText;
  }
  get noteText() {
    if (this.note === "key")
      return this.i18n.t("shortcutKeyUnusable");
    const locale = this.i18n.locale;
    const apple = isApplePlatform();
    const names = ["Ctrl", "Alt", "Meta"].map((m) => formatKeys(`${m}+A`, { locale, apple })[0]);
    return this.i18n.t("shortcutNeedsModifier", { keys: new Intl.ListFormat(locale, { type: "disjunction" }).format(names) });
  }
  focus(options) {
    this.control?.focus(options);
  }
  blur() {
    this.control?.blur();
  }
  refuse(note) {
    this.note = note;
    announce(this.noteText, { source: this });
  }
  /** The key press is a shortcut: with a modifier that types no text, or any key with `single-key`. */
  accepts(e, held) {
    return this.singleKey || held.some((m) => m !== "Shift") || held.length > 0 && [...e.key].length > 1 && e.key !== "Dead";
  }
  onKeydown(e) {
    if (!this.changeable || e.isComposing)
      return;
    const held = modifiersOfEvent(e);
    const plain = !held.length;
    if (e.key === "Tab" && (plain || held.join() === "Shift") || e.key === "Escape" && plain)
      return;
    if (!this.singleKey && plain && e.key === "Enter") {
      const form = this.internals.form;
      if (!form)
        return;
      e.preventDefault();
      if (!e.repeat)
        setTimeout(() => submitImplicitly(form));
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    if (e.repeat)
      return;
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
    if (!keys)
      return this.refuse("key");
    if (!this.accepts(e, held))
      return this.refuse("modifier");
    const changed = keys !== this.value;
    this.value = keys;
    announce(this.i18n.t("shortcutSet", { keys: this.spoken }), { source: this });
    if (!changed)
      return;
    emit(this, "input");
    emit(this, "change");
  }
  onKeyup(e) {
    if (this.held.length)
      this.held = modifiersOfEvent(e);
  }
  onBlur() {
    this.held = [];
    this.note = "";
  }
  /** Text from the clipboard, a drop or a phone keyboard is not a shortcut. */
  refuseText(e) {
    e.preventDefault();
  }
  /** The keys in words. */
  get spoken() {
    return this.value ? describeKeys(this.value, { locale: this.i18n.locale }) : "";
  }
  renderKeys() {
    if (this.held.length) {
      const names = formatKeys(`${this.held.join("+")}+A`, { locale: this.i18n.locale }).slice(0, -1);
      return html`${names.map((name) => html`<bk-kbd size=${this.size}>${name}</bk-kbd>`)}<span class="placeholder">…</span>`;
    }
    if (this.value)
      return html`<bk-kbd size=${this.size} keys=${this.value}></bk-kbd>`;
    return html`<span class="placeholder">${this.placeholder ?? this.i18n.t("shortcutPlaceholder")}</span>`;
  }
  /** With `single-key` no key empties the field, so the Tab key reaches the clear button. */
  get clearTabbable() {
    return this.singleKey;
  }
  render() {
    const name = this.label ? void 0 : this.forwardedName;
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
export {
  BkInputShortcut
};
//# sourceMappingURL=bk-input-shortcut.js.map
