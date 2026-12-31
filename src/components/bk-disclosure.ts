import { LitElement, css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { emitToggle } from "../internal/events.js";
import { SlotController } from "../internal/slots.js";
import { StateController } from "../internal/state.js";
import { base, interactive } from "../internal/styles.js";
import "./bk-icon.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/arrow-right.js";
import "../icons/set/chevron-down.js";
// end of icons

/**
 * A line that shows and hides more content below it (WAI-ARIA APG disclosure): a step of a job ("Ran
 * git log ▸") that opens to its input and result, a thought, the details of a log entry.
 *
 * ```html
 * <bk-disclosure label="Ran 2 commands"><bk-spinner slot="end" variant="pulse"></bk-spinner>…</bk-disclosure>
 * ```
 *
 * - `variant="inline"` (default): a quiet line as wide as its text, with the triangle after it, for steps
 *   between paragraphs. `variant="row"`: a row over the full width with the hover of a row and a
 *   hairline above every row but the first, for a list of steps in a `<bk-surface>`. The `end`
 *   content and a chevron are at the end of the row, as in `<bk-accordion>` (the chevron turns up when open).
 *   `variant="thread"`: a line over the full width that ends with the `end` content and a chevron,
 *   as a `row` does, without the hairline of a row. The open content is indented on a guide line that runs
 *   down from the middle of the `start` icon, for a thought or a thread of messages. Its icon and text
 *   align with the text around it. The hover extends past them by the padding on both sides.
 * - The `start` slot puts an icon before the text. The text shortens with an ellipsis, and the icon
 *   stays whole. The text also shortens before the `end` content.
 * - `label` or the `summary` slot is the text of the button. The `end` slot is after the
 *   triangle, in the button: a status (a spinner, an error count), not interactive.
 * - The content shows under the line while `open`. Click, Enter or Space toggles it.
 * - `size="sm"` sets the line in small text. `faint` sets the quietest text level, for steps
 *   that are less important than the answer around them.
 *
 * With `persist-key` the element saves the open state that the user chose in the app state (entry
 * `disclosure:<persist-key>`, see `<bk-app-state>`). A new element with the same key opens in that state. So a page that
 * replaces a region with new markup (a live dashboard) keeps the disclosures that the user opened.
 *
 * Closed content uses `hidden="until-found"`. Ctrl+F and `#fragment` links find text in it and open it (a `toggle` event fires).
 *
 * It is a content component and draws no surface. In a list of rows, the surface around the list draws it.
 *
 * @slot - The content shown when open.
 * @slot start - An icon before the text.
 * @slot summary - Rich text of the button instead of `label`.
 * @slot end - A status after the triangle (spinner, count). Not interactive. A `<bk-text overflow="ellipsis">` in it shortens
 *   before the label and before the rest of the end content.
 * @csspart button - The disclosure button.
 * @csspart caret - The triangle (a chevron at the end of a `row` and a `thread`).
 * @csspart content - The content wrapper.
 * @cssprop --bk-disclosure-fg - Text colour of the line (default --bk-text-muted; `faint`: --bk-text-faint).
 * @cssprop --bk-disclosure-hover-fg - Text colour of the line on hover (default --bk-text; `faint`: --bk-text-muted).
 * @cssprop --bk-disclosure-font-size - Font size of the line (default inherited; `size="sm"`: --bk-text-sm, `lg`: --bk-text-lg).
 * @cssprop --bk-disclosure-gap - Space between text, triangle and end content (default --bk-space-1).
 * @cssprop --bk-disclosure-padding-inline - Inline padding of the line (default --bk-space-1; `row`: --bk-space-3).
 * @cssprop --bk-disclosure-padding-block - Block padding of the line (default --bk-space-1; `row`: --bk-space-2).
 * @cssprop --bk-disclosure-radius - Corner radius of the hover (default --bk-radius-sm; `row`: 0).
 * @cssprop --bk-disclosure-content-gap - Space between the line and the content (default --bk-space-1).
 * @cssprop --bk-disclosure-icon-size - Size of the `start` icon (default --bk-icon-sm).
 * @cssprop --bk-disclosure-guide - Colour of the guide line of `thread` (default --bk-line-strong).
 * @cssprop --bk-disclosure-divider - Hairline above a `row` that follows another one (default --bk-line).
 * @cssprop --bk-disclosure-hover-bg - Background of the line on hover (default --bk-hover; `transparent` where a frame around it shows the hover).
 * @cssprop --bk-disclosure-focus-ring - Focus ring of the line (default --bk-focus-ring; `none` where a frame around it shows the focus).
 * @fires {ToggleEvent} toggle - The element fires a `ToggleEvent` (`oldState` / `newState`: "open" | "closed") when the user opens or closes it. It does not bubble, like the native `toggle` of `<details>`.
 *
 * @tag bk-disclosure
 * @a11y WAI-ARIA APG disclosure: the line is a native button with `aria-expanded` that controls the content. Enter and Space toggle it.
 */
export class BkDisclosure extends BkElement {
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static properties = {
    label: {},
    open: { type: Boolean, reflect: true },
    variant: { reflect: true, useDefault: true },
    size: { reflect: true, useDefault: true },
    faint: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    persistKey: { attribute: "persist-key" },
  };

  /** Text of the button. */
  declare label: string;
  /** Shows the content. */
  declare open: boolean;
  /** `inline`: a quiet line as wide as its text. `row`: a row over the full width. `thread`: inline, the content on a guide line. */
  declare variant: "inline" | "row" | "thread";
  /** Text size of the line: `md` the size of the text around it (default), `sm` --bk-text-sm, `lg` --bk-text-lg. */
  declare size: "sm" | "md" | "lg";
  /** The quietest text level for the line (--bk-text-faint, --bk-text-muted on hover): a step that is less important than the content that matters. */
  declare faint: boolean;
  /** The button cannot be used. The content keeps its state. */
  declare disabled: boolean;
  /** Remembers `open` in the app state (entry `disclosure:<persist-key>`, see `<bk-app-state>`). */
  declare persistKey: string | undefined;

  private slots = new SlotController(this);

  /** `open` as the markup sets it. The element returns to this value when the app removes the stored entry. */
  private authored?: boolean;
  private stored = new StateController<boolean>(this, () => this.persistKey && `disclosure:${this.persistKey}`, {
    onChange: (v) => {
      this.authored ??= this.open;
      this.open = typeof v === "boolean" ? v : this.authored;
    },
  });

  constructor() {
    super();
    this.label = "";
    this.open = false;
    this.variant = "inline";
    this.size = "md";
    this.faint = false;
    this.disabled = false;
  }

  static styles = [base, interactive, css`
    :host {
      display: block; min-width: 0;
      --_bk-disclosure-pad-i: var(--bk-disclosure-padding-inline, var(--bk-space-1));
      --_bk-disclosure-pad-b: var(--bk-disclosure-padding-block, var(--bk-space-1));
      --_bk-disclosure-icon: var(--bk-disclosure-icon-size, var(--bk-icon-sm));
      --_bk-disclosure-gap: var(--bk-disclosure-gap, var(--bk-space-1));
      --_bk-disclosure-fs: initial; --_bk-disclosure-fg: var(--bk-text-muted); --_bk-disclosure-hover-fg: var(--bk-text);
    }
    :host([size="sm"]) { --_bk-disclosure-fs: var(--bk-text-sm); }
    :host([size="lg"]) { --_bk-disclosure-fs: var(--bk-text-lg); }
    :host([faint]) { --_bk-disclosure-fg: var(--bk-text-faint); --_bk-disclosure-hover-fg: var(--bk-text-muted); }
    :host([variant="row"]) {
      --_bk-disclosure-pad-i: var(--bk-disclosure-padding-inline, var(--bk-space-3));
      --_bk-disclosure-pad-b: var(--bk-disclosure-padding-block, var(--bk-space-2));
    }
    :host([variant="row"]:not(:first-child)) { border-block-start: var(--bk-border-width) solid var(--bk-disclosure-divider, var(--bk-line)); }
    .button {
      display: flex; align-items: center; gap: var(--_bk-disclosure-gap);
      inline-size: fit-content; max-inline-size: calc(100% + var(--_bk-disclosure-pad-i)); min-inline-size: 0; min-block-size: var(--bk-control-sm);
      /* The text lines up with the text around it; the hover reaches past it by the padding. */
      margin: 0; margin-inline-start: calc(-1 * var(--_bk-disclosure-pad-i)); padding: var(--_bk-disclosure-pad-b) var(--_bk-disclosure-pad-i);
      border: 0; border-radius: var(--bk-disclosure-radius, var(--bk-radius-sm)); background: none; text-align: start;
      font: inherit; font-size: var(--bk-disclosure-font-size, var(--_bk-disclosure-fs, inherit)); color: var(--bk-disclosure-fg, var(--_bk-disclosure-fg));
      --_bk-interactive-focus-offset: var(--bk-focus-offset-inset);
      --_bk-interactive-hover: var(--bk-disclosure-hover-bg, var(--bk-hover));
      --_bk-interactive-pressed: var(--bk-disclosure-hover-bg, var(--bk-pressed));
    }
    .button:focus-visible { outline: var(--bk-disclosure-focus-ring, var(--bk-focus-ring)); }
    :host([variant="row"]) .button { inline-size: 100%; max-inline-size: none; margin-inline-start: 0; border-radius: var(--bk-disclosure-radius, 0); }
    /* The text lines up with the text around it; the hover reaches past it on both sides. */
    :host([variant="thread"]) .button { inline-size: calc(100% + 2 * var(--_bk-disclosure-pad-i)); max-inline-size: none; margin-inline: calc(-1 * var(--_bk-disclosure-pad-i)); }
    /* A row or a thread ends with its status and a chevron, as an accordion does, so the chevrons line up. */
    :host(:is([variant="row"], [variant="thread"])) .end { margin-inline-start: auto; }
    :host(:is([variant="row"], [variant="thread"])) .caret { order: 1; }
    :host(:is([variant="row"], [variant="thread"])[open]) .caret,
    :host(:is([variant="row"], [variant="thread"]):dir(rtl)[open]) .caret { rotate: 180deg; }
    @media (hover: hover) { .button:hover:not(:disabled) { color: var(--bk-disclosure-hover-fg, var(--_bk-disclosure-hover-fg)); } }
    .start { display: inline-flex; flex: none; --bk-icon-size: var(--_bk-disclosure-icon); }
    .start[hidden] { display: none; }
    /* The text gives way first: a short status at the end ("42 s") stays whole. */
    .text { flex: 0 1000 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .caret { flex: none; --bk-icon-size: var(--bk-icon-md); color: var(--bk-text-faint); transition: rotate var(--bk-duration-fast) var(--bk-ease); }
    :host([open]) .caret { rotate: 90deg; }
    :host(:dir(rtl)) .caret { scale: -1 1; }
    :host(:dir(rtl)[open]) .caret { rotate: -90deg; }
    /* The end content can give way, but never runs past the line. */
    .end { display: inline-flex; align-items: center; gap: var(--bk-disclosure-gap, var(--bk-space-1)); flex: 0 1 auto; min-width: 0; overflow: hidden; }
    /* A text in it that can be cut (overflow=ellipsis) gives way before the label and the rest of the end content.
       The end takes only the free room (basis 0): a shrink factor alone also takes a fraction of a pixel from the label. */
    .end.cut { flex: 1 1 0; }
    :host(:is([variant="row"], [variant="thread"])) .end.cut { justify-content: flex-end; }
    .end.cut ::slotted(*) { flex: none; }
    .end.cut ::slotted([overflow="ellipsis"]) { flex: 0 1 auto; min-width: 0; }
    .content { padding-block-start: var(--bk-disclosure-content-gap, var(--bk-space-1)); }
    :host([variant="row"]) .content { padding: 0 var(--_bk-disclosure-pad-i) var(--_bk-disclosure-pad-b); }
    /* The guide line runs down from the middle of the start icon; the content starts where the text does. */
    :host([variant="thread"]) .content {
      margin-inline-start: calc(var(--_bk-disclosure-icon) / 2); margin-block-start: var(--bk-disclosure-content-gap, var(--bk-space-1));
      padding-block-start: 0; padding-inline-start: calc(var(--_bk-disclosure-icon) / 2 + var(--_bk-disclosure-gap) - var(--bk-border-width));
      border-inline-start: var(--bk-border-width) solid var(--bk-disclosure-guide, var(--bk-line-strong));
    }
    /* Closed: hidden="until-found" skips the content but find-in-page reaches it. */
    :host .content[hidden="until-found"] { display: block; padding: 0; margin: 0; border: 0; }
    @media (forced-colors: active) { .button:focus-visible { outline-color: Highlight; } }
  `];

  /** Opens or closes it (default: toggles the state) as the user does. It saves the state and fires `toggle`. */
  toggle(open = !this.open) {
    if (open === this.open) return;
    this.open = open;
    this.stored.set(open);
    emitToggle(this, open);
  }

  /** Find-in-page or a #fragment found text in the closed content: open it. */
  private onFound() {
    if (!this.disabled) this.toggle(true);
  }

  /** An end content with a text that can be cut (`truncate`) shortens before the label. */
  private onEnd(e: Event) {
    const slot = e.target as HTMLSlotElement;
    // Flattened: a component that passes its own end slot on (bk-message-tool-group) hands in a slot, not the text.
    slot.parentElement!.classList.toggle("cut", slot.assignedElements({ flatten: true }).some((el) => el.hasAttribute("truncate") || el.getAttribute("overflow") === "ellipsis"));
  }

  render() {
    return html`<button class="button interactive" part="button" type="button" aria-expanded=${String(this.open)} aria-controls="content"
        ?disabled=${this.disabled} @click=${() => this.toggle()}>
        <span class="start" ?hidden=${!this.slots.has("start")}><slot name="start"></slot></span>
        <span class="text"><slot name="summary">${this.label}</slot></span>
        <bk-icon class="caret" part="caret" name=${this.variant === "inline" ? "arrow-right" : "chevron-down"}></bk-icon>
        <span class="end"><slot name="end" @slotchange=${this.onEnd}></slot></span>
      </button>
      <div class="content" part="content" id="content" hidden=${this.open ? nothing : "until-found"} @beforematch=${this.onFound}><slot></slot></div>`;
  }
}

define("bk-disclosure", BkDisclosure);

declare global {
  interface HTMLElementTagNameMap { "bk-disclosure": BkDisclosure; }
}
