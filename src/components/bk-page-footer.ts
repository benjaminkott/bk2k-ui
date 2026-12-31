import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";
import type { PageSectionWidth } from "./bk-page-section.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-page-footer.js";
import "#bk/i18n/parts/de/components/bk-page-footer.js";
import "#bk/i18n/parts/load/components/bk-page-footer.js";
// end of texts

/**
 * The footer of a site: the brand, columns of links and a legal row. Put it in the `footer` slot of
 * `<bk-shell-app>`.
 *
 * ```html
 * <bk-page-footer slot="footer">
 *   <bk-brand slot="brand" href="/">Example</bk-brand>
 *   <bk-text slot="brand" variant="small" muted>A short text about the site.</bk-text>
 *   <bk-page-footer-column heading="Product">
 *     <bk-link variant="quiet" href="/features">Features</bk-link>
 *     <bk-link variant="quiet" href="/pricing">Pricing</bk-link>
 *   </bk-page-footer-column>
 *   <span slot="legal">© 2026 Example Ltd.</span>
 *   <span slot="notes">Prices include VAT.</span>
 *   <bk-link slot="legal-end" variant="quiet" href="/privacy">Privacy</bk-link>
 * </bk-page-footer>
 * ```
 *
 * The footer is a band in the widths of `<bk-page-section>` (`width`, the tokens
 * `--bk-page-section-width-*` and `--bk-page-section-padding-inline`), so its content aligns with
 * the sections and the hero above it. In the footer of `<bk-shell-app>` the footer has the footer line above it.
 *
 * The brand column is at the start, and the link columns share the rest of the row. The legal
 * row is below them, under a hairline: the copyright at the start, the notes after it, the legal
 * links at the end. The gaps separate the items. Do not put separator characters between them.
 *
 * Below a content width of 40rem, the brand column uses the full width and the link columns follow
 * below it. The link columns are side by side while each has at least `--bk-page-footer-column-min`: two on a
 * phone, one on a very narrow screen. The legal row stacks: the copyright, the notes, then the legal links.
 * The links are always visible.
 *
 * i18n keys: footerLegal (name of the navigation of the legal links; `legal-label` overrides).
 *
 * @tag bk-page-footer
 * @slot - The link columns (`<bk-page-footer-column>`).
 * @slot brand - The start column: the brand, a short text, a form for a newsletter.
 * @slot legal - The copyright, at the start of the legal row.
 * @slot notes - Short notes in the legal row, after the copyright (quiet text).
 * @slot legal-end - The legal links, at the end of the legal row (a navigation landmark).
 * @csspart inner - The box in the width of the footer.
 * @csspart top - The row of the brand and the link columns.
 * @csspart brand - The brand column.
 * @csspart columns - The box of the link columns.
 * @csspart legal - The legal row.
 * @csspart notes - The box of the notes.
 * @csspart legal-end - The navigation of the legal links.
 * @cssprop --bk-page-footer-bg - Background (default transparent; `layer` sets the layer's).
 * @cssprop --bk-page-footer-border - Line above the footer, a border value (default --bk-page-section-border: in the app shell footer the footer line, else none).
 * @cssprop --bk-page-footer-line - Colour of the hairline above the legal row (default --bk-app-footer-border, else --bk-line).
 * @cssprop --bk-page-footer-fg - Colour of the text (default --bk-text-muted).
 * @cssprop --bk-page-footer-font-size - Size of the text (default --bk-type-small).
 * @cssprop --bk-page-footer-padding-block - Space above and below the brand and the link columns (default --bk-space-12).
 * @cssprop --bk-page-footer-legal-padding-block - Space above and below the legal row (default --bk-space-6).
 * @cssprop --bk-page-footer-gap - Space between the brand column and the link columns (default --bk-space-12; stacked: --bk-space-8).
 * @cssprop --bk-page-footer-brand-width - Width of the brand column, a grid track size (default 2fr; the link columns use 3fr).
 * @cssprop --bk-page-footer-brand-gap - Space between the items of the brand column (default --bk-space-flow).
 * @cssprop --bk-page-footer-column-min - Narrowest width of a link column (default 8rem).
 * @cssprop --bk-page-footer-columns-gap - Space between the link columns side by side (default --bk-space-components).
 * @cssprop --bk-page-footer-columns-row-gap - Space between the rows of link columns (default --bk-space-8).
 * @cssprop --bk-page-footer-legal-gap - Space between the parts of the legal row (default --bk-space-components; stacked: --bk-space-2).
 * @cssprop --bk-page-footer-legal-links-gap - Space between the notes and between the legal links (default --bk-space-4).
 *
 * @a11y The legal links are a `navigation` landmark (`legal-label`, else i18n `footerLegal`). Each `<bk-page-footer-column>` is a navigation landmark with the name of its heading. In the app shell the footer is in the `contentinfo` landmark.
 */
export class BkPageFooter extends BkElement {
  static properties = {
    width: { reflect: true, useDefault: true },
    layer: { reflect: true },
    legalLabel: { attribute: "legal-label" },
  };

  /** Width of the content, as in `<bk-page-section>`: `narrow`, `default`, `wide`, `full`. */
  declare width: PageSectionWidth;
  /** Background from an elevation layer; unset: transparent, the page is visible through it. */
  declare layer: "base" | "sunken" | "raised" | undefined;
  /** Name of the navigation of the legal links (default: i18n `footerLegal`). */
  declare legalLabel: string;

  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);

  constructor() {
    super();
    this.width = "default";
    this.legalLabel = "";
  }

  static styles = [base, css`
    :host {
      display: block; --_bk-page-footer-w: var(--bk-page-section-width-default, var(--bk-width-page));
      background: var(--bk-page-footer-bg, var(--_bk-page-footer-bg, transparent));
      border-block-start: var(--bk-page-footer-border, var(--bk-page-section-border, none));
      color: var(--bk-page-footer-fg, var(--bk-text-muted));
      font-size: var(--bk-page-footer-font-size, var(--bk-type-small)); line-height: var(--bk-line-height-body);
      /* The ground around the footer: a footer without a background keeps it. */
      --_bk-page-footer-ground: var(--bk-ground);
    }
    :host([width="narrow"]) { --_bk-page-footer-w: var(--bk-page-section-width-narrow, var(--bk-width-narrow)); }
    :host([width="wide"]) { --_bk-page-footer-w: var(--bk-page-section-width-wide, var(--bk-width-wide)); }
    :host([width="full"]) { --_bk-page-footer-w: none; }
    :host([layer="base"]) { --_bk-page-footer-bg: var(--bk-layer-base-bg); }
    :host([layer="sunken"]) { --_bk-page-footer-bg: var(--bk-layer-sunken-band-bg); }
    :host([layer="raised"]) { --_bk-page-footer-bg: var(--bk-layer-raised-bg); }
    .band { --bk-ground: var(--bk-page-footer-bg, var(--_bk-page-footer-bg, var(--_bk-page-footer-ground))); --bk-ground-tint: transparent; }
    /* The width of a bk-page-section: the padding comes on top of the width, so the content lines up with the sections. */
    .inner {
      --_bk-page-footer-pi: var(--bk-page-section-padding-inline, var(--bk-space-6));
      max-width: calc(var(--_bk-page-footer-w) + 2 * var(--_bk-page-footer-pi)); margin-inline: auto; padding-inline: var(--_bk-page-footer-pi);
      container: bk-page-footer / inline-size;
    }
    .top {
      display: grid; align-items: start;
      grid-template-columns: minmax(0, var(--bk-page-footer-brand-width, 2fr)) minmax(0, 3fr);
      gap: var(--bk-page-footer-gap, var(--bk-space-12));
      padding-block: var(--bk-page-footer-padding-block, var(--bk-space-12));
    }
    .top.single { grid-template-columns: minmax(0, 1fr); }
    .brand { display: flex; flex-direction: column; gap: var(--bk-page-footer-brand-gap, var(--bk-space-flow)); min-inline-size: 0; }
    .brand ::slotted(bk-brand) { align-self: flex-start; }
    .columns {
      display: grid; align-items: start;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--bk-page-footer-column-min, 8rem)), 1fr));
      column-gap: var(--bk-page-footer-columns-gap, var(--bk-space-components));
      row-gap: var(--bk-page-footer-columns-row-gap, var(--bk-space-8));
    }
    .legal {
      display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center;
      column-gap: var(--bk-page-footer-legal-gap, var(--bk-space-components));
      padding-block: var(--bk-page-footer-legal-padding-block, var(--bk-space-6));
      border-block-start: var(--bk-border-width) solid var(--bk-page-footer-line, var(--bk-app-footer-border, var(--bk-line)));
    }
    /* Without the row above it, the legal row is the whole footer: no hairline of its own. */
    .legal.alone { border-block-start: none; }
    .notes, .legal-end nav {
      display: flex; flex-wrap: wrap; align-items: center;
      column-gap: var(--bk-page-footer-legal-links-gap, var(--bk-space-4)); row-gap: var(--bk-space-1);
    }
    .legal-end { grid-column: 3; }
    @container bk-page-footer (max-width: 40rem) {
      .top { grid-template-columns: minmax(0, 1fr); gap: var(--bk-page-footer-gap, var(--bk-space-8)); }
      .legal { grid-template-columns: minmax(0, 1fr); row-gap: var(--bk-page-footer-legal-gap, var(--bk-space-2)); }
      .legal-end { grid-column: auto; }
    }
    @media (forced-colors: active) { :host, .legal { border-color: CanvasText; } }
  `];

  render() {
    const s = this.slots;
    const brand = s.has("brand");
    const columns = s.has("");
    const top = brand || columns;
    const legal = s.has("legal") || s.has("notes") || s.has("legal-end");
    return html`<div class="band"><div class="inner" part="inner">
      <div class="top ${brand && columns ? "" : "single"}" part="top" ?hidden=${!top}>
        <div class="brand" part="brand" ?hidden=${!brand}><slot name="brand"></slot></div>
        <div class="columns" part="columns" ?hidden=${!columns}><slot></slot></div>
      </div>
      <div class="legal ${top ? "" : "alone"}" part="legal" ?hidden=${!legal}>
        <div class="copyright" ?hidden=${!s.has("legal")}><slot name="legal"></slot></div>
        <div class="notes" part="notes" ?hidden=${!s.has("notes")}><slot name="notes"></slot></div>
        <div class="legal-end" ?hidden=${!s.has("legal-end")}>
          <nav part="legal-end" aria-label=${this.legalLabel || this.i18n.t("footerLegal")}><slot name="legal-end"></slot></nav>
        </div>
      </div>
    </div></div>`;
  }
}

define("bk-page-footer", BkPageFooter);

declare global {
  interface HTMLElementTagNameMap { "bk-page-footer": BkPageFooter; }
}
