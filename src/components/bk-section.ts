import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";

export type SectionWidth = "narrow" | "default" | "wide" | "full";

/**
 * A band of a page: it runs edge to edge (background, a line above it) and holds its content in
 * one of the shared widths. Pages are sections one after another: a hero, a feature row, a page
 * head on its own background; the footer of `<bk-app-shell>` is sections too (links, legal row).
 *
 * ```html
 * <bk-section width="wide" layer="sunken">…hero…</bk-section>
 * <bk-section>…content in the page width…</bk-section>
 * ```
 *
 * The widths are global tokens, so sections of the same width line up with each other on every
 * page; a section that should be wider or narrower says so with `width`. In the footer of
 * `<bk-app-shell>` every section gets the footer's line and spacing.
 *
 * `sticky` keeps the section at the top while the page scrolls under it, right below the header
 * of `<bk-app-shell>`: a band of tabs or a toolbar for the page. It gets the sticky layer (an opaque
 * background, a line below) and less space above and below.
 *
 * @slot - The content, in the section's width.
 * @csspart inner - The box in the section's width.
 * @cssprop --bk-section-bg - Background (default transparent; `layer` sets the layer's; `sticky`: --bk-layer-sticky-bg).
 * @cssprop --bk-section-border - Line above the section, a border value (default none; in the app shell footer the footer line).
 * @cssprop --bk-section-padding-block - Space above and below the content (default --bk-space-section; `sticky`: --bk-space-2).
 * @cssprop --bk-section-sticky-top - Offset from the top of `sticky` (default --bk-app-shell-sticky-top, the header height in the app shell, else 0).
 * @cssprop --bk-section-sticky-border - Line below `sticky`, a border value (default --bk-layer-sticky-border, hairline).
 * @cssprop --bk-section-padding-inline - Space beside the content, inside the width (default --bk-space-6).
 * @cssprop --bk-section-width-narrow - Content width of `narrow` (default --bk-width-narrow).
 * @cssprop --bk-section-width-default - Content width of `default` (default --bk-width-page).
 * @cssprop --bk-section-width-wide - Content width of `wide` (default --bk-width-wide).
 *
 * @tag bk-section
 */
export class BkSection extends LitElement {
  static properties = {
    width: { reflect: true },
    layer: { reflect: true },
    sticky: { type: Boolean, reflect: true },
  };

  /** Width of the content: `narrow` (reading), `default` (the page), `wide`, `full` (edge to edge). */
  declare width: SectionWidth;
  /** Background from an elevation layer; unset: transparent, the page shows through. */
  declare layer: "base" | "sunken" | "raised" | undefined;
  /** Stays at the top (below the app shell header) while the page scrolls. */
  declare sticky: boolean;

  constructor() {
    super();
    this.width = "default";
    this.sticky = false;
  }

  static styles = [base, css`
    :host {
      display: block; --_w: var(--bk-section-width-default, var(--bk-width-page));
      background: var(--bk-section-bg, var(--_bg, transparent));
      border-block-start: var(--bk-section-border, none);
      padding-block: var(--bk-section-padding-block, var(--bk-space-section));
    }
    :host([sticky]) {
      position: sticky; top: var(--bk-section-sticky-top, var(--bk-app-shell-sticky-top, 0px)); z-index: calc(var(--bk-z-sticky) - 1);
      --_bg: var(--bk-layer-sticky-bg);
      border-block-end: var(--bk-section-sticky-border, var(--bk-border-width) solid var(--bk-layer-sticky-border));
      padding-block: var(--bk-section-padding-block, var(--bk-space-2));
    }
    :host([width="narrow"]) { --_w: var(--bk-section-width-narrow, var(--bk-width-narrow)); }
    :host([width="wide"]) { --_w: var(--bk-section-width-wide, var(--bk-width-wide)); }
    :host([width="full"]) { --_w: none; }
    :host([layer="base"]) { --_bg: var(--bk-layer-base-bg); }
    :host([layer="sunken"]) { --_bg: var(--bk-layer-sunken-bg); }
    :host([layer="raised"]) { --_bg: var(--bk-layer-raised-bg); }
    /* The width is the content's: the padding comes on top, so a section's content lines up with the page width. */
    .inner {
      --_pi: var(--bk-section-padding-inline, var(--bk-space-6));
      max-width: calc(var(--_w) + 2 * var(--_pi)); margin-inline: auto; padding-inline: var(--_pi);
    }
    @media (forced-colors: active) { :host { border-color: CanvasText; } }
  `];

  render() {
    return html`<div class="inner" part="inner"><slot></slot></div>`;
  }
}

define("bk-section", BkSection);

declare global {
  interface HTMLElementTagNameMap { "bk-section": BkSection; }
}
