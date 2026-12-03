import { LitElement, css, html, nothing } from "lit";
import { define } from "../internal/define.js";
import { SlotController } from "../internal/slots.js";
import { base, headingType } from "../internal/styles.js";
import "./bk-icon-tile.js";

/**
 * Placeholder for an empty list, a search without results or a first-run screen: icon, heading,
 * a short explanation and the actions that get the user going.
 *
 * In a flex column that is taller than it (a pane, the body of a panel, a view that fills the
 * window) it sits in the middle. Do not centre it with a margin of your own.
 *
 * @slot - Explanation text.
 * @slot icon - Custom visual instead of `icon` (illustration, `<bk-spinner>`, ...).
 * @slot heading - Rich heading instead of the `heading` attribute.
 * @slot actions - Buttons; wrapped in a centred cluster.
 * @csspart base - The wrapper.
 * @csspart icon - The icon circle (a `<bk-icon-tile>`).
 * @csspart heading - The heading.
 * @csspart body - The explanation.
 * @csspart actions - The actions row.
 * @cssprop --bk-empty-state-padding - Padding (default --bk-space-10).
 * @cssprop --bk-empty-state-gap - Gap between icon, heading, text and actions (default --bk-space-3).
 * @cssprop --bk-empty-state-max-width - Max width of the text (default 42ch).
 * @cssprop --bk-empty-state-icon-size - Diameter of the icon circle (default twice --bk-icon-lg).
 * @cssprop --bk-empty-state-icon-bg - Icon circle background (default --bk-surface-2).
 * @cssprop --bk-empty-state-icon-color - Icon colour (default --bk-text-muted).
 * @cssprop --bk-empty-state-border - Border of variant=dashed (default --bk-line-mid).
 * @cssprop --bk-empty-state-radius - Corner radius of variant=dashed (default --bk-radius-lg).
 *
 * @tag bk-empty-state
 * @a11y Static content. `heading` is a heading of `level`; the icon is decoration.
 */
export class BkEmptyState extends LitElement {
  static properties = {
    icon: {},
    heading: {},
    level: { type: Number },
    variant: { reflect: true },
  };

  /** Icon name shown in a soft circle. */
  declare icon: string | undefined;
  /** Heading text; use the `heading` slot for rich markup. */
  declare heading: string;
  /** Heading level for the document outline (default 2). */
  declare level: 1 | 2 | 3 | 4 | 5 | 6;
  /** `plain` (default) or `dashed` (dashed outline, for example for drop zones and empty panels). */
  declare variant: "plain" | "dashed";

  constructor() {
    super();
    this.heading = "";
    this.level = 2;
    this.variant = "plain";
  }

  static styles = [base, css`
    /* In a container with room to spare (a flex column: a pane, a panel body) it sits in the middle. */
    :host { display: block; margin-block: auto; }
    .wrap {
      display: flex; flex-direction: column; align-items: center; text-align: center; gap: var(--bk-empty-state-gap, var(--bk-space-3));
      padding: var(--bk-empty-state-padding, var(--bk-space-10)); color: var(--bk-text);
    }
    :host([variant="dashed"]) .wrap { border: 1.5px dashed var(--bk-empty-state-border, var(--bk-line-mid)); border-radius: var(--bk-empty-state-radius, var(--bk-radius-lg)); }
    /* A neutral icon tile, as a circle */
    .icon {
      margin-bottom: var(--bk-space-1);
      --bk-icon-tile-size: var(--bk-empty-state-icon-size, calc(2 * var(--bk-icon-lg)));
      --bk-icon-tile-icon-size: var(--bk-icon-lg);
      --bk-icon-tile-radius: var(--bk-radius-full);
      --bk-icon-tile-bg: var(--bk-empty-state-icon-bg, var(--bk-surface-2));
      --bk-icon-tile-fg: var(--bk-empty-state-icon-color, var(--bk-text-muted));
    }
    .heading, ::slotted([slot="heading"]) { margin: 0; font-size: var(--bk-type-lead); font-weight: var(--bk-weight-heading, var(--bk-weight-semibold)); ${headingType} line-height: var(--bk-line-height-heading); }
    .body { max-width: var(--bk-empty-state-max-width, 42ch); color: var(--bk-text-muted); font-size: var(--bk-type-body); line-height: var(--bk-line-height-body); }
    .actions { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--bk-space-cluster); margin-top: var(--bk-space-2); }
  `];

  private slots = new SlotController(this);

  render() {
    return html`<div class="wrap" part="base">
      <slot name="icon">${this.icon ? html`<bk-icon-tile class="icon" part="icon" tone="neutral" icon=${this.icon}></bk-icon-tile>` : nothing}</slot>
      <slot name="heading">${this.heading ? html`<div class="heading" part="heading" role="heading" aria-level=${this.level}>${this.heading}</div>` : nothing}</slot>
      <div class="body" part="body" ?hidden=${!this.slots.has()}><slot></slot></div>
      <div class="actions" part="actions" ?hidden=${!this.slots.has("actions")}><slot name="actions"></slot></div>
    </div>`;
  }
}

define("bk-empty-state", BkEmptyState);

declare global {
  interface HTMLElementTagNameMap { "bk-empty-state": BkEmptyState; }
}
