import { headingText } from "../internal/heading-text.js";
import { LitElement, css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { emitToggle } from "../internal/events.js";
import { SlotController } from "../internal/slots.js";
import { StateController } from "../internal/state.js";
import { base, interactive } from "../internal/styles.js";
import "./bk-icon.js";
import "../icons/set/chevron-down.js";
class BkAccordionItem extends BkElement {
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties = {
    heading: {},
    description: {},
    variant: { reflect: true, useDefault: true },
    level: { type: Number },
    open: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    persistKey: { attribute: "persist-key" }
  };
  slots = new SlotController(this);
  /** `open` as the markup sets it. The item returns to this value when the app removes the stored entry. */
  authored;
  stored = new StateController(this, () => this.persistKey && `accordion-item:${this.persistKey}`, {
    onChange: (v) => {
      this.authored ??= this.open;
      this.open = typeof v === "boolean" ? v : this.authored;
    }
  });
  /** The plain text of the heading: the text of the `heading` slot (also with markup), otherwise the `heading` attribute. Read-only. */
  get headingText() {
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
    if (open === this.open)
      return;
    this.open = open;
    this.stored.set(open);
    emitToggle(this, open);
  }
  /** Find-in-page or a #fragment found text in the closed content: open the item. */
  onFound() {
    if (!this.disabled)
      this.toggle(true);
  }
  onClick() {
    if (!this.disabled)
      this.toggle();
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
export {
  BkAccordionItem
};
//# sourceMappingURL=bk-accordion-item.js.map
