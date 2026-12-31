import { css, html, nothing, type PropertyValues } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { live } from "lit/directives/live.js";
import { sameData } from "../internal/same-data.js";
import { counterStyles, CounterState, counterTemplate } from "../internal/counter.js";
import { define } from "../internal/define.js";
import { emit, emitDetail } from "../internal/events.js";
import { lightDom, mutationObserver } from "../internal/server.js";
import { ownText } from "../internal/own-text.js";
import { submitOnEnter } from "../internal/submit.js";
import { pastedTags, TagSeparators, tagFieldStyles } from "../internal/tags.js";
import { TextField } from "../internal/text-field.js";
import type { BkChip } from "./bk-chip.js";
import "./bk-chip.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-input-tags.js";
import "#bk/i18n/parts/de/components/bk-input-tags.js";
import "#bk/i18n/parts/load/components/bk-input-tags.js";
// end of texts

/** `detail` of the `add` event: the text that the user wants to add as a tag. */
export type InputTagsAddDetail = { value: string };

/** `detail` of the `remove` event: the value of the tag, and the slotted chip (undefined for a chip of the element). */
export type InputTagsRemoveDetail = { value: string; chip?: BkChip };

/** The text of a slotted chip: its text nodes and the elements without a `slot` (not the `start` and `end` content, not Lit's marker comments). */
function chipText(chip: Element) {
  return ownText(chip).trim();
}

/** One list format for each locale: the description of the tags. */
const listFormats = new Map<string, Intl.ListFormat>();
function listFormat(locale: string) {
  let f = listFormats.get(locale);
  if (!f) listFormats.set(locale, (f = new Intl.ListFormat(locale, { type: "unit", style: "short" })));
  return f;
}

/**
 * A text field for a list of short values, for example the tags of a record. Each value shows as a `<bk-chip>` before
 * the text. The user types a value and adds it with Enter or a comma.
 *
 * ```html
 * <bk-input-tags label="Tags" name="tags" placeholder="Add a tag…"></bk-input-tags>
 * ```
 *
 * - **Value**: `values` is the list of values, in the order the user added them. A value that is already in the list
 *   is not added again. The compare is case-sensitive: "Design" and "design" are two values.
 * - **Keyboard**: Enter or a comma adds the typed text. Backspace in the empty text removes the last tag. When the
 *   field loses focus, the field adds the typed text. A pasted list (parts with a comma, a semicolon or a line break
 *   between them) adds one tag for each part.
 * - **Separators**: `separators` sets the characters that end a value when the user types them and that split a
 *   pasted list, for example `separators=", ;"`. A space in it stands for any white space. A pasted list also splits at
 *   line breaks and tabs.
 * - **Limit**: `max` sets the highest number of values. More values are not valid (`validity.rangeOverflow`). The field
 *   cuts off nothing and still adds a value over the limit, so the user can select which tags to remove. To refuse a value
 *   at the limit, cancel the `add` event.
 * - **Counter**: `counter` shows the number of values below the box, at the end: `3 / 10` with `max`, else only the
 *   count. It turns to the warning colour from 90 % of `max` and to the danger colour at the limit or over it. Screen
 *   readers read the count in the description of the field and hear it once at 90 % and once at the limit. A
 *   `removed` chip does not count.
 * - **Events**: before the field adds a value, it fires a cancelable `add` event (`detail.value`). Before it removes a
 *   value (Backspace or the remove button of a chip), it fires a cancelable `remove` event (`detail.value`). Cancel the
 *   event to keep the list as it is, for example for a value that is not valid. The typed text of a cancelled `add`
 *   stays in the field. After a change of `values`, the field fires `input` and `change`.
 * - **Slotted chips**: put `<bk-chip>` elements in the default slot, and the field shows them instead of its own
 *   chips. The app then controls the chips: the field adds and removes no chip itself. `add` and `remove`
 *   (`detail.chip` is the chip) tell the app what the user wants. The app adds a chip, removes it, or marks it
 *   (`removed`, `tone="success"`), for example in a diff of tags. The value is the text of each chip that is not
 *   `removed`. The field stops the `remove` event of a slotted chip and fires its own `remove` (`detail.chip` is the
 *   chip), so a listener on the field gets one shape for Backspace and for the remove button. A listener on the chip
 *   still gets the event of the chip. The `restore` event of a `removed` chip bubbles to the app unchanged: its target
 *   is the chip. Give the chips `removable` and the `size` of the field. Without slotted chips, the field shows
 *   `values` again.
 * - **Forms**: form-associated like a native control: `name`, `values` (one entry for each value), `required` (an empty
 *   list is not valid), reset (to the values at the first connection), disabled fieldsets, `<label for>`.
 * - **Box**: the shared text box of `<bk-input-text>`: `label`, `hint`, `error`, `size`, the `icon` attribute and the
 *   `start` slot, `prefix` and `suffix` (the prefix comes before the tags), the `end` slot and `clearable`. The clear
 *   button empties the typed text and the values of the field (not slotted chips).
 *
 * i18n keys: `valueRequired`, `valuesAtMost`, `characterCount`, `valueCountLabel`, `valuesLeft`, `clear`; the chips use `removeItem` and `restoreItem`. `clear-label` overrides the name of
 * the clear button.
 *
 * @tag bk-input-tags
 * @keyboard Enter, Comma - Add the typed text as a tag. Enter in an empty field submits the form. `separators` sets other keys than the comma.
 * @keyboard Backspace - In an empty field, remove the last tag (not a `removed` chip).
 * @a11y A native text `<input>` with its `<label>`. The description of the input lists the values and has the count of `counter`. The remove button of each chip is a native button in the tab order, named "Remove {item}" ("Restore {item}" on a `removed` chip). The clear button is not in the tab order.
 * @fires {Event} restore - The `restore` event of a slotted `removed` chip, unchanged (the chip is the target).
 * @slot - `<bk-chip>` elements that the app controls (see "Slotted chips").
 * @slot start - Leading content inside the box, for example a `<bk-icon>`.
 * @slot end - Trailing content inside the box.
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. It replaces the `hint` text. The control uses it as its description.
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The `<label>`.
 * @csspart box - The bordered box.
 * @csspart input - The text `<input>`.
 * @csspart tag - Each value of the field (a `<bk-chip>`). Slotted chips are not parts.
 * @csspart prefix - The `prefix` text.
 * @csspart suffix - The `suffix` text.
 * @csspart clear-button - The clear button of `clearable`.
 * @csspart counter - The counter of `counter`.
 * @csspart hint - Hint text under the box.
 * @csspart error - Error text.
 * @cssprop --bk-input-tags-font-size - Text size in the box (default from `size`: --bk-type-small, --bk-type-body, --bk-type-lead).
 * @cssprop --bk-input-tags-tag-gap - Space between the tags and the text (default --bk-space-1).
 * @cssprop --bk-input-tags-tags-padding - Padding of the box with tags above, below and before the first chip (default the inset of a button in a field: --bk-field-button-inset, else --bk-space-0 / --bk-space-1 / --bk-space-1-5 by size).
 * @cssprop --bk-input-tags-input-min-width - Narrowest text field next to the tags before it wraps (default --bk-target-min).
 * @cssprop --bk-input-counter-color - Colour of the counter (default --bk-field-hint-color, else --bk-text-muted).
 * @cssprop --bk-input-counter-warning-color - Colour of the counter from 90 % of `max` (default --bk-warning-text).
 * @cssprop --bk-input-counter-limit-color - Colour of the counter at or over `max` (default --bk-danger-text).
 * @cssprop --bk-field-* - Shared field tokens, see `<bk-input-text>`.
 * @fires {CustomEvent<InputTagsAddDetail>} add - The user adds a value (Enter, comma, paste, blur). Cancelable: cancel it to keep the list as it is. It bubbles and is composed.
 * @fires {CustomEvent<InputTagsRemoveDetail>} remove - The user removes a value (Backspace, or the remove button of a chip of the field). Cancelable. It bubbles and is composed. With slotted chips, `detail.chip` is the chip. The field stops the `remove` event of a slotted chip at the field and fires this event instead.
 * @fires {Event} input - When the values of the field change by the user (added, removed, cleared).
 * @fires {Event} change - When the values of the field change by the user.
 */
export class BkInputTags extends TextField {
  static properties = {
    ...TextField.properties,
    values: { attribute: false, noAccessor: true },
    placeholder: {},
    readonly: { type: Boolean, reflect: true },
    enterKeyHint: { attribute: "enterkeyhint" },
    separators: {},
    max: { type: Number },
    counter: { type: Boolean, reflect: true },
    text: { state: true },
  };

  static styles = [TextField.styles, tagFieldStyles("input-tags"), counterStyles, css`
    :host { --_bk-text-field-font-size: var(--bk-input-tags-font-size); }
  `];

  /** Text shown while the field has no tags. */
  declare placeholder: string | undefined;
  /** Shows the values, but the user cannot change them. */
  declare readonly: boolean;
  /** Label of the Enter key on a phone keyboard, like the native `enterkeyhint`: `enter`, `done`, `go`, `next`, `previous`, `search`, `send`. */
  declare enterKeyHint: string;
  /**
   * The characters that end a value when the user types them, and that split a pasted list. A space stands for any
   * white space. Default: a typed comma; a pasted list splits at commas and semicolons. A pasted list also splits at
   * line breaks and tabs.
   */
  declare separators: string | undefined;
  /** The highest number of values. More values are not valid (`rangeOverflow`), but the field keeps them. */
  declare max: number | undefined;
  /** Shows the number of values below the box (`3 / 10` with `max`). */
  declare counter: boolean;
  /** The typed text that is not a tag yet. */
  private declare text: string;

  /** The values of the field when it has no slotted chips. */
  private own: string[] = [];
  /** The values at the first connection, restored on form reset. */
  defaultValues: string[] = [];
  private connectedOnce = false;
  private observer = mutationObserver(() => this.requestUpdate());
  private split = new TagSeparators();
  private counterState = new CounterState("valueCountLabel", "valuesLeft");

  constructor() {
    super();
    this.readonly = false;
    this.enterKeyHint = "";
    this.counter = false;
    this.text = "";
  }

  /** The slotted `<bk-chip>` elements, in their order. */
  private get chips(): BkChip[] {
    const host = lightDom(this);
    return host ? ([...host.children].filter((c) => c.localName === "bk-chip" && !c.slot) as BkChip[]) : [];
  }

  /** The app controls the chips: the default slot has `<bk-chip>` elements. */
  private get controlled() {
    return this.chips.length > 0;
  }

  /** The values: the text of the slotted chips that are not `removed`, else the values of the field. */
  get values(): string[] {
    const chips = this.chips;
    return chips.length ? chips.filter((c) => !c.hasAttribute("removed")).map(chipText) : [...this.own];
  }

  set values(v: string[]) {
    const old = this.values;
    const next = [...new Set((v ?? []).map(String).filter(Boolean))];
    if (this.hasUpdated && sameData(next, this.own)) return;
    this.own = next;
    this.requestUpdate("values", old);
  }

  connectedCallback() {
    super.connectedCallback();
    if (!this.connectedOnce) {
      this.connectedOnce = true;
      if (!this.defaultValues.length) this.defaultValues = [...this.own];
    }
    this.observer.observe(this, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["removed", "slot"] });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
  }

  protected get control() {
    return this.renderRoot?.querySelector<HTMLInputElement>("input") ?? null;
  }

  focus(options?: FocusOptions) {
    this.control?.focus(options);
  }

  blur() {
    this.control?.blur();
  }

  protected get changeable() {
    return super.changeable && !this.readonly;
  }

  /* ---------- form ---------- */

  protected formValue(): FormData | null {
    const values = this.values;
    if (!this.name || !values.length) return null;
    const data = new FormData();
    for (const v of values) data.append(this.name, v);
    return data;
  }

  protected formState() {
    return JSON.stringify(this.values);
  }

  protected resetValue() {
    this.values = [...this.defaultValues];
    this.text = "";
  }

  protected restoreValue(state: string) {
    try {
      const list = JSON.parse(state);
      if (Array.isArray(list)) this.values = list;
    } catch {
      // A state that is not a list: nothing to restore.
    }
  }

  protected computeValidity() {
    const count = this.values.length;
    if (this.required && !count) return { flags: { valueMissing: true } as ValidityStateFlags, message: this.i18n.t("valueRequired") };
    // A removed attribute gives null.
    if (this.max != null && count > this.max) return { flags: { rangeOverflow: true } as ValidityStateFlags, message: this.i18n.t("valuesAtMost", { max: this.max }) };
    return { flags: {}, message: "" };
  }

  /* ---------- clear button ---------- */

  protected get filled() {
    return !!this.text || (!this.controlled && this.own.length > 0);
  }

  protected emptyValue() {
    this.text = "";
    if (this.controlled || !this.own.length) return false;
    this.values = [];
  }

  /* ---------- value ---------- */

  /** Sets the values of the field after a user action; fires `input` and `change` when they changed. */
  private commit(next: string[]) {
    const old = this.own;
    if (next.join("\u0000") === old.join("\u0000")) return;
    this.own = next;
    this.requestUpdate("values", old);
    emit(this, "input");
    emit(this, "change");
  }

  /**
   * Asks to add each of `values`: a cancelable `add` for each value that is not in the list yet. Without slotted
   * chips the field adds the values that nobody cancelled. Returns the cancelled values.
   */
  private addValues(values: string[]) {
    const rejected: string[] = [];
    let next = this.own;
    for (const value of values) {
      if ((this.controlled ? this.values : next).includes(value)) continue;
      if (!emitDetail<InputTagsAddDetail>(this, "add", { value }, true)) rejected.push(value);
      else if (!this.controlled) next = [...next, value];
    }
    if (!this.controlled) this.commit(next);
    return rejected;
  }

  /** Adds the typed text as a tag. A cancelled `add` keeps the text in the field. */
  private addTyped() {
    const t = this.text.trim();
    if (!t) {
      this.text = "";
      return;
    }
    if (!this.addValues([t]).length) this.text = "";
  }

  /** Asks to remove `value`: a cancelable `remove`. Without slotted chips the field removes it. */
  private removeValue(value: string, chip?: BkChip) {
    if (!emitDetail<InputTagsRemoveDetail>(this, "remove", { value, chip }, true) || this.controlled) return;
    this.commit(this.own.filter((v) => v !== value));
  }

  /** The last tag that is not `removed`: the value and the slotted chip. */
  private get lastTag(): { value: string; chip?: BkChip } | undefined {
    if (!this.controlled) return this.own.length ? { value: this.own[this.own.length - 1] } : undefined;
    const chip = this.chips.filter((c) => !c.hasAttribute("removed")).pop();
    return chip ? { value: chipText(chip), chip } : undefined;
  }

  /* ---------- events ---------- */

  private onInput(e: Event) {
    // The native input event is composed; the host fires `input` only when the values change.
    e.stopPropagation();
    this.text = (e.target as HTMLInputElement).value;
  }

  private onKeydown(e: KeyboardEvent) {
    if (!this.changeable || e.isComposing) return;
    switch (e.key) {
      case "Enter": {
        if (this.text.trim()) {
          e.preventDefault();
          this.addTyped();
          return;
        }
        // Implicit submission, like a native single-line input.
        submitOnEnter(e, this.internals.form);
        return;
      }
      case "Backspace": {
        const last = this.text ? undefined : this.lastTag;
        if (!last) return;
        e.preventDefault();
        this.removeValue(last.value, last.chip);
        return;
      }
    }
    if (this.split.ends(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      this.addTyped();
    }
  }

  /** A pasted list adds one tag for each part. The parts with a cancelled `add` stay in the field as text. */
  private onPaste(e: ClipboardEvent) {
    if (!this.changeable) return;
    const parts = pastedTags(e, this.text, this.split);
    if (parts) this.text = this.split.join(this.addValues(parts));
  }

  private onFocusOut(e: FocusEvent) {
    const to = e.relatedTarget as Node | null;
    if (to && (this.renderRoot.contains(to) || this.contains(to))) return;
    if (this.changeable && this.text.trim()) this.addTyped();
  }

  /** A click in the box puts the caret into the text. Chips, the clear button and the `end` slot content have their own action. */
  private onBoxClick(e: MouseEvent) {
    if (this.isDisabled) return;
    const own = (n: EventTarget) => n instanceof Element && (n.localName === "bk-chip" || n.classList.contains("clear") || (n.parentElement === this && n.slot === "end"));
    if (e.composedPath().some(own)) return;
    this.control?.focus();
  }

  /** The remove button of a slotted chip: the field stops the event of the chip and fires its own `remove`. */
  private onSlottedRemove(e: Event) {
    const chip = e.target as Element;
    if (chip.localName !== "bk-chip" || chip.parentElement !== this) return;
    e.stopPropagation();
    if (this.changeable) this.removeValue(chipText(chip), chip as BkChip);
  }

  private onTagRemove(e: Event, value: string) {
    e.stopPropagation(); // the chip's remove event is internal; the host fires its own `remove`
    if (!this.changeable) return;
    this.removeValue(value);
    this.control?.focus();
  }

  /* ---------- render ---------- */

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    if (changed.has("separators")) this.split = new TagSeparators(this.separators);
    // Readonly or disabled: the typed text is no use.
    if ((changed.has("readonly") || changed.has("disabled")) && !this.changeable) this.text = "";
    if (this.counter) this.counterState.update(this.i18n, this.values.length, this.max, this.hasUpdated);
  }

  render() {
    const controlled = this.controlled;
    const values = this.values;
    const tags = controlled || values.length > 0;
    const desc = this.descriptionIds(values.length ? "tags-text" : undefined, this.counter ? "counter" : undefined);
    const removable = this.changeable;
    const invalid = this.showInvalid;
    return html`<div class="field-root" @focusout=${this.onFocusOut}>
      ${this.renderField(html`<div class="${this.boxClass}${tags ? " has-tags" : ""}${tags && !this.hasLead ? " tags-first" : ""}" part="box" @click=${this.onBoxClick}>
        ${this.renderStart()}
        ${this.renderPrefix()}
        <div class="values">
          <span class="tags">${controlled ? nothing : this.own.map((v) => html`<bk-chip part="tag" size=${this.size} ?removable=${removable}
            @remove=${(e: Event) => this.onTagRemove(e, v)}>${v}</bk-chip>`)}<slot @remove=${this.onSlottedRemove}></slot></span>
          <input part="input" id="control" type="text" autocomplete="off" autocapitalize="off" spellcheck="false"
            enterkeyhint=${ifDefined(this.enterKeyHint || undefined)} .value=${live(this.text)}
            placeholder=${ifDefined(tags ? undefined : this.placeholder)} ?disabled=${this.isDisabled} ?readonly=${this.readonly}
            aria-label=${ifDefined(this.label ? undefined : this.forwardedName)} aria-describedby=${ifDefined(desc)}
            aria-required=${this.required ? "true" : "false"} aria-invalid=${invalid ? "true" : "false"}
            @input=${this.onInput} @paste=${this.onPaste} @change=${(e: Event) => e.stopPropagation()} @keydown=${this.onKeydown} />
          ${values.length ? html`<span class="sr-only" id="tags-text">${listFormat(this.i18n.locale).format(values)}</span>` : nothing}
        </div>
        ${this.renderSuffix()}
        ${this.renderClear()}
        ${this.renderEnd()}
      </div>`, { footEnd: this.counter ? counterTemplate(this.counterState) : undefined })}
    </div>`;
  }
}

define("bk-input-tags", BkInputTags);

declare global {
  interface HTMLElementTagNameMap { "bk-input-tags": BkInputTags; }
}
