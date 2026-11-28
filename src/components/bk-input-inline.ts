import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { emitDetail, emitLifecycle } from "../internal/events.js";
import { base, srOnly } from "../internal/styles.js";
import { shortcutHint } from "../shortcuts.js";
import type { BkButton } from "./bk-button.js";
import "./bk-button.js";

export interface InputInlineSaveDetail {
  /** The new, trimmed value. */
  value: string;
  /**
   * Confirms the save: `done()` closes the field and takes the value, `done(message)` keeps the
   * field open and shows the message. Call `event.preventDefault()` to confirm later (async);
   * without it the value is taken at once.
   */
  done: (error?: string) => void;
}

/**
 * Text that turns into a field to edit it in place: a title, a name, a label.
 *
 * ```html
 * <bk-input-inline label="Project name" value="Quarterly report"></bk-input-inline>
 * ```
 *
 * A pencil button next to the text (shown on hover and focus, always on touch screens) makes the
 * text editable in place; a click on the text does the same. The field takes the focus when it opens;
 * rendered open from the start (`editing` in the markup) it waits for the user. On hover the text takes a tint where
 * the frame of the field will stand. The check button takes the pencil's place. Enter or the check saves; Esc
 * or a click outside cancels; Tab out keeps the field open. Esc never reaches a surrounding dialog. Focus returns to the pencil
 * afterwards.
 *
 * Editing does not change the look of the line. The field takes the font, weight, colour and line
 * height of the text, the text stays where it is, and the field is as wide as its text. The frame
 * of the field and the buttons reach over the line around it instead of making it taller or moving
 * the text, and the check stands where the pencil stood. An error shows under the field, over the
 * content below it. Use it for a title or a name on its own: in running text the frame reaches
 * over the space to the word before it.
 *
 * Saving fires `save` with `{ value, done }`. For a server round trip call `preventDefault()`,
 * then `done()` on success or `done("Name already taken")` to keep the field open with that
 * error (shown under the field and announced as an alert); the field is busy meanwhile. Without `preventDefault()` the new
 * value is taken right away. An unchanged value closes the field like cancel.
 *
 * @csspart text - The displayed text.
 * @csspart edit-button - The pencil button.
 * @csspart input - The `<input>` while editing.
 * @csspart save-button - The check button, in the place of the pencil.
 * @csspart error - The error under the field.
 * @cssprop --bk-input-inline-gap - Space between text, field and buttons (default --bk-space-1).
 * @cssprop --bk-input-inline-pad-inline - How far the frame of the field reaches beside the text (default --bk-space-1-5).
 * @cssprop --bk-input-inline-pad-block - How far it reaches above and below the text (default --bk-space-1).
 * @cssprop --bk-input-inline-hover-bg - Tint of the text on hover, where the field will stand (default --bk-hover).
 * @cssprop --bk-input-inline-placeholder-color - Text colour of the placeholder (default --bk-text-faint).
 * @cssprop --bk-input-inline-error-color - Error text colour (default --bk-danger-text).
 * @cssprop --bk-input-inline-error-bg - Background of the error under the field (default --bk-layer-overlay-bg).
 * @cssprop --bk-input-inline-error-shadow - Shadow of the error under the field (default --bk-layer-overlay-shadow).
 * @fires save - The user confirmed a changed value; `event.detail` is `{ value, done }`.
 * @fires cancel - The field closed without saving: Esc or a click outside (does not bubble, so dialogs around it stay open).
 *
 * @tag bk-input-inline
 */
export class BkInputInline extends LitElement {
  static properties = {
    value: {},
    label: {},
    placeholder: {},
    size: { reflect: true },
    disabledReason: { attribute: "disabled-reason" },
    required: { type: Boolean, reflect: true },
    editLabel: { attribute: "edit-label" },
    editing: { type: Boolean, reflect: true },
    busy: { state: true },
    error: { state: true },
  };

  /** The current text. */
  declare value: string;
  /** What is edited ("Project name"): the field's accessible name and part of the pencil's name. */
  declare label: string;
  /** Shown (faint) when the value is empty, and as the field's placeholder. */
  declare placeholder: string;
  /** `sm`, `md` (default) or `lg`: size of the pencil, field and buttons (heights from --bk-control-*). */
  declare size: "sm" | "md" | "lg";
  /** Disables editing; the text explains why, as the pencil's tooltip. */
  declare disabledReason: string;
  /** An empty value can't be saved. */
  declare required: boolean;
  /** Accessible name of the pencil (default: i18n `editItem` with `label`, else `edit`). */
  declare editLabel: string;
  /** Whether the field is open. Set it to open or close the field yourself. */
  declare editing: boolean;
  private declare busy: boolean;
  private declare error: string;

  private i18n = new LocalizeController(this);
  private restoreFocus = false;

  constructor() {
    super();
    this.value = "";
    this.label = "";
    this.placeholder = "";
    this.size = "md";
    this.disabledReason = "";
    this.required = false;
    this.editLabel = "";
    this.editing = false;
    this.busy = false;
    this.error = "";
  }

  static styles = [base, srOnly, css`
    :host {
      display: inline-flex; align-items: center; gap: var(--bk-input-inline-gap, var(--bk-space-1)); min-width: 0; max-width: 100%; vertical-align: middle;
      --_bk-inline-px: var(--bk-input-inline-pad-inline, var(--bk-space-1-5));
      --_bk-inline-py: var(--bk-input-inline-pad-block, var(--bk-space-1));
      --_bk-inline-bw: var(--bk-field-border-width, var(--bk-border-width));
    }
    :host([size="sm"]) :is(.text, input) { font-size: var(--bk-type-small); }
    :host([size="lg"]) :is(.text, input) { font-size: var(--bk-type-lead); }
    /* One line, as tall in both: with line-height normal an input and a span measure their line differently. */
    .text, input { box-sizing: content-box; block-size: 1lh; }
    .text { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; transition: box-shadow var(--bk-duration-fast); }
    .text.empty { color: var(--bk-input-inline-placeholder-color, var(--bk-text-faint)); }
    /* A click on the text opens the field too (the pencil is the way for the keyboard). */
    :host(:not([disabled-reason])) .text { cursor: text; }
    /* Hover tints the text where the frame of the field will stand. A shadow paints it: it takes no room and catches no
       pointer, so the text at rest covers nothing next to it. Two shadows, shifted to the sides, reach farther beside
       the text than above and below it. */
    @media (hover: hover) {
      :host(:not([disabled-reason]):hover) .text {
        --_bk-inline-tint: var(--bk-input-inline-hover-bg, var(--bk-hover));
        --_bk-inline-sx: calc(var(--_bk-inline-px) - var(--_bk-inline-py));
        --_bk-inline-spread: calc(var(--_bk-inline-py) + var(--_bk-inline-bw));
        border-radius: max(0px, calc(var(--bk-field-radius, var(--bk-radius-control, var(--bk-radius-md))) - var(--_bk-inline-spread)));
        box-shadow: calc(-1 * var(--_bk-inline-sx)) 0 0 var(--_bk-inline-spread) var(--_bk-inline-tint), var(--_bk-inline-sx) 0 0 var(--_bk-inline-spread) var(--_bk-inline-tint);
      }
    }
    /* The pencil and the buttons are controls, often taller than the line of text they sit on (a title, a tab): they
       reach over the line by the same amount above and below instead of making the line taller, so the text stays. */
    .pencil {
      display: inline-flex;
      --_ctl: var(--bk-control-md);
      margin-block: min(0px, calc((1lh - var(--_ctl)) / 2));
    }
    :host([size="sm"]) .pencil { --_ctl: var(--bk-control-sm); }
    :host([size="lg"]) .pencil { --_ctl: var(--bk-control-lg); }
    .pencil { opacity: 0; transition: opacity var(--bk-duration-fast); }
    /* The pencil reaches over the line: its focus ring goes inside it, so it does not touch the text around. */
    .pencil bk-button { --bk-button-focus-offset: var(--bk-focus-offset-inset); }
    :host(:focus-within) .pencil, :host([editing]) .pencil { opacity: 1; }
    @media (hover: hover) { :host(:hover) .pencil { opacity: 1; } }
    @media (hover: none) { .pencil { opacity: 1; } }

    .edit { position: relative; display: inline-flex; min-width: 0; }
    /* The field is the text, framed: the same font and line. Its padding and border reach out from the text, and its
       negative margin gives both back, so neither the text nor the line moves. It is as wide as its text. */
    input {
      margin: calc(-1 * (var(--_bk-inline-py) + var(--_bk-inline-bw))) calc(-1 * (var(--_bk-inline-px) + var(--_bk-inline-bw)));
      padding: var(--_bk-inline-py) var(--_bk-inline-px);
      border: var(--_bk-inline-bw) solid;
      border-radius: var(--bk-field-radius, var(--bk-radius-control, var(--bk-radius-md)));
      font: inherit; letter-spacing: inherit; color: inherit; line-height: inherit; text-transform: inherit;
      min-inline-size: 4ch; max-inline-size: 100%; field-sizing: content;
      background: var(--bk-field-bg, var(--bk-field-surface, var(--bk-surface)));
      border-color: var(--bk-field-border-focus, var(--bk-focus-color, var(--bk-accent-ring)));
      box-shadow: var(--bk-field-focus-ring, var(--bk-ring-focus));
      outline: none;
    }
    @supports not (field-sizing: content) { input { inline-size: calc(var(--_bk-inline-len, 4) * 1ch); } }
    input::placeholder { color: var(--bk-input-inline-placeholder-color, var(--bk-field-placeholder, var(--bk-text-faint))); opacity: 1; }
    input:disabled { opacity: var(--bk-disabled-opacity); }
    input[aria-invalid="true"] { border-color: var(--bk-danger-solid); }
    /* The pencil, and the check in its place, stand past the reach of the frame: the frame never covers the check,
       and the check stands exactly where the pencil stood. */
    .pencil { margin-inline-start: max(0px, calc(var(--_bk-inline-px) + var(--_bk-inline-bw) - var(--bk-input-inline-gap, var(--bk-space-1)))); }
    .error {
      position: absolute; inset-block-start: calc(100% + var(--_bk-inline-py) + var(--bk-space-1)); inset-inline-start: calc(-1 * var(--_bk-inline-px)); z-index: 1;
      padding: var(--bk-space-1) var(--bk-space-2); border-radius: var(--bk-radius-sm);
      background: var(--bk-input-inline-error-bg, var(--bk-layer-overlay-bg)); box-shadow: var(--bk-input-inline-error-shadow, var(--bk-layer-overlay-shadow));
      color: var(--bk-input-inline-error-color, var(--bk-danger-text)); font-size: var(--bk-type-small); font-weight: var(--bk-weight-regular); line-height: var(--bk-leading-tight);
      white-space: nowrap; text-transform: none; letter-spacing: normal;
    }
    @media (forced-colors: active) { .pencil { opacity: 1; } input { border-color: Highlight; } }
  `];

  private get controlSize() {
    return this.size === "sm" || this.size === "lg" ? this.size : "md";
  }

  private get input() {
    return this.renderRoot?.querySelector<HTMLInputElement>("input") ?? null;
  }

  private get pencil() {
    return this.renderRoot?.querySelector<BkButton>("bk-button.pencil-button") ?? null;
  }

  /** Opens the field. */
  edit() {
    if (this.disabledReason) return;
    this.error = "";
    this.editing = true;
  }

  /** Closes the field without saving. */
  cancel() {
    if (this.busy || !this.editing) return;
    this.close();
    emitLifecycle(this, "cancel");
  }

  private close() {
    this.error = "";
    this.restoreFocus = this.matches(":focus-within");
    this.editing = false;
  }

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("editing") && !this.editing) this.busy = false;
  }

  protected async updated(changed: PropertyValues) {
    if (!changed.has("editing")) return;
    if (this.editing) document.addEventListener("pointerdown", this.onOutside, true);
    else document.removeEventListener("pointerdown", this.onOutside, true);
    // Rendered open from the start (markup with `editing`): the field takes no focus, so a page does not scroll to it
    // and no other field loses its focus. It takes focus when it opens later: the pencil, the text, edit() or editing.
    if (this.editing && changed.get("editing") !== undefined) {
      const input = this.input;
      input?.focus();
      input?.select();
    } else if (this.restoreFocus) {
      this.restoreFocus = false;
      const pencil = this.pencil;
      await pencil?.updateComplete;
      pencil?.focus();
    }
  }

  /** Saves the field's value (as Enter does). */
  save() {
    if (this.busy || !this.editing) return;
    const value = (this.input?.value ?? "").trim();
    if (!value && this.required) {
      this.error = this.i18n.t("valueRequired");
      this.input?.focus();
      return;
    }
    if (value === this.value) {
      this.cancel();
      return;
    }
    let settled = false;
    const done = (error?: string) => {
      if (settled) return;
      settled = true;
      this.busy = false;
      if (error) {
        this.error = error;
        this.updateComplete.then(() => this.input?.focus());
      } else {
        this.value = value;
        this.close();
      }
    };
    this.error = "";
    const accepted = emitDetail<InputInlineSaveDetail>(this, "save", { value, done }, true);
    if (settled) return;
    if (accepted) done();
    else this.busy = true;
  }

  private onKeydown(e: KeyboardEvent) {
    if (e.isComposing) return;
    if (e.key === "Enter") {
      // Capture phase: before <bk-input-text> would submit a surrounding form.
      e.preventDefault();
      this.save();
    } else if (e.key === "Escape") {
      e.preventDefault(); // a surrounding <dialog> stays open ...
      e.stopPropagation(); // ... and so do menus and popovers listening for Esc
      this.cancel();
    }
  }

  private renderPencil() {
    const name = this.editLabel || (this.label ? this.i18n.t("editItem", { item: this.label }) : this.i18n.t("edit"));
    const button = html`<bk-button variant="ghost" class="pencil-button" part="edit-button" icon="edit" size=${this.controlSize}
      label=${name} disabled-reason=${this.disabledReason || nothing} @click=${() => this.edit()}></bk-button>`;
    // The button says why editing is off (tooltip and description) and stays focusable.
    return html`<span class="pencil">${button}</span>`;
  }

  /** The check, in the place of the pencil: the line keeps its length. */
  private renderSave() {
    const label = shortcutHint(this.i18n.t("save"), "Enter", { locale: this.i18n.locale });
    return html`<span class="pencil" @keydown=${{ handleEvent: (e: KeyboardEvent) => this.onKeydown(e), capture: true }}><bk-button variant="ghost" class="save-button" part="save-button" icon="check" size=${this.controlSize}
      label=${label} ?loading=${this.busy} @click=${() => this.save()}></bk-button></span>`;
  }

  /** A press outside the element cancels; a save in progress stays. Tab out keeps the field open. */
  private onOutside = (e: PointerEvent) => {
    if (this.busy || e.composedPath().includes(this)) return;
    this.cancel();
  };

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener("pointerdown", this.onOutside, true);
  }

  render() {
    if (!this.editing) {
      const empty = !this.value;
      return html`<span class="text ${empty ? "empty" : ""}" part="text" title=${this.value || nothing} @click=${() => this.edit()}>${this.value || this.placeholder}</span>${this.renderPencil()}`;
    }
    const error = this.error;
    return html`<span class="edit" @keydown=${{ handleEvent: (e: KeyboardEvent) => this.onKeydown(e), capture: true }}>
        <input part="input" .value=${this.value} placeholder=${this.placeholder || nothing} aria-label=${this.label || this.i18n.t("edit")}
          aria-description=${shortcutHint(this.i18n.t("cancel"), "Escape", { locale: this.i18n.locale })}
          ?required=${this.required} ?disabled=${this.busy} aria-invalid=${error ? "true" : nothing} aria-describedby=${error ? "error" : nothing}
          style="--_bk-inline-len: ${Math.max(this.value.length, this.placeholder.length, 4) + 1}">
        ${error ? html`<span class="error" id="error" part="error">${error}</span>` : nothing}
      </span>
      ${this.renderSave()}
      <span class="sr-only" role="alert">${error}</span>`;
  }
}

define("bk-input-inline", BkInputInline);

declare global {
  interface HTMLElementTagNameMap { "bk-input-inline": BkInputInline; }
}
