import { LitElement, css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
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
 * Put a logo of your own in `start`: an `img` or an inline `svg` with a `viewBox`. The logo uses the mark
 * size as its height and keeps its ratio, so a wide logo stays wide. An svg in `currentColor` follows
 * the text colour in both themes. A wordmark (a logo that contains the name) needs no text. Set the
 * name as its `alt` (or `aria-label`) and leave the default slot empty.
 *
 * ```html
 * <bk-brand href="/"><img slot="start" src="/wordmark.svg" alt="Northwind" /></bk-brand>
 * ```
 *
 * In the `sidebar-header` of a collapsed `<bk-shell-app>`, the shell sets `collapsed`. The mark stays
 * in its place, over the rail icons. Only the visual name is hidden, so the name still names the link.
 * Set an empty `alt` or `aria-hidden` on the mark: the name is the accessible name of the brand.
 *
 * In a narrow row, only the name shrinks and ends with an ellipsis. The brand keeps at least the width of its mark.
 *
 * A page translator must not translate a brand name. The slotted name is content of the page, so
 * set `translate="no"` on the brand (or on the name). The brand does not set the attribute itself,
 * because the server HTML and the hydration of a framework see only the attributes of the app.
 *
 * ```html
 * <bk-brand href="/" translate="no">Northwind</bk-brand>
 * ```
 *
 * @slot - The name. Can contain more than text (a muted suffix).
 * @slot start - The mark: logo image, svg or icon.
 * @csspart brand - The `<a>`, or the `<span>` without `href`.
 * @cssprop --bk-brand-gap - Space between mark and name (default --bk-space-2).
 * @cssprop --bk-brand-fg - Text colour (default --bk-text).
 * @cssprop --bk-brand-font-size - Font size of the name (default --bk-text-md).
 * @cssprop --bk-brand-font-weight - Font weight of the name (default --bk-weight-semibold).
 * @cssprop --bk-brand-font - Font family of the name, for a wordmark in the display face (default: the font of the app).
 * @cssprop --bk-brand-transform - Text transform of the name, for example `uppercase` (default none).
 * @cssprop --bk-brand-mark-box - Width of the box that centres the mark (default: the width of the mark; `<bk-shell-app>` sets it in the sidebar, so marks of any size are over the nav icons).
 * @cssprop --bk-brand-mark-size - Height of a slotted `img` or `svg` (the width follows its ratio), size of a slotted `bk-icon` (default --bk-icon-lg).
 * @cssprop --bk-brand-padding - Space around a link for its focus ring (and an optional hover background); it needs no space in the layout (default --bk-space-1).
 * @cssprop --bk-brand-radius - Corners of the focus ring and of an optional hover background (default --bk-radius-sm).
 * @cssprop --bk-brand-hover-bg - Background of a hovered link (default transparent: a logo has no hover fill).
 * @cssprop --bk-brand-active-bg - Background of a pressed link (default transparent).
 *
 * @fires {CustomEvent<NavigateDetail>} navigate - The user makes a plain click on the link (primary button, no modifier key, no other `target`, no `download`). `detail.href` is the resolved address. Bubbles, composed, cancelable: `preventDefault()` stops the browser, and the router of the app handles the navigation.
 * @tag bk-brand
 * @a11y With `href` it is a native `<a>`, else plain text. A collapsed brand hides the name on screen and keeps it available to assistive technology.
 */
export class BkBrand extends BkElement {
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
    :host { display: inline-flex; min-width: min-content; vertical-align: middle; }
    .brand {
      /* The minimum of the name column is 0 and the mark column has the width of the mark. So the minimum width of the
         brand is the width of the mark and the gap, and only the name shrinks. */
      position: relative; display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, max-content);
      justify-content: start; align-items: center; gap: var(--bk-brand-gap, var(--bk-space-2)); min-width: 0;
      font-size: var(--bk-brand-font-size, var(--bk-text-md)); font-weight: var(--bk-brand-font-weight, var(--bk-weight-semibold));
      font-family: var(--bk-brand-font, inherit); text-transform: var(--bk-brand-transform, none);
      color: var(--bk-brand-fg, var(--bk-text)); text-decoration: none;
    }
    a.brand {
      padding: var(--bk-brand-padding, var(--bk-space-1)); margin: calc(-1 * var(--bk-brand-padding, var(--bk-space-1)));
      border-radius: var(--bk-brand-radius, var(--bk-radius-sm));
      /* A logo link has no fill under the pointer: the pointer cursor and the focus ring are enough. */
      --_bk-interactive-hover: var(--bk-brand-hover-bg, transparent);
      --_bk-interactive-pressed: var(--bk-brand-active-bg, transparent);
    }
    .brand.marked { grid-template-columns: max-content; }
    /* Clip only the inline axis: the ellipsis still works, and a tall display font keeps the tops and bottoms of its glyphs. */
    .name { min-width: 0; overflow-x: clip; overflow-y: visible; text-overflow: ellipsis; white-space: nowrap; }
    .mark { display: grid; place-items: center; inline-size: var(--bk-brand-mark-box, auto); }
    /* A logo takes the mark size as its height and keeps its ratio: a wide logo stays wide. */
    ::slotted(img), ::slotted(svg) { inline-size: auto; block-size: var(--bk-brand-mark-size, var(--bk-icon-lg)); }
    ::slotted(bk-icon) {
      inline-size: var(--bk-brand-mark-size, var(--bk-icon-lg)); block-size: var(--bk-brand-mark-size, var(--bk-icon-lg));
      --bk-icon-size: var(--bk-brand-mark-size, var(--bk-icon-lg));
    }
  `];

  /** Read-only: the name does not fit and ends with an ellipsis. `<bk-shell-app>` reads it so that the header items shrink first. */
  get truncated() {
    const name = this.renderRoot?.querySelector<HTMLElement>(".name");
    return !!name && !this.collapsed && name.scrollWidth > name.clientWidth + 1;
  }

  render() {
    const inner = html`<span class="mark" ?hidden=${!this.slots.has("start")}><slot name="start"></slot></span><span class="name ${this.collapsed ? "sr-only" : ""}" ?hidden=${!this.slots.has()}><slot></slot></span>`;
    const marked = this.slots.has("start") ? "marked" : "";
    if (this.href === undefined) return html`<span class="brand ${marked}" part="brand" translate="no">${inner}</span>`;
    return html`<a class="brand interactive ${marked}" part="brand" translate="no" href=${this.links.href(this.href)} @click=${this.links.click} target=${ifDefined(this.target)}
      rel=${ifDefined(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : undefined))}
      download=${this.download ?? nothing}>${inner}</a>`;
  }
}

define("bk-brand", BkBrand);

declare global {
  interface HTMLElementTagNameMap { "bk-brand": BkBrand; }
}
