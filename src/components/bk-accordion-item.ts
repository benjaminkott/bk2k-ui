import { headingText } from "../internal/heading-text.js";
import { LitElement, css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { emitToggle } from "../internal/events.js";
import { SlotController } from "../internal/slots.js";
import { StateController } from "../internal/state.js";
import { base, interactive } from "../internal/styles.js";
import "./bk-icon.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/chevron-down.js";
// end of icons

/**
 * One section of a `<bk-accordion>`: a heading with a disclosure button, and the content that the button shows
 * and hides. It follows the WAI-ARIA APG accordion pattern: the button is in a heading, has `aria-expanded`
 * and controls a labelled region. It also works alone as a single disclosure.
 *
 * ```html
 * <bk-accordion-item heading="Shipping" open>Orders ship within two days.</bk-accordion-item>
 * ```
 *
 * `description` (or the `description` slot) is a second, quieter line under the heading in the
 * button: a command, a status, a date. The `actions` slot contains buttons beside the button (stop,
 * remove). They are not part of the button, so they work without opening the item.
 *
 * `variant="card"` makes the item a whole card that opens. Put it alone in a `<bk-surface>`, which
 * provides the surface. The card has no hairline. The heading has the weight of a card heading,
 * the content uses the text colour, and the button and the content have the padding of a card. Lists of
 * items inside its content keep the row look, because the variant is an attribute and does not inherit.
 *
 * Closed content uses `hidden="until-found"`. Ctrl+F and `#fragment` links find text in it and open the item (a `toggle` event fires).
 * Click, Enter or Space toggles the item. With `persist-key` the item saves the open state that the user chose in the
 * app state (entry `accordion-item:<persist-key>`, see `<bk-app-state>`).
 *
 * @slot - The content shown when open.
 * @slot heading - Rich heading instead of the `heading` attribute.
 * @slot start - Leading content in the button, for example a `<bk-icon>`.
 * @slot end - Trailing content in the button, before the chevron, for example a `<bk-chip>` count. Not interactive.
 * @slot description - Rich second line instead of the `description` attribute.
 * @slot actions - Buttons beside the disclosure button, at the end of the row.
 * @csspart heading - The heading wrapper.
 * @csspart trigger - The disclosure button.
 * @csspart chevron - The chevron icon.
 * @csspart description - The second line under the heading.
 * @csspart panel - The region that contains the content.
 * @csspart content - The padded content wrapper.
 * @cssprop --bk-accordion-border - Hairline under each item (default --bk-line).
 * @cssprop --bk-accordion-inset - Space between the hairlines and the hover tint of the button (default --bk-space-1; none without hairlines). In a container without padding, also the space to its sides.
 * @cssprop --bk-accordion-trigger-pad-block - Block padding of the button (default --bk-space-3).
 * @cssprop --bk-accordion-pad-inline - Inline padding of button and content (default --bk-space-3; `card`: --bk-space-4).
 * @cssprop --bk-accordion-content-pad-inline - Inline padding of the content only (default --bk-accordion-pad-inline). Use less than the button for content with rows that have their own padding (a list with hover). Then the text of the rows aligns with the heading.
 * @cssprop --bk-accordion-gap - Space between icon, heading text, end content and chevron (default --bk-space-2).
 * @cssprop --bk-accordion-font-size - Font size of the heading (default --bk-type-body).
 * @cssprop --bk-accordion-font-weight - Font weight of the heading (default --bk-weight-medium; `card`: --bk-weight-heading, else semibold).
 * @cssprop --bk-accordion-fg - Heading colour (default --bk-text).
 * @cssprop --bk-accordion-hover-bg - Hover background of the button (default --bk-hover).
 * @cssprop --bk-accordion-pressed-bg - Background of the button while pressed (default --bk-pressed).
 * @cssprop --bk-accordion-radius - Corner radius of the button's hover and focus (default --bk-radius-md; `card`: --bk-radius-container, else --bk-radius-lg).
 * @cssprop --bk-accordion-content-fg - Content text colour (default --bk-text-muted; `card`: --bk-text).
 * @cssprop --bk-accordion-content-pad-block-start - Space between the button and the content (default --bk-space-1).
 * @cssprop --bk-accordion-content-pad-block-end - Space under the content (default --bk-space-4).
 * @cssprop --bk-accordion-chevron-color - Chevron colour (default --bk-text-muted).
 * @cssprop --bk-accordion-description-fg - Colour of the second line (default --bk-text-muted).
 * @cssprop --bk-accordion-description-font-size - Font size of the second line (default --bk-type-small).
 * @cssprop --bk-accordion-actions-gap - Space between the actions and around them (default --bk-space-1).
 * @fires {ToggleEvent} toggle - The element fires a `ToggleEvent` (`oldState` / `newState`: "open" | "closed") when the user opens or closes it. It also fires when a single-open accordion closes the item. It does not bubble, like the native `toggle` of `<details>`.
 *
 * @tag bk-accordion-item
 */
export class BkAccordionItem extends BkElement {
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static properties = {
    heading: {},
    description: {},
    variant: { reflect: true, useDefault: true },
    level: { type: Number },
    open: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    persistKey: { attribute: "persist-key" },
  };

  /** Text of the heading and the button. */
  declare heading: string;
  /** Second, quieter line under the heading, in the button. */
  declare description: string;
  /** `row` (default): a row of a list. `card`: a whole card that opens, alone in a `<bk-surface>`. */
  declare variant: "row" | "card";
  /** Heading level for the document outline (default 3). */
  declare level: 1 | 2 | 3 | 4 | 5 | 6;
  /** Shows the content. */
  declare open: boolean;
  /** The button cannot be used. The item keeps its open state. */
  declare disabled: boolean;
  /** Remembers `open` in the app state (entry `accordion-item:<persist-key>`, see `<bk-app-state>`). */
  declare persistKey: string | undefined;

  private slots = new SlotController(this);

  /** `open` as the markup sets it. The item returns to this value when the app removes the stored entry. */
  private authored?: boolean;
  private stored = new StateController<boolean>(this, () => this.persistKey && `accordion-item:${this.persistKey}`, {
    onChange: (v) => {
      this.authored ??= this.open;
      this.open = typeof v === "boolean" ? v : this.authored;
    },
  });

  /** The plain text of the heading: the text of the `heading` slot (also with markup), otherwise the `heading` attribute. Read-only. */
  get headingText(): string {
    return headingText(this);
  }

  constructor() {
    super();
    this.heading = "";
    this.description = "";
    this.variant = "row";
    this.level = 3;
    this.open = false;
    this.disabled = false;
  }

  static styles = [base, interactive, css`
    :host {
      display: block; border-block-end: var(--_bk-accordion-line, var(--bk-border-width)) solid var(--bk-accordion-border, var(--bk-line));
      --_bk-accordion-item-pad: var(--bk-accordion-trigger-pad-block, var(--bk-space-3));
      --_bk-accordion-item-pad-inline: var(--bk-accordion-pad-inline, var(--bk-space-3));
      /* The hover tint of the button keeps off the hairlines: the item has an inset, the button gives it back. */
      --_bk-accordion-item-inset: var(--_bk-accordion-inset, var(--bk-accordion-inset, var(--bk-space-1)));
      padding-block: var(--_bk-accordion-item-inset);
    }
    /* In a container without padding, the hover tint and the focus ring keep off the sides too. The text stays in its place. */
    .row { display: flex; align-items: center; gap: var(--bk-accordion-actions-gap, var(--bk-space-1)); padding-inline: var(--_bk-accordion-inset-inline, 0px); }
    .heading { flex: 1; min-inline-size: 0; margin: 0; }
    .actions { display: flex; align-items: center; flex: none; gap: var(--bk-accordion-actions-gap, var(--bk-space-1)); }
    .actions[hidden] { display: none; }
    .trigger {
      --_bk-interactive-hover: var(--bk-accordion-hover-bg, var(--bk-hover));
      --_bk-interactive-pressed: var(--bk-accordion-pressed-bg, var(--bk-pressed));
      --_bk-interactive-focus-offset: var(--bk-focus-offset-inset);
      display: flex; align-items: center; gap: var(--bk-accordion-gap, var(--bk-space-2)); inline-size: 100%;
      min-block-size: var(--bk-control-md); margin: 0; border: 0; background: none; text-align: start;
      padding: calc(var(--_bk-accordion-item-pad) - var(--_bk-accordion-item-inset)) calc(var(--_bk-accordion-item-pad-inline) - var(--_bk-accordion-inset-inline, 0px));
      border-radius: var(--bk-accordion-radius, var(--bk-radius-md));
      font: inherit; font-family: var(--bk-font); font-size: var(--bk-accordion-font-size, var(--bk-type-body));
      font-weight: var(--bk-accordion-font-weight, var(--_bk-accordion-weight, var(--bk-weight-medium))); line-height: var(--bk-line-height-heading);
      color: var(--bk-accordion-fg, var(--bk-text));
    }
    .label { flex: 1; min-inline-size: 0; display: flex; flex-direction: column; gap: var(--bk-space-0); }
    /* In a plain list a row is one line: the title ends in an ellipsis (the accordion sets it). */
    .title { overflow: hidden; text-overflow: ellipsis; white-space: var(--_bk-accordion-title-wrap, normal); }
    .description {
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      color: var(--bk-accordion-description-fg, var(--bk-text-muted));
      font-size: var(--bk-accordion-description-font-size, var(--bk-type-small)); font-weight: var(--bk-weight-regular); line-height: var(--bk-line-height-body);
    }
    .description[hidden] { display: none; }
    .chevron {
      flex: none; color: var(--bk-accordion-chevron-color, var(--bk-text-muted)); --bk-icon-size: var(--bk-icon-md);
      transition: rotate var(--bk-duration) var(--bk-ease);
    }
    :host([open]) .chevron { rotate: var(--_bk-accordion-chevron-open, 180deg); }
    /* In a plain list the chevron leads (order, rotation from the accordion), so it lines up in rows with and without actions. */
    .chevron { order: var(--_bk-accordion-chevron-order, 0); rotate: calc(var(--_bk-accordion-item-dir, 1) * var(--_bk-accordion-chevron-closed, 0deg)); }
    :host(:dir(rtl)) { --_bk-accordion-item-dir: -1; }
    ::slotted([slot="start"]) { flex: none; }
    .panel { display: grid; grid-template-rows: 0fr; transition: grid-template-rows var(--bk-duration) var(--bk-ease); }
    :host([open]) .panel { grid-template-rows: 1fr; }
    .clip { min-block-size: 0; overflow: hidden; }
    /* Closed: hidden="until-found" skips the content (no focus, no reading) but find-in-page still reaches it.
       The content stays shown until the close animation ends. */
    .clip[hidden] { content-visibility: hidden; transition: content-visibility var(--bk-duration) allow-discrete; }
    .content {
      padding: var(--bk-accordion-content-pad-block-start, var(--bk-space-1)) var(--bk-accordion-content-pad-inline, var(--_bk-accordion-item-pad-inline)) var(--bk-accordion-content-pad-block-end, calc(var(--_bk-accordion-item-pad) + var(--bk-space-1)));
      color: var(--bk-accordion-content-fg, var(--bk-text-muted)); font-size: var(--bk-type-body); line-height: var(--bk-line-height-body);
    }
    /* In a plain list the content starts after the row's chevron (the accordion sets the indent). Lists inside the
       content do not take it over. */
    .content { padding-inline-start: calc(var(--bk-accordion-content-pad-inline, var(--_bk-accordion-item-pad-inline)) + var(--_bk-accordion-content-indent, 0px)); }
    ::slotted(*) { --_bk-accordion-content-indent: 0px; }
    /* The edges of the container around this accordion are not the edges of an accordion in the content. */
    .content { --_bk-accordion-edge-start: initial; --_bk-accordion-edge-end: initial; --_bk-accordion-inset-inline: initial; }
    /* card: the item is the whole card; the surface around it draws the frame. */
    :host([variant="card"]) { border-block-end: 0; --_bk-accordion-item-inset: 0px; --_bk-accordion-item-pad-inline: var(--bk-accordion-pad-inline, var(--bk-space-4)); }
    :host([variant="card"]) .trigger {
      font-weight: var(--bk-accordion-font-weight, var(--bk-weight-heading, var(--bk-weight-semibold)));
      border-radius: var(--bk-accordion-radius, var(--bk-radius-container, var(--bk-radius-lg)));
    }
    :host([variant="card"]) .content { color: var(--bk-accordion-content-fg, var(--bk-text)); }
    @media (forced-colors: active) { .trigger:focus-visible { outline-color: Highlight; } }
  `];

  /** Opens or closes the item (default: changes the state) as the user does. It saves the state and fires `toggle`. */
  toggle(open = !this.open) {
    if (open === this.open) return;
    this.open = open;
    this.stored.set(open);
    emitToggle(this, open);
  }

  /** Find-in-page or a #fragment found text in the closed content: open the item. */
  private onFound() {
    if (!this.disabled) this.toggle(true);
  }

  private onClick() {
    if (!this.disabled) this.toggle();
  }

  render() {
    const hasDescription = !!this.description || this.slots.has("description");
    return html`<div class="row"><div class="heading" part="heading" role="heading" aria-level=${this.level}>
        <button part="trigger" class="trigger interactive" id="trigger" type="button" aria-expanded=${String(this.open)}
          aria-controls="panel" ?disabled=${this.disabled} @click=${this.onClick}>
          <slot name="start"></slot>
          <span class="label"><span class="title"><slot name="heading">${this.heading}</slot></span>
            <span class="description" part="description" ?hidden=${!hasDescription}><slot name="description">${this.description}</slot></span></span>
          <slot name="end"></slot>
          <bk-icon class="chevron" part="chevron" name="chevron-down"></bk-icon>
        </button>
      </div><span class="actions" ?hidden=${!this.slots.has("actions")}><slot name="actions"></slot></span></div>
      <div class="panel" part="panel" id="panel" role="region" aria-labelledby="trigger">
        <div class="clip" hidden=${this.open ? nothing : "until-found"} @beforematch=${this.onFound}><div class="content" part="content"><slot></slot></div></div>
      </div>`;
  }
}

define("bk-accordion-item", BkAccordionItem);

declare global {
  interface HTMLElementTagNameMap { "bk-accordion-item": BkAccordionItem; }
}
