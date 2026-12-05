import { LitElement, css, html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { define } from "../internal/define.js";
import { LinkController } from "../internal/link.js";
import { SlotController } from "../internal/slots.js";
import { base, interactive, srOnly } from "../internal/styles.js";

export type { NavigateDetail } from "../internal/link.js";

/**
 * The name of an app with its mark. With `href` it is a real `<a>`, otherwise plain text.
 *
 * ```html
 * <bk-brand slot="sidebar-header" href="/"><img slot="start" src="/logo.svg" alt="" />Gallery</bk-brand>
 * ```
 *
 * A logo of its own goes in `start`: an `img` or an inline `svg` with a `viewBox`. It takes the mark
 * size as its height and keeps its ratio, so a wide logo stays wide. An svg in `currentColor` follows
 * the text colour in both themes. A wordmark (a logo that holds the name) needs no text: give it the
 * name as its `alt` (or `aria-label`) and leave the default slot empty.
 *
 * ```html
 * <bk-brand href="/"><img slot="start" src="/wordmark.svg" alt="Northwind" /></bk-brand>
 * ```
 *
 * In the `sidebar-header` of a collapsed `<bk-shell-app>` the shell sets `collapsed`: the mark stays
 * where it is, over the rail icons, and the name is only hidden visually, so it still names the link. Give the
 * mark an empty `alt` or `aria-hidden`: the name is the brand's accessible name.
 *
 * A page translator must not translate a brand name. The slotted name is content of the page, so
 * write `translate="no"` on the brand (or on the name). The brand does not set the attribute itself:
 * the server HTML and the hydration of a framework see only the attributes of the app.
 *
 * ```html
 * <bk-brand href="/" translate="no">Northwind</bk-brand>
 * ```
 *
 * @slot - The name. Can hold more than text (a muted suffix).
 * @slot start - The mark: logo image, svg or icon.
 * @csspart brand - The `<a>`, or the `<span>` without `href`.
 * @cssprop --bk-brand-gap - Space between mark and name (default --bk-space-2).
 * @cssprop --bk-brand-fg - Text colour (default --bk-text).
 * @cssprop --bk-brand-font-size - Font size of the name (default --bk-text-md).
 * @cssprop --bk-brand-font-weight - Font weight of the name (default --bk-weight-semibold).
 * @cssprop --bk-brand-mark-box - Width of the box the mark is centred in (default: the mark's own width; `<bk-shell-app>` sets it in the sidebar, so marks of any size sit over the nav icons).
 * @cssprop --bk-brand-mark-size - Height of a slotted `img` or `svg` (the width follows its ratio), size of a slotted `bk-icon` (default --bk-icon-lg).
 * @cssprop --bk-brand-padding - Room around a link for its hover background and focus ring; it takes no space in the layout (default --bk-space-1).
 * @cssprop --bk-brand-radius - Corners of the hover background and focus ring (default --bk-radius-sm).
 * @cssprop --bk-brand-hover-bg - Background of a hovered link (default --bk-hover).
 * @cssprop --bk-brand-active-bg - Background of a pressed link (default --bk-pressed).
 *
 * @fires {CustomEvent<NavigateDetail>} navigate - A plain click on the link (primary button, no modifier key, no other `target`, no `download`); `detail.href` is the resolved address. Bubbles, composed; cancelable: `preventDefault()` stops the browser, and the router of the app takes over.
 * @tag bk-brand
 * @a11y With `href` a native `<a>`, else plain text. A collapsed brand hides the name on screen and keeps it for assistive technology.
 */
export class BkBrand extends LitElement {
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static properties = {
    href: {},
    target: {},
    rel: {},
    download: {},
    collapsed: { type: Boolean },
  };

  /** Link target URL. Without it the brand is plain text. */
  declare href: string | undefined;
  /** Link target (`_blank` opens a new tab). */
  declare target: string | undefined;
  /** Link relation; defaults to `noopener noreferrer` with `target="_blank"`. */
  declare rel: string | undefined;
  /** Downloads the link target, optionally under this file name. */
  declare download: string | undefined;
  /** Only the mark shows. Set by `<bk-shell-app>` in the rail; set it yourself when using the brand elsewhere. The brand does not reflect it. */
  declare collapsed: boolean;

  private slots = new SlotController(this);

  private links = new LinkController(this);

  constructor() {
    super();
    this.collapsed = false;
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
      --_bk-interactive-hover: var(--bk-brand-hover-bg, var(--bk-hover));
      --_bk-interactive-pressed: var(--bk-brand-active-bg, var(--bk-pressed));
    }
    .name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .mark { display: grid; place-items: center; flex: none; inline-size: var(--bk-brand-mark-box, auto); }
    /* A logo takes the mark size as its height and keeps its ratio: a wide logo stays wide. */
    ::slotted(img), ::slotted(svg) { inline-size: auto; block-size: var(--bk-brand-mark-size, var(--bk-icon-lg)); }
    ::slotted(bk-icon) {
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
    const inner = html`<span class="mark" ?hidden=${!this.slots.has("start")}><slot name="start"></slot></span><span class="name ${this.collapsed ? "sr-only" : ""}" ?hidden=${!this.slots.has()}><slot></slot></span>`;
    if (this.href === undefined) return html`<span class="brand" part="brand" translate="no">${inner}</span>`;
    return html`<a class="brand interactive" part="brand" translate="no" href=${this.links.href(this.href)} @click=${this.links.click} target=${ifDefined(this.target)}
      rel=${ifDefined(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : undefined))}
      download=${this.download ?? nothing}>${inner}</a>`;
  }
}

define("bk-brand", BkBrand);

declare global {
  interface HTMLElementTagNameMap { "bk-brand": BkBrand; }
}
