import { LitElement } from "lit";
/**
 * The opening band of a page: an eyebrow, a large heading, a lead text, the main actions and an
 * optional visual. Like `<bk-section>` it runs edge to edge and holds its content in the page width.
 *
 * ```html
 * <bk-hero heading="Parametric models, configured visually.">
 *   <bk-chip slot="eyebrow" tone="accent">New</bk-chip>
 *   Tweak parameters, preview live and export print-ready files.
 *   <bk-button slot="actions" variant="solid" tone="accent" href="/models">Browse models</bk-button>
 * </bk-hero>
 * ```
 *
 * The hero renders the heading (`heading`, level from `level`, default 1). For rich markup (a line
 * break, a gradient word) put inline content in the `heading` slot: the hero keeps the heading role.
 *
 * `align="center"` (default) centres everything; the `media` region goes below the actions.
 * `align="start"` puts the text at the start; the `media` region goes beside it when the hero is
 * wide enough, and below it on narrow screens. The background is `--bk-hero-bg`: a colour, an image
 * or gradients (a glow behind the heading).
 *
 * @slot eyebrow - Small content above the heading (a `<bk-chip>`, `<bk-text variant="eyebrow">`, a logo).
 * @slot heading - Inline content of the heading, instead of the `heading` attribute.
 * @slot - The lead text.
 * @slot actions - The main buttons, in a row that wraps.
 * @slot media - A visual (image, illustration, preview).
 * @csspart inner - The box in the content width.
 * @csspart copy - The text column: eyebrow, heading, lead and actions.
 * @csspart eyebrow - Wrapper of the eyebrow.
 * @csspart heading - The heading.
 * @csspart lead - Wrapper of the lead text.
 * @csspart actions - Wrapper of the actions.
 * @csspart media - Wrapper of the media.
 * @cssprop --bk-hero-bg - Background (default transparent). Put glow gradients or an image here.
 * @cssprop --bk-hero-fg - Text colour (default --bk-text).
 * @cssprop --bk-hero-width - Width of the content (default --bk-width-page).
 * @cssprop --bk-hero-min-height - Minimum height of the band (default auto).
 * @cssprop --bk-hero-padding-block - Space above and below the content (default --bk-space-16).
 * @cssprop --bk-hero-padding-inline - Space beside the content, inside the width (default --bk-space-6).
 * @cssprop --bk-hero-gap - Space between eyebrow, heading, lead and actions (default --bk-space-5).
 * @cssprop --bk-hero-actions-gap - Space between the actions (default --bk-space-cluster).
 * @cssprop --bk-hero-actions-spacing - Extra space above the actions (default 0).
 * @cssprop --bk-hero-media-gap - Space between the text and the media (default --bk-space-10).
 * @cssprop --bk-hero-media-width - Width of the media column beside the text, a grid track (default minmax(0, 0.8fr)).
 * @cssprop --bk-hero-measure - Maximum width of the lead text (default --bk-measure-lead).
 * @cssprop --bk-hero-heading-measure - Maximum width of the heading (default --bk-measure-display).
 * @cssprop --bk-hero-heading-font-size - Heading size (default --bk-type-display).
 * @cssprop --bk-hero-heading-font-weight - Heading weight (default --bk-weight-heading).
 * @cssprop --bk-hero-lead-font-size - Lead text size (default --bk-type-lead).
 * @cssprop --bk-hero-lead-fg - Lead text colour (default --bk-text-muted).
 *
 * @tag bk-hero
 */
export declare class BkHero extends LitElement {
    static properties: {
        heading: {};
        level: {
            type: NumberConstructor;
        };
        align: {
            reflect: boolean;
        };
    };
    /** Plain-text heading (the `heading` slot takes rich inline content instead). */
    heading: string;
    /** Heading level (default 1: the hero opens the page). */
    level: 1 | 2 | 3 | 4 | 5 | 6;
    /** `center` (default): everything centred, media below. `start`: text at the start, media beside it. */
    align: "center" | "start";
    private slots;
    constructor();
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-hero": BkHero;
    }
}
//# sourceMappingURL=bk-hero.d.ts.map