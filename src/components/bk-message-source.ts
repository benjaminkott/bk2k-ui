import { LitElement, css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { LinkController, sourceHost } from "../internal/link.js";
import { SlotController } from "../internal/slots.js";
import { base, interactive, srOnly } from "../internal/styles.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-message-source.js";
import "#bk/i18n/parts/de/components/bk-message-source.js";
import "#bk/i18n/parts/load/components/bk-message-source.js";
// end of texts

export type { NavigateDetail } from "../internal/link.js";

export { sourceHost } from "../internal/link.js";

/**
 * A source of an answer: a page, a file, a search result. It is a real link.
 *
 * ```html
 * <bk-message-source index="1" href="https://example.com/notes" heading="Release notes 2.4"></bk-message-source>
 * <bk-message-source variant="row" index="2" href="https://example.com/guide" heading="Migration guide">
 *   The old option names are gone. Use the new names.
 * </bk-message-source>
 * ```
 *
 * - `variant="chip"` (default): a small pill with the number and the host, for a row of sources
 *   under an answer. `variant="row"`: the number, the heading, the host and an excerpt (the
 *   content), for a list of sources or retrieved context.
 * - `index` is the number that the citation markers in the text (`<bk-message-citation>`) show.
 *   `host` defaults to the host of `href` ("example.com"). `heading` is the name of the source. The
 *   chip shows it as the tooltip text and uses it in its accessible name.
 * - The `start` slot accepts an icon or a site icon before the text.
 * - The element passes `target`, `rel` and `download` to the link.
 * - In a parent with `role="list"`, it is a list item. Put a list of sources under a heading
 *   ("Sources (3)"). A list of sources is not live.
 *
 * Content, no surface: the chip is a control box (like a chip). The row has no box of its own.
 *
 * @slot - An excerpt of the source (`row`).
 * @slot start - An icon before the text.
 * @csspart link - The `<a>`.
 * @csspart index - The number.
 * @csspart heading - The name of the source (`row`).
 * @csspart host - The host.
 * @csspart excerpt - The excerpt (`row`).
 * @cssprop --bk-message-source-bg - Background of the chip (default --bk-chip-neutral-bg, else --bk-surface-3).
 * @cssprop --bk-message-source-fg - Text colour of the chip and of the host (default --bk-text-muted).
 * @cssprop --bk-message-source-hover-bg - Background of the chip and the row on hover (default --bk-hover).
 * @cssprop --bk-message-source-radius - Corner radius of the chip (default --bk-chip-radius, else --bk-radius-chip, else --bk-radius-sm); of the row: --bk-radius-row, else --bk-radius-sm.
 * @cssprop --bk-message-source-height - Height of the chip (default --bk-target-min).
 * @cssprop --bk-message-source-padding-inline - Inline padding of the chip (default --bk-space-2) and of the row (default --bk-space-2).
 * @cssprop --bk-message-source-padding-block - Block padding of the row (default --bk-space-1-5).
 * @cssprop --bk-message-source-gap - Space between number, icon and text (default --bk-space-1-5).
 * @cssprop --bk-message-source-font-size - Text size of the chip (default --bk-text-xs).
 * @cssprop --bk-message-source-heading-fg - Colour of the heading of a row (default --bk-accent-text).
 * @cssprop --bk-message-source-excerpt-fg - Colour of the excerpt of a row (default --bk-text-muted).
 *
 * @fires {CustomEvent<NavigateDetail>} navigate - The user makes a plain click on the link (primary button, no modifier key, no other `target`, no `download`). `detail.href` is the resolved address. The event bubbles, is composed and is cancelable. `preventDefault()` stops the browser, and the router of the app takes over.
 * @tag bk-message-source
 * @a11y The source is a link with the name "Source {index}: {name}" (i18n `sourceN`), or the name alone without `index`. Screen readers do not read the visible number and host. In a parent with `role="list"`, the source is a `listitem`.
 */
export class BkMessageSource extends BkElement {
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static properties = {
    href: {},
    heading: {},
    host: {},
    index: { type: Number },
    variant: { reflect: true, useDefault: true },
    target: {},
    rel: {},
    download: {},
  };

  /** Address of the source. */
  declare href: string;
  /** Name of the source ("Release notes 2.4"). */
  declare heading: string;
  /** Host that shows for the source (default: the host of `href`). */
  declare host: string | undefined;
  /** Number of the source, as the citation markers show it. */
  declare index: number | undefined;
  /** `chip` (default): a small pill with number and host. `row`: number, heading, host and excerpt. */
  declare variant: "chip" | "row";
  /** `target` of the link. */
  declare target: string | undefined;
  /** `rel` of the link. */
  declare rel: string | undefined;
  /** `download` of the link. */
  declare download: string | undefined;

  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);
  private internals = this.attachInternals();

  private links = new LinkController(this);

  constructor() {
    super();
    this.href = "";
    this.heading = "";
    this.variant = "chip";
  }

  connectedCallback() {
    super.connectedCallback();
    this.internals.role = this.parentElement?.getAttribute("role") === "list" ? "listitem" : null;
  }

  static styles = [base, interactive, srOnly, css`
    :host {
      display: inline-flex; min-width: 0; max-inline-size: 100%; vertical-align: middle;
      --_bk-source-gap: var(--bk-message-source-gap, var(--bk-space-1-5));
      --_bk-interactive-hover: var(--bk-message-source-hover-bg, var(--bk-hover));
    }
    :host([variant="row"]) { display: block; }
    a {
      display: inline-flex; align-items: center; gap: var(--_bk-source-gap); min-width: 0; max-inline-size: 100%;
      block-size: var(--bk-message-source-height, var(--bk-target-min));
      padding-inline: var(--bk-message-source-padding-inline, var(--bk-space-2));
      border-radius: var(--bk-message-source-radius, var(--bk-chip-radius, var(--bk-radius-chip, var(--bk-radius-sm))));
      background: var(--bk-message-source-bg, var(--bk-chip-neutral-bg, var(--bk-surface-3)));
      color: var(--bk-message-source-fg, var(--bk-text-muted));
      font-size: var(--bk-message-source-font-size, var(--bk-text-xs)); font-weight: var(--bk-weight-medium); line-height: var(--bk-line-height-tight);
      text-decoration: none;
    }
    @media (hover: hover) { :host(:not([variant="row"])) a:hover { background: color-mix(in oklch, var(--_bk-interactive-hover), var(--bk-message-source-bg, var(--bk-chip-neutral-bg, var(--bk-surface-3)))); color: var(--bk-text); } }
    .index { flex: none; font-variant-numeric: tabular-nums; color: var(--bk-text); }
    .index::after { content: "·" / ""; margin-inline-start: var(--_bk-source-gap); color: var(--bk-message-source-fg, var(--bk-text-muted)); }
    .host, .heading { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    ::slotted([slot="start"]) { flex: none; --bk-icon-size: var(--bk-icon-sm); }
    .start[hidden] { display: none; }
    .start { display: inline-flex; }

    :host([variant="row"]) a {
      display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: baseline; column-gap: var(--_bk-source-gap); row-gap: var(--bk-space-0);
      block-size: auto; padding: var(--bk-message-source-padding-block, var(--bk-space-1-5)) var(--bk-message-source-padding-inline, var(--bk-space-2));
      border-radius: var(--bk-message-source-radius, var(--bk-radius-row, var(--bk-radius-sm)));
      background: none; color: var(--bk-text); font-size: var(--bk-type-small); font-weight: inherit; line-height: var(--bk-line-height-body);
    }
    :host([variant="row"]) .index { grid-row: 1; color: var(--bk-message-source-fg, var(--bk-text-muted)); }
    :host([variant="row"]) .index::after { content: none; }
    :host([variant="row"]) .main { display: grid; min-width: 0; gap: var(--bk-space-0); }
    :host([variant="row"]) .title { display: flex; align-items: center; gap: var(--_bk-source-gap); min-width: 0; }
    :host([variant="row"]) .heading { color: var(--bk-message-source-heading-fg, var(--bk-accent-text)); font-weight: var(--bk-weight-medium); }
    @media (hover: hover) { :host([variant="row"]) a:hover .heading { text-decoration: underline; } }
    :host([variant="row"]) .host { font-size: var(--bk-text-xs); color: var(--bk-message-source-fg, var(--bk-text-muted)); }
    .excerpt { color: var(--bk-message-source-excerpt-fg, var(--bk-text-muted)); overflow-wrap: anywhere; }
    .excerpt[hidden] { display: none; }
    @media (forced-colors: active) { a { border: var(--bk-border-width) solid LinkText; color: LinkText; } :host([variant="row"]) a { border-color: transparent; } }
  `];

  render() {
    const host = this.host ?? sourceHost(this.href);
    const name = this.heading || host || this.href;
    const label = this.index ? this.i18n.t("sourceN", { index: this.index, name }) : name;
    const row = this.variant === "row";
    const index = this.index ? html`<span class="index" part="index" aria-hidden="true">${this.index}</span>` : nothing;
    const start = html`<span class="start" ?hidden=${!this.slots.has("start")}><slot name="start"></slot></span>`;
    return html`<a class="interactive" part="link" href=${ifDefined(this.links.href(this.href || undefined))} @click=${this.links.click} target=${ifDefined(this.target)} rel=${ifDefined(this.rel)}
      download=${ifDefined(this.download)} title=${row ? nothing : name}>
      ${row
        ? html`${index}<span class="main"><span class="title">${start}<span class="heading" part="heading"><span class="sr-only">${label}</span><span aria-hidden="true">${name}</span></span></span>
            <span class="host" part="host">${host}</span>
            <span class="excerpt" part="excerpt" ?hidden=${!this.slots.has("")}><slot></slot></span></span>`
        : html`${index}${start}<span class="host" part="host" aria-hidden="true">${host || name}</span><span class="sr-only">${label}</span>`}
    </a>`;
  }
}

define("bk-message-source", BkMessageSource);

declare global {
  interface HTMLElementTagNameMap { "bk-message-source": BkMessageSource; }
}
