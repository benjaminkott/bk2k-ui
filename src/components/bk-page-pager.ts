import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { LinkController } from "../internal/link.js";
import { LocalizeController } from "../i18n.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";
import "./bk-icon.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/arrow-back.js";
import "../icons/set/arrow-forward.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-page-pager.js";
import "#bk/i18n/parts/de/components/bk-page-pager.js";
import "#bk/i18n/parts/load/components/bk-page-pager.js";
// end of texts

export type { NavigateDetail } from "../internal/link.js";

/**
 * Navigation from a page that the user reads in order: a link to the previous page and a link to the next page.
 * For the foot of a documentation page or the chapters of a guide. Numbered pages of a result list use
 * `bk-pagination`.
 *
 * ```html
 * <bk-page-pager previous-href="/install" previous-label="Install the library"
 *   next-href="/tokens" next-label="Set the tokens"></bk-page-pager>
 * <bk-page-pager previous-href="/chapter-2" next-href="/chapter-4"></bk-page-pager>
 * ```
 *
 * Each side is a real `<a>` with `rel="prev"` or `rel="next"`. It shows its direction ("Previous", "Next")
 * and, with `previous-label` or `next-label`, the title of the page under it. A side without `href` needs no
 * space, and the other side stays in its place: the next page is always at the end. The arrows follow the
 * writing direction.
 *
 * @slot previous - Rich content for the title of the previous page, instead of `previous-label`.
 * @slot next - Rich content for the title of the next page, instead of `next-label`.
 * @csspart nav - The `<nav>`.
 * @csspart previous - The link to the previous page.
 * @csspart next - The link to the next page.
 * @csspart direction - The line with the arrow and the direction word.
 * @csspart title - The title of a page.
 * @cssprop --bk-page-pager-gap - Space between the two links (default --bk-space-components).
 * @cssprop --bk-page-pager-row-gap - Space between the direction and the title (default --bk-space-1).
 * @cssprop --bk-page-pager-direction-fg - Colour of the direction line (default --bk-text-muted; without a title --bk-page-pager-title-fg).
 * @cssprop --bk-page-pager-direction-size - Size of the direction line (default --bk-type-small; without a title --bk-type-body).
 * @cssprop --bk-page-pager-title-fg - Colour of the title (default --bk-accent-text).
 * @cssprop --bk-page-pager-title-size - Size of the title (default --bk-type-body).
 * @cssprop --bk-page-pager-title-weight - Weight of the title (default --bk-weight-medium).
 * @cssprop --bk-page-pager-radius - Corner radius of the focus ring (default --bk-radius-sm).
 *
 * @a11y A `navigation` landmark named "More pages" (`label`). Each link has its direction and the title of its page as its name; the arrow is hidden.
 * @fires {CustomEvent<NavigateDetail>} navigate - The user makes a plain click on the link (primary button, no modifier key, no other `target`, no `download`). `detail.href` is the resolved address. Bubbles, composed, cancelable: `preventDefault()` stops the browser, and the router of the app handles the navigation.
 * @tag bk-page-pager
 */
export class BkPagePager extends BkElement {
  static properties = {
    previousHref: { attribute: "previous-href" },
    previousLabel: { attribute: "previous-label" },
    nextHref: { attribute: "next-href" },
    nextLabel: { attribute: "next-label" },
    label: {},
    previousText: { attribute: "previous-text" },
    nextText: { attribute: "next-text" },
  };

  /** Address of the previous page. Unset: no link to a previous page. */
  declare previousHref: string | undefined;
  /** Title of the previous page, under the direction word. */
  declare previousLabel: string | undefined;
  /** Address of the next page. Unset: no link to a next page. */
  declare nextHref: string | undefined;
  /** Title of the next page, under the direction word. */
  declare nextLabel: string | undefined;
  /** Name of the landmark (default "More pages"). */
  declare label: string | undefined;
  /** The direction word of the previous link (default "Previous"). */
  declare previousText: string | undefined;
  /** The direction word of the next link (default "Next"). */
  declare nextText: string | undefined;

  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);
  private links = new LinkController(this);

  static styles = [base, css`
    :host { display: block; }
    nav {
      display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--bk-page-pager-gap, var(--bk-space-components));
    }
    a {
      display: grid; align-content: center; row-gap: var(--bk-page-pager-row-gap, var(--bk-space-1));
      min-block-size: var(--bk-target-min); text-decoration: none; color: inherit; outline: none;
      border-radius: var(--bk-page-pager-radius, var(--bk-radius-sm));
    }
    a:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .next { grid-column: 2; justify-items: end; text-align: end; }
    .direction {
      display: inline-flex; align-items: center; gap: var(--bk-space-inline);
      color: var(--bk-page-pager-direction-fg, var(--bk-text-muted)); font-size: var(--bk-page-pager-direction-size, var(--bk-type-small));
      --bk-icon-size: 1.15em;
    }
    .title {
      color: var(--bk-page-pager-title-fg, var(--bk-accent-text)); font-size: var(--bk-page-pager-title-size, var(--bk-type-body));
      font-weight: var(--bk-page-pager-title-weight, var(--bk-weight-medium)); line-height: var(--bk-line-height-heading);
      text-wrap: balance; overflow-wrap: anywhere;
      text-decoration: underline; text-decoration-color: transparent; text-underline-offset: var(--bk-link-underline-offset, 0.15em);
    }
    /* Without a title the direction is the link text: in the link colour, at body size. */
    a:not(.titled) .direction {
      color: var(--bk-page-pager-direction-fg, var(--bk-page-pager-title-fg, var(--bk-accent-text)));
      font-size: var(--bk-page-pager-direction-size, var(--bk-type-body)); font-weight: var(--bk-page-pager-title-weight, var(--bk-weight-medium));
      text-decoration: underline; text-decoration-color: transparent; text-underline-offset: var(--bk-link-underline-offset, 0.15em);
    }
    @media (hover: hover) {
      a:hover .title, a:not(.titled):hover .direction { text-decoration-color: currentColor; }
    }
    .arrow:dir(rtl) { scale: -1 1; }
    @media (forced-colors: active) { .title, a:not(.titled) .direction { color: LinkText; } a:focus-visible { outline-color: Highlight; } }
  `];

  private side(kind: "previous" | "next") {
    const href = kind === "previous" ? this.previousHref : this.nextHref;
    if (!href) return nothing;
    const label = kind === "previous" ? this.previousLabel : this.nextLabel;
    const word = (kind === "previous" ? this.previousText : this.nextText) || this.i18n.t(kind === "previous" ? "previousPage" : "nextPage");
    const titled = !!label || this.slots.has(kind);
    const arrow = html`<bk-icon class="arrow" name=${kind === "previous" ? "arrow-back" : "arrow-forward"} aria-hidden="true"></bk-icon>`;
    return html`<a class="${kind} ${titled ? "titled" : ""}" part=${kind} href=${this.links.href(href)} @click=${this.links.click} rel=${kind === "previous" ? "prev" : "next"}>
      <span class="direction" part="direction">${kind === "previous" ? html`${arrow}${word}` : html`${word}${arrow}`}</span>
      <span class="title" part="title" ?hidden=${!titled}><slot name=${kind}>${label}</slot></span>
    </a>`;
  }

  render() {
    return html`<nav part="nav" aria-label=${this.label || this.i18n.t("pagerLabel")}>${this.side("previous")}${this.side("next")}</nav>`;
  }
}

define("bk-page-pager", BkPagePager);

declare global {
  interface HTMLElementTagNameMap { "bk-page-pager": BkPagePager; }
}
