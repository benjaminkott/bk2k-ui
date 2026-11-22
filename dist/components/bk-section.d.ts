import { LitElement } from "lit";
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
 * A section can have a head over its content: an eyebrow, a heading and a lead text, with actions
 * at the end of the row. The head keeps a readable line length and stands off from the content.
 *
 * ```html
 * <bk-section heading="Everything between a push and production." description="One pipeline for the whole way.">
 *   <bk-text slot="eyebrow" variant="eyebrow" tone="accent">Features</bk-text>
 *   <bk-link slot="actions" href="/features">All features</bk-link>
 *   <bk-grid>…</bk-grid>
 * </bk-section>
 * ```
 *
 * `sticky` keeps the section at the top while the page scrolls under it, right below the header
 * of `<bk-app-shell>`: a band of tabs or a toolbar for the page. It gets the sticky layer (an opaque
 * background, a line below) and less space above and below.
 *
 * @slot - The content, in the section's width.
 * @slot eyebrow - Small content above the heading (a `<bk-text variant="eyebrow">`, a `<bk-chip>`).
 * @slot heading - Inline content of the heading, instead of the `heading` attribute.
 * @slot description - Rich lead text, instead of the `description` attribute.
 * @slot actions - Links or buttons at the end of the head row.
 * @csspart inner - The box in the section's width.
 * @csspart head - The head: titles and actions.
 * @csspart heading - The heading.
 * @csspart description - The lead text.
 * @csspart actions - Wrapper of the actions.
 * @cssprop --bk-section-bg - Background (default transparent; `layer` sets the layer's; `sticky`: --bk-layer-sticky-bg).
 * @cssprop --bk-section-border - Line above the section, a border value (default none; in the app shell footer the footer line).
 * @cssprop --bk-section-padding-block - Space above and below the content (default --bk-space-section; `sticky`: --bk-space-2).
 * @cssprop --bk-section-sticky-top - Offset from the top of `sticky` (default --bk-app-shell-sticky-top, the header height in the app shell, else 0).
 * @cssprop --bk-section-sticky-border - Line below `sticky`, a border value (default --bk-layer-sticky-border, hairline).
 * @cssprop --bk-section-gap - Space between the head and the content (default --bk-space-8).
 * @cssprop --bk-section-measure - Longest line of the head (default --bk-measure-prose).
 * @cssprop --bk-section-heading-size - Heading size (default --bk-type-h2; `level="1"`: --bk-type-h1).
 * @cssprop --bk-section-heading-weight - Heading weight (default --bk-weight-heading).
 * @cssprop --bk-section-description-fg - Colour of the lead text (default --bk-text-muted).
 * @cssprop --bk-section-padding-inline - Space beside the content, inside the width (default --bk-space-6).
 * @cssprop --bk-section-width-narrow - Content width of `narrow` (default --bk-width-narrow).
 * @cssprop --bk-section-width-default - Content width of `default` (default --bk-width-page).
 * @cssprop --bk-section-width-wide - Content width of `wide` (default --bk-width-wide).
 *
 * @tag bk-section
 */
export declare class BkSection extends LitElement {
    static properties: {
        width: {
            reflect: boolean;
        };
        layer: {
            reflect: boolean;
        };
        sticky: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        heading: {};
        level: {
            type: NumberConstructor;
            reflect: boolean;
        };
        description: {};
    };
    /** Width of the content: `narrow` (reading), `default` (the page), `wide`, `full` (edge to edge). */
    width: SectionWidth;
    /** Background from an elevation layer; unset: transparent, the page shows through. */
    layer: "base" | "sunken" | "raised" | undefined;
    /** Stays at the top (below the app shell header) while the page scrolls. */
    sticky: boolean;
    /** Plain-text heading of the head (the `heading` slot takes rich inline content instead). */
    heading: string;
    /** Heading level (default 2). */
    level: 1 | 2 | 3 | 4 | 5 | 6;
    /** Lead text under the heading. */
    description: string;
    private slots;
    constructor();
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-section": BkSection;
    }
}
//# sourceMappingURL=bk-section.d.ts.map