import { LitElement, css, html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { controlsList, type AriaForwarding, type TriggerAria } from "../internal/anchor.js";
import { define } from "../internal/define.js";
import { LinkController } from "../internal/link.js";
import { base } from "../internal/styles.js";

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
 * It uses the font size of the text around it and does not wrap (a `title` link wraps). With `target="_blank"` it
 * sets `rel="noopener noreferrer"` unless `rel` is set. Keyboard focus shows the focus ring.
 *
 * @slot - The link text.
 * @csspart link - The `<a>`.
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
 *
 * @fires {CustomEvent<NavigateDetail>} navigate - The user makes a plain click on the link (primary button, no modifier key, no other `target`, no `download`). `detail.href` is the resolved address. Bubbles, composed, cancelable: `preventDefault()` stops the browser, and the router of the app handles the navigation.
 * @tag bk-link
 * @a11y A native `<a>` with the keyboard and the context menu of a link. A link that opens a popup has `aria-haspopup`, `aria-expanded` and `aria-controls` through `setTriggerAria()`.
 */
export class BkLink extends LitElement implements AriaForwarding {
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

  static styles = [base, css`
    :host { display: inline; white-space: nowrap; }
    a {
      color: var(--bk-link-fg, var(--bk-accent-text));
      text-decoration: underline; text-decoration-color: var(--bk-link-underline, color-mix(in oklch, currentColor 35%, transparent));
      text-underline-offset: var(--bk-link-underline-offset, 0.15em);
      border-radius: var(--bk-link-radius, var(--bk-radius-sm)); outline: none;
    }
    @media (hover: hover) {
      a:hover { color: var(--bk-link-hover-fg, var(--bk-link-fg, var(--bk-accent-text))); text-decoration-color: currentColor; }
    }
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
    a:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    @media (forced-colors: active) { a { color: LinkText; } a:focus-visible { outline-color: Highlight; } }
  `];

  render() {
    const f = this.forwarded;
    return html`<a part="link" href=${ifDefined(this.links.href(this.href))} @click=${this.links.click} target=${ifDefined(this.target)}
      rel=${ifDefined(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : undefined))}
      download=${ifDefined(this.download)} aria-haspopup=${ifDefined(f.haspopup ?? undefined)}
      aria-expanded=${ifDefined(f.expanded === null ? undefined : String(f.expanded))}
      .ariaControlsElements=${controlsList(f.controls)} aria-description=${ifDefined(f.description ?? undefined)}><slot></slot></a>`;
  }
}

define("bk-link", BkLink);

declare global {
  interface HTMLElementTagNameMap { "bk-link": BkLink; }
}
