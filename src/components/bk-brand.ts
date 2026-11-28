import { LitElement, css, html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { define } from "../internal/define.js";
import { SlotController } from "../internal/slots.js";
import { base, interactive, srOnly } from "../internal/styles.js";

/**
 * The name of an app with its mark. With `href` it is a real `<a>`, otherwise plain text.
 *
 * ```html
 * <bk-brand slot="sidebar-header" href="/"><img slot="start" src="/logo.svg" alt="" />Gallery</bk-brand>
 * ```
 *
 * In the `sidebar-header` of a collapsed `<bk-shell-app>` the shell sets `collapsed`: the mark stays
 * where it is, over the rail icons, and the name is only hidden visually, so it still names the link. Give the
 * mark an empty `alt` or `aria-hidden`: the name is the brand's accessible name.
 *
 * @slot - The name. May hold more than text (a muted suffix).
 * @slot start - The mark: logo image, svg or icon.
 * @csspart brand - The `<a>`, or the `<span>` without `href`.
 * @cssprop --bk-brand-gap - Space between mark and name (default --bk-space-2).
 * @cssprop --bk-brand-fg - Text colour (default --bk-text).
 * @cssprop --bk-brand-font-size - Font size of the name (default --bk-text-md).
 * @cssprop --bk-brand-font-weight - Font weight of the name (default --bk-weight-semibold).
 * @cssprop --bk-brand-mark-box - Width of the box the mark is centred in (default: the mark's own width; `<bk-shell-app>` sets it in the sidebar, so marks of any size sit over the nav icons).
 * @cssprop --bk-brand-mark-size - Size of a slotted `img`, `svg` or `bk-icon` (default --bk-icon-lg).
 * @cssprop --bk-brand-padding - Room around a link for its hover background and focus ring; it takes no space in the layout (default --bk-space-1).
 * @cssprop --bk-brand-radius - Corners of the hover background and focus ring (default --bk-radius-sm).
 * @cssprop --bk-brand-hover-bg - Background of a hovered link (default --bk-hover).
 * @cssprop --bk-brand-active-bg - Background of a pressed link (default --bk-pressed).
 *
 * @tag bk-brand
 */
export class BkBrand extends LitElement {
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static properties = {
    href: {},
    target: {},
    rel: {},
    download: {},
    collapsed: { type: Boolean, reflect: true },
  };

  /** Link target URL. Without it the brand is plain text. */
  declare href: string | undefined;
  /** Link target (`_blank` opens a new tab). */
  declare target: string | undefined;
  /** Link relation; defaults to `noopener noreferrer` with `target="_blank"`. */
  declare rel: string | undefined;
  /** Downloads the link target, optionally under this file name. */
  declare download: string | undefined;
  /** Only the mark shows. Set by `<bk-shell-app>` in the rail; set it yourself when using the brand elsewhere. */
  declare collapsed: boolean;

  private slots = new SlotController(this);

  constructor() {
    super();
    this.collapsed = false;
  }

  connectedCallback() {
    super.connectedCallback();
    // A brand name is a name: a page translator leaves it alone (the slotted text is the host's own content).
    if (!this.hasAttribute("translate")) this.setAttribute("translate", "no");
  }

  static styles = [base, srOnly, interactive, css`
    :host { display: inline-flex; min-width: 0; vertical-align: middle; }
    .brand {
      position: relative; display: flex; align-items: center; gap: var(--bk-brand-gap, var(--bk-space-2)); min-width: 0;
      font-size: var(--bk-brand-font-size, var(--bk-text-md)); font-weight: var(--bk-brand-font-weight, var(--bk-weight-semibold));
      color: var(--bk-brand-fg, var(--bk-text)); text-decoration: none;
    }
    a.brand {
      padding: var(--bk-brand-padding, var(--bk-space-1)); margin: calc(-1 * var(--bk-brand-padding, var(--bk-space-1)));
      border-radius: var(--bk-brand-radius, var(--bk-radius-sm));
      --_hover: var(--bk-brand-hover-bg, var(--bk-hover));
      --_pressed: var(--bk-brand-active-bg, var(--bk-pressed));
    }
    .name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .mark { display: grid; place-items: center; flex: none; inline-size: var(--bk-brand-mark-box, auto); }
    ::slotted(img), ::slotted(svg), ::slotted(bk-icon) {
      inline-size: var(--bk-brand-mark-size, var(--bk-icon-lg)); block-size: var(--bk-brand-mark-size, var(--bk-icon-lg));
      --bk-icon-size: var(--bk-brand-mark-size, var(--bk-icon-lg));
    }
  `];

  /** Read-only: the name does not fit and ends with an ellipsis. `<bk-shell-app>` reads it to let header items give way first. */
  get truncated() {
    const name = this.renderRoot?.querySelector<HTMLElement>(".name");
    return !!name && !this.collapsed && name.scrollWidth > name.clientWidth + 1;
  }

  render() {
    const inner = html`<span class="mark" ?hidden=${!this.slots.has("start")}><slot name="start"></slot></span><span class="name ${this.collapsed ? "sr-only" : ""}"><slot></slot></span>`;
    if (this.href === undefined) return html`<span class="brand" part="brand" translate="no">${inner}</span>`;
    return html`<a class="brand interactive" part="brand" translate="no" href=${this.href} target=${ifDefined(this.target)}
      rel=${ifDefined(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : undefined))}
      download=${this.download ?? nothing}>${inner}</a>`;
  }
}

define("bk-brand", BkBrand);

declare global {
  interface HTMLElementTagNameMap { "bk-brand": BkBrand; }
}
