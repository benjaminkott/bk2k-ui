import { BkElement } from "../internal/element.js";
/**
 * A column of links in `<bk-page-footer>`: a heading and the links under it.
 *
 * ```html
 * <bk-page-footer-column heading="Company">
 *   <bk-link variant="quiet" href="/about">About</bk-link>
 *   <bk-link variant="quiet" href="/careers">Careers</bk-link>
 * </bk-page-footer-column>
 * ```
 *
 * Use quiet links (`<bk-link variant="quiet">`) or plain `<a>` elements. The column sets one rhythm for the
 * links: each link is at least `--bk-space-6` high, with `--bk-page-footer-link-gap`
 * between the links. The heading is a small label above the links, with a fixed space below it.
 *
 * @tag bk-page-footer-column
 * @slot - The links.
 * @csspart base - The navigation landmark.
 * @csspart heading - The heading.
 * @csspart links - The box of the links.
 * @cssprop --bk-page-footer-heading-fg - Colour of the heading (default --bk-text).
 * @cssprop --bk-page-footer-heading-size - Size of the heading (default --bk-type-eyebrow).
 * @cssprop --bk-page-footer-heading-weight - Weight of the heading (default --bk-weight-semibold).
 * @cssprop --bk-page-footer-heading-transform - Text transform of the heading (default uppercase).
 * @cssprop --bk-page-footer-heading-tracking - Letter spacing of the heading (default --bk-tracking-label).
 * @cssprop --bk-page-footer-heading-gap - Space between the heading and the first link (default --bk-space-3).
 * @cssprop --bk-page-footer-link-gap - Space between the links (default --bk-space-1).
 * @cssprop --bk-page-footer-link-fg - Colour of a plain `<a>` (default --bk-text-muted).
 * @cssprop --bk-page-footer-link-hover-fg - Colour of a plain `<a>` on hover (default --bk-text).
 *
 * @a11y A `navigation` landmark with the name of its heading. The heading is a `heading` of `level` (default 2).
 */
export declare class BkPageFooterColumn extends BkElement {
    static properties: {
        heading: {};
        level: {
            type: NumberConstructor;
            reflect: boolean;
            useDefault: boolean;
        };
    };
    /** The heading of the column; it also names the navigation landmark. */
    heading: string;
    /** Heading level (default 2). */
    level: 1 | 2 | 3 | 4 | 5 | 6;
    constructor();
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-page-footer-column": BkPageFooterColumn;
    }
}
//# sourceMappingURL=bk-page-footer-column.d.ts.map