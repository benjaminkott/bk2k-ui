import { css, html, nothing } from "lit";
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
import "./bk-chip.js";
import "#bk/i18n/parts/en/components/bk-input-tags.js";
import "#bk/i18n/parts/de/components/bk-input-tags.js";
function chipText(chip) {
  return ownText(chip).trim();
}
const listFormats = /* @__PURE__ */ new Map();
function listFormat(locale) {
  let f = listFormats.get(locale);
  if (!f)
    listFormats.set(locale, f = new Intl.ListFormat(locale, { type: "unit", style: "short" }));
  return f;
}
class BkInputTags extends TextField {
  static properties = {
    ...TextField.properties,
    values: { attribute: false, noAccessor: true },
    placeholder: {},
    readonly: { type: Boolean, reflect: true },
    enterKeyHint: { attribute: "enterkeyhint" },
    separators: {},
    max: { type: Number },
    counter: { type: Boolean, reflect: true },
    text: { state: true }
  };
  static styles = [TextField.styles, tagFieldStyles("input-tags"), counterStyles, css`
    :host { --_bk-text-field-font-size: var(--bk-input-tags-font-size); }
  `];
  /** The values of the field when it has no slotted chips. */
  own = [];
  /** The values at the first connection, restored on form reset. */
  defaultValues = [];
  connectedOnce = false;
  observer = mutationObserver(() => this.requestUpdate());
  split = new TagSeparators();
  counterState = new CounterState("valueCountLabel", "valuesLeft");
  constructor() {
    super();
    this.readonly = false;
    this.enterKeyHint = "";
    this.counter = false;
    this.text = "";
  }
  /** The slotted `<bk-chip>` elements, in their order. */
  get chips() {
    const host = lightDom(this);
    return host ? [...host.children].filter((c) => c.localName === "bk-chip" && !c.slot) : [];
  }
  /** The app controls the chips: the default slot has `<bk-chip>` elements. */
  get controlled() {
    return this.chips.length > 0;
  }
  /** The values: the text of the slotted chips that are not `removed`, else the values of the field. */
  get values() {
    const chips = this.chips;
    return chips.length ? chips.filter((c) => !c.hasAttribute("removed")).map(chipText) : [...this.own];
  }
  set values(v) {
    const old = this.values;
    const next = [...new Set((v ?? []).map(String).filter(Boolean))];
    if (this.hasUpdated && sameData(next, this.own))
      return;
    this.own = next;
    this.requestUpdate("values", old);
  }
  connectedCallback() {
    super.connectedCallback();
    if (!this.connectedOnce) {
      this.connectedOnce = true;
      if (!this.defaultValues.length)
        this.defaultValues = [...this.own];
    }
    this.observer.observe(this, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["removed", "slot"] });
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
  }
  get control() {
    return this.renderRoot?.querySelector("input") ?? null;
  }
  focus(options) {
    this.control?.focus(options);
  }
  blur() {
    this.control?.blur();
  }
  get changeable() {
    return super.changeable && !this.readonly;
  }
  /* ---------- form ---------- */
  formValue() {
    const values = this.values;
    if (!this.name || !values.length)
      return null;
    const data = new FormData();
    for (const v of values)
      data.append(this.name, v);
    return data;
  }
  formState() {
    return JSON.stringify(this.values);
  }
  resetValue() {
    this.values = [...this.defaultValues];
    this.text = "";
  }
  restoreValue(state) {
    try {
      const list = JSON.parse(state);
      if (Array.isArray(list))
        this.values = list;
    } catch {
    }
  }
  computeValidity() {
    const count = this.values.length;
    if (this.required && !count)
      return { flags: { valueMissing: true }, message: this.i18n.t("valueRequired") };
    if (this.max != null && count > this.max)
      return { flags: { rangeOverflow: true }, message: this.i18n.t("valuesAtMost", { max: this.max }) };
    return { flags: {}, message: "" };
  }
  /* ---------- clear button ---------- */
  get filled() {
    return !!this.text || !this.controlled && this.own.length > 0;
  }
  emptyValue() {
    this.text = "";
    if (this.controlled || !this.own.length)
      return false;
    this.values = [];
  }
  /* ---------- value ---------- */
  /** Sets the values of the field after a user action; fires `input` and `change` when they changed. */
  commit(next) {
    const old = this.own;
    if (next.join("\0") === old.join("\0"))
      return;
    this.own = next;
    this.requestUpdate("values", old);
    emit(this, "input");
    emit(this, "change");
  }
  /**
   * Asks to add each of `values`: a cancelable `add` for each value that is not in the list yet. Without slotted
   * chips the field adds the values that nobody cancelled. Returns the cancelled values.
   */
  addValues(values) {
    const rejected = [];
    let next = this.own;
    for (const value of values) {
      if ((this.controlled ? this.values : next).includes(value))
        continue;
      if (!emitDetail(this, "add", { value }, true))
        rejected.push(value);
      else if (!this.controlled)
        next = [...next, value];
    }
    if (!this.controlled)
      this.commit(next);
    return rejected;
  }
  /** Adds the typed text as a tag. A cancelled `add` keeps the text in the field. */
  addTyped() {
    const t = this.text.trim();
    if (!t) {
      this.text = "";
      return;
    }
    if (!this.addValues([t]).length)
      this.text = "";
  }
  /** Asks to remove `value`: a cancelable `remove`. Without slotted chips the field removes it. */
  removeValue(value, chip) {
    if (!emitDetail(this, "remove", { value, chip }, true) || this.controlled)
      return;
    this.commit(this.own.filter((v) => v !== value));
  }
  /** The last tag that is not `removed`: the value and the slotted chip. */
  get lastTag() {
    if (!this.controlled)
      return this.own.length ? { value: this.own[this.own.length - 1] } : void 0;
    const chip = this.chips.filter((c) => !c.hasAttribute("removed")).pop();
    return chip ? { value: chipText(chip), chip } : void 0;
  }
  /* ---------- events ---------- */
  onInput(e) {
    e.stopPropagation();
    this.text = e.target.value;
  }
  onKeydown(e) {
    if (!this.changeable || e.isComposing)
      return;
    switch (e.key) {
      case "Enter": {
        if (this.text.trim()) {
          e.preventDefault();
          this.addTyped();
          return;
        }
        submitOnEnter(e, this.internals.form);
        return;
      }
      case "Backspace": {
        const last = this.text ? void 0 : this.lastTag;
        if (!last)
          return;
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
  onPaste(e) {
    if (!this.changeable)
      return;
    const parts = pastedTags(e, this.text, this.split);
    if (parts)
      this.text = this.split.join(this.addValues(parts));
  }
  onFocusOut(e) {
    const to = e.relatedTarget;
    if (to && (this.renderRoot.contains(to) || this.contains(to)))
      return;
    if (this.changeable && this.text.trim())
      this.addTyped();
  }
  /** A click in the box puts the caret into the text. Chips, the clear button and the `end` slot content have their own action. */
  onBoxClick(e) {
    if (this.isDisabled)
      return;
    const own = (n) => n instanceof Element && (n.localName === "bk-chip" || n.classList.contains("clear") || n.parentElement === this && n.slot === "end");
    if (e.composedPath().some(own))
      return;
    this.control?.focus();
  }
  /** The remove button of a slotted chip: the field stops the event of the chip and fires its own `remove`. */
  onSlottedRemove(e) {
    const chip = e.target;
    if (chip.localName !== "bk-chip" || chip.parentElement !== this)
      return;
    e.stopPropagation();
    if (this.changeable)
      this.removeValue(chipText(chip), chip);
  }
  onTagRemove(e, value) {
    e.stopPropagation();
    if (!this.changeable)
      return;
    this.removeValue(value);
    this.control?.focus();
  }
  /* ---------- render ---------- */
  willUpdate(changed) {
    super.willUpdate(changed);
    if (changed.has("separators"))
      this.split = new TagSeparators(this.separators);
    if ((changed.has("readonly") || changed.has("disabled")) && !this.changeable)
      this.text = "";
    if (this.counter)
      this.counterState.update(this.i18n, this.values.length, this.max, this.hasUpdated);
  }
  render() {
    const controlled = this.controlled;
    const values = this.values;
    const tags = controlled || values.length > 0;
    const desc = this.descriptionIds(values.length ? "tags-text" : void 0, this.counter ? "counter" : void 0);
    const removable = this.changeable;
    const invalid = this.showInvalid;
    return html`<div class="field-root" @focusout=${this.onFocusOut}>
      ${this.renderField(html`<div class="${this.boxClass}${tags ? " has-tags" : ""}${tags && !this.hasLead ? " tags-first" : ""}" part="box" @click=${this.onBoxClick}>
        ${this.renderStart()}
        ${this.renderPrefix()}
        <div class="values">
          <span class="tags">${controlled ? nothing : this.own.map((v) => html`<bk-chip part="tag" size=${this.size} ?removable=${removable}
            @remove=${(e) => this.onTagRemove(e, v)}>${v}</bk-chip>`)}<slot @remove=${this.onSlottedRemove}></slot></span>
          <input part="input" id="control" type="text" autocomplete="off" autocapitalize="off" spellcheck="false"
            enterkeyhint=${ifDefined(this.enterKeyHint || void 0)} .value=${live(this.text)}
            placeholder=${ifDefined(tags ? void 0 : this.placeholder)} ?disabled=${this.isDisabled} ?readonly=${this.readonly}
            aria-label=${ifDefined(this.label ? void 0 : this.forwardedName)} aria-describedby=${ifDefined(desc)}
            aria-required=${this.required ? "true" : "false"} aria-invalid=${invalid ? "true" : "false"}
            @input=${this.onInput} @paste=${this.onPaste} @change=${(e) => e.stopPropagation()} @keydown=${this.onKeydown} />
          ${values.length ? html`<span class="sr-only" id="tags-text">${listFormat(this.i18n.locale).format(values)}</span>` : nothing}
        </div>
        ${this.renderSuffix()}
        ${this.renderClear()}
        ${this.renderEnd()}
      </div>`, { footEnd: this.counter ? counterTemplate(this.counterState) : void 0 })}
    </div>`;
  }
}
define("bk-input-tags", BkInputTags);
export {
  BkInputTags
};
//# sourceMappingURL=bk-input-tags.js.map
