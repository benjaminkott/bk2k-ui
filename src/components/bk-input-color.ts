import { css, html, nothing, type PropertyValues } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { live } from "lit/directives/live.js";
import { containsDeep, showAnchored } from "../internal/anchor.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { popupMotion, popupSurface } from "../internal/styles.js";
import { TextField } from "../internal/text-field.js";
import { allowedFormats, normalizeColor, type BkColorPanel, type ColorFormat, type ColorSwatch } from "./bk-color-panel.js";
import "./bk-color-panel.js";
import "./bk-icon.js";
import "./bk-swatch.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/restart-alt.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-input-color.js";
import "#bk/i18n/parts/de/components/bk-input-color.js";
// end of texts

let uid = 0;

/**
 * A colour field with a fully styled picker, in every browser. For a picker inline on the page
 * use `<bk-color-panel>`.
 *
 * The native colour input cannot be styled.
 *
 * The box shows a swatch and the value. The swatch fills the height of the box with the same gap on
 * every side and a concentric corner. The box opens a non-modal dialog with a `<bk-color-panel>`:
 * saturation/brightness area, hue slider, optional opacity slider (`alpha`), a format switch, a text
 * field that accepts any CSS colour, optional `swatches` and an eyedropper where the browser has one. The
 * picker is the behaviour (field, popup, focus, Esc); the panel is the content and works inline
 * too. The popup is in the top layer, so dialogs and cards never clip it.
 *
 * Keyboard: Enter, Space or ↓ on the box open the panel and focus its area. Esc closes it and
 * returns focus to the box. Tab moves through the panel, and leaving the panel closes the popup.
 *
 * It behaves like a form field: `value` is a CSS colour string in `format` (`hex` by default, also
 * `rgb`, `hsl` or `oklch`), "" for no colour. `formats` limits the formats that the user can select
 * in the panel: `formats="hex"` keeps the value in hex. Without `formats` the user can select every format.
 * It is form-associated (`name`, `required`, reset, disabled fieldsets, `<label for>`). It fires `input` while the
 * colour changes, and `change` when the user commits a change. The field normalises values that an app sets to
 * `format`. Text that is not a colour becomes "".
 *
 * `editable` puts a text field into the box: the user types a colour there (hex or any other CSS colour).
 * A hex colour can come without "#" (`abc`, `ff00aa`), as in the hex field of the panel.
 * Enter or leaving the field commits the text in `format`. Empty text sets no colour. Text that is not
 * a colour stays in the field, and the field shows "Enter a valid colour." and is invalid (`badInput`,
 * the `invalid` attribute) until the user corrects it. Leaving the field keeps the text and the error,
 * as a native field keeps a bad entry. Escape restores the last valid colour and removes the error.
 * The swatch is then the only button that opens the panel.
 *
 * `reference` is the colour that the user starts from (the colour of a preset, "" for no colour). While the value differs, a button
 * at the end of the box goes back to it with one press; it fires `input` and `change`. With `reference=""` this button replaces the
 * clear button. Select the field that differs with `:state(differs)`.
 *
 * Extras in the box (the shared text field extras of `bk-input-text`): `clearable` shows a clear
 * button while there is a colour; it sets the value to "" (no colour) and fires `input` and
 * `change`. It is not in the tab order. `prefix` and `suffix` show short fixed text next to the
 * value. The `icon` attribute puts an icon in the `start` slot.
 *
 * @slot start - Leading content inside the box, after the swatch.
 * @slot end - Trailing content at the end of the box, for example a `<bk-button variant="ghost">`.
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The `<label>`.
 * @csspart box - The bordered box.
 * @csspart trigger - The `<button>` in the box that opens the panel. It covers the whole box, except the clear button and the `end` slot. With `editable` it is the swatch.
 * @csspart input - The text field of `editable`.
 * @csspart swatch - The swatch in the box.
 * @csspart value - The value text.
 * @csspart prefix - The `prefix` text.
 * @csspart suffix - The `suffix` text.
 * @csspart clear-button - The clear button of `clearable`.
 * @csspart reset - The button that goes back to `reference`.
 * @csspart popup - The popup dialog (the overlay surface).
 * @csspart panel - The `<bk-color-panel>` in the popup.
 * @csspart hint - Hint text.
 * @csspart error - Error text.
 * @cssprop --bk-input-color-swatch-gap - Gap around the swatch in the box, on every side (default 2px: a fixed gap that does not scale with --bk-space-scale). The swatch fills the rest of the height of the box.
 * @cssprop --bk-input-color-swatch-ring - Hairline at the edge of the swatch in the box (default --bk-line-ink: translucent, so the colour stays clean).
 * @cssprop --bk-input-color-swatch-radius - Corner radius of the swatch in the box (default: concentric with the corner of the box).
 * @cssprop --bk-input-color-popup-bg - Popup background (default --bk-layer-overlay-bg).
 * @cssprop --bk-input-color-popup-border - Popup border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-input-color-popup-radius - Popup corner radius (default --bk-radius-md).
 * @cssprop --bk-input-color-popup-shadow - Popup shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-input-color-popup-padding - Popup inner padding (default --bk-space-3).
 * @cssprop --bk-input-color-popup-offset - Gap between box and popup, read on open (default --bk-space-1).
 * @cssprop --bk-input-color-popup-width - Width of the popup (default --bk-popup-width-sm).
 * @cssprop --bk-color-panel-* - The panel tokens apply to the panel in the popup, see `<bk-color-panel>`.
 * @cssprop --bk-field-* - Shared field tokens, see `<bk-input-text>`.
 * @fires {Event} input - While the colour changes in the panel, when the user selects a format, and when the field is cleared.
 * @fires {Event} change - When the user commits a change in the panel, when the user selects a format, and when the field is cleared.
 *
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. It replaces the `hint` text. The control uses it as its description.
 * @tag bk-input-color
 * @keyboard ↓, ↑ - On the box: open the colour panel.
 * @keyboard ↓ - In the text field of `editable`: open the colour panel.
 * @keyboard Enter - In the text field of `editable`: commit the typed colour.
 * @keyboard Escape - In the text field of `editable`: restore the last valid colour and remove the error.
 * @keyboard Enter, Space - On the box: open or close the colour panel.
 * @keyboard Escape - Close the panel and return to the box. A dialog around the field stays open.
 * @keyboard Tab - Move through the parts of the panel. The panel closes when the focus leaves it.
 * @a11y The box is a button with `aria-haspopup="dialog"` and `aria-expanded`; its name is the label and the value. With `editable` the label names a native text `<input>`, and the swatch is the button (name: i18n `chooseColor`). The popup is a `dialog` that contains a `<bk-color-panel>` with the keyboard of that element.
 * @a11y The button of `reference` has the name "Reset to …" with the colour. After a press the focus is on the box.
 */
export class BkInputColor extends TextField {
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
    badText: { state: true },
  };

  /** The colour as a CSS string in `format`; "" for no colour. */
  declare value: string;
  /** Format of `value`: `hex` (default; `#rrggbb`, `#rrggbbaa` with opacity), `rgb`, `hsl` or `oklch`. */
  declare format: ColorFormat;
  /** The formats that the user can select in the panel, separated by spaces (`"hex rgb"`). Empty: every format. One format: no switch. */
  declare formats: string;
  /** Offers an opacity slider; the value then has an alpha channel. */
  declare alpha: boolean;
  /** Colours to pick from: CSS colours, or `{ color, label }` with a name for the button. */
  declare swatches: ColorSwatch[];
  /** Text shown while there is no colour (default: i18n `noColor`). */
  declare placeholder: string | undefined;
  /** Puts a text field into the box: the user types the colour there. The swatch opens the panel. */
  declare editable: boolean;
  /** The colour that the user starts from: a button goes back to it while the value differs. "" means no colour. */
  declare reference: string | undefined;
  /** Whether the colour panel is open. Set it to open or close the panel, as on `bk-select`. */
  declare open: boolean;
  /** Text in the field of `editable` that is not committed yet. */
  private declare draft: string | undefined;
  /** The committed text of `editable` is not a colour. */
  private declare badText: boolean;

  /** Initial value, restored on form reset. Defaults to the `value` attribute. */
  defaultValue = "";

  private readonly key = `bk-color-picker-${++uid}`;
  private stopAnchor?: () => void;
  /** The component renders the panel from the first open on, so the close transition still shows the content. */
  private opened = false;
  private focusPending = false;
  private triggerWasOpen: boolean | null = null;

  constructor() {
    super();
    this.value = "";
    this.format = "hex";
    this.formats = "";
    this.alpha = false;
    this.swatches = [];
    this.editable = false;
    this.open = false;
    this.draft = undefined;
    this.badText = false;
  }

  connectedCallback() {
    super.connectedCallback();
    if (!this.defaultValue) this.defaultValue = this.getAttribute("value") ?? "";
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
  protected get control() {
    return this.renderRoot?.querySelector<HTMLElement>("#control") ?? null;
  }

  /** The button that opens the panel: the box, or the swatch of `editable`. */
  private get opener() {
    return this.renderRoot?.querySelector<HTMLElement>(".trigger, .pick") ?? null;
  }

  protected get filled() {
    return !!this.value || !!this.draft;
  }

  protected emptyValue() {
    const had = !!this.value;
    this.draft = undefined;
    this.badText = false;
    this.value = "";
    return had ? undefined : false;
  }

  protected formValue() {
    return this.value || null;
  }

  protected resetValue() {
    this.draft = undefined;
    this.badText = false;
    this.value = this.defaultValue;
  }

  protected restoreValue(state: string) {
    this.draft = undefined;
    this.badText = false;
    this.value = state;
  }

  protected computeValidity() {
    if (this.badText) return { flags: { badInput: true } as ValidityStateFlags, message: this.i18n.t("colorInvalid") };
    return this.required && !this.value
      ? { flags: { valueMissing: true } as ValidityStateFlags, message: this.i18n.t("colorRequired") }
      : { flags: {}, message: "" };
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    // A new colour (from the panel or the app) replaces the typed text.
    if (changed.has("value") && changed.get("value") !== undefined) {
      this.draft = undefined;
      this.badText = false;
    }
    if (changed.has("format") || changed.has("formats")) {
      const allowed = allowedFormats(this.formats);
      if (!allowed.includes(this.format)) this.format = allowed[0];
    }
    if (changed.has("value") || changed.has("format") || changed.has("formats") || changed.has("alpha")) {
      const v = normalizeColor(this.value, this.format, this.alpha);
      if (v !== this.value) this.value = v;
    }
    if (changed.has("open") && this.open) {
      if (this.isDisabled) this.open = false;
      else this.opened = this.focusPending = true;
    }
    if (this.differs) this.internals.states.add("differs");
    else this.internals.states.delete("differs");
  }

  /** The colour of `reference` in `format`. */
  private get home() {
    return this.reference === undefined || this.reference === null ? undefined : normalizeColor(this.reference, this.format, this.alpha);
  }

  private get differs() {
    return this.home !== undefined && this.home !== this.value;
  }

  protected override get hasClear() {
    return super.hasClear && this.home !== "";
  }

  /** Goes back to `reference`. */
  private goHome() {
    if (!this.changeable || !this.differs) return;
    this.draft = undefined;
    this.badText = false;
    this.value = this.home!;
    emit(this, "input");
    emit(this, "change");
    this.control?.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
  }

  private renderReset() {
    if (!this.differs || !this.changeable) return nothing;
    const value = this.home || this.placeholder || this.i18n.t("noColor");
    return html`<button class="action interactive" part="reset" type="button" aria-label=${this.i18n.t("sliderReset", { value })}
      @pointerdown=${this.keepFocus} @click=${this.goHome}><bk-icon name="restart-alt"></bk-icon></button>`;
  }

  focus(options?: FocusOptions) {
    this.control?.focus(options);
  }

  blur() {
    this.control?.blur();
  }

  /** Opens the panel and focuses its area (like the native `showPicker()`). */
  showPicker() {
    if (this.isDisabled || this.open) return;
    this.open = true;
  }

  /** Closes the panel. */
  hidePicker() {
    this.open = false;
  }

  private get panel() {
    return this.renderRoot?.querySelector<BkColorPanel>("bk-color-panel") ?? null;
  }

  private get popup() {
    return this.renderRoot?.querySelector<HTMLElement>("[popover]") ?? null;
  }

  /** Also waits for the panel, so `await picker.updateComplete` sees its state. */
  protected override async settling() {
    await this.panel?.updateComplete;
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    const pop = this.popup;
    if (changed.has("open") && pop) {
      if (this.open) document.addEventListener("keydown", this.onOutsideKeydown, true);
      else document.removeEventListener("keydown", this.onOutsideKeydown, true);
      if (this.open && !pop.matches(":popover-open")) this.openPopup(pop);
      else if (!this.open && pop.matches(":popover-open")) pop.hidePopover();
    }
    const panel = this.panel;
    if (this.open && this.focusPending && panel) {
      this.focusPending = false;
      panel.updateComplete.then(() => panel.focus({ preventScroll: true }));
    }
  }

  /** Shows the panel under the box, or above when there is no room. */
  private openPopup(pop: HTMLElement) {
    this.stopAnchor?.();
    this.stopAnchor = showAnchored(pop, this.renderRoot.querySelector<HTMLElement>(".box")!, { placement: "bottom-start" });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener("keydown", this.onOutsideKeydown, true);
    this.open = false;
    this.stopAnchor?.();
    this.stopAnchor = undefined;
  }

  private close(focusBox = true) {
    this.open = false;
    if (focusBox) this.opener?.focus();
  }

  private onBoxPointerdown() {
    this.triggerWasOpen = this.open;
  }

  private onBoxClick() {
    // A pointer press light-dismisses the open popover before click: don't reopen it then.
    const wasOpen = this.triggerWasOpen ?? this.open;
    this.triggerWasOpen = null;
    if (wasOpen) this.close(false);
    else this.showPicker();
  }

  private onBoxKeydown(e: KeyboardEvent) {
    if (e.key === "ArrowDown" || (e.key === "ArrowUp" && !this.open)) {
      e.preventDefault();
      this.showPicker();
    }
  }

  private onToggle(e: ToggleEvent) {
    if (e.newState !== "closed") return;
    this.stopAnchor?.();
    this.stopAnchor = undefined;
    if (this.open) this.open = false;
  }

  private onPopupKeydown(e: KeyboardEvent) {
    if (e.key !== "Escape" || e.defaultPrevented) return;
    e.preventDefault(); // a surrounding dialog sees `defaultPrevented` and stays open
    this.close();
  }

  /** Escape while the panel is open and the focus is outside it (after a click on its surface): it closes the panel too. */
  private onOutsideKeydown = (e: KeyboardEvent) => {
    if (!e.isComposing && !e.composedPath().includes(this.popup!)) this.onPopupKeydown(e);
  };

  /** Focus that leaves the popup (Tab past its last part, Shift+Tab back to the box) closes it. */
  private onPopupFocusout(e: FocusEvent) {
    const next = e.relatedTarget as Node | null;
    if (this.open && next && !containsDeep(this.popup, next)) this.close(false);
  }

  /** Typing in the field of `editable`: the text waits for the commit. */
  private onTextInput(e: Event) {
    e.stopPropagation();
    this.draft = (e.target as HTMLInputElement).value;
    this.badText = false;
  }

  /** Enter or leaving the field of `editable` commits the text: a colour in `format`, "" for empty text. */
  private onTextChange(e: Event) {
    e.stopPropagation();
    if (this.draft === undefined) return;
    const text = this.draft.trim();
    // A bare hex colour ("abc", "ff00aa") is a hex colour, as in the hex field of the panel.
    const css = /^(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(text) ? `#${text}` : text;
    const next = text ? normalizeColor(css, this.format, this.alpha) : "";
    if (text && !next) {
      // The text stays, so the user can correct it; the field shows the error at once.
      this.badText = true;
      this.invalid = true;
      return;
    }
    this.draft = undefined;
    this.badText = false;
    if (next === this.value) return;
    this.value = next;
    emit(this, "input");
    emit(this, "change");
  }

  private onTextKeydown(e: KeyboardEvent) {
    if (e.key === "Escape" && !e.isComposing && (this.draft !== undefined || this.badText)) {
      // Only a field with typed text takes the key; else it goes on (a dialog around the field closes).
      e.preventDefault();
      e.stopPropagation();
      this.draft = undefined;
      this.badText = false;
      return;
    }
    if (e.key !== "ArrowDown" || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    this.showPicker();
  }

  /** The panel's events stay inside; the picker sets the value and fires its own events. */
  private onPanelInput(e: Event) {
    e.stopPropagation();
    const panel = e.target as BkColorPanel;
    this.format = panel.format;
    this.value = panel.value;
    emit(this, "input");
  }

  private onPanelChange(e: Event) {
    e.stopPropagation();
    emit(this, "change");
  }

  render() {
    const desc = this.descriptionIds();
    const invalid = this.showInvalid;
    const choose = this.i18n.t("chooseColor");
    const text = this.value || this.placeholder || this.i18n.t("noColor");
    const name = this.label ? undefined : `${this.forwardedName ?? choose}, ${text}`;
    const popupId = `${this.key}-popup`;
    const box = this.editable ? this.renderEditableBox(popupId, choose, desc, invalid) : html`<div class=${this.boxClass} part="box">
        <button type="button" class="trigger" part="trigger" id="control"
            aria-haspopup="dialog" aria-expanded=${this.open ? "true" : "false"} aria-controls=${popupId}
            aria-labelledby=${ifDefined(this.label ? "label value" : undefined)} aria-label=${ifDefined(name)}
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
  private renderEditableBox(popupId: string, choose: string, desc: string | undefined, invalid: boolean) {
    const name = this.label ? undefined : this.forwardedName ?? this.i18n.t("colorValue");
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

declare global {
  interface HTMLElementTagNameMap { "bk-input-color": BkInputColor; }
}
