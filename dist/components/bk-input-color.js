import { css, html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { live } from "lit/directives/live.js";
import { containsDeep, showAnchored } from "../internal/anchor.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { popupMotion, popupSurface } from "../internal/styles.js";
import { TextField } from "../internal/text-field.js";
import { allowedFormats, normalizeColor } from "./bk-color-panel.js";
import "./bk-color-panel.js";
import "./bk-icon.js";
import "./bk-swatch.js";
import "../icons/set/restart-alt.js";
import "#bk/i18n/parts/en/components/bk-input-color.js";
import "#bk/i18n/parts/de/components/bk-input-color.js";
let uid = 0;
class BkInputColor extends TextField {
  static properties = {
    ...TextField.properties,
    value: {},
    format: { reflect: true, useDefault: true },
    formats: {},
    alpha: { type: Boolean, reflect: true },
    swatches: { attribute: false },
    placeholder: {},
    editable: { type: Boolean, reflect: true, useDefault: true },
    reference: {},
    open: { type: Boolean, reflect: true },
    draft: { state: true },
    badText: { state: true }
  };
  /** Initial value, restored on form reset. Defaults to the `value` attribute. */
  defaultValue = "";
  key = `bk-color-picker-${++uid}`;
  stopAnchor;
  /** The component renders the panel from the first open on, so the close transition still shows the content. */
  opened = false;
  focusPending = false;
  triggerWasOpen = null;
  constructor() {
    super();
    this.value = "";
    this.format = "hex";
    this.formats = "";
    this.alpha = false;
    this.swatches = [];
    this.editable = false;
    this.open = false;
    this.draft = void 0;
    this.badText = false;
  }
  connectedCallback() {
    super.connectedCallback();
    if (!this.defaultValue)
      this.defaultValue = this.getAttribute("value") ?? "";
  }
  static styles = [TextField.styles, popupSurface, popupMotion, css`
    /* The swatch leads the box with the same gap on every side; the size rules of the box come first, so repeat them. */
    :host { --_bk-input-color-gap: var(--bk-input-color-swatch-gap, 2px); }
    .box, :host([size="sm"]) .box, :host([size="lg"]) .box {
      position: relative; font-size: var(--_bk-text-field-fs); cursor: pointer;
      padding-inline: var(--_bk-input-color-gap) var(--bk-space-2); user-select: none;
    }
    :host([disabled]) .box { cursor: not-allowed; }
    :host([editable]) .box { cursor: auto; user-select: auto; }
    .box { --_bk-input-color-radius: var(--bk-input-color-swatch-radius, max(0px, calc(var(--bk-field-radius, var(--bk-radius-control, var(--bk-radius-md))) - var(--_bk-control-box-bw) - var(--_bk-input-color-gap)))); }
    /* editable: the swatch is the button that opens the panel. Its ring shows once, on the swatch; the box stays calm. */
    .pick {
      position: relative; flex: none; align-self: stretch; display: flex; padding: 0; margin: 0; border: 0; background: none;
      color: inherit; cursor: pointer; border-radius: var(--_bk-input-color-radius); outline: none; -webkit-tap-highlight-color: transparent;
    }
    .pick::before { content: ""; position: absolute; inset: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    .pick:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .pick:disabled { cursor: not-allowed; }
    .box:has(.pick:focus) {
      border-color: var(--bk-field-border, var(--bk-line-strong)); box-shadow: var(--bk-field-shadow, var(--bk-shadow-control));
    }
    input { font-variant-numeric: tabular-nums; }
    /* The trigger fills the box: its ::before covers the whole box, so a click anywhere opens the panel. */
    .trigger {
      flex: 1; min-width: 0; align-self: stretch; display: flex; align-items: center; gap: inherit;
      padding: 0; margin: 0; border: 0; background: none; color: inherit; font: inherit; text-align: start;
      cursor: inherit; outline: none; -webkit-tap-highlight-color: transparent;
    }
    .trigger::before { content: ""; position: absolute; inset: 0; border-radius: inherit; }
    /* What follows the trigger stays clickable above its cover. */
    .action, ::slotted([slot="end"]) { position: relative; }
    .affix { cursor: inherit; }
    /* The swatch takes the real height of the box less the gap, whatever the text makes of that height. */
    .box bk-swatch {
      align-self: stretch; block-size: auto; inline-size: auto; aspect-ratio: 1; margin-block: var(--_bk-input-color-gap);
      /* In a box with no definite height (a field row of bk-grid), the ratio has no height yet: keep the width of the box height. */
      min-inline-size: calc(var(--_bk-control-box-h) - 2 * var(--_bk-control-box-bw) - 2 * var(--_bk-input-color-gap));
      --bk-swatch-ring: var(--bk-input-color-swatch-ring, var(--bk-line-ink));
      --bk-swatch-radius: var(--_bk-input-color-radius);
    }
    .value { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-variant-numeric: tabular-nums; }
    .placeholder { color: var(--bk-field-placeholder, var(--bk-text-faint)); }

    /* The popup is the overlay surface; the panel inside is content (the --bk-color-panel-* tokens inherit into it). */
    [popover] {
      --_bk-popup-bg: var(--bk-input-color-popup-bg);
      --_bk-popup-fg: initial;
      --_bk-popup-border: var(--bk-input-color-popup-border);
      --_bk-popup-radius: var(--bk-input-color-popup-radius);
      --_bk-popup-shadow: var(--bk-input-color-popup-shadow);
      --_bk-popup-padding: var(--bk-input-color-popup-padding, var(--bk-space-3));
      --_bk-popup-offset: var(--bk-input-color-popup-offset);
      --_bk-popup-max-width: initial;
      --_bk-popup-max-height: initial;
      inline-size: var(--bk-input-color-popup-width, var(--bk-popup-width-sm));
      font-size: var(--bk-type-body);
    }
  `];
  /** The button of the box, or the text field of `editable`. */
  get control() {
    return this.renderRoot?.querySelector("#control") ?? null;
  }
  /** The button that opens the panel: the box, or the swatch of `editable`. */
  get opener() {
    return this.renderRoot?.querySelector(".trigger, .pick") ?? null;
  }
  get filled() {
    return !!this.value || !!this.draft;
  }
  emptyValue() {
    const had = !!this.value;
    this.draft = void 0;
    this.badText = false;
    this.value = "";
    return had ? void 0 : false;
  }
  formValue() {
    return this.value || null;
  }
  resetValue() {
    this.draft = void 0;
    this.badText = false;
    this.value = this.defaultValue;
  }
  restoreValue(state) {
    this.draft = void 0;
    this.badText = false;
    this.value = state;
  }
  computeValidity() {
    if (this.badText)
      return { flags: { badInput: true }, message: this.i18n.t("colorInvalid") };
    return this.required && !this.value ? { flags: { valueMissing: true }, message: this.i18n.t("colorRequired") } : { flags: {}, message: "" };
  }
  willUpdate(changed) {
    super.willUpdate(changed);
    if (changed.has("value") && changed.get("value") !== void 0) {
      this.draft = void 0;
      this.badText = false;
    }
    if (changed.has("format") || changed.has("formats")) {
      const allowed = allowedFormats(this.formats);
      if (!allowed.includes(this.format))
        this.format = allowed[0];
    }
    if (changed.has("value") || changed.has("format") || changed.has("formats") || changed.has("alpha")) {
      const v = normalizeColor(this.value, this.format, this.alpha);
      if (v !== this.value)
        this.value = v;
    }
    if (changed.has("open") && this.open) {
      if (this.isDisabled)
        this.open = false;
      else
        this.opened = this.focusPending = true;
    }
    if (this.differs)
      this.internals.states.add("differs");
    else
      this.internals.states.delete("differs");
  }
  /** The colour of `reference` in `format`. */
  get home() {
    return this.reference === void 0 || this.reference === null ? void 0 : normalizeColor(this.reference, this.format, this.alpha);
  }
  get differs() {
    return this.home !== void 0 && this.home !== this.value;
  }
  get hasClear() {
    return super.hasClear && this.home !== "";
  }
  /** Goes back to `reference`. */
  goHome() {
    if (!this.changeable || !this.differs)
      return;
    this.draft = void 0;
    this.badText = false;
    this.value = this.home;
    emit(this, "input");
    emit(this, "change");
    this.control?.focus({ preventScroll: true, focusVisible: false });
  }
  renderReset() {
    if (!this.differs || !this.changeable)
      return nothing;
    const value = this.home || this.placeholder || this.i18n.t("noColor");
    return html`<button class="action interactive" part="reset" type="button" aria-label=${this.i18n.t("sliderReset", { value })}
      @pointerdown=${this.keepFocus} @click=${this.goHome}><bk-icon name="restart-alt"></bk-icon></button>`;
  }
  focus(options) {
    this.control?.focus(options);
  }
  blur() {
    this.control?.blur();
  }
  /** Opens the panel and focuses its area (like the native `showPicker()`). */
  showPicker() {
    if (this.isDisabled || this.open)
      return;
    this.open = true;
  }
  /** Closes the panel. */
  hidePicker() {
    this.open = false;
  }
  get panel() {
    return this.renderRoot?.querySelector("bk-color-panel") ?? null;
  }
  get popup() {
    return this.renderRoot?.querySelector("[popover]") ?? null;
  }
  /** Also waits for the panel, so `await picker.updateComplete` sees its state. */
  async settling() {
    await this.panel?.updateComplete;
  }
  updated(changed) {
    super.updated(changed);
    const pop = this.popup;
    if (changed.has("open") && pop) {
      if (this.open)
        document.addEventListener("keydown", this.onOutsideKeydown, true);
      else
        document.removeEventListener("keydown", this.onOutsideKeydown, true);
      if (this.open && !pop.matches(":popover-open"))
        this.openPopup(pop);
      else if (!this.open && pop.matches(":popover-open"))
        pop.hidePopover();
    }
    const panel = this.panel;
    if (this.open && this.focusPending && panel) {
      this.focusPending = false;
      panel.updateComplete.then(() => panel.focus({ preventScroll: true }));
    }
  }
  /** Shows the panel under the box, or above when there is no room. */
  openPopup(pop) {
    this.stopAnchor?.();
    this.stopAnchor = showAnchored(pop, this.renderRoot.querySelector(".box"), { placement: "bottom-start" });
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener("keydown", this.onOutsideKeydown, true);
    this.open = false;
    this.stopAnchor?.();
    this.stopAnchor = void 0;
  }
  close(focusBox = true) {
    this.open = false;
    if (focusBox)
      this.opener?.focus();
  }
  onBoxPointerdown() {
    this.triggerWasOpen = this.open;
  }
  onBoxClick() {
    const wasOpen = this.triggerWasOpen ?? this.open;
    this.triggerWasOpen = null;
    if (wasOpen)
      this.close(false);
    else
      this.showPicker();
  }
  onBoxKeydown(e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp" && !this.open) {
      e.preventDefault();
      this.showPicker();
    }
  }
  onToggle(e) {
    if (e.newState !== "closed")
      return;
    this.stopAnchor?.();
    this.stopAnchor = void 0;
    if (this.open)
      this.open = false;
  }
  onPopupKeydown(e) {
    if (e.key !== "Escape" || e.defaultPrevented)
      return;
    e.preventDefault();
    this.close();
  }
  /** Escape while the panel is open and the focus is outside it (after a click on its surface): it closes the panel too. */
  onOutsideKeydown = (e) => {
    if (!e.isComposing && !e.composedPath().includes(this.popup))
      this.onPopupKeydown(e);
  };
  /** Focus that leaves the popup (Tab past its last part, Shift+Tab back to the box) closes it. */
  onPopupFocusout(e) {
    const next = e.relatedTarget;
    if (this.open && next && !containsDeep(this.popup, next))
      this.close(false);
  }
  /** Typing in the field of `editable`: the text waits for the commit. */
  onTextInput(e) {
    e.stopPropagation();
    this.draft = e.target.value;
    this.badText = false;
  }
  /** Enter or leaving the field of `editable` commits the text: a colour in `format`, "" for empty text. */
  onTextChange(e) {
    e.stopPropagation();
    if (this.draft === void 0)
      return;
    const text = this.draft.trim();
    const css2 = /^(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(text) ? `#${text}` : text;
    const next = text ? normalizeColor(css2, this.format, this.alpha) : "";
    if (text && !next) {
      this.badText = true;
      this.invalid = true;
      return;
    }
    this.draft = void 0;
    this.badText = false;
    if (next === this.value)
      return;
    this.value = next;
    emit(this, "input");
    emit(this, "change");
  }
  onTextKeydown(e) {
    if (e.key === "Escape" && !e.isComposing && (this.draft !== void 0 || this.badText)) {
      e.preventDefault();
      e.stopPropagation();
      this.draft = void 0;
      this.badText = false;
      return;
    }
    if (e.key !== "ArrowDown" || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey)
      return;
    e.preventDefault();
    this.showPicker();
  }
  /** The panel's events stay inside; the picker sets the value and fires its own events. */
  onPanelInput(e) {
    e.stopPropagation();
    const panel = e.target;
    this.format = panel.format;
    this.value = panel.value;
    emit(this, "input");
  }
  onPanelChange(e) {
    e.stopPropagation();
    emit(this, "change");
  }
  render() {
    const desc = this.descriptionIds();
    const invalid = this.showInvalid;
    const choose = this.i18n.t("chooseColor");
    const text = this.value || this.placeholder || this.i18n.t("noColor");
    const name = this.label ? void 0 : `${this.forwardedName ?? choose}, ${text}`;
    const popupId = `${this.key}-popup`;
    const box = this.editable ? this.renderEditableBox(popupId, choose, desc, invalid) : html`<div class=${this.boxClass} part="box">
        <button type="button" class="trigger" part="trigger" id="control"
            aria-haspopup="dialog" aria-expanded=${this.open ? "true" : "false"} aria-controls=${popupId}
            aria-labelledby=${ifDefined(this.label ? "label value" : void 0)} aria-label=${ifDefined(name)}
            aria-describedby=${ifDefined(desc)} aria-invalid=${invalid ? "true" : "false"} ?disabled=${this.isDisabled}
            @pointerdown=${this.onBoxPointerdown} @click=${this.onBoxClick} @keydown=${this.onBoxKeydown}>
          <bk-swatch part="swatch" size="sm" color=${this.value}></bk-swatch>
          ${this.renderStart()}
          ${this.renderPrefix()}
          <span class="value ${this.value ? "" : "placeholder"}" part="value" id="value">${text}</span>
          ${this.renderSuffix()}
        </button>
        ${this.renderClear()}
        ${this.renderReset()}
        ${this.renderEnd()}
      </div>`;
    return html`${this.renderField(box)}
      <div popover="auto" part="popup" role="dialog" id=${popupId} aria-label=${this.label ? `${choose}: ${this.label}` : choose}
          @toggle=${this.onToggle} @keydown=${this.onPopupKeydown} @focusout=${this.onPopupFocusout}>
        ${this.opened ? html`<bk-color-panel part="panel" .value=${this.value} .format=${this.format} .formats=${this.formats} ?alpha=${this.alpha}
            .swatches=${this.swatches} label=${this.label || choose}
            @input=${this.onPanelInput} @change=${this.onPanelChange}></bk-color-panel>` : nothing}
      </div>`;
  }
  /** The box of `editable`: the swatch opens the panel, the text field contains the colour as text. */
  renderEditableBox(popupId, choose, desc, invalid) {
    const name = this.label ? void 0 : this.forwardedName ?? this.i18n.t("colorValue");
    return html`<div class=${this.boxClass} part="box">
      <button type="button" class="pick" part="trigger" aria-label=${choose}
          aria-haspopup="dialog" aria-expanded=${this.open ? "true" : "false"} aria-controls=${popupId} ?disabled=${this.isDisabled}
          @pointerdown=${this.onBoxPointerdown} @click=${this.onBoxClick} @keydown=${this.onBoxKeydown}>
        <bk-swatch part="swatch" size="sm" color=${this.value}></bk-swatch>
      </button>
      ${this.renderStart()}
      ${this.renderPrefix()}
      <input part="input" id="control" type="text" .value=${live(this.draft ?? this.value)}
        placeholder=${this.placeholder || this.i18n.t("noColor")} autocomplete="off" autocapitalize="off" spellcheck="false"
        aria-label=${ifDefined(name)} aria-describedby=${ifDefined(desc)} aria-invalid=${invalid ? "true" : "false"} ?disabled=${this.isDisabled}
        @input=${this.onTextInput} @change=${this.onTextChange} @keydown=${this.onTextKeydown}>
      ${this.renderSuffix()}
      ${this.renderClear()}
      ${this.renderReset()}
      ${this.renderEnd()}
    </div>`;
  }
}
define("bk-input-color", BkInputColor);
export {
  BkInputColor
};
//# sourceMappingURL=bk-input-color.js.map
