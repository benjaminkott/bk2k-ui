import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { deepActiveElement, setTriggerAria, sheetActive } from "../internal/anchor.js";
import { firstFocusTarget, hasAutofocus, pendingElements } from "../internal/first-focus.js";
import type { SheetMode } from "../internal/popover-base.js";
import { commandOf, installCommandFallback } from "../internal/command.js";
import { BackdropPress } from "../internal/backdrop.js";
import { emitLifecycle } from "../internal/events.js";
import { lockScroll, unlockScroll } from "../internal/scroll-lock.js";
import { trackModal } from "../internal/announcer.js";
import { SlotController } from "../internal/slots.js";
import { StateController } from "../internal/state.js";
import { base, footerRegion, headingType } from "../internal/styles.js";
import { levelScope } from "../internal/scope.js";
import "./bk-button.js";
import { unwatchSize, watchSize } from "../internal/layout.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/close.js";
import "../icons/set/description.js";
import "../icons/set/drag-indicator.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-dialog.js";
import "#bk/i18n/parts/de/components/bk-dialog.js";
import "#bk/i18n/parts/load/components/bk-dialog.js";
// end of texts

/** Position and size of a floating dialog, in px (`persist-key` saves them). */
export interface FloatingState {
  x: number;
  y: number;
  width?: number;
  height?: number;
}

installCommandFallback();

export type { SheetMode } from "../internal/popover-base.js";

export interface DialogCloseDetail {
  /** The `value` of the element that closed the dialog. It is "" for Esc, the backdrop and the close button. */
  returnValue: string;
}

/**
 * A modal dialog on the native `<dialog>` (top layer, focus trap, Esc, inert background).
 *
 * Open it with the `open` attribute or `show()`. Close it with `close(value)`. Any element inside
 * with a `data-close` attribute closes the dialog when the user clicks it. The `value` attribute of the element is
 * the return value. That keeps footers declarative:
 * Nested dialogs and drawers handle their own close actions. Modals also stack as siblings in
 * the native top layer: dismissing the current modal leaves the previous modal open and restores focus.
 *
 * ```html
 * <bk-dialog heading="Delete project?" open>
 *   <p>This cannot be undone.</p>
 *   <bk-button slot="footer" data-close value="cancel">Cancel</bk-button>
 *   <bk-button slot="footer" data-close value="delete" variant="solid" tone="danger">Delete</bk-button>
 * </bk-dialog>
 * ```
 *
 * A dialog that needs an answer (a destructive confirmation, an error that blocks) uses `alert`. The
 * native dialog gets `role="alertdialog"` and the body is its description. The first
 * focus is on the least destructive action: the `[autofocus]` element, else the button with
 * `value="cancel"`, else the first `data-close` button. A click on the backdrop does not close it.
 * Esc and the close button still close it. Add `dismissible="false"` to disable them too.
 * A dialog with answers of the user (a wizard, a long form) sets `closedby="closerequest"`, as on the native `<dialog>`: a click
 * beside it does not close it, and Esc and the close button do.
 * The dialog also accepts `role="alert"`. It reads `role` once, removes it from the host and sets `alert`, so the host
 * itself does not announce as an alert. Use `alert` in server HTML: the dialog then changes no attribute.
 *
 * A `<form method="dialog">` in the content closes the dialog on submit, like in a native `<dialog>`. The `value`
 * of the submit button is the return value.
 *
 * Esc closes the dialog. The dialog calls `preventDefault()` on that `keydown`, so the Esc handler of an app can
 * check `defaultPrevented`.
 *
 * An open tooltip takes the first Esc (WCAG 1.4.13). The built-in tooltip of `bk-button` does not show in a dialog, so one
 * Esc closes the dialog. A `bk-tooltip` of the app in the dialog takes the first Esc, and the second Esc closes the dialog.
 *
 * **First focus.** When the dialog opens, the focus goes to the element with `autofocus` in the content, else to the first
 * enabled and visible form field, else to the dialog itself. `autofocus` on the `bk-dialog` puts the focus on the dialog
 * itself, as on the native `<dialog>`: no field takes it, also not a field with `autofocus`. Use it for content with
 * its own keyboard shortcuts (a viewer). It is the native attribute, and the property `autofocus` sets it too.
 *
 * The app can also set the focus itself in `open`. That focus stays, as on the native element. The dialog sets its own
 * first focus before it fires `open`. In a dialog that is built with `open` in its markup, the content renders after the
 * dialog. So `open` waits until the content rendered, and `await updateComplete` includes `open`.
 *
 * For a one-line yes/no question, use `confirmDialog()` from the same module.
 *
 * The dialog is behaviour plus a little chrome. Content components (a `<bk-command-menu>`, a
 * `<bk-image-viewer>`, a form) render inline and know nothing about modality. Put them in a dialog
 * to make them modal. With `bare`, the header, footer and padding are not there and the slotted content
 * fills the modal surface (palettes, viewers, custom frames). The behaviour stays the same.
 *
 * Lifecycle events do not bubble, like the native `<dialog>`. Listen on the element itself.
 *
 * **Without script.** The element handles invoker commands. `<button commandfor="d1" command="show-modal">`
 * opens it. `command="close"` closes it (the `value` of the button is the return value). `command="request-close"`
 * asks it to close like Esc does (a cancelable `cancel` first). `--show`, `--hide` and `--toggle` also work.
 * The button gets `aria-haspopup` and `aria-expanded` (`setTriggerAria()`). Browsers without
 * the Invoker Commands API use a small click fallback.
 *
 * **`floating`** makes a window that floats above the page and does not block it. It is non-modal: the page stays
 * usable and in the focus order, with no scrim and no scroll lock. The window shows in the overlay layer, at the bottom end of the viewport.
 * The header moves the window. The user drags it with a pointer, or uses the move button in the header. The button moves the
 * window with the arrow keys (Shift moves in larger steps). As the single-pointer alternative to dragging,
 * a click on the button followed by a click on the page puts the window there (Esc cancels). `resizable` adds a handle at the
 * corner that works the same way: drag, arrow keys, or click and then click the new corner. The window
 * stays inside the viewport. Esc closes it when the focus is inside. The focus returns to the element that had it before.
 * With `persist-key`, the dialog saves position and size in the app state (entry `dialog:<persist-key>`).
 *
 * i18n keys: `moveWindow`, `resizeWindow` (names of the two handles); `move-label` and `resize-label` override them.
 *
 * **Bottom sheet.** Below the width `--bk-sheet-below` (default 40rem), the dialog is a bottom sheet, as `bk-popover` is.
 * It fills the width, sits on the bottom edge, has round corners only at the top and rises from the bottom. The body
 * scrolls, and the header and the footer stay visible. The sheet stays clear of the safe area and the on-screen
 * keyboard. `sheet="never"` keeps the centred dialog. `sheet="always"` makes it a sheet on every width. The dialog reads
 * the width when it opens and when the window changes its size. A `floating` dialog and `size="full"` are a sheet only
 * with `sheet="always"` (`floating` never).
 *
 * **Layers.** A modal dialog is one level above the page base, also in a layered container: the backdrop hides the
 * page. The dialog has the colour of a card on the page (`--bk-layer-modal-bg`): white in the light theme, one step
 * lighter than the page in the dark theme. Its content steps up one level from the dialog: a card in the dialog is one
 * step lighter than the dialog in the dark theme. A `floating` dialog has no backdrop. It is on the overlay layer, and
 * its content steps up from it (the level of the page plus 2). `--bk-dialog-bg` changes only the colour of the dialog,
 * not the level of the content. With another colour, set `--bk-dialog-content-level` to the level of that colour (for
 * example 0 for the colour of the page).
 *
 * In a dialog with a height (`size="full"` or `--bk-dialog-height`), the body takes the height that the header and the footer
 * leave. Content with `block-size: 100%` fills it, for example `<bk-model-viewer fill>`. Taller content scrolls in the body.
 *
 * @slot - Body content.
 * @slot header - Custom header content. It replaces `heading` and `description`.
 * @slot start - Leading content of the header, before the heading, for example a `<bk-icon-tile>` that shows what the dialog is about.
 * @slot footer - Actions at the end. Native block content (`div`, `p`, `section`, `nav`, lists) and block layouts (`bk-stack`, `bk-lines`, `bk-grid`, `bk-bar`, `bk-composer`) fills the
 *   row. For something at the start and actions at the end, use `<bk-bar slot="footer">`.
 * @csspart dialog - The native `<dialog>`.
 * @csspart header - The header row.
 * @csspart heading - The heading.
 * @csspart description - The description under the heading.
 * @csspart close - The close button.
 * @csspart move - The move button of a `floating` dialog.
 * @csspart resize - The resize handle of a floating dialog with `resizable`.
 * @csspart body - The body wrapper element.
 * @csspart footer - The footer row.
 * @cssprop --bk-dialog-width - Width (default from `size`: --bk-dialog-width-sm|md|lg).
 * @cssprop --bk-dialog-height - Height (default fit-content; `size="full"` fills the viewport; a `bare` dialog that contains a viewer sets it).
 * @cssprop --bk-dialog-max-width - Maximum width (default the viewport minus --bk-space-4 on each side).
 * @cssprop --bk-dialog-max-height - Maximum height (default the viewport minus --bk-space-8 on each side).
 * @cssprop --bk-dialog-margin - Position in the viewport (default auto = centred).
 * @cssprop --bk-dialog-backdrop-filter - Filter of the page behind (default none, for example var(--bk-blur-scrim)).
 * @cssprop --bk-dialog-bg - Background (default --bk-layer-modal-bg).
 * @cssprop --bk-dialog-content-level - Level of the content (`--bk-level`; default 1, with `floating` the level of the page plus 2).
 * @cssprop --bk-dialog-fg - Text colour (default --bk-text).
 * @cssprop --bk-dialog-radius - Corner radius (default --bk-radius-xl).
 * @cssprop --bk-dialog-shadow - Shadow (default --bk-layer-modal-shadow).
 * @cssprop --bk-dialog-border - Border (default 1px solid --bk-layer-modal-border).
 * @cssprop --bk-dialog-padding - Inner padding (default --bk-space-6).
 * @cssprop --bk-dialog-gap - Space between header, body and footer (default --bk-space-4).
 * @cssprop --bk-dialog-backdrop - Backdrop colour (default --bk-scrim).
 * @cssprop --bk-dialog-floating-shadow - Shadow of a `floating` dialog (default --bk-layer-overlay-shadow).
 * @cssprop --bk-dialog-floating-min-width - Minimum width of a floating dialog (default --bk-popup-width-sm).
 * @cssprop --bk-dialog-floating-offset - Distance from the viewport edge when the dialog opens (default --bk-space-4).
 * @cssprop --bk-dialog-heading-size - Heading size (default --bk-type-h3).
 * @cssprop --bk-dialog-sheet-radius - Radius of the top corners of the bottom sheet (default --bk-dialog-radius, that is --bk-radius-xl).
 * @cssprop --bk-dialog-sheet-max-height - Maximum height of the bottom sheet (default 90% of the viewport, less the top safe area).
 * @fires {CustomEvent<DialogCloseDetail>} close - Fires after the dialog closes. `event.detail.returnValue` says how. The CustomEvent does not bubble.
 * @fires {Event} cancel - Fires before the dialog closes by Esc, the backdrop, the close button or a `data-close` button with `value="cancel"`. Cancel it to keep the dialog open. Does not bubble.
 * @fires {Event} open - Fires after the dialog opens and its content rendered. A `focus()` call in this event stays. Does not bubble.
 *
 * @keyboard Escape - Close the dialog (fires a cancelable `cancel`; not with `dismissible="false"`).
 * @keyboard Tab, Shift + Tab - Move the focus inside the dialog. It does not leave the dialog (not with `floating`).
 * @keyboard Arrow keys - On the move button or the resize handle of a floating dialog: move or resize it (Shift: larger steps).
 * @a11y A native modal `<dialog>` in the top layer: the page behind is inert. It gets its name from `heading`. The first focus is on the dialog itself with `autofocus` on it, else on the `[autofocus]` element, else on the first enabled and visible form field (native or form-associated, also in the open shadow root of a component in the content). An alert dialog (`alert`) is an `alertdialog` and focuses the least destructive action. When the dialog closes, the focus returns to the element that opened it.
 * @tag bk-dialog
 */
export class BkDialog extends BkElement {
  static properties = {
    open: { type: Boolean, reflect: true },
    heading: {},
    level: { type: Number },
    description: {},
    bare: { type: Boolean, reflect: true },
    size: { reflect: true, useDefault: true },
    dismissible: { type: Boolean },
    closedby: {},
    alert: { type: Boolean, reflect: true },
    closeLabel: { attribute: "close-label" },
    floating: { type: Boolean, reflect: true },
    resizable: { type: Boolean, reflect: true },
    persistKey: { attribute: "persist-key" },
    moveLabel: { attribute: "move-label" },
    resizeLabel: { attribute: "resize-label" },
    sheet: { reflect: true, useDefault: true },
    placing: { state: true },
  };

  /** Whether the dialog is open. It opens and closes the dialog. `show()` and `close()` do the same. */
  declare open: boolean;
  /** Title of the dialog. It names the dialog for assistive technology. */
  declare heading: string;
  /** Heading level for the document outline (default 2). */
  declare level: 1 | 2 | 3 | 4 | 5 | 6;
  /** No header, footer or padding. The slotted content fills the modal surface. `heading` still names the dialog (it does not show). */
  declare bare: boolean;
  /** Second line under the heading. */
  declare description: string;
  /** `sm` (400px), `md` (560px, default), `lg` (800px), `full` (fills the viewport except a margin). */
  declare size: "sm" | "md" | "lg" | "full";
  /** Esc, a click on the backdrop and the close button dismiss the dialog (default true). Set `dismissible="false"` or the property to false for choices that the user must make. */
  declare dismissible: boolean;
  /**
   * What dismisses the dialog, as on the native `<dialog>`: `any` (default) is Esc, the backdrop and the close button;
   * `closerequest` is all of them except the backdrop, for a dialog with answers that a click beside it must not lose.
   * Without effect with `dismissible="false"`, where nothing dismisses it.
   */
  declare closedby: "any" | "closerequest";
  /** Alert dialog: `role="alertdialog"`, the first focus is on the least destructive action, no light dismiss. `role="alert"` on the element sets it too. */
  declare alert: boolean;
  /** Accessible name of the close button (default: i18n `close`). */
  declare closeLabel: string;
  /** A window that floats above the page: non-modal, and the header moves it. See above. */
  declare floating: boolean;
  /** With `floating`: a handle at the corner resizes the window. */
  declare resizable: boolean;
  /** With `floating`: saves position and size in the app state (entry `dialog:<persist-key>`). */
  declare persistKey: string | undefined;
  /** Accessible name of the move button (default: i18n `moveWindow`). */
  declare moveLabel: string | undefined;
  /** Accessible name of the resize handle (default: i18n `resizeWindow`). */
  declare resizeLabel: string | undefined;
  /** On a narrow screen: `auto` (default) a bottom sheet below `--bk-sheet-below`, `never` the centred dialog, `always` a sheet. */
  declare sheet: SheetMode;
  /** The handle that waits for a click on the page: the single-pointer way to move or resize. */
  protected declare placing: "move" | "resize" | null;

  /** Return value of the last close. */
  returnValue = "";

  constructor() {
    super();
    this.open = false;
    this.heading = "";
    this.level = 2;
    this.bare = false;
    this.description = "";
    this.size = "md";
    this.dismissible = true;
    this.closedby = "any";
    this.alert = false;
    this.closeLabel = "";
    this.floating = false;
    this.resizable = false;
    this.placing = null;
    this.sheet = "auto";
    this.addEventListener("command", (e) => this.onCommand(e));
    this.addEventListener("submit", (e) => this.onSubmit(e as SubmitEvent));
    this.addEventListener("click", (e) => {
      if (e.defaultPrevented || !this.ownsEvent(e)) return;
      const trigger = (e.composedPath() as Element[]).find((n) => n instanceof Element && n.hasAttribute?.("data-close"));
      if (!trigger) return;
      const value = trigger.getAttribute("value") ?? "";
      // A cancel button asks like Esc does: a guard (`bk-form-guard`) can keep the dialog open.
      if (value === "cancel" && !emitLifecycle(this, "cancel", true)) return;
      this.close(value);
    });
  }

  static get observedAttributes() {
    return [...super.observedAttributes, "role"];
  }

  attributeChangedCallback(name: string, old: string | null, value: string | null) {
    // role="alert" sets `alert` and leaves the host: a role on the host would announce the whole dialog as a live region.
    if (name === "role") {
      if (value === "alert" || value === "alertdialog") {
        this.alert = true;
        this.removeAttribute("role");
      }
      return;
    }
    // dismissible="false" in markup means false.
    if (name === "dismissible") {
      this.dismissible = value !== "false" && value !== null;
      return;
    }
    super.attributeChangedCallback(name, old, value);
  }

  static styles = [base, footerRegion, levelScope("dialog, .header, .body, .footer"), css`
    :host { display: contents; }
    /*
     * A modal dialog starts again above the base: the backdrop separates it from the page, so the dialog derives the
     * tokens of level 0 (levelScope) and has the colour of a raised surface. Its content is one level up, on the colour
     * of the dialog. A floating dialog stays on the page level; its content steps up 2 levels (the overlay layer).
     */
    .header, .body, .footer {
      --bk-level: var(--bk-dialog-content-level, var(--_bk-dialog-level));
      --bk-ground: var(--bk-dialog-bg, var(--bk-bg));
    }
    dialog {
      --bk-level: 0;
      --_bk-dialog-level: 1;
      --_bk-dialog-w: var(--bk-dialog-width, var(--bk-dialog-width-md));
      --_bk-dialog-pad: var(--bk-dialog-padding, var(--bk-space-6));
      --_bk-dialog-gap: var(--bk-dialog-gap, var(--bk-space-4));
      --_bk-dialog-clear: min(calc(var(--_bk-dialog-gap) / 2), var(--bk-space-2));
      width: min(var(--_bk-dialog-w), var(--bk-dialog-max-width, calc(100% - 2 * var(--bk-space-4))));
      max-width: none; /* the width above is capped already; the UA cap of a modal dialog (100% - 2em - 6px) would cut it */
      max-height: var(--bk-dialog-max-height, calc(100dvh - 2 * var(--bk-space-8)));
      padding: 0; margin: var(--bk-dialog-margin, auto); display: none; flex-direction: column; overflow: hidden;
      height: var(--bk-dialog-height, fit-content);
      background: var(--bk-dialog-bg, var(--bk-layer-modal-bg)); color: var(--bk-dialog-fg, var(--bk-text));
      --bk-ground: var(--bk-dialog-bg, var(--bk-layer-modal-bg)); --bk-ground-tint: transparent;
      border: var(--bk-dialog-border, var(--bk-border-width) solid var(--bk-layer-modal-border)); border-radius: var(--bk-dialog-radius, var(--bk-radius-xl));
      box-shadow: var(--bk-dialog-shadow, var(--bk-layer-modal-shadow)); font-family: var(--bk-font);
      opacity: 0; translate: 0 var(--bk-space-2); scale: 0.98;
      transition: opacity var(--bk-duration) var(--bk-ease), translate var(--bk-duration) var(--bk-ease), scale var(--bk-duration) var(--bk-ease),
        overlay var(--bk-duration) allow-discrete, display var(--bk-duration) allow-discrete;
    }
    :host([size="sm"]) dialog { --_bk-dialog-w: var(--bk-dialog-width, var(--bk-dialog-width-sm)); }
    :host([size="lg"]) dialog { --_bk-dialog-w: var(--bk-dialog-width, var(--bk-dialog-width-lg)); }
    /* Full: a margin all round, never less than the safe area of the device. */
    :host([size="full"]) dialog {
      --_bk-dialog-full-x: max(var(--bk-space-6), var(--bk-safe-start), var(--bk-safe-end));
      --_bk-dialog-full-y: max(var(--bk-space-6), var(--bk-safe-top), var(--bk-safe-bottom), var(--bk-window-controls-start), var(--bk-window-controls-end));
      width: calc(100% - 2 * var(--_bk-dialog-full-x)); height: calc(100dvh - 2 * var(--_bk-dialog-full-y)); max-height: none;
    }
    dialog[open] { display: flex; opacity: 1; translate: 0 0; scale: 1; }
    dialog:focus { outline: none; } /* it only takes focus as a fallback target; no UA ring around the whole dialog */
    @starting-style { dialog[open] { opacity: 0; translate: 0 var(--bk-space-2); scale: 0.98; } }
    dialog::backdrop {
      background: var(--bk-dialog-backdrop, var(--bk-scrim)); backdrop-filter: var(--bk-dialog-backdrop-filter, none); opacity: 0;
      transition: opacity var(--bk-duration), overlay var(--bk-duration) allow-discrete, display var(--bk-duration) allow-discrete;
    }
    dialog[open]::backdrop { opacity: 1; }
    @starting-style { dialog[open]::backdrop { opacity: 0; } }

    /* The bottom sheet: the full width on the bottom edge, round corners at the top only. It rises from the bottom
       (with reduced motion every duration is 0). The body scrolls; the header and the footer stay. */
    dialog[data-sheet] {
      --_bk-dialog-sheet-r: var(--bk-dialog-sheet-radius, var(--bk-dialog-radius, var(--bk-radius-xl)));
      inset: 0 0 var(--bk-keyboard-inset, 0px); margin: auto 0 0; width: 100%; max-width: none;
      max-height: min(var(--bk-dialog-sheet-max-height, 90dvh), calc(100dvh - var(--bk-keyboard-inset, 0px) - var(--bk-safe-top) - var(--bk-space-4)));
      padding-inline: var(--bk-safe-start) var(--bk-safe-end); padding-block-end: var(--bk-safe-bottom);
      border-radius: var(--_bk-dialog-sheet-r) var(--_bk-dialog-sheet-r) 0 0; border-block-end-width: 0;
      opacity: 1; scale: 1; translate: 0 100%;
    }
    dialog[data-sheet][open] { translate: 0 0; }
    @starting-style { dialog[data-sheet][open] { opacity: 1; scale: 1; translate: 0 100%; } }
    dialog[data-sheet]:dir(rtl) { padding-inline: var(--bk-safe-end) var(--bk-safe-start); }

    /* floating: a window above the page. Not modal: no backdrop; the overlay layer, not the modal one. */
    :host([floating]) dialog {
      --bk-level: inherit;
      --_bk-dialog-level: calc(var(--bk-level) + 2);
      --_bk-dialog-float: var(--bk-dialog-floating-offset, var(--bk-space-4));
      position: fixed; inset: auto; margin: 0;
      inset-block-end: max(var(--_bk-dialog-float), var(--bk-safe-bottom)); inset-inline-end: max(var(--_bk-dialog-float), var(--bk-safe-end));
      min-width: min(var(--bk-dialog-floating-min-width, var(--bk-popup-width-sm)), 100%);
      max-height: var(--bk-dialog-max-height, calc(100dvh - 2 * var(--_bk-dialog-float)));
      background: var(--bk-dialog-bg, var(--bk-layer-overlay-bg)); --bk-ground: var(--bk-dialog-bg, var(--bk-layer-overlay-bg));
      border: var(--bk-dialog-border, var(--bk-border-width) solid var(--bk-layer-overlay-border));
      box-shadow: var(--bk-dialog-floating-shadow, var(--bk-layer-overlay-shadow));
    }
    /* A window does not slide or scale: its box stays where the pointer and the keys put it. */
    :host([floating]) dialog, :host([floating]) dialog[open] { translate: none; scale: none; z-index: var(--bk-z-dropdown); }
    @starting-style { :host([floating]) dialog[open] { translate: none; scale: none; } }
    :host([floating]) dialog[data-placed] { inset: auto; left: var(--_bk-dialog-fx); top: var(--_bk-dialog-fy); }
    :host([floating]) dialog[data-sized] { width: var(--_bk-dialog-fw); height: var(--_bk-dialog-fh); max-height: none; }
    :host([floating]) .header { cursor: grab; touch-action: none; user-select: none; }
    :host([floating]) .header.dragging { cursor: grabbing; }
    .move { margin-block-start: calc(-1 * var(--bk-space-1-5)); margin-inline-start: calc(-1 * var(--bk-space-2)); }
    .move[aria-pressed="true"], .resize[data-pressed] { background: var(--bk-selected); }
    .resize {
      position: absolute; inset-block-end: 0; inset-inline-end: 0; z-index: 1; inline-size: var(--bk-target-min); block-size: var(--bk-target-min);
      padding: 0; border: 0; background: none; color: var(--bk-text-faint); cursor: nwse-resize; touch-action: none;
      border-end-end-radius: var(--bk-dialog-radius, var(--bk-radius-xl));
    }
    .resize::before { content: ""; position: absolute; inset: auto var(--bk-space-1) var(--bk-space-1) auto; inline-size: var(--bk-space-2); block-size: var(--bk-space-2); border-inline-end: calc(2 * var(--bk-border-width)) solid currentColor; border-block-end: calc(2 * var(--bk-border-width)) solid currentColor; }
    .resize:focus { outline: none; }
    .resize:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    @media (hover: hover) { .resize:hover { color: var(--bk-text-muted); } }
    .header { display: flex; align-items: flex-start; gap: var(--bk-space-3); padding: var(--_bk-dialog-pad); padding-bottom: 0; }
    .titles { flex: 1; min-width: 0; display: grid; gap: var(--bk-space-1); }
    ::slotted([slot="start"]) { flex: none; }
    /*
     * A heading alone: the start visual, the heading's first line and the close button share one middle line; a heading
     * that wraps runs on below it. The first row is as high as the taller of the start visual and that line. CSS can't
     * read the start visual's height: the dialog measures it into --_bk-dialog-start. With a description the titles are the
     * taller part: everything starts at the top.
     */
    .lead, .end { display: contents; }
    .header.single {
      --_bk-dialog-lh: round(up, calc(var(--bk-dialog-heading-size, var(--bk-type-h3)) * var(--bk-leading-heading)), 1px);
      --_bk-dialog-row: max(var(--_bk-dialog-start, 0px), var(--_bk-dialog-lh));
    }
    .header.single .lead, .header.single .end { display: flex; align-items: center; flex: none; block-size: var(--_bk-dialog-row); }
    /* An empty start slot takes no space and no gap: the heading starts on the edge of the body. */
    .header .lead[hidden] { display: none; }
    .header.single .titles { padding-block-start: calc((var(--_bk-dialog-row) - var(--_bk-dialog-lh)) / 2); }
    .header.single .close { margin-block-start: 0; }
    .heading {
      margin: 0; font-size: var(--bk-dialog-heading-size, var(--bk-type-h3)); font-weight: var(--bk-weight-heading, var(--bk-weight-semibold)); ${headingType}
      line-height: var(--bk-line-height-heading); letter-spacing: var(--bk-tracking-heading); text-wrap-style: var(--bk-heading-wrap);
    }
    /* A long word (a file name, a path) breaks and does not run out of the dialog. */
    .heading, .desc { overflow-wrap: anywhere; }
    .desc { margin: 0; text-wrap-style: var(--bk-body-wrap); color: var(--bk-text-muted); font-size: var(--bk-type-body); line-height: var(--bk-line-height-body); }
    .close { margin: calc(-1 * var(--bk-space-1-5)) calc(-1 * var(--bk-space-2)) 0 0; }
    /* The body takes the height that the header and the footer leave. In a dialog with a height (size="full",
       --bk-dialog-height) that height is definite: content with block-size: 100% fills it, taller content scrolls.
       The basis is auto, not 0%: in a box out of the flow that takes the height of its content, WebKit 26.0 resolves 0%
       to 0, and the body has only the height of its padding. */
    .body {
      --_bk-table-container-edge: 0px;
      position: relative; flex: 1 1 auto; min-block-size: 0; overflow: auto; overscroll-behavior: contain; padding: var(--_bk-dialog-gap) var(--_bk-dialog-pad);
      color: var(--bk-text-muted); font-size: var(--bk-type-body); line-height: var(--bk-line-height-body);
    }
    .footer {
      display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--bk-space-cluster);
      padding: calc(var(--_bk-dialog-gap) - var(--_bk-dialog-clear)) var(--_bk-dialog-pad) var(--_bk-dialog-pad);
    }
    /*
     * The space between the body and the footer: the body keeps a part of it (--_bk-dialog-clear), so the shadow of a
     * raised card and a focus ring at the end of the content stay inside the scroll area. The footer keeps the rest: a
     * body that scrolls does not run up to the buttons. The distance from the content to the buttons stays the gap.
     */
    .body.has-footer { padding-block-end: var(--_bk-dialog-clear); }
    .header-empty { padding: 0; }
    :host([bare]) .header, :host([bare]) .footer { display: none; }
    :host([bare]) .body { --_bk-table-container-edge: initial; padding: 0; display: flex; flex-direction: column; color: inherit; overflow: hidden; }
    :host([bare]) ::slotted(:not([slot])) { flex: 1 1 auto; min-height: 0; }
  `];

  private i18n = new LocalizeController(this);

  private get dialog() {
    return this.renderRoot?.querySelector("dialog") ?? null;
  }

  private slots = new SlotController(this);

  /** The start visual's height, for the header's first row (see the styles); it changes with the text size. */
  private readStart = () => {
    const height = this.startEl?.getBoundingClientRect().height ?? 0;
    return () => this.writeStart(height);
  };
  private writeStart(height: number) {
    this.renderRoot.querySelector<HTMLElement>(".header")?.style.setProperty("--_bk-dialog-start", `${height}px`);
  }
  private startEl?: Element;

  /** Watches another start visual. Only this watches: a new observation reports once, so a read that watches again runs in each frame. */
  private watchStart = () => {
    const start = this.isConnected ? this.renderRoot.querySelector<HTMLSlotElement>('slot[name="start"]')?.assignedElements()[0] : undefined;
    if (start === this.startEl) return;
    if (this.startEl) unwatchSize(this.startEl, this.readStart);
    this.startEl = start;
    if (start) watchSize(start, this.readStart);
    else this.writeStart(0);
  };

  connectedCallback() {
    super.connectedCallback();
    // The dialog moved in the document: disconnect stopped the observation.
    if (this.hasUpdated) this.watchStart();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.watchStart();
    unlockScroll(this);
    if (this.dialog) trackModal(this.dialog, false);
    this.stopPlacing();
    window.removeEventListener("resize", this.onViewport);
    window.removeEventListener("resize", this.onSheetViewport);
  }

  /** Opens the dialog: modal, or non-modal with `floating`. */
  show() {
    this.open = true;
  }

  /** Whether it opens non-modal. A drawer is always modal. */
  protected get nonModal() {
    return this.floating;
  }

  /** The button of the last invoker command (`commandfor`), which gets the trigger ARIA. */
  private commandSource: HTMLElement | null = null;
  /** The element that had focus before a non-modal dialog opened. */
  private opener: Element | null = null;

  private onCommand(e: Event) {
    const { command, source } = commandOf(e);
    switch (command) {
      case "show-modal":
      case "--show":
        this.commandSource = source;
        this.show();
        break;
      case "--toggle":
        this.commandSource = source;
        if (this.open) this.close(source?.getAttribute("value") ?? "");
        else this.show();
        break;
      case "close":
      case "--hide":
        this.close(source?.getAttribute("value") ?? "");
        break;
      case "request-close":
        this.dismiss();
        break;
      default:
        return;
    }
    this.syncCommandSource();
  }

  private syncCommandSource() {
    if (this.commandSource) setTriggerAria(this.commandSource, { haspopup: "dialog", expanded: this.open });
  }

  /** Closes the dialog. `returnValue` is in the `close` event. */
  close(returnValue = "") {
    this.returnValue = returnValue;
    this.open = false;
  }

  protected updated(changed: PropertyValues) {
    const d = this.dialog;
    if (!d || !changed.has("open")) return;
    if (this.open && !d.open) {
      if (this.nonModal) {
        this.opener = deepActiveElement();
        d.show();
        // structure-ok: a window with a stored place opens inside the viewport of now.
        this.restoreFloating();
        window.addEventListener("resize", this.onViewport, { passive: true });
      } else {
        this.applySheet();
        window.addEventListener("resize", this.onSheetViewport, { passive: true });
        d.showModal();
        lockScroll(this);
        // Toasts and announcements move into the topmost modal, also when it is in a shadow root.
        trackModal(d, true);
      }
      this.syncCommandSource();
      // A dialog that is built with `open` has content that did not render yet: a focus() of the app in `open` would
      // do nothing there. The dialog waits for the content, then sets its own focus, then fires `open`.
      if (this.contentPending()) this.opening = this.openWhenRendered(d);
      else this.announceOpen();
    } else if (!this.open && changed.get("open") === true) {
      const hadFocus = this.nonModal && d.contains(deepActiveElement());
      if (d.open) d.close();
      unlockScroll(this);
      trackModal(d, false);
      this.stopPlacing();
      window.removeEventListener("resize", this.onViewport);
      window.removeEventListener("resize", this.onSheetViewport);
      if (hadFocus && this.opener instanceof HTMLElement && this.opener.isConnected) this.opener.focus({ preventScroll: true });
      this.opener = null;
      this.syncCommandSource();
      // Like the native <dialog> close: stays on the element. A CustomEvent so the return value travels with it.
      this.dispatchEvent(new CustomEvent<DialogCloseDetail>("close", { detail: { returnValue: this.returnValue } }));
    }
  }

  /** The wait for the content of a dialog that opens before the content rendered. `updateComplete` includes it. */
  private opening: Promise<void> | undefined;
  /** Counts the waits: a dialog that closes and opens again during a wait fires `open` once. */
  private openRun = 0;

  private contentPending() {
    // The dialog itself renders again when its footer or header slot gets content.
    return this.isUpdatePending || pendingElements(this.dialog!).length > 0;
  }

  private async openWhenRendered(d: HTMLDialogElement) {
    const run = ++this.openRun;
    const before = deepActiveElement();
    // A rendered component can render further components: a few rounds reach them, and a loop in an app cannot
    // keep the dialog from opening.
    for (let round = 0; round < 10 && this.contentPending(); round++) {
      await this.renderDone();
      await Promise.all(pendingElements(d).map((el) => el.updateComplete));
    }
    if (run !== this.openRun) return;
    this.opening = undefined;
    if (!this.open || !d.open) return;
    // The app can move the focus while the dialog waits: that focus stays.
    this.announceOpen(deepActiveElement() !== before && d.matches(":focus-within"));
  }

  /** The first focus, then `open`: a focus() of the app in `open` comes after it and stays. */
  private announceOpen(focused = false) {
    if (!focused) this.focusFirst();
    emitLifecycle(this, "open");
  }

  protected override async settling() {
    await this.opening;
  }

  /**
   * The element of the first focus: the [autofocus] element, else (alert) the cancel button, else the first enabled
   * and visible form field. The searches go into the open shadow roots of the content (see `firstFocusTarget`).
   */
  private firstTarget(): HTMLElement | null {
    const d = this.dialog;
    const found = d && firstFocusTarget(d);
    if (found && hasAutofocus(found)) return found;
    if (this.alert) {
      const answer = this.querySelector<HTMLElement>('[data-close][value="cancel"]') ?? this.querySelector<HTMLElement>("[data-close]");
      if (answer) return answer;
    }
    return found;
  }

  /** Focuses the dialog itself with `autofocus` on the host, else the first target, else the dialog (not the close button). */
  private focusFirst() {
    // As on the native dialog: `autofocus` of the dialog comes before that of its content.
    if (this.autofocus) {
      this.dialog?.focus();
      return;
    }
    const target = this.firstTarget();
    if (target) target.focus();
    else this.dialog?.focus();
    // A dialog built and opened in one task has no rendered buttons yet and a hidden footer, and a component of the
    // app in the content has not rendered its fields yet. Search again once they are there.
    const now = deepActiveElement();
    if (!target || now !== target) {
      void this.updateComplete.then(() => requestAnimationFrame(() => {
        // Only while the focus is in the dialog's own parts: the user did not move it yet. Asked of the shadow root,
        // not of the document: in the shadow root of a component of the app, the document sees that component.
        // The focus that the app set in the `open` event stays too.
        if (!this.open || !this.shadowRoot?.activeElement || deepActiveElement() !== now) return;
        const again = this.firstTarget();
        if (again && deepActiveElement() !== again) again.focus();
      }));
    }
  }

  /** Whether the dialog can be a bottom sheet. A drawer has its own placement. */
  protected get sheetAllowed() {
    return !this.nonModal;
  }

  /** Marks the native dialog as a bottom sheet (`data-sheet`) by `sheet` and the width of the viewport. */
  private applySheet() {
    const d = this.dialog;
    if (!d) return;
    const mode = !this.sheetAllowed ? "never" : this.size === "full" && this.sheet === "auto" ? "never" : this.sheet;
    d.toggleAttribute("data-sheet", sheetActive(d, mode));
  }

  /** The window changed its size (a phone turns): the dialog is a sheet again or not. */
  private onSheetViewport = () => {
    if (this.open) this.applySheet();
  };

  /** Esc, backdrop or close button. */
  private dismiss() {
    if (!this.dismissible) return;
    if (!emitLifecycle(this, "cancel", true)) return;
    this.close("");
  }

  /** Events in a nested dialog (including drawers and shadow content) belong to that dialog alone. */
  private ownsEvent(e: Event) {
    return e.composedPath().find((node) => node instanceof BkDialog) === this;
  }

  /**
   * Esc: the dialog consumes the key with `preventDefault()`, so the handler of an app can check `defaultPrevented`.
   * Content that consumed the key first (an open list) keeps the dialog open. The native close request does not start.
   */
  private onKeydown(e: KeyboardEvent) {
    if (e.key !== "Escape" || e.defaultPrevented || e.isComposing || !this.open || !this.ownsEvent(e)) return;
    e.preventDefault();
    if (this.placing) this.stopPlacing();
    else this.dismiss();
  }

  /**
   * A `<form method="dialog">` in the content closes the dialog on submit, like in a native `<dialog>`.
   * The value of the submit button is the return value. The native dialog is in the shadow root, so the platform does not do it.
   */
  private onSubmit(e: SubmitEvent) {
    const form = e.target as HTMLFormElement;
    if (e.defaultPrevented || !(form instanceof HTMLFormElement) || !this.open || !this.ownsEvent(e)) return;
    const submitter = e.submitter as HTMLButtonElement | HTMLInputElement | null;
    const method = submitter?.hasAttribute("formmethod") ? submitter.formMethod : form.method;
    if (method !== "dialog") return;
    e.preventDefault();
    this.close(submitter?.value ?? "");
  }

  private onCancel(e: Event) {
    // Only the dialog's own cancel (Esc); `cancel` also bubbles up from slotted content such as file inputs.
    if (e.target !== this.dialog) return;
    e.preventDefault(); // We decide, so a cancelled `cancel` keeps it open and state stays in sync.
    this.dismiss();
  }

  /** The native dialog closed on its own (for example `requestClose()` without a cancelable cancel): sync the state. */
  private onNativeClose(e: Event) {
    // The native close event comes a task later: after a close and a quick open again, the dialog is open, and the event is old.
    if (e.target !== this.dialog || this.dialog?.open) return;
    if (this.open) this.close("");
  }

  private backdropPress = new BackdropPress(() => this.dialog);

  private onBackdropPress(e: PointerEvent) {
    this.backdropPress.press(e);
  }

  /** Light dismiss: the press and the click are both on the backdrop (see `BackdropPress`). */
  private onBackdrop(e: MouseEvent) {
    const hit = this.backdropPress.isBackdropClick(e);
    if (this.alert || this.closedby === "closerequest") return; // an alert needs an answer: no light dismiss
    if (hit) this.dismiss();
  }

  // ---- floating: move and resize --------------------------------------------------------------

  private floatState = new StateController<FloatingState>(this, () => this.floating && this.persistKey && `dialog:${this.persistKey}`);
  /** A pointer gesture ended in a move, so the click that follows must not start the click-to-place mode. */
  private dragged = false;
  private stopPlace?: () => void;

  /** Keeps the window in the viewport after a resize of the window. */
  private onViewport = () => {
    const d = this.dialog;
    if (d?.hasAttribute("data-placed")) this.place(d.getBoundingClientRect().left, d.getBoundingClientRect().top);
  };

  /** Applies the stored position and size, before the dialog shows. */
  private restoreFloating() {
    const s = this.floatState.value;
    const d = this.dialog;
    if (!s || !d) return;
    if (s.width && s.height) this.applySize(s.width, s.height);
    this.place(s.x, s.y);
  }

  /** Puts the window's top-left corner at x, y, inside the viewport. */
  private place(x: number, y: number) {
    const d = this.dialog;
    if (!d) return;
    const w = d.offsetWidth;
    const h = d.offsetHeight;
    const left = Math.round(Math.max(0, Math.min(x, document.documentElement.clientWidth - w)));
    const top = Math.round(Math.max(0, Math.min(y, window.innerHeight - h)));
    d.style.setProperty("--_bk-dialog-fx", `${left}px`);
    d.style.setProperty("--_bk-dialog-fy", `${top}px`);
    d.setAttribute("data-placed", "");
  }

  private applySize(width: number, height: number) {
    const d = this.dialog;
    if (!d) return;
    d.style.setProperty("--_bk-dialog-fw", `${Math.round(width)}px`);
    d.style.setProperty("--_bk-dialog-fh", `${Math.round(height)}px`);
    d.setAttribute("data-sized", "");
  }

  private saveFloating() {
    const d = this.dialog;
    if (!d || !this.persistKey) return;
    const r = d.getBoundingClientRect();
    this.floatState.set({ x: Math.round(r.left), y: Math.round(r.top), ...(d.hasAttribute("data-sized") ? { width: Math.round(r.width), height: Math.round(r.height) } : {}) });
  }

  /** A pointer drag that starts on the header (not on a button, a link or a field) moves the window; the move button also drags. */
  private onHeaderDown = (e: PointerEvent) => {
    if (!this.nonModal || e.button !== 0) return;
    const origin = e.composedPath()[0] as Element;
    const control = origin.closest?.("button, bk-button, a, input, select, textarea");
    if (control && !control.matches(".move")) return;
    const d = this.dialog!;
    const header = e.currentTarget as HTMLElement;
    const r = d.getBoundingClientRect();
    const start = { x: e.clientX, y: e.clientY };
    this.dragged = false;
    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return;
      if (!this.dragged && Math.hypot(ev.clientX - start.x, ev.clientY - start.y) < 4) return;
      if (!this.dragged) {
        this.dragged = true;
        header.classList.add("dragging");
      }
      this.place(r.left + ev.clientX - start.x, r.top + ev.clientY - start.y);
    };
    const end = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      header.classList.remove("dragging");
      if (this.dragged) this.saveFloating();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  };

  private onResizeDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    const d = this.dialog!;
    const r = d.getBoundingClientRect();
    this.dragged = false;
    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return;
      this.dragged = true;
      this.resizeTo(r.left, r.top, r.width + ev.clientX - e.clientX, r.height + ev.clientY - e.clientY);
    };
    const end = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      if (this.dragged) this.saveFloating();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  };

  /** Sizes the window, keeping its corner at left, top and its far edges in the viewport. */
  private resizeTo(left: number, top: number, width: number, height: number) {
    const w = Math.max(0, Math.min(width, document.documentElement.clientWidth - left));
    const h = Math.max(0, Math.min(height, window.innerHeight - top));
    this.place(left, top);
    this.applySize(w, h);
  }

  private onMoveKey = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 1;
    const unit = parseFloat(getComputedStyle(this).fontSize) || 16;
    const dx = { ArrowLeft: -1, ArrowRight: 1 }[e.key as string] ?? 0;
    const dy = { ArrowUp: -1, ArrowDown: 1 }[e.key as string] ?? 0;
    if (!dx && !dy) return;
    e.preventDefault();
    const r = this.dialog!.getBoundingClientRect();
    this.place(r.left + dx * step * unit, r.top + dy * step * unit);
    this.saveFloating();
  };

  private onResizeKey = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 1;
    const unit = parseFloat(getComputedStyle(this).fontSize) || 16;
    const dx = { ArrowLeft: -1, ArrowRight: 1 }[e.key as string] ?? 0;
    const dy = { ArrowUp: -1, ArrowDown: 1 }[e.key as string] ?? 0;
    if (!dx && !dy) return;
    e.preventDefault();
    const r = this.dialog!.getBoundingClientRect();
    this.resizeTo(r.left, r.top, r.width + dx * step * unit, r.height + dy * step * unit);
    this.saveFloating();
  };

  private onMoveClick = () => {
    if (this.dragged) return void (this.dragged = false);
    this.startPlacing("move");
  };

  private onResizeClick = () => {
    if (this.dragged) return void (this.dragged = false);
    this.startPlacing("resize");
  };

  /** The single-pointer alternative to dragging: a click on the handle, then a click on the page. */
  private startPlacing(mode: "move" | "resize") {
    if (this.placing === mode) return this.stopPlacing();
    this.stopPlacing();
    this.placing = mode;
    const handler = (e: PointerEvent) => {
      const onHandle = e.composedPath().some((n) => n instanceof Element && (n.matches?.(".move, .resize")) && this.renderRoot.contains(n));
      if (onHandle) return;
      e.preventDefault();
      e.stopPropagation();
      const r = this.dialog!.getBoundingClientRect();
      const bar = this.renderRoot.querySelector<HTMLElement>(".header")?.offsetHeight ?? 0;
      if (mode === "move") this.place(e.clientX - r.width / 2, e.clientY - bar / 2);
      else this.resizeTo(r.left, r.top, e.clientX - r.left, e.clientY - r.top);
      this.saveFloating();
      this.stopPlacing();
      // The click that follows the pointerdown must not reach the page either.
      const swallow = (ev: Event) => {
        ev.preventDefault();
        ev.stopPropagation();
      };
      document.addEventListener("click", swallow, { capture: true, once: true });
      setTimeout(() => document.removeEventListener("click", swallow, { capture: true }), 100);
    };
    document.addEventListener("pointerdown", handler, { capture: true });
    this.stopPlace = () => document.removeEventListener("pointerdown", handler, { capture: true });
  }

  private stopPlacing() {
    this.stopPlace?.();
    this.stopPlace = undefined;
    this.placing = null;
  }

  render() {
    const hasHeader = this.heading || this.description || this.dismissible || this.slots.has("start");
    // A bare dialog shows no heading; `heading` becomes its aria-label.
    const bareName = this.bare ? this.heading || undefined : undefined;
    return html`<dialog part="dialog" tabindex="-1" role=${this.alert ? "alertdialog" : nothing} aria-labelledby=${this.heading && !this.bare ? "heading" : nothing}
        aria-label=${bareName ?? nothing}
        aria-describedby=${this.description && !this.bare ? "desc" : this.alert && !this.bare ? "body" : nothing} @cancel=${this.onCancel} @close=${this.onNativeClose} @pointerdown=${this.onBackdropPress} @click=${this.onBackdrop} @keydown=${this.onKeydown}>
      <div class="header ${hasHeader ? "" : "header-empty"} ${this.description || this.slots.has("header") ? "" : "single"}" part="header" @pointerdown=${this.onHeaderDown}>
        ${this.nonModal && !this.bare ? html`<bk-button variant="ghost" class="move" part="move" icon="drag-indicator" size="sm" label=${this.moveLabel || this.i18n.t("moveWindow")}
          aria-pressed=${this.placing === "move" ? "true" : "false"} @click=${this.onMoveClick} @keydown=${this.onMoveKey}></bk-button>` : nothing}
        <span class="lead" ?hidden=${!this.slots.has("start")}><slot name="start" @slotchange=${this.watchStart}></slot></span>
        <div class="titles">
          <slot name="header">
            ${this.heading ? html`<div class="heading" id="heading" part="heading" role="heading" aria-level=${this.level}>${this.heading}</div>` : nothing}
            ${this.description ? html`<p class="desc" id="desc" part="description">${this.description}</p>` : nothing}
          </slot>
        </div>
        ${this.dismissible && !this.bare ? html`<span class="end"><bk-button variant="ghost" class="close" part="close" icon="close" size="sm" label=${this.closeLabel || this.i18n.t("close")} @click=${() => this.dismiss()}></bk-button></span>` : nothing}
      </div>
      <div class="body ${this.slots.has("footer") ? "has-footer" : ""}" part="body" id="body"><slot></slot></div>
      <div class="footer" part="footer" ?hidden=${!this.slots.has("footer")}><slot name="footer"></slot></div>
      ${this.nonModal && this.resizable ? html`<button class="resize" part="resize" type="button" aria-label=${this.resizeLabel || this.i18n.t("resizeWindow")}
        aria-pressed=${this.placing === "resize" ? "true" : "false"} ?data-pressed=${this.placing === "resize"}
        @pointerdown=${this.onResizeDown} @click=${this.onResizeClick} @keydown=${this.onResizeKey}></button>` : nothing}
    </dialog>`;
  }
}

define("bk-dialog", BkDialog);

declare global {
  interface HTMLElementTagNameMap { "bk-dialog": BkDialog; }
}
