import { css, html, nothing } from "lit";
import { LocalizeController, localeOf, translate } from "../i18n.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { describedBy, fieldTemplate } from "../internal/field.js";
import { FormControl } from "../internal/form-control.js";
import { base, controlBox, fieldStyles, fieldWidth } from "../internal/styles.js";
import "#bk/i18n/parts/en/components/bk-input-code.js";
import "#bk/i18n/parts/de/components/bk-input-code.js";
import "#bk/i18n/parts/load/components/bk-input-code.js";
class BkInputCode extends FormControl {
  static properties = {
    ...FormControl.properties,
    value: {},
    length: { type: Number },
    label: {},
    hint: {},
    error: {},
    size: { reflect: true, useDefault: true },
    inputmode: {},
    autofocus: { type: Boolean }
  };
  /** Initial value, restored on form reset. The default is the `value` attribute. */
  defaultValue;
  i18n = new LocalizeController(this);
  completeValue = "";
  constructor() {
    super();
    this.value = "";
    this.length = 6;
    this.label = "";
    this.hint = "";
    this.error = "";
    this.size = "md";
    this.inputmode = "numeric";
    this.autofocus = false;
  }
  connectedCallback() {
    super.connectedCallback();
    if (this.defaultValue === void 0)
      this.defaultValue = this.getAttribute("value") ?? "";
  }
  static styles = [base, fieldStyles, fieldWidth, controlBox, css`
    :host { display: block; --_bk-input-code-w: var(--bk-input-code-width, var(--bk-control-md)); }
    :host([size="sm"]) { --_bk-input-code-w: var(--bk-input-code-width, var(--bk-control-sm)); }
    :host([size="lg"]) { --_bk-input-code-w: var(--bk-input-code-width, var(--bk-control-lg)); }
    .group { display: flex; gap: var(--bk-input-code-gap, var(--bk-space-2)); }
    input.box {
      display: block; flex: none; inline-size: var(--_bk-input-code-w); min-width: 0; padding: 0; margin: 0; text-align: center; font: inherit;
      font-size: var(--bk-input-code-font-size, var(--bk-type-lead)); font-weight: var(--bk-input-code-font-weight, var(--bk-weight-medium));
      font-variant-numeric: tabular-nums; caret-color: var(--bk-accent-solid);
    }
    :host([size="sm"]) input.box, :host([size="lg"]) input.box { padding-inline: 0; }
    :host([disabled]) input.box { cursor: not-allowed; }
  `];
  get cap() {
    return Math.max(1, Math.floor(this.length) || 6);
  }
  get digitsOnly() {
    return this.inputmode === "numeric" || this.inputmode === "decimal" || this.inputmode === "tel";
  }
  /** Keeps the characters the field accepts, in order, at most `max`. */
  clean(text, max = this.cap) {
    const re = this.digitsOnly ? /\D/gu : /[^\p{L}\p{N}]/gu;
    return text.replace(re, "").slice(0, max);
  }
  willUpdate(changed) {
    super.willUpdate(changed);
    if (changed.has("value") || changed.has("length") || changed.has("inputmode")) {
      const v = this.clean(this.value ?? "");
      if (v !== this.value)
        this.value = v;
    }
  }
  get control() {
    return this.renderRoot?.querySelector('input[tabindex="0"]') ?? null;
  }
  formValue() {
    return this.value;
  }
  resetValue() {
    this.value = this.defaultValue ?? "";
    this.completeValue = this.value.length === this.cap ? this.value : "";
  }
  restoreValue(state) {
    this.value = state;
  }
  computeValidity() {
    const message = translate(localeOf(this), "invalidValue");
    if (this.value.length === 0)
      return this.required ? { flags: { valueMissing: true }, message } : { flags: {}, message: "" };
    return this.value.length < this.cap ? { flags: { tooShort: true }, message } : { flags: {}, message: "" };
  }
  box(i) {
    return this.renderRoot?.querySelectorAll("input")[i] ?? null;
  }
  focus(options) {
    this.control?.focus(options);
  }
  /** Focuses the box `i` and selects its character, after the next render. */
  async goTo(i) {
    const to = Math.max(0, Math.min(this.cap - 1, i));
    await this.updateComplete;
    const b = this.box(to);
    b?.focus();
    b?.select();
  }
  /** Writes `text` over the boxes from `at` on (never past the end of the code); returns the box to focus next. */
  spread(text, from) {
    const at = Math.min(from, this.value.length);
    const chars = this.clean(text, this.cap - at);
    if (!chars)
      return from;
    this.commit(this.value.slice(0, at) + chars + this.value.slice(at + chars.length));
    return Math.min(this.cap - 1, at + chars.length);
  }
  /** Removes the character of box `i`; the ones after it move up. */
  removeAt(i) {
    this.commit(this.value.slice(0, i) + this.value.slice(i + 1));
  }
  commit(next) {
    if (next === this.value)
      return;
    this.value = next;
    emit(this, "input");
    if (next.length === this.cap && next !== this.completeValue)
      emit(this, "change");
    this.completeValue = next.length === this.cap ? next : "";
  }
  /** The characters, one per box (an empty string for a box without one). */
  get chars() {
    return Array.from({ length: this.cap }, (_, i) => this.value[i] ?? "");
  }
  onInput(e, i) {
    const input = e.target;
    const text = this.clean(input.value);
    if (!text) {
      this.removeAt(i);
      input.value = this.value[i] ?? "";
      return;
    }
    const next = this.spread(text, i);
    input.value = this.value[i] ?? "";
    this.goTo(next);
  }
  onKeydown(e, i) {
    if (this.isDisabled)
      return;
    const rtl = this.matches(":dir(rtl)");
    switch (e.key) {
      case "Backspace": {
        e.preventDefault();
        const at = i < this.value.length ? i : this.value.length - 1;
        if (at < 0)
          break;
        this.removeAt(at);
        this.goTo(at);
        break;
      }
      case "Delete":
        e.preventDefault();
        this.removeAt(i);
        this.goTo(i);
        break;
      case "ArrowLeft":
        e.preventDefault();
        this.goTo(i + (rtl ? 1 : -1));
        break;
      case "ArrowRight":
        e.preventDefault();
        this.goTo(i + (rtl ? -1 : 1));
        break;
      case "Home":
        e.preventDefault();
        this.goTo(0);
        break;
      case "End":
        e.preventDefault();
        this.goTo(this.cap - 1);
        break;
    }
  }
  onPaste(e, i) {
    e.preventDefault();
    const text = e.clipboardData?.getData("text") ?? "";
    const cleaned = this.clean(text);
    this.goTo(cleaned.length >= this.cap ? this.spread(cleaned, 0) : this.spread(cleaned, i));
  }
  updated(changed) {
    super.updated(changed);
    if (changed.has("autofocus") && this.autofocus)
      this.focus();
    this.renderRoot.querySelectorAll("input").forEach((b, k) => {
      const c = this.value[k] ?? "";
      if (b.value !== c)
        b.value = c;
    });
  }
  render() {
    const cap = this.cap;
    const chars = this.chars;
    const tab = Math.min(this.value.length, cap - 1);
    const inputmode = this.digitsOnly ? "numeric" : this.inputmode === "latin" ? "text" : this.inputmode;
    const group = html`<div class="group" part="group" translate="no" role="group" aria-labelledby=${this.label ? "label" : nothing}
        aria-label=${this.label ? nothing : this.forwardedName ?? nothing} aria-describedby=${describedBy(this.fieldHint(this.hint), this.error || this.validationText) ?? nothing}>
      ${chars.map((c, i) => html`<input id=${i === 0 ? "box" : nothing} class="box ${this.invalid || this.error ? "has-error" : ""}" part="box" type="text" inputmode=${inputmode}
        autocomplete="one-time-code" autocapitalize="characters" spellcheck="false" .value=${c}
        tabindex=${i === tab ? "0" : "-1"} aria-label=${this.i18n.t("codeCharacter", { n: i + 1, m: cap })}
        aria-invalid=${this.invalid || this.error ? "true" : nothing} ?disabled=${this.isDisabled}
        @input=${(e) => this.onInput(e, i)} @keydown=${(e) => this.onKeydown(e, i)}
        @paste=${(e) => this.onPaste(e, i)} @focus=${(e) => e.target.select()}>`)}
    </div>`;
    return fieldTemplate({
      label: this.label,
      hint: this.fieldHint(this.hint),
      error: this.error || this.validationText,
      required: this.required,
      requiredText: this.requiredText,
      labelFor: "box",
      control: group
    });
  }
}
define("bk-input-code", BkInputCode);
export {
  BkInputCode
};
//# sourceMappingURL=bk-input-code.js.map
