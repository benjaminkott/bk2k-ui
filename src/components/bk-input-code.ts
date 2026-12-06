import { css, html, nothing, type PropertyValues } from "lit";
import { LocalizeController, localeOf, translate } from "../i18n.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { describedBy, fieldTemplate } from "../internal/field.js";
import { FormControl } from "../internal/form-control.js";
import { base, controlBox, fieldStyles, fieldWidth } from "../internal/styles.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-input-code.js";
import "#bk/i18n/parts/de/components/bk-input-code.js";
import "#bk/i18n/parts/load/components/bk-input-code.js";
// end of texts

/**
 * A one-time code field: one box for each character, for the code of an e-mail, a text message or an
 * authenticator app.
 *
 * ```html
 * <bk-input-code name="otp" label="Verification code" length="6"></bk-input-code>
 * ```
 *
 * Typing a character moves to the next box. Backspace clears the box, or moves back and clears the
 * previous one when the box is empty. The arrow keys, Home and End move between the boxes. Pasting a
 * code (or an autofill of the browser) distributes it over the boxes. The default `inputmode` is
 * `numeric`: the field accepts digits only, and the phone shows the number pad. `text` or
 * `latin` accept letters and digits as well. Every box has `autocomplete="one-time-code"`, so
 * phones offer the code from a text message.
 *
 * Form-associated: submits `name=code`, resets to the `value` attribute and follows a disabled
 * `<fieldset>`. A code that is not complete is invalid (`tooShort`); with `required` an empty field
 * is invalid too. Fires `input` on each edit and `change` when the code is complete (and when a
 * complete code changes).
 *
 * i18n keys: `codeCharacter` (name of one box: "Character 2 of 6"), `invalidValue`.
 *
 * @csspart field - Wrapper of label, boxes and hint.
 * @csspart label - The label.
 * @csspart group - The row of boxes (`role="group"`).
 * @csspart box - One box (a native `<input>`).
 * @csspart hint - Hint text.
 * @csspart error - Error text.
 * @cssprop --bk-input-code-gap - Space between the boxes (default --bk-space-2).
 * @cssprop --bk-input-code-width - Width of a box (default from `size`: --bk-control-sm|md|lg, so a box is square).
 * @cssprop --bk-input-code-font-size - Text size in the boxes (default --bk-type-lead).
 * @cssprop --bk-input-code-font-weight - Text weight in the boxes (default --bk-weight-medium).
 * @cssprop --bk-field-* - Shared field tokens: bg, fg, border, border-hover, border-focus, focus-ring, radius, border-width, height-{sm|md|lg}, label-*, hint-color, error-color.
 * @fires {Event} input - On every edit.
 * @fires {Event} change - The code becomes complete, or a complete code changes.
 *
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. It replaces the `hint` text. The control uses it as its description.
 * @tag bk-input-code
 * @keyboard Any character - Fill the box and move to the next box.
 * @keyboard Backspace - Clear the box. In an empty box: clear the box before it and move there.
 * @keyboard Delete - Clear the box.
 * @keyboard ←, → - Move to the previous or next box; the arrows follow the writing direction.
 * @keyboard Home, End - Move to the first or last box.
 * @a11y The boxes are native inputs in a `group` that has the name of the field. Each box has its own name ("Character 2 of 6"). Only one box is in the tab order.
 */
export class BkInputCode extends FormControl {
  static properties = {
    ...FormControl.properties,
    value: {},
    length: { type: Number },
    label: {},
    hint: {},
    error: {},
    size: { reflect: true, useDefault: true },
    inputmode: {},
    autofocus: { type: Boolean },
  };

  /** The code typed so far (up to `length` characters). */
  declare value: string;
  /** Number of characters (default 6). */
  declare length: number;
  /** Visible label. Also the accessible name of the group. */
  declare label: string;
  /** Help text below the boxes. */
  declare hint: string;
  /** Error text below the boxes; it also shows the boxes in the error colour. */
  declare error: string;
  /** `sm`, `md` (default), `lg`. */
  declare size: "sm" | "md" | "lg";
  /** Virtual keyboard and accepted characters: `numeric` (default, digits only), `text` or `latin` (letters and digits). */
  declare inputmode: string;
  /** Focuses the first box when the field connects. */
  declare autofocus: boolean;

  /** Initial value, restored on form reset. The default is the `value` attribute. */
  defaultValue: string | undefined;

  private readonly i18n = new LocalizeController(this);
  private completeValue = "";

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
    if (this.defaultValue === undefined) this.defaultValue = this.getAttribute("value") ?? "";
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

  private get cap() { return Math.max(1, Math.floor(this.length) || 6); }
  private get digitsOnly() { return this.inputmode === "numeric" || this.inputmode === "decimal" || this.inputmode === "tel"; }

  /** Keeps the characters the field accepts, in order, at most `max`. */
  private clean(text: string, max = this.cap) {
    const re = this.digitsOnly ? /\D/gu : /[^\p{L}\p{N}]/gu;
    return text.replace(re, "").slice(0, max);
  }

  willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    if (changed.has("value") || changed.has("length") || changed.has("inputmode")) {
      const v = this.clean(this.value ?? "");
      if (v !== this.value) this.value = v;
    }
  }

  protected get control() {
    return this.renderRoot?.querySelector<HTMLInputElement>('input[tabindex="0"]') ?? null;
  }

  protected formValue() { return this.value; }
  protected resetValue() { this.value = this.defaultValue ?? ""; this.completeValue = this.value.length === this.cap ? this.value : ""; }
  protected restoreValue(state: string) { this.value = state; }

  protected computeValidity() {
    const message = translate(localeOf(this), "invalidValue");
    if (this.value.length === 0) return this.required ? { flags: { valueMissing: true }, message } : { flags: {}, message: "" };
    return this.value.length < this.cap ? { flags: { tooShort: true }, message } : { flags: {}, message: "" };
  }

  private box(i: number) {
    return this.renderRoot?.querySelectorAll<HTMLInputElement>("input")[i] ?? null;
  }

  focus(options?: FocusOptions) {
    this.control?.focus(options);
  }

  /** Focuses the box `i` and selects its character, after the next render. */
  private async goTo(i: number) {
    const to = Math.max(0, Math.min(this.cap - 1, i));
    await this.updateComplete;
    const b = this.box(to);
    b?.focus();
    b?.select();
  }

  /** Writes `text` over the boxes from `at` on (never past the end of the code); returns the box to focus next. */
  private spread(text: string, from: number) {
    const at = Math.min(from, this.value.length);
    const chars = this.clean(text, this.cap - at);
    if (!chars) return from;
    this.commit(this.value.slice(0, at) + chars + this.value.slice(at + chars.length));
    return Math.min(this.cap - 1, at + chars.length);
  }

  /** Removes the character of box `i`; the ones after it move up. */
  private removeAt(i: number) {
    this.commit(this.value.slice(0, i) + this.value.slice(i + 1));
  }

  private commit(next: string) {
    if (next === this.value) return;
    this.value = next;
    emit(this, "input");
    if (next.length === this.cap && next !== this.completeValue) emit(this, "change");
    this.completeValue = next.length === this.cap ? next : "";
  }

  /** The characters, one per box (an empty string for a box without one). */
  private get chars() {
    return Array.from({ length: this.cap }, (_, i) => this.value[i] ?? "");
  }

  private onInput(e: InputEvent, i: number) {
    const input = e.target as HTMLInputElement;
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

  private onKeydown(e: KeyboardEvent, i: number) {
    if (this.isDisabled) return;
    const rtl = this.matches(":dir(rtl)");
    switch (e.key) {
      case "Backspace": {
        e.preventDefault();
        // An empty box clears the one before it.
        const at = i < this.value.length ? i : this.value.length - 1;
        if (at < 0) break;
        this.removeAt(at);
        this.goTo(at);
        break;
      }
      case "Delete":
        e.preventDefault();
        this.removeAt(i);
        this.goTo(i);
        break;
      case "ArrowLeft": e.preventDefault(); this.goTo(i + (rtl ? 1 : -1)); break;
      case "ArrowRight": e.preventDefault(); this.goTo(i + (rtl ? -1 : 1)); break;
      case "Home": e.preventDefault(); this.goTo(0); break;
      case "End": e.preventDefault(); this.goTo(this.cap - 1); break;
    }
  }

  private onPaste(e: ClipboardEvent, i: number) {
    e.preventDefault();
    const text = e.clipboardData?.getData("text") ?? "";
    const cleaned = this.clean(text);
    // A whole code replaces the field; a short text goes in from the box.
    this.goTo(cleaned.length >= this.cap ? this.spread(cleaned, 0) : this.spread(cleaned, i));
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    if (changed.has("autofocus") && this.autofocus) this.focus();
    // Keep the native values in step when an app sets the value or a listener cancels an input.
    this.renderRoot.querySelectorAll<HTMLInputElement>("input").forEach((b, k) => {
      const c = this.value[k] ?? "";
      if (b.value !== c) b.value = c;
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
        @input=${(e: InputEvent) => this.onInput(e, i)} @keydown=${(e: KeyboardEvent) => this.onKeydown(e, i)}
        @paste=${(e: ClipboardEvent) => this.onPaste(e, i)} @focus=${(e: FocusEvent) => (e.target as HTMLInputElement).select()}>`)}
    </div>`;
    return fieldTemplate({
      label: this.label, hint: this.fieldHint(this.hint), error: this.error || this.validationText, required: this.required, requiredText: this.requiredText,
      labelFor: "box", control: group,
    });
  }
}

define("bk-input-code", BkInputCode);

declare global {
  interface HTMLElementTagNameMap { "bk-input-code": BkInputCode; }
}
