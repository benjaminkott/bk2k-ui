import { LitElement } from "lit";
import type { PageSectionWidth } from "./bk-page-section.js";
import "#bk/i18n/parts/en/components/bk-page-footer.js";
import "#bk/i18n/parts/de/components/bk-page-footer.js";
import "#bk/i18n/parts/load/components/bk-page-footer.js";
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
export declare class BkPageFooter extends LitElement {
    static properties: {
        width: {
            reflect: boolean;
            useDefault: boolean;
        };
        layer: {
            reflect: boolean;
        };
        legalLabel: {
            attribute: string;
        };
    };
    /** Width of the content, as in `<bk-page-section>`: `narrow`, `default`, `wide`, `full`. */
    width: PageSectionWidth;
    /** Background from an elevation layer; unset: transparent, the page is visible through it. */
    layer: "base" | "sunken" | "raised" | undefined;
    /** Name of the navigation of the legal links (default: i18n `footerLegal`). */
    legalLabel: string;
    private i18n;
    private slots;
    constructor();
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-page-footer": BkPageFooter;
    }
}
//# sourceMappingURL=bk-page-footer.d.ts.map