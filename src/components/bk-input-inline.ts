import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { emitDetail, emitLifecycle } from "../internal/events.js";
import { base, srOnly } from "../internal/styles.js";
import { shortcutHint } from "../shortcuts.js";
import type { BkButton } from "./bk-button.js";
import type { BkInputText } from "./bk-input-text.js";
import "./bk-button.js";
import "./bk-input-text.js";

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
 * A pencil button next to the text (shown on hover and focus, always on touch screens) opens a
 * `<bk-input-text>`. Enter or the check button saves, Esc or the cross cancels; Esc never reaches a
 * surrounding dialog. Focus returns to the pencil afterwards.
 *
 * The pencil does not make the line taller: next to a title or on a tab the text keeps its height and
 * place, and the pencil reaches over the line above and below.
 *
 * Saving fires `save` with `{ value, done }`. For a server round trip call `preventDefault()`,
 * then `done()` on success or `done("Name already taken")` to keep the field open with that
 * error (shown under the field and announced as an alert); the field is busy meanwhile. Without `preventDefault()` the new
 * value is taken right away. An unchanged value closes the field like cancel.
 *
 * @csspart text - The displayed text.
 * @csspart edit-button - The pencil button.
 * @csspart input - The `<bk-input-text>` while editing.
 * @csspart save-button - The check button.
 * @csspart cancel-button - The cross button.
 * @cssprop --bk-input-inline-gap - Space between text, field and buttons (default --bk-space-1).
 * @cssprop --bk-input-inline-placeholder-color - Text colour of the placeholder (default --bk-text-faint).
 * @cssprop --bk-input-inline-error-color - Error text colour (default --bk-danger-text).
 * @fires save - The user confirmed a changed value; `event.detail` is `{ value, done }`.
 * @fires cancel - The field closed without saving (does not bubble, so dialogs around it stay open).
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
    :host { display: inline-flex; align-items: center; gap: var(--bk-input-inline-gap, var(--bk-space-1)); min-width: 0; max-width: 100%; vertical-align: middle; }
    :host([editing]) { display: flex; }
    :host([size="sm"]) .text { font-size: var(--bk-type-small); }
    :host([size="lg"]) .text { font-size: var(--bk-type-lead); }
    .text { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .text.empty { color: var(--bk-input-inline-placeholder-color, var(--bk-text-faint)); }
    /* The pencil is a control, often taller than the line of text it sits on (a title, a tab): it reaches over the
       line by the same amount above and below instead of making the line taller, so the text stays where it is. */
    .pencil {
      display: inline-flex; opacity: 0; transition: opacity var(--bk-duration-fast);
      --_ctl: var(--bk-control-md);
      margin-block: min(0px, calc((1lh - var(--_ctl)) / 2));
    }
    :host([size="sm"]) .pencil { --_ctl: var(--bk-control-sm); }
    :host([size="lg"]) .pencil { --_ctl: var(--bk-control-lg); }
    :host(:focus-within) .pencil, .pencil[open] { opacity: 1; }
    @media (hover: hover) { :host(:hover) .pencil { opacity: 1; } }
    @media (hover: none) { .pencil { opacity: 1; } }
    .edit { display: grid; gap: var(--bk-space-1); flex: 1; min-width: 0; }
    .field { display: flex; align-items: center; gap: var(--bk-input-inline-gap, var(--bk-space-1)); min-width: 0; }
    bk-input-text { flex: 1; min-width: 0; }
    bk-input-text::part(error) { color: var(--bk-input-inline-error-color, var(--bk-danger-text)); }
    @media (forced-colors: active) { .pencil { opacity: 1; } }
  `];

  private get controlSize() {
    return this.size === "sm" || this.size === "lg" ? this.size : "md";
  }

  private get input() {
    return this.renderRoot?.querySelector<BkInputText>("bk-input-text") ?? null;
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
    if (this.editing) {
      const input = this.input;
      await input?.updateComplete;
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
        this.updateComplete.then(() => this.input?.updateComplete).then(() => this.input?.focus());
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

  render() {
    if (!this.editing) {
      const empty = !this.value;
      return html`<span class="text ${empty ? "empty" : ""}" part="text" title=${this.value || nothing}>${this.value || this.placeholder}</span>${this.renderPencil()}`;
    }
    const size = this.controlSize;
    const locale = this.i18n.locale;
    return html`<div class="edit">
      <div class="field" @keydown=${{ handleEvent: (e: KeyboardEvent) => this.onKeydown(e), capture: true }}>
        <bk-input-text part="input" .value=${this.value} placeholder=${this.placeholder || nothing} aria-label=${this.label || this.i18n.t("edit")}
          size=${size} ?required=${this.required} ?disabled=${this.busy} error=${this.error}></bk-input-text>
        <bk-button variant="ghost" part="save-button" icon="check" size=${size} label=${shortcutHint(this.i18n.t("save"), "Enter", { locale })}
          ?loading=${this.busy} @click=${() => this.save()}></bk-button>
        <bk-button variant="ghost" part="cancel-button" icon="close" size=${size} label=${shortcutHint(this.i18n.t("cancel"), "Escape", { locale })}
          ?disabled=${this.busy} @click=${() => this.cancel()}></bk-button>
      </div>
      <div class="sr-only" role="alert">${this.error}</div>
    </div>`;
  }
}

define("bk-input-inline", BkInputInline);

declare global {
  interface HTMLElementTagNameMap { "bk-input-inline": BkInputInline; }
}
