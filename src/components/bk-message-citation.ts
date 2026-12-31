import { LitElement, css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { LinkController } from "../internal/link.js";
import { base } from "../internal/styles.js";
import { sourceHost } from "./bk-message-source.js";
import "./bk-tooltip.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-message-citation.js";
import "#bk/i18n/parts/de/components/bk-message-citation.js";
import "#bk/i18n/parts/load/components/bk-message-citation.js";
// end of texts

export type { NavigateDetail } from "../internal/link.js";

/**
 * A citation marker in the text of an answer: a small number that links to its source. It shows
 * the source on hover and on keyboard focus.
 *
 * ```html
 * <p>Pagination gives way in steps<bk-message-citation index="1" href="https://example.com/notes" heading="Release notes 2.4"></bk-message-citation>.</p>
 * ```
 *
 * - The marker is a link named "Source 1: Release notes 2.4" (i18n `sourceN`). Enter follows the link.
 * - Hover or focus shows the heading and the host of the source in a tooltip. Esc closes the tooltip, and the
 *   pointer can move onto it (WCAG 1.4.13). The preview is text only: the link is the action.
 * - Without `href`, the marker is a plain number with the same name, for a source that has no address.
 * - `<bk-prose>` turns a link with `data-citation="1"` into a marker. It uses the `href` of the link and its `title` as
 *   the heading.
 * - List the sources under the answer with `<bk-message-source>` and the same `index`.
 *
 * Inline content: it is in a line of text, like a link. Inline links have no minimum target
 * size (WCAG 2.5.8, inline exception).
 *
 * @csspart marker - The `<a>` (or `<span>` without `href`).
 * @cssprop --bk-message-citation-bg - Background of the marker (default --bk-accent-soft).
 * @cssprop --bk-message-citation-fg - Text colour of the marker (default --bk-accent-text).
 * @cssprop --bk-message-citation-hover-bg - Background of the marker on hover (default --bk-accent-soft mixed with --bk-hover).
 * @cssprop --bk-message-citation-size - Height and minimum width of the marker (default 1.4em of the text).
 * @cssprop --bk-message-citation-font-size - Text size of the number (default --bk-text-2xs).
 * @cssprop --bk-message-citation-radius - Corner radius of the marker (default --bk-radius-full).
 *
 * @fires {CustomEvent<NavigateDetail>} navigate - The user makes a plain click on the link (primary button, no modifier key, no other `target`, no `download`). `detail.href` is the resolved address. The event bubbles, is composed and is cancelable. `preventDefault()` stops the browser, and the router of the app takes over.
 * @tag bk-message-citation
 * @a11y With `href`, the marker is a link. Otherwise it is an `img`. Both have the name "Source {index}: {name}" (i18n `sourceN`). The tooltip of a link shows the heading and the host.
 */
export class BkMessageCitation extends BkElement {
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static properties = {
    index: { type: Number },
    href: {},
    heading: {},
    host: {},
    target: {},
    rel: {},
  };

  /** The number of the source. */
  declare index: number;
  /** Address of the source. */
  declare href: string;
  /** Name of the source. It is in the accessible name and in the preview. */
  declare heading: string;
  /** Host that shows in the preview (default: the host of `href`). */
  declare host: string | undefined;
  /** `target` of the link. */
  declare target: string | undefined;
  /** `rel` of the link. */
  declare rel: string | undefined;

  private i18n = new LocalizeController(this);

  private links = new LinkController(this);

  constructor() {
    super();
    this.index = 0;
    this.href = "";
    this.heading = "";
  }

  static styles = [base, css`
    :host { display: inline; }
    bk-tooltip { vertical-align: baseline; }
    .marker {
      display: inline-grid; place-items: center; box-sizing: border-box;
      min-inline-size: var(--bk-message-citation-size, 1.4em); block-size: var(--bk-message-citation-size, 1.4em); padding-inline: var(--bk-space-1);
      border-radius: var(--bk-message-citation-radius, var(--bk-radius-full));
      background: var(--bk-message-citation-bg, var(--bk-accent-soft)); color: var(--bk-message-citation-fg, var(--bk-accent-text));
      font-size: var(--bk-message-citation-font-size, var(--bk-text-2xs)); font-weight: var(--bk-weight-semibold); font-variant-numeric: tabular-nums;
      line-height: 1; text-decoration: none; vertical-align: text-top;
    }
    @media (hover: hover) {
      a.marker:hover { background: var(--bk-message-citation-hover-bg, color-mix(in oklch, var(--bk-accent-soft), var(--bk-hover))); }
    }
    a.marker:focus { outline: none; }
    a.marker:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    @media (forced-colors: active) { .marker { border: var(--bk-border-width) solid LinkText; color: LinkText; } }
  `];

  render() {
    const host = this.host ?? sourceHost(this.href);
    const name = this.heading || host || this.href;
    const label = name ? this.i18n.t("sourceN", { index: this.index, name }) : this.i18n.t("sourceIndex", { index: this.index });
    const preview = [this.heading, host].filter(Boolean).join(" · ");
    const marker = this.href
      ? html`<a class="marker" part="marker" href=${this.links.href(this.href)} @click=${this.links.click} target=${ifDefined(this.target)} rel=${ifDefined(this.rel)} aria-label=${label}>${this.index}</a>`
      : html`<span class="marker" part="marker" role="img" aria-label=${label}>${this.index}</span>`;
    return this.href && preview ? html`<bk-tooltip content=${preview} placement="top">${marker}</bk-tooltip>` : marker ?? nothing;
  }
}

define("bk-message-citation", BkMessageCitation);

declare global {
  interface HTMLElementTagNameMap { "bk-message-citation": BkMessageCitation; }
}
