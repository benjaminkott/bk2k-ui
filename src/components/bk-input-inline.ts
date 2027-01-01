import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { styleMap } from "../internal/style-map.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { emitDetail, emitLifecycle } from "../internal/events.js";
import { base, srOnly } from "../internal/styles.js";
import { shortcutHint } from "../shortcuts.js";
import type { BkButton } from "./bk-button.js";
import "./bk-button.js";
import { lightDom } from "../internal/server.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/check.js";
import "../icons/set/close.js";
import "../icons/set/edit.js";
import "../icons/set/save.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-input-inline.js";
import "#bk/i18n/parts/de/components/bk-input-inline.js";
// end of texts

export interface InputInlineSaveDetail {
  /** The new, trimmed value. */
  value: string;
  /**
   * Confirms the save: `done()` closes the field and accepts the value, `done(message)` keeps the
   * field open and shows the message. Call `event.preventDefault()` to confirm later (async);
   * without it the field accepts the value at once.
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
 * text editable in place. `--bk-input-inline-edit-opacity: 1` shows it always. A click on the text does the same. The field receives the focus when it opens.
 * The pencil is in the row after the text, also while it is hidden. So the element is never narrower than the text
 * and its pencil: a container that is as wide as its content (a heading in a page header) does not cut the text. Content
 * after the element does not move when the pencil shows. A text that fills the line gets shorter, and the pencil stays inside the line.
 * A field rendered open from the start (`editing` in the markup) waits for the user. On hover the text shows a tint where
 * the frame of the open field is. The check button replaces the pencil.
 * Enter, the check, Tab out of the element and a click outside save, as in a cell of a spreadsheet. Only Esc and the
 * cancel button of an `edit` control cancel. Esc never reaches a surrounding dialog. After Enter, the check or Esc, the
 * focus returns to the pencil. The first Tab reaches the check. The next Tab saves and moves the focus on.
 *
 * Editing does not change the look of the line. The field uses the font, weight, colour and line
 * height of the text. The text stays where it is, and the field is as wide as its text. The frame
 * of the field and the buttons extend over the line around it, so the line does not get taller and
 * the text does not move. The check is where the pencil was. An error shows under the field, over the
 * content below it. Use it for a title or a name on its own: in running text the frame extends
 * over the space to the word before it.
 *
 * Saving fires `save` with `{ value, done }`. For a server round trip call `preventDefault()`,
 * then `done()` on success or `done("Name already taken")` to keep the field open with that
 * error (shown under the field and announced as an alert); the field is busy until then. Without `preventDefault()` the field
 * accepts the new value right away. An unchanged value closes the field like cancel. An empty value also fires `save`
 * (without `required`), so the app can put a default name in its place. An error keeps the field open and takes the focus
 * back, also after Tab or a click outside.
 *
 * **Any field.** Put a form control in the `edit` slot to edit more than text: a select, a date, a text area, a
 * combobox. Put the read view in the `display` slot (a badge, a formatted date, a link); without it the view shows
 * `value` as text.
 *
 * ```html
 * <bk-input-inline label="Due date" value="2026-12-01">
 *   <bk-input-date slot="edit" label="Due date"></bk-input-date>
 * </bk-input-inline>
 * ```
 *
 * `value` stays the saved value as a string. The control opens with it, `save` reads the `value` of the control,
 * cancel puts the saved value back into it. The control checks its own validity (`reportValidity()`) before
 * `save` fires; `done(message)` shows a message under it as it does for text. Enter saves in a one-line
 * text control, Ctrl+Enter (⌘+Enter on a Mac) in a multiline field, and Esc cancels (a control that handles Esc itself, such as an open select list, receives it first).
 * A cancel button next to the check lets a pointer user cancel. Give the control its own `label`
 * (it is not shown as a label row inside the edit view, so use `aria-label`) and, if it has one, remove
 * its hint. The control stays in the form: it submits the saved value while closed.
 *
 * @slot display - The read view. Default: the value as text. A click on it opens the field (not on a link or a button inside it).
 * @slot edit - The form control to edit with. Default: a text field.
 * @csspart display - The wrapper of the `display` slot.
 * @csspart cancel-button - The cancel button next to the check, with an `edit` control.
 * @csspart text - The displayed text.
 * @csspart edit-button - The pencil button.
 * @csspart input - The `<input>` while editing.
 * @csspart save-button - The check button, in the place of the pencil.
 * @csspart error - The error under the field.
 * @cssprop --bk-input-inline-gap - Space between text, field and buttons (default --bk-space-1).
 * @cssprop --bk-input-inline-pad-inline - How far the frame of the field extends beside the text (default --bk-space-1-5).
 * @cssprop --bk-input-inline-pad-block - How far it extends above and below the text (default --bk-space-1).
 * @cssprop --bk-input-inline-hover-bg - Tint of the text on hover, where the field opens (default --bk-hover).
 * @cssprop --bk-input-inline-edit-opacity - Opacity of the pencil at rest, while it has no hover and no focus (default 0: hidden; 1: always visible).
 * @cssprop --bk-input-inline-placeholder-color - Text colour of the placeholder (default --bk-text-faint).
 * @cssprop --bk-input-inline-error-color - Error text colour (default --bk-danger-text).
 * @cssprop --bk-input-inline-error-bg - Background of the error under the field (default --bk-layer-overlay-bg).
 * @cssprop --bk-input-inline-error-shadow - Shadow of the error under the field (default --bk-layer-overlay-shadow).
 * @fires {CustomEvent<InputInlineSaveDetail>} save - The user confirms a changed value; `event.detail` is `{ value, done }`.
 * @fires {Event} cancel - The field closes without saving: Esc, the cancel button or an unchanged value (does not bubble, so dialogs around it stay open).
 *
 * @tag bk-input-inline
 * @keyboard Enter, Space - On the edit button: open the field.
 * @keyboard Enter - In the field: save. A multiline field and a list in the `edit` slot keep their own Enter.
 * @keyboard Ctrl+Enter, ⌘+Enter - In a multiline field: save.
 * @keyboard Tab, Shift+Tab - Out of the element: save and move the focus on. Inside it, Tab reaches the check first.
 * @keyboard Escape - Cancel and show the old value. A dialog around the field stays open.
 * @a11y The read view is text with an edit button that names what it edits. The open field receives the focus and names the Escape key in its description. After save or cancel the focus returns to the edit button. An error is an alert.
 */
export class BkInputInline extends BkElement {
  static properties = {
    value: {},
    label: {},
    placeholder: {},
    size: { reflect: true, useDefault: true },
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
  /** An empty value cannot be saved. */
  declare required: boolean;
  /** Accessible name of the pencil (default: i18n `editItem` with `label`, else `edit`). */
  declare editLabel: string;
  /** Whether the field is open. Set it to open or close the field. */
  declare editing: boolean;
  private declare busy: boolean;
  private declare error: string;

  private i18n = new LocalizeController(this);
  private internals = this.attachInternals();
  private restoreFocus = false;
  private customDisplay = false;
  private customEdit = false;
  private adopted = false;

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
    this.addEventListener("focusout", this.onFocusOut);
  }

  static styles = [base, srOnly, css`
    :host {
      display: inline-flex; align-items: center; gap: var(--bk-input-inline-gap, var(--bk-space-1)); min-width: 0; max-width: 100%; vertical-align: middle;
      --_bk-inline-px: var(--bk-input-inline-pad-inline, var(--bk-space-1-5));
      --_bk-inline-py: var(--bk-input-inline-pad-block, var(--bk-space-1));
      --_bk-inline-bw: var(--bk-field-border-width, var(--bk-border-width));
      --_bk-input-inline-ctl: var(--bk-control-md);
      --_bk-input-inline-pencil-gap: max(var(--bk-input-inline-gap, var(--bk-space-1)), calc(var(--_bk-inline-px) + var(--_bk-inline-bw)));
    }
    :host([size="sm"]) { --_bk-input-inline-ctl: var(--bk-control-sm); }
    :host([size="lg"]) { --_bk-input-inline-ctl: var(--bk-control-lg); }
    :host([size="sm"]) :is(.text, input) { font-size: var(--bk-type-small); }
    :host([size="lg"]) :is(.text, input) { font-size: var(--bk-type-lead); }
    /* One line, as tall in both: with line-height normal an input and a span measure their line differently. */
    .text, input { box-sizing: content-box; block-size: 1lh; }
    .text { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; transition: box-shadow var(--bk-duration-fast); }
    .text.empty { color: var(--bk-input-inline-placeholder-color, var(--bk-text-faint)); }
    /* A click on the text opens the field too (the pencil is the way for the keyboard). */
    :host(:not([disabled-reason])) .text { cursor: text; }
    /* Hover tints the text where the frame of the field opens. A shadow paints it: it takes no room and catches no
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
      margin-block: min(0px, calc((1lh - var(--_bk-input-inline-ctl)) / 2));
    }
    .pencil { opacity: var(--bk-input-inline-edit-opacity, 0); transition: opacity var(--bk-duration-fast); }
    /* The pencil reaches over the line: its focus ring goes inside it, so it does not touch the text around. */
    .pencil bk-button { --bk-button-focus-offset: var(--bk-focus-offset-inset); }
    :host(:focus-within) .pencil, :host([editing]) .pencil { opacity: 1; }
    @media (hover: hover) { :host(:hover) .pencil { opacity: 1; } }
    @media (hover: none) { .pencil { opacity: 1; } }

    /* A field of several lines has no width of its own when it is empty: it takes the line. */
    :host(:state(multiline)) { inline-size: 100%; }
    .edit { position: relative; display: inline-flex; min-width: 0; }
    .display { display: inline-flex; align-items: center; min-width: 0; cursor: text; }
    :host([disabled-reason]) .display { cursor: default; }
    .edit.slotted { display: block; flex: 1; }
    .edit.slotted .control { display: block; }
    .edit.slotted .error { inset-block-start: calc(100% + var(--bk-space-1)); inset-inline-start: 0; }
    .cancel-button { display: inline-flex; }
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
      color: var(--bk-input-inline-error-color, var(--bk-danger-text)); font-size: var(--bk-type-small); font-weight: var(--bk-weight-regular); line-height: var(--bk-line-height-tight);
      white-space: nowrap; text-transform: none; letter-spacing: normal;
    }
    /* Where the pencil shows only on hover and focus, it keeps its room in the row after the text, also while it is
       hidden: the intrinsic width of the element includes it. A container as wide as its content (a heading in a
       flex row) is then wide enough for the text, and nothing moves when the pencil shows. Its box starts at the end
       of the text, so the pointer keeps the hover on the way to it. Hidden, it catches no pointer. The check of the
       open field stands in the same place. With a slotted editor the check and the cancel button stay in the row. */
    @media (hover: hover) and (forced-colors: none) {
      :is(.text, .display, .edit:not(.slotted)) + .pencil {
        position: relative; z-index: 1; flex: none;
        inline-size: calc(var(--_bk-input-inline-pencil-gap) + var(--_bk-input-inline-ctl));
        margin-inline-start: calc(-1 * var(--bk-input-inline-gap, var(--bk-space-1)));
        padding-inline-start: var(--_bk-input-inline-pencil-gap);
        pointer-events: none;
      }
      :host(:hover) .pencil, :host(:focus-within) .pencil, :host([editing]) .pencil { pointer-events: auto; }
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
    this.syncControl();
    emitLifecycle(this, "cancel");
  }

  private close() {
    this.error = "";
    this.restoreFocus = this.matches(":focus-within");
    this.editing = false;
  }

  /** The slotted form control of the `edit` slot. */
  private get control() {
    return this.querySelector?.<HTMLElement & { value: string; disabled?: boolean; reportValidity?: () => boolean }>(":scope > [slot='edit']");
  }

  /** The slotted control is a field of several lines, where Enter makes a new line. */
  private get multiline() {
    const c = this.control as (HTMLElement & { multiline?: boolean }) | null | undefined;
    return !!c && (c.localName === "textarea" || c.localName === "bk-input-rich" || !!c.multiline || c.hasAttribute("multiline"));
  }

  /** Puts the saved value into the slotted control. */
  private syncControl() {
    const c = this.control;
    if (c && c.value !== this.value) c.value = this.value;
  }

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("editing") && !this.editing) this.busy = false;
    this.customDisplay = !!lightDom(this)?.querySelector(":scope > [slot='display']");
    this.customEdit = !!this.control;
    if (this.editing && this.customEdit && this.multiline) this.internals.states.add("multiline");
    else this.internals.states.delete("multiline");
    // A control with a value and no `value` on the field: the control's value is the saved one.
    if (!this.adopted && this.customEdit) {
      this.adopted = true;
      const c = this.control;
      if (!this.value && c?.value) this.value = String(c.value);
    }
  }

  protected async updated(changed: PropertyValues) {
    if (!changed.has("editing")) return;
    if (this.editing) document.addEventListener("pointerdown", this.onOutside, true);
    else document.removeEventListener("pointerdown", this.onOutside, true);
    // Rendered open from the start (markup with `editing`): the field takes no focus, so a page does not scroll to it
    // and no other field loses its focus. It takes focus when it opens later: the pencil, the text, edit() or editing.
    if (this.editing && changed.get("editing") !== undefined) {
      if (this.customEdit) {
        this.syncControl();
        this.control?.focus();
      } else {
        const input = this.input;
        input?.focus();
        input?.select();
      }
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
    const control = this.customEdit ? this.control : null;
    if (control && control.reportValidity && !control.reportValidity()) return;
    const value = control ? String(control.value ?? "") : (this.input?.value ?? "").trim();
    if (!control && !value && this.required) {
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
      if (control && "disabled" in control) control.disabled = wasDisabled;
      if (error) {
        this.error = error;
        this.updateComplete.then(() => (control ?? this.input)?.focus());
      } else {
        this.value = value;
        this.close();
      }
    };
    this.error = "";
    const wasDisabled = control && "disabled" in control ? !!control.disabled : false;
    const accepted = emitDetail<InputInlineSaveDetail>(this, "save", { value, done }, true);
    if (settled) return;
    if (accepted) done();
    else {
      this.busy = true;
      if (control && "disabled" in control) control.disabled = true;
    }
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

  /** Enter and Esc in an `edit` control. A one-line text control saves on Enter before it submits a form. A multiline one saves on Ctrl+Enter or ⌘+Enter. Any other control keeps its own Enter and Esc (list picks, open lists) and receives them first. */
  private onControlKey = (e: KeyboardEvent, phase: "capture" | "bubble") => {
    if (e.isComposing) return;
    const target = e.composedPath()[0] as HTMLElement | undefined;
    const field = e.composedPath().find((n) => n instanceof HTMLElement && ["BK-INPUT-TEXT", "BK-INPUT-NUMBER", "INPUT"].includes(n.tagName)) as (HTMLElement & { multiline?: boolean }) | undefined;
    const oneLine = !!field && !field.multiline && target?.tagName !== "TEXTAREA";
    if (e.key === "Enter" && this.multiline) {
      // The field keeps Enter for a new line.
      if (phase !== "capture" || !(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey) return;
      e.preventDefault();
      e.stopPropagation();
      this.save();
    } else if (e.key === "Enter" && (phase === "capture") === oneLine && !e.defaultPrevented && !e.shiftKey && target?.tagName !== "TEXTAREA" && !target?.closest?.("bk-button, button")) {
      e.preventDefault();
      this.save();
    } else if (e.key === "Escape" && phase === "bubble" && !e.defaultPrevented) {
      e.preventDefault();
      e.stopPropagation();
      this.cancel();
    }
  };

  private renderPencil() {
    const name = this.editLabel || (this.label ? this.i18n.t("editItem", { item: this.label }) : this.i18n.t("edit"));
    const button = html`<bk-button variant="ghost" class="pencil-button" part="edit-button" icon="edit" size=${this.controlSize}
      label=${name} disabled-reason=${this.disabledReason || nothing} @click=${() => this.edit()}></bk-button>`;
    // The button says why editing is off (tooltip and description) and stays focusable.
    return html`<span class="pencil">${button}</span>`;
  }

  /** The check, in the place of the pencil: the line keeps its length. */
  private renderSave() {
    const label = shortcutHint(this.i18n.t("save"), this.customEdit && this.multiline ? "Mod+Enter" : "Enter", { locale: this.i18n.locale });
    return html`<span class="pencil" @keydown=${{ handleEvent: (e: KeyboardEvent) => this.onKeydown(e), capture: true }}><bk-button variant="ghost" class="save-button" part="save-button" icon="check" size=${this.controlSize}
      label=${label} ?loading=${this.busy} @click=${() => this.save()}></bk-button></span>`;
  }

  /** A click on the read view opens the field, unless it hits a link or a button of the view. */
  private onDisplayClick = (e: MouseEvent) => {
    if ((e.composedPath() as HTMLElement[]).some((n) => n !== this && n.matches?.("a[href], button, bk-button, input, select"))) return;
    this.edit();
  };

  /** A press outside the element saves; a save in progress stays. */
  private onOutside = (e: PointerEvent) => {
    if (this.busy || e.composedPath().includes(this)) return;
    this.save();
  };

  /**
   * Focus that leaves the element (Tab, Shift+Tab) saves. Focus that moves inside it (the check, the popup of a control)
   * does not. Without a new target (the window loses the focus) the field stays open.
   */
  private onFocusOut = (e: FocusEvent) => {
    if (!this.editing || this.busy) return;
    const next = e.relatedTarget as Node | null;
    if (!next || next === this || this.contains(next) || this.renderRoot?.contains(next)) return;
    this.save();
    // The focus goes on to the next element, not back to the pencil.
    this.restoreFocus = false;
  };

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener("pointerdown", this.onOutside, true);
  }

  render() {
    if (this.editing && this.customEdit) {
      const error = this.error;
      const cancel = this.i18n.t("cancel");
      return html`<span class="edit slotted" @keydown=${{ handleEvent: (e: KeyboardEvent) => this.onControlKey(e, "capture"), capture: true }}>
          <span class="control" @keydown=${(e: KeyboardEvent) => this.onControlKey(e, "bubble")}><slot name="edit"></slot></span>
          ${error ? html`<span class="error" id="error" part="error">${error}</span>` : nothing}
        </span>
        ${this.renderSave()}
        <bk-button variant="ghost" class="cancel-button" part="cancel-button" icon="close" size=${this.controlSize} label=${cancel}
          ?disabled=${this.busy} @click=${() => this.cancel()}></bk-button>
        <span class="sr-only" role="alert">${error}</span>`;
    }
    if (!this.editing) {
      if (this.customDisplay) {
        return html`<span class="display" part="display" @click=${this.onDisplayClick}><slot name="display" @slotchange=${() => this.requestUpdate()}></slot></span>${this.renderPencil()}`;
      }
      const empty = !this.value;
      return html`<span class="text ${empty ? "empty" : ""}" part="text" title=${this.value || nothing} @click=${() => this.edit()}>${this.value || this.placeholder}</span>${this.renderPencil()}`;
    }
    const error = this.error;
    return html`<span class="edit" @keydown=${{ handleEvent: (e: KeyboardEvent) => this.onKeydown(e), capture: true }}>
        <input part="input" .value=${this.value} placeholder=${this.placeholder || nothing} aria-label=${this.label || this.i18n.t("edit")}
          aria-description=${shortcutHint(this.i18n.t("cancel"), "Escape", { locale: this.i18n.locale })}
          ?required=${this.required} ?disabled=${this.busy} aria-invalid=${error ? "true" : nothing} aria-describedby=${error ? "error" : nothing}
          style=${styleMap({ "--_bk-inline-len": String(Math.max(this.value.length, this.placeholder.length, 4) + 1) })}>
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
