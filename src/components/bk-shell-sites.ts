import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-shell-sites.js";
import "#bk/i18n/parts/de/components/bk-shell-sites.js";
import "#bk/i18n/parts/load/components/bk-shell-sites.js";
// end of texts

/**
 * A dark row of links to the other sites of an organisation, above the header of the app. Put it in
 * the `banner` slot of `<bk-shell-app>`.
 *
 * ```html
 * <bk-shell-sites slot="banner">
 *   <a href="/" aria-current="page">Commons</a>
 *   <a href="https://community.example.com">Community</a>
 *   <a slot="end" href="https://docs.example.com">Documentation</a>
 * </bk-shell-sites>
 * ```
 *
 * The links are plain `<a>` elements. Mark the site that the user is on with `aria-current="page"`.
 * Links in the `end` slot are at the end of the row: tools and the account. The row has the width
 * and the padding of the header of the app (the page width in a page without a sidebar, `--bk-app-header-width`, `--bk-app-region-padding`), so the
 * text of its links aligns with the brand in the header.
 *
 * The row is always one line. When the links do not fit (a phone), the row scrolls sideways, and
 * the links fade out at its edges. The row is a scope in the dark colours of the palette (the ink), in both themes.
 *
 * i18n keys: sites (landmark name; `label` overrides).
 *
 * @tag bk-shell-sites
 * @slot - Links to the sites, at the start of the row.
 * @slot end - Links at the end of the row: tools, the account.
 * @csspart base - The navigation landmark.
 * @csspart row - The row that contains the links and scrolls.
 * @cssprop --bk-shell-sites-bg - Background (default --bk-bg of the dark scope: the ink).
 * @cssprop --bk-shell-sites-fg - Link colour (default --bk-text-muted).
 * @cssprop --bk-shell-sites-fg-hover - Link colour on hover (default --bk-text).
 * @cssprop --bk-shell-sites-current-fg - Colour of the link with `aria-current` (default --bk-accent-text).
 * @cssprop --bk-shell-sites-height - Height of the row (default --bk-control-sm; at least --bk-target-min).
 * @cssprop --bk-shell-sites-font-size - Text size (default --bk-text-sm).
 * @cssprop --bk-shell-sites-gap - Space between the links (default --bk-space-1).
 * @cssprop --bk-shell-sites-padding-block - Space above and below the links (default --bk-space-1-5).
 * @cssprop --bk-shell-sites-padding-inline - Space beside the text of the first and the last link (default: the padding of the app header).
 * @cssprop --bk-shell-sites-link-padding - Space beside the text of a link (default --bk-space-2).
 * @a11y A `<nav>` landmark with a name (`label`, else "Sites"). The links are native links in the Tab order. The current site has `aria-current="page"`; the component also marks it with weight and colour, not with colour only.
 */
export class BkShellSites extends BkElement {
  static properties = { label: {} };

  /** Landmark name (default: i18n `sites`). */
  declare label: string;

  private i18n = new LocalizeController(this);
  /** The state `bk-scope`: the scope block of the tokens derives the dark colours inside the row (see :host). */
  private internals = this.attachInternals();

  constructor() {
    super();
    this.label = "";
    this.internals.states.add("bk-scope");
  }

  static styles = [base, css`
    /* The row is a dark scope: the scope block derives the colours of the dark ink page inside it. */
    :host {
      display: block; color-scheme: dark; --bk-bg-dark: var(--bk-ink-lightness, 0.22); --bk-dark-true: 1;
      background: var(--bk-shell-sites-bg, var(--bk-bg)); color: var(--bk-text);
      font-size: var(--bk-shell-sites-font-size, var(--bk-text-sm)); line-height: var(--bk-line-height-tight);
    }
    /* The padding of the app header (bk-shell-app): the text of the first link starts where the brand starts. */
    .row {
      --_bk-shell-sites-lp: var(--bk-shell-sites-link-padding, var(--bk-space-2));
      --_bk-shell-sites-pad: var(--bk-shell-sites-padding-inline, max(var(--bk-app-region-padding, var(--bk-space-4)), calc((100% - var(--_bk-shell-header-width, var(--bk-app-header-width, 100%))) / 2)));
      --_bk-shell-sites-edge: max(0px, calc(var(--_bk-shell-sites-pad) - var(--_bk-shell-sites-lp)));
      display: flex; justify-content: space-between; gap: var(--bk-space-components);
      padding-inline: var(--_bk-shell-sites-edge); padding-block: var(--bk-shell-sites-padding-block, var(--bk-space-1-5));
      overflow-x: auto; scrollbar-width: none; overscroll-behavior-x: contain;
      /* The links fade out where they scroll past the edge. At rest the fade lies on the padding only. */
      mask-image: linear-gradient(to right, transparent, currentColor var(--_bk-shell-sites-edge), currentColor calc(100% - var(--_bk-shell-sites-edge)), transparent);
    }
    .row::-webkit-scrollbar { display: none; }
    .group { display: flex; flex: none; gap: var(--bk-shell-sites-gap, var(--bk-space-1)); }
    ::slotted(a) {
      display: inline-flex; align-items: center; white-space: nowrap;
      min-block-size: max(var(--bk-shell-sites-height, var(--bk-control-sm)), var(--bk-target-min));
      padding-inline: var(--_bk-shell-sites-lp);
      color: var(--bk-shell-sites-fg, var(--bk-text-muted)); text-decoration: none;
      border-radius: var(--bk-radius-sm);
      transition: color var(--bk-duration-fast) var(--bk-ease), background-color var(--bk-duration-fast) var(--bk-ease);
    }
    @media (hover: hover) {
      ::slotted(a:hover) { color: var(--bk-shell-sites-fg-hover, var(--bk-text)); background: var(--bk-hover); }
    }
    ::slotted(a:active) { background: var(--bk-pressed); }
    /* Inside a scrolling row the ring stays inside the link: the row would clip an outer one. */
    ::slotted(a:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    ::slotted(a[aria-current]:not([aria-current="false"])) {
      color: var(--bk-shell-sites-current-fg, var(--bk-accent-text)); font-weight: var(--bk-weight-semibold);
    }
    @media (forced-colors: active) {
      :host { border-block-end: var(--bk-border-width) solid CanvasText; }
      ::slotted(a[aria-current]:not([aria-current="false"])) { text-decoration: underline; }
    }
  `];

  render() {
    return html`<nav part="base" aria-label=${this.label || this.i18n.t("sites")}>
      <div class="row" part="row">
        <div class="group"><slot></slot></div>
        <div class="group"><slot name="end"></slot></div>
      </div>
    </nav>`;
  }
}

define("bk-shell-sites", BkShellSites);

declare global {
  interface HTMLElementTagNameMap { "bk-shell-sites": BkShellSites; }
}
