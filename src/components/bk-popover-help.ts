import { LitElement, css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { emitLifecycle } from "../internal/events.js";
import { base } from "../internal/styles.js";
import "./bk-button.js";
import "./bk-popover.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/info.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-popover-help.js";
import "#bk/i18n/parts/de/components/bk-popover-help.js";
import "#bk/i18n/parts/load/components/bk-popover-help.js";
// end of texts

/**
 * A small info button that opens a short explanation on click (a toggletip). Put it next to a label, a
 * field or a term that needs a note.
 *
 * ```html
 * <bk-popover-help heading="Retention">Backups are kept for 30 days.</bk-popover-help>
 * ```
 *
 * It opens on click or Enter/Space, never on hover, so touch and keyboard users get the same text.
 * Esc or a click outside closes it, and the focus stays on the button. `label` names the button
 * (default: the i18n text `moreInformation`). `heading` names the panel. Without `heading`, the button names it.
 *
 * @slot - The explanation. Keep it short. For more information, link to a page.
 * @csspart button - The inner icon `<bk-button>`.
 * @csspart popover - The inner `<bk-popover>`.
 * @csspart heading - The heading in the panel.
 * @cssprop --bk-popover-help-fg - Icon colour (default --bk-text-muted).
 * @cssprop --bk-popover-help-heading-size - Size of the heading (default --bk-type-body).
 * @cssprop --bk-popover-help-heading-weight - Weight of the heading (default --bk-weight-semibold).
 * @cssprop --bk-popover-help-gap - Space between heading and text (default --bk-space-1).
 * @cssprop --bk-popover-help-max-width - Maximum width of the panel (default --bk-popup-width-sm).
 * @cssprop --bk-popover-* - Panel tokens. See `<bk-popover>`.
 * @fires {Event} open - Fires after the panel opens. Does not bubble.
 * @fires {Event} close - Fires after the panel closes. Does not bubble.
 *
 * @tag bk-popover-help
 * @keyboard Enter, Space - On the button: open or close the help text.
 * @keyboard Escape - Close the help text. The focus stays on the button.
 * @a11y An icon button with a name (`label`) and a `<bk-popover>`. It opens on a click or a key, never on hover, so touch and keyboard users get the same text.
 */
export class BkPopoverHelp extends BkElement {
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static properties = {
    heading: {},
    label: {},
    placement: { reflect: true, useDefault: true },
    size: { reflect: true, useDefault: true },
  };

  /** Short heading in the panel. It also names the panel. */
  declare heading: string | undefined;
  /** Accessible name of the button (default: i18n `moreInformation`). */
  declare label: string | undefined;
  /** Side and alignment of the panel, as on `<bk-popover>`. */
  declare placement: string;
  /** Height of the button: `sm` (default), `md`, `lg`. */
  declare size: "sm" | "md" | "lg";

  private readonly i18n = new LocalizeController(this);

  constructor() {
    super();
    this.placement = "bottom-start";
    this.size = "sm";
  }

  static styles = [base, css`
    :host { display: inline-flex; vertical-align: middle; }
    bk-button { --bk-button-quiet-fg: var(--bk-popover-help-fg, var(--bk-text-muted)); }
    bk-popover { --bk-popover-max-width: var(--bk-popover-help-max-width, var(--bk-popup-width-sm)); }
    .content { display: grid; gap: var(--bk-popover-help-gap, var(--bk-space-1)); }
    .heading {
      margin: 0; font-size: var(--bk-popover-help-heading-size, var(--bk-type-body));
      font-weight: var(--bk-popover-help-heading-weight, var(--bk-weight-semibold));
    }
  `];

  /** Opens the panel. */
  show() { this.inner?.show(); }
  /** Closes the panel. */
  hide() { this.inner?.hide(); }

  private get inner() {
    return this.renderRoot?.querySelector("bk-popover") ?? null;
  }

  render() {
    const name = this.label || this.i18n.t("moreInformation");
    return html`<bk-popover part="popover" placement=${this.placement} label=${this.heading || name}
      @open=${() => emitLifecycle(this, "open")} @close=${() => emitLifecycle(this, "close")}>
      <bk-button slot="trigger" part="button" variant="quiet" size=${this.size} icon="info" label=${name}></bk-button>
      <div class="content">${this.heading ? html`<p class="heading" part="heading">${this.heading}</p>` : nothing}<slot></slot></div>
    </bk-popover>`;
  }
}

define("bk-popover-help", BkPopoverHelp);

declare global {
  interface HTMLElementTagNameMap { "bk-popover-help": BkPopoverHelp; }
}
