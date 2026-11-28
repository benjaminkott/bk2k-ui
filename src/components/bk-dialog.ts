import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { emitLifecycle } from "../internal/events.js";
import { lockScroll, unlockScroll } from "../internal/scroll-lock.js";
import { SlotController } from "../internal/slots.js";
import { base, footerRegion } from "../internal/styles.js";
import "./bk-button.js";

export interface DialogCloseDetail {
  /** The `value` of the element that closed the dialog, or "" for Esc, backdrop and close button. */
  returnValue: string;
}

/**
 * A modal dialog on the native `<dialog>` (top layer, focus trap, Esc, inert background).
 *
 * Open it with the `open` attribute or `show()`, close it with `close(value)`. Any element inside
 * with a `data-close` attribute closes the dialog when clicked, passing its `value` attribute as
 * the return value. That keeps footers declarative:
 *
 * ```html
 * <bk-dialog heading="Delete project?" open>
 *   <p>This cannot be undone.</p>
 *   <bk-button slot="footer" data-close value="cancel">Cancel</bk-button>
 *   <bk-button slot="footer" data-close value="delete" variant="solid" tone="danger">Delete</bk-button>
 * </bk-dialog>
 * ```
 *
 * A dialog that needs an answer (a destructive confirm, an error that blocks) takes `role="alert"`
 * (or `alert`): the native dialog gets `role="alertdialog"` and the body is its description. First
 * focus goes to the least destructive action: the `[autofocus]` element, else the button with
 * `value="cancel"`, else the first `data-close` button. A click on the backdrop does not close it
 * (Esc and the close button still do; add `dismissible="false"` to forbid them too). The attribute
 * `role` is read once and removed from the host, so the host itself does not announce as an alert.
 *
 * For a one-line yes/no question, use `confirmDialog()` from the same module.
 *
 * The dialog is behaviour plus a little chrome. Content components (a `<bk-command-menu>`, a
 * `<bk-image-viewer>`, a form) render inline and know nothing about modality; put them in a dialog
 * to make them modal. With `bare` the header, footer and padding go away and the slotted content
 * fills the modal surface (palettes, viewers, custom frames); behaviour stays the same.
 *
 * Lifecycle events don't bubble, like the native `<dialog>`: listen on the element itself.
 *
 * @slot - Body content.
 * @slot header - Custom header content instead of `heading`/`description`.
 * @slot start - Leading content of the header, before the heading: a `<bk-icon-tile>` that shows what the dialog is about.
 * @slot footer - Actions, at the end; block content (`div`, `p`, `bk-stack`, `bk-bar`) fills the
 *   row. Something at the start and actions at the end: `<bk-bar slot="footer">`.
 * @csspart dialog - The native `<dialog>`.
 * @csspart header - Header row.
 * @csspart heading - The heading.
 * @csspart description - The description under the heading.
 * @csspart close - The close button.
 * @csspart body - The body wrapper.
 * @csspart footer - The footer row.
 * @cssprop --bk-dialog-width - Width (default from `size`: --bk-dialog-width-sm|md|lg).
 * @cssprop --bk-dialog-height - Height (default fit-content; `bare` dialogs hosting viewers set it).
 * @cssprop --bk-dialog-max-width - Upper bound of the width (default the viewport minus --bk-space-4 per side).
 * @cssprop --bk-dialog-max-height - Max height (default the viewport minus --bk-space-8 per side).
 * @cssprop --bk-dialog-margin - Placement in the viewport (default auto = centred).
 * @cssprop --bk-dialog-backdrop-filter - Filter of the page behind (default none, e.g. var(--bk-blur-scrim)).
 * @cssprop --bk-dialog-bg - Background (default --bk-layer-modal-bg).
 * @cssprop --bk-dialog-fg - Text colour (default --bk-text).
 * @cssprop --bk-dialog-radius - Corner radius (default --bk-radius-xl).
 * @cssprop --bk-dialog-shadow - Shadow (default --bk-layer-modal-shadow).
 * @cssprop --bk-dialog-border - Border (default 1px solid --bk-layer-modal-border).
 * @cssprop --bk-dialog-padding - Inner padding (default --bk-space-6).
 * @cssprop --bk-dialog-gap - Space between header, body and footer (default --bk-space-4).
 * @cssprop --bk-dialog-backdrop - Backdrop colour (default --bk-scrim).
 * @cssprop --bk-dialog-heading-size - Heading size (default --bk-type-h3).
 * @fires close - After the dialog closed; `event.detail.returnValue` says how. A CustomEvent that does not bubble.
 * @fires cancel - Before closing by Esc, backdrop or close button; cancelable to keep it open. Does not bubble.
 * @fires open - After the dialog opened. Does not bubble.
 *
 * @keyboard Escape - Close the dialog (fires a cancelable `cancel`; not with `dismissible="false"`).
 * @keyboard Tab, Shift + Tab - Move focus inside the dialog; it does not leave it.
 * @a11y A native modal `<dialog>` in the top layer: the page behind is inert. It takes its name from `heading`. First focus goes to the `[autofocus]` element, else the first field; an alert dialog (`role="alert"`) is an `alertdialog` and focuses the least destructive action. On close, focus returns to the element that opened it.
 * @tag bk-dialog
 */
export class BkDialog extends LitElement {
  static properties = {
    open: { type: Boolean, reflect: true },
    heading: {},
    level: { type: Number },
    description: {},
    bare: { type: Boolean, reflect: true },
    size: { reflect: true },
    dismissible: { type: Boolean },
    alert: { type: Boolean, reflect: true },
    closeLabel: { attribute: "close-label" },
  };

  /** Whether the dialog is open. Opens and closes it; `show()` and `close()` do the same. */
  declare open: boolean;
  /** Title of the dialog. It names the dialog for assistive technology. */
  declare heading: string;
  /** Heading level for the document outline (default 2). */
  declare level: 1 | 2 | 3 | 4 | 5 | 6;
  /** No header, footer or padding: the slotted content fills the modal surface. `heading` still names it (not shown). */
  declare bare: boolean;
  /** Secondary line under the heading. */
  declare description: string;
  /** `sm` (400px), `md` (560px, default), `lg` (800px), `full` (fills the viewport minus a margin). */
  declare size: "sm" | "md" | "lg" | "full";
  /** Esc, backdrop click and the close button dismiss the dialog (default true). Set `dismissible="false"` or the property to false for forced choices. */
  declare dismissible: boolean;
  /** Alert dialog: `role="alertdialog"`, first focus on the least destructive action, no light dismiss. `role="alert"` on the element sets it. */
  declare alert: boolean;
  /** Accessible name of the close button (default: i18n `close`). */
  declare closeLabel: string;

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
    this.alert = false;
    this.closeLabel = "";
    this.addEventListener("click", (e) => {
      const trigger = (e.composedPath() as Element[]).find((n) => n instanceof Element && n.hasAttribute?.("data-close"));
      if (trigger && this.contains(trigger)) this.close(trigger.getAttribute("value") ?? "");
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
    // dismissible="false" in markup should mean false.
    if (name === "dismissible") {
      this.dismissible = value !== "false" && value !== null;
      return;
    }
    super.attributeChangedCallback(name, old, value);
  }

  static styles = [base, footerRegion, css`
    :host { display: contents; }
    dialog {
      --_w: var(--bk-dialog-width, var(--bk-dialog-width-md));
      --_pad: var(--bk-dialog-padding, var(--bk-space-6));
      width: min(var(--_w), var(--bk-dialog-max-width, calc(100% - 2 * var(--bk-space-4))));
      max-width: none; /* the width above is capped already; the UA cap of a modal dialog (100% - 2em - 6px) would cut it */
      max-height: var(--bk-dialog-max-height, calc(100dvh - 2 * var(--bk-space-8)));
      padding: 0; margin: var(--bk-dialog-margin, auto); display: none; flex-direction: column; overflow: hidden;
      height: var(--bk-dialog-height, fit-content);
      background: var(--bk-dialog-bg, var(--bk-layer-modal-bg)); color: var(--bk-dialog-fg, var(--bk-text));
      border: var(--bk-dialog-border, var(--bk-border-width) solid var(--bk-layer-modal-border)); border-radius: var(--bk-dialog-radius, var(--bk-radius-xl));
      box-shadow: var(--bk-dialog-shadow, var(--bk-layer-modal-shadow)); font-family: var(--bk-font);
      opacity: 0; translate: 0 var(--bk-space-2); scale: 0.98;
      transition: opacity var(--bk-duration) var(--bk-ease), translate var(--bk-duration) var(--bk-ease), scale var(--bk-duration) var(--bk-ease),
        overlay var(--bk-duration) allow-discrete, display var(--bk-duration) allow-discrete;
    }
    :host([size="sm"]) dialog { --_w: var(--bk-dialog-width, var(--bk-dialog-width-sm)); }
    :host([size="lg"]) dialog { --_w: var(--bk-dialog-width, var(--bk-dialog-width-lg)); }
    :host([size="full"]) dialog { width: calc(100% - 2 * var(--bk-space-6)); height: calc(100dvh - 2 * var(--bk-space-6)); max-height: none; }
    dialog[open] { display: flex; opacity: 1; translate: 0 0; scale: 1; }
    dialog:focus { outline: none; } /* it only takes focus as a fallback target; no UA ring around the whole dialog */
    @starting-style { dialog[open] { opacity: 0; translate: 0 var(--bk-space-2); scale: 0.98; } }
    dialog::backdrop {
      background: var(--bk-dialog-backdrop, var(--bk-scrim)); backdrop-filter: var(--bk-dialog-backdrop-filter, none); opacity: 0;
      transition: opacity var(--bk-duration), overlay var(--bk-duration) allow-discrete, display var(--bk-duration) allow-discrete;
    }
    dialog[open]::backdrop { opacity: 1; }
    @starting-style { dialog[open]::backdrop { opacity: 0; } }

    .header { display: flex; align-items: flex-start; gap: var(--bk-space-3); padding: var(--_pad); padding-bottom: 0; }
    .titles { flex: 1; min-width: 0; display: grid; gap: var(--bk-space-1); }
    ::slotted([slot="start"]) { flex: none; }
    /*
     * A heading alone: the start visual, the heading's first line and the close button share one middle line; a heading
     * that wraps runs on below it. The first row is as high as the taller of the start visual and that line. CSS can't
     * read the start visual's height: the dialog measures it into --_start. With a description the titles are the
     * taller part: everything starts at the top.
     */
    .lead, .end { display: contents; }
    .header.single {
      --_lh: calc(var(--bk-dialog-heading-size, var(--bk-type-h3)) * var(--bk-leading-heading));
      --_row: max(var(--_start, 0px), var(--_lh));
    }
    .header.single .lead, .header.single .end { display: flex; align-items: center; flex: none; block-size: var(--_row); }
    .header.single .titles { padding-block-start: calc((var(--_row) - var(--_lh)) / 2); }
    .header.single .close { margin-block-start: 0; }
    .heading {
      margin: 0; font-size: var(--bk-dialog-heading-size, var(--bk-type-h3)); font-weight: var(--bk-weight-heading, var(--bk-weight-semibold)); font-family: var(--bk-font-heading, inherit);
      line-height: var(--bk-leading-heading); letter-spacing: var(--bk-tracking-heading); text-wrap-style: var(--bk-heading-wrap);
    }
    .desc { margin: 0; text-wrap-style: var(--bk-body-wrap); color: var(--bk-text-muted); font-size: var(--bk-type-body); line-height: var(--bk-leading-body); }
    .close { margin: calc(-1 * var(--bk-space-1-5)) calc(-1 * var(--bk-space-2)) 0 0; }
    .body {
      position: relative; flex: 1; overflow: auto; overscroll-behavior: contain; padding: var(--bk-dialog-gap, var(--bk-space-4)) var(--_pad);
      color: var(--bk-text-muted); font-size: var(--bk-type-body); line-height: var(--bk-leading-body);
    }
    .footer {
      display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--bk-space-cluster);
      padding: var(--bk-dialog-gap, var(--bk-space-4)) var(--_pad) var(--_pad);
    }
    /* The space above the footer belongs to the footer: a body that scrolls does not run up to the buttons. */
    .body.has-footer { padding-block-end: 0; }
    .header-empty { padding: 0; }
    :host([bare]) .header, :host([bare]) .footer { display: none; }
    :host([bare]) .body { padding: 0; display: flex; flex-direction: column; color: inherit; overflow: hidden; }
    :host([bare]) ::slotted(:not([slot])) { flex: 1; min-height: 0; }
  `];

  private i18n = new LocalizeController(this);

  private get dialog() {
    return this.renderRoot?.querySelector("dialog") ?? null;
  }

  private slots = new SlotController(this);

  /** The start visual's height, for the header's first row (see the styles); it changes with the text size. */
  private startSize = new ResizeObserver(() => this.measureStart());

  private measureStart() {
    const start = this.renderRoot.querySelector<HTMLSlotElement>('slot[name="start"]')?.assignedElements()[0];
    this.startSize.disconnect();
    if (start) this.startSize.observe(start);
    this.renderRoot.querySelector<HTMLElement>(".header")?.style.setProperty("--_start", `${start?.getBoundingClientRect().height ?? 0}px`);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.startSize.disconnect();
    unlockScroll(this);
  }

  /** Opens the dialog modally. */
  show() {
    this.open = true;
  }

  /** Closes the dialog; `returnValue` lands in the `close` event. */
  close(returnValue = "") {
    this.returnValue = returnValue;
    this.open = false;
  }

  protected updated(changed: PropertyValues) {
    const d = this.dialog;
    if (!d || !changed.has("open")) return;
    if (this.open && !d.open) {
      d.showModal();
      lockScroll(this);
      this.focusFirst();
      emitLifecycle(this, "open");
    } else if (!this.open && changed.get("open") === true) {
      if (d.open) d.close();
      unlockScroll(this);
      // Like the native <dialog> close: stays on the element. A CustomEvent so the return value travels with it.
      this.dispatchEvent(new CustomEvent<DialogCloseDetail>("close", { detail: { returnValue: this.returnValue } }));
    }
  }

  /**
   * Focus the [autofocus] child, else (alert) the cancel button, else the first field in the body,
   * else the dialog itself (not the close button).
   */
  private focusFirst() {
    const target = this.querySelector<HTMLElement>("[autofocus]")
      ?? (this.alert ? this.querySelector<HTMLElement>('[data-close][value="cancel"]') ?? this.querySelector<HTMLElement>("[data-close]") : null)
      ?? this.querySelector<HTMLElement>("bk-input-text, bk-select, input, select, textarea");
    if (!target) return this.dialog?.focus();
    target.focus();
    // A dialog built and opened in one task has no rendered buttons yet and a hidden footer: try again once they are there.
    // (the dialog itself holds focus meanwhile)
    if (document.activeElement !== target) {
      void this.updateComplete.then(() => requestAnimationFrame(() => { if (this.open && document.activeElement === this) target.focus(); }));
    }
  }

  /** Esc, backdrop or close button. */
  private dismiss() {
    if (!this.dismissible) return;
    if (!emitLifecycle(this, "cancel", true)) return;
    this.close("");
  }

  private onCancel(e: Event) {
    // Only the dialog's own cancel (Esc); `cancel` also bubbles up from slotted content such as file inputs.
    if (e.target !== this.dialog) return;
    e.preventDefault(); // We decide, so a cancelled `cancel` keeps it open and state stays in sync.
    this.dismiss();
  }

  /** The native dialog closed on its own (e.g. `requestClose()` without a cancelable cancel): sync the state. */
  private onNativeClose(e: Event) {
    if (e.target !== this.dialog) return;
    if (this.open) this.close("");
  }

  private onBackdrop(e: MouseEvent) {
    if (this.alert) return; // an alert needs an answer: no light dismiss
    if (e.target !== this.dialog) return;
    const r = this.dialog!.getBoundingClientRect();
    const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (!inside) this.dismiss();
  }

  render() {
    const hasHeader = this.heading || this.description || this.dismissible || this.slots.has("start");
    // A bare dialog shows no heading; `heading` becomes its aria-label.
    const bareName = this.bare ? this.heading || undefined : undefined;
    return html`<dialog part="dialog" tabindex="-1" role=${this.alert ? "alertdialog" : nothing} aria-labelledby=${this.heading && !this.bare ? "heading" : nothing}
        aria-label=${bareName ?? nothing}
        aria-describedby=${this.description && !this.bare ? "desc" : this.alert && !this.bare ? "body" : nothing} @cancel=${this.onCancel} @close=${this.onNativeClose} @click=${this.onBackdrop}>
      <div class="header ${hasHeader ? "" : "header-empty"} ${this.description || this.slots.has("header") ? "" : "single"}" part="header">
        <span class="lead"><slot name="start" @slotchange=${this.measureStart}></slot></span>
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
    </dialog>`;
  }
}

define("bk-dialog", BkDialog);

declare global {
  interface HTMLElementTagNameMap { "bk-dialog": BkDialog; }
}
