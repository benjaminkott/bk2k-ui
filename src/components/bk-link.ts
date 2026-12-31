import { LitElement, css, html, nothing, unsafeCSS } from "lit";
import { BkElement } from "../internal/element.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { controlsList, type AriaForwarding, type TriggerAria } from "../internal/anchor.js";
import { define } from "../internal/define.js";
import { LinkController } from "../internal/link.js";
import { linkFocus, linkHover, linkRest } from "../internal/link-styles.js";
import { base, srOnly } from "../internal/styles.js";
import { LocalizeController } from "../i18n.js";
import "./bk-icon.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/external.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-link.js";
import "#bk/i18n/parts/de/components/bk-link.js";
import "#bk/i18n/parts/load/components/bk-link.js";
// end of texts

export type { NavigateDetail } from "../internal/link.js";

/**
 * A text link: a real `<a>` in the text's size, for a link at the end of a row ("Open in the editor")
 * or inside running text ("See all usage").
 *
 * ```html
 * <bk-item>Source<bk-link slot="end" href="https://example.com/editor" target="_blank">Open in the editor</bk-link></bk-item>
 * <bk-text variant="small" muted>412 requests at API prices. <bk-link variant="inline" href="#/usage">See all usage</bk-link></bk-text>
 * ```
 *
 * - `variant="standalone"` (default): in the accent text colour with a faint underline that is
 *   full on hover. For a link that is alone, at the end of a row or under a block. The
 *   underline shows that it is a link also where the accent has no hue.
 * - `variant="inline"`: in the colour of the text around it, always underlined. For a link inside
 *   a sentence, where the underline shows that it is a link.
 * - `variant="quiet"`: in the muted text colour without an underline; hover sets the text
 *   colour and the underline. For a list of links whose position shows that they are links (the link
 *   columns of a footer, a sitemap). Each link is at least `--bk-space-6` tall, and its hit area is at least `--bk-target-min`. Do not use it
 *   inside a sentence.
 * - `variant="title"`: the text of a heading is the link (a teaser, an entry of a list of articles).
 *   It uses the colour, the size and the weight of the heading, wraps like the heading and shows the
 *   underline on hover. Put it in the heading: `<bk-text variant="h3" level="3"><bk-link variant="title">`.
 *
 * It uses the font size of the text around it and does not wrap (an `inline` link wraps as the text
 * around it, a `title` link as the heading). With `target="_blank"` it
 * sets `rel="noopener noreferrer"` unless `rel` is set. It also shows the `external` icon after the text, and a screen
 * reader hears "(opens in a new tab)". To hide the icon, set `bk-link::part(new-tab) { display: none }`; the text stays.
 * Keyboard focus shows the focus ring.
 *
 * A plain `<a href>` in the content of an app has the look of a standalone link, with the same tokens. Use `bk-link` for
 * another variant, for the icon and the text of a new tab, and for a link that the router of the app handles
 * (`navigate`). Use a plain `<a>` in HTML that the app does not build from elements (a text from a CMS), and where a
 * component asks for one (`bk-breadcrumbs`, `data-row-link` in `bk-table`).
 *
 * @slot - The link text.
 * @csspart link - The `<a>`.
 * @csspart new-tab - The icon after the text of a link with `target="_blank"`.
 * @cssprop --bk-link-fg - Colour of a standalone link (default --bk-accent-text).
 * @cssprop --bk-link-hover-fg - Colour of a standalone link on hover (default --bk-link-fg).
 * @cssprop --bk-link-inline-fg - Colour of an inline link (default the colour of the text around it).
 * @cssprop --bk-link-quiet-fg - Colour of a quiet link (default --bk-text-muted).
 * @cssprop --bk-link-quiet-hover-fg - Colour of a quiet link on hover (default --bk-text).
 * @cssprop --bk-link-title-fg - Colour of a title link (default the colour of the heading).
 * @cssprop --bk-link-title-hover-fg - Colour of a title link on hover (default the colour of the heading).
 * @cssprop --bk-link-underline - Underline colour of a standalone link at rest (default the link colour at 35 %).
 * @cssprop --bk-link-underline-offset - Space between the text and its underline (default 0.15em).
 * @cssprop --bk-link-radius - Corner radius of the focus ring (default --bk-radius-sm).
 * @cssprop --bk-link-new-tab-gap - Space between the text and the icon of a link with `target="_blank"` (default --bk-space-1).
 * @cssprop --bk-link-new-tab-size - Size of that icon (default --bk-icon-xs).
 *
 * @fires {CustomEvent<NavigateDetail>} navigate - The user makes a plain click on the link (primary button, no modifier key, no other `target`, no `download`). `detail.href` is the resolved address. Bubbles, composed, cancelable: `preventDefault()` stops the browser, and the router of the app handles the navigation.
 * @tag bk-link
 * @a11y A native `<a>` with the keyboard and the context menu of a link. A link that opens a popup has `aria-haspopup`, `aria-expanded` and `aria-controls` through `setTriggerAria()`.
 */
export class BkLink extends BkElement implements AriaForwarding {
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static properties = {
    href: {},
    variant: { reflect: true, useDefault: true },
    target: {},
    rel: {},
    download: {},
  };

  /** The address that the link opens. */
  declare href: string | undefined;
  /**
   * `standalone` (default): accent colour, faint underline, full on hover. `inline`: the text's colour, underlined.
   * `quiet`: muted, no underline at rest. `title`: the text of a heading, underline on hover.
   */
  declare variant: "standalone" | "inline" | "quiet" | "title";
  /** Link target, passed to the inner `<a>` when `href` is set. */
  declare target: string | undefined;
  /** Link `rel`, passed to the inner `<a>` when `href` is set. */
  declare rel: string | undefined;
  /** File name for a download, passed to the inner `<a>` when `href` is set. */
  declare download: string | undefined;

  private forwarded: { haspopup: string | null; expanded: boolean | null; controls?: Element | readonly Element[] | null; description: string | null } =
    { haspopup: null, expanded: null, description: null };

  private links = new LinkController(this);
  private i18n = new LocalizeController(this);

  constructor() {
    super();
    this.variant = "standalone";
  }

  /** Trigger ARIA of a popover or tooltip goes on the inner `<a>` (see setTriggerAria). */
  forwardAria(aria: TriggerAria) {
    const f = this.forwarded;
    this.forwarded = {
      haspopup: aria.haspopup === undefined ? f.haspopup : aria.haspopup,
      expanded: aria.expanded === undefined ? f.expanded : aria.expanded,
      controls: aria.controls === undefined ? f.controls : aria.controls,
      description: aria.description === undefined ? f.description : aria.description,
    };
    this.requestUpdate();
  }

  static styles = [base, srOnly, css`
    :host { display: inline; white-space: nowrap; }
    a {${unsafeCSS(linkRest)}
    }
    @media (hover: hover) {
      a:hover { ${unsafeCSS(linkHover)} }
    }
    /* A link in a text wraps as the text around it. */
    :host([variant="inline"]) { white-space: inherit; }
    :host([variant="inline"]) a { color: var(--bk-link-inline-fg, inherit); text-decoration-color: currentColor; }
    /* A quiet link stands in a list of links: each one is a target of the smallest size (WCAG 2.5.8). */
    :host([variant="quiet"]) a {
      position: relative; display: inline-flex; align-items: center; min-block-size: var(--bk-space-6);
      color: var(--bk-link-quiet-fg, var(--bk-text-muted)); text-decoration-color: transparent;
    }
    :host([variant="quiet"]) a::before { content: ""; position: absolute; inset-inline: 0; inset-block: min(0px, max(calc(-1 * var(--bk-space-1)), calc((100% - var(--bk-target-min)) / 2))); }
    @media (hover: hover) {
      :host([variant="quiet"]) a:hover { color: var(--bk-link-quiet-hover-fg, var(--bk-text)); text-decoration-color: currentColor; }
    }
    /* A title link is the text of a heading: its colour, and it wraps like the heading. */
    :host([variant="title"]) { white-space: normal; }
    :host([variant="title"]) a { color: var(--bk-link-title-fg, inherit); text-decoration-color: transparent; }
    @media (hover: hover) {
      :host([variant="title"]) a:hover { color: var(--bk-link-title-hover-fg, inherit); text-decoration-color: currentColor; }
    }
    /* The icon of a link that opens a new tab: after the text, on the baseline, without an underline. */
    .new-tab {
      display: inline-block; vertical-align: baseline; margin-inline-start: var(--bk-link-new-tab-gap, var(--bk-space-1));
      --bk-icon-size: var(--bk-link-new-tab-size, var(--bk-icon-xs)); color: inherit;
    }
    :host(:dir(rtl)) .new-tab { scale: -1 1; }
    :host([variant="quiet"]) :is(.tail, .at) { display: contents; }
    /* A line can break before an inline block. So in a link that wraps, a padding after a word joiner keeps the room, and
       the icon stands in it: it stays with the last word. The font size of 0 puts the bottom of .at on the baseline. */
    :host(:is([variant="inline"], [variant="title"])) .tail {
      padding-inline-start: calc(var(--bk-link-new-tab-gap, var(--bk-space-1)) + var(--bk-link-new-tab-size, var(--bk-icon-xs)));
    }
    :host(:is([variant="inline"], [variant="title"])) .at { position: relative; font-size: 0; }
    :host(:is([variant="inline"], [variant="title"])) .new-tab { position: absolute; inset-inline-end: 0; inset-block-end: 0; margin: 0; }
    a:focus-visible { ${unsafeCSS(linkFocus)} }
    @media (forced-colors: active) { a { color: LinkText; } a:focus-visible { outline-color: Highlight; } }
  `];

  render() {
    const f = this.forwarded;
    return html`<a part="link" href=${ifDefined(this.links.href(this.href))} @click=${this.links.click} target=${ifDefined(this.target)}
      rel=${ifDefined(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : undefined))}
      download=${ifDefined(this.download)} aria-haspopup=${ifDefined(f.haspopup ?? undefined)}
      aria-expanded=${ifDefined(f.expanded === null ? undefined : String(f.expanded))}
      .ariaControlsElements=${controlsList(f.controls)} aria-description=${ifDefined(f.description ?? undefined)}><slot></slot>${this.target === "_blank"
        ? html`<span class="tail" part="new-tab" aria-hidden="true"><span class="at">&NoBreak;<bk-icon class="new-tab" name="external"></bk-icon></span></span><span class="sr-only">${this.i18n.t("opensInNewTab")}</span>`
        : nothing}</a>`;
  }
}

define("bk-link", BkLink);

declare global {
  interface HTMLElementTagNameMap { "bk-link": BkLink; }
}
