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
    };
    /** Width of the content: `narrow` (reading), `default` (the page), `wide`, `full` (edge to edge). */
    width: SectionWidth;
    /** Background from an elevation layer; unset: transparent, the page shows through. */
    layer: "base" | "sunken" | "raised" | undefined;
    /** Stays at the top (below the app shell header) while the page scrolls. */
    sticky: boolean;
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