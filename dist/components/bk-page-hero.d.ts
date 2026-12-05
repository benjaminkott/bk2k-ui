import { LitElement } from "lit";
/**
 * The opening band of a page: an eyebrow, a large heading, a lead text, the main actions and an
 * optional visual. Like `<bk-page-section>` it runs edge to edge and holds its content in the page width.
 *
 * ```html
 * <bk-page-hero heading="Parametric models, configured visually.">
 *   <bk-chip slot="eyebrow" tone="accent">New</bk-chip>
 *   Tweak parameters, preview live and export print-ready files.
 *   <bk-button slot="actions" variant="solid" tone="accent" href="/models">Browse models</bk-button>
 * </bk-page-hero>
 * ```
 *
 * The hero renders the heading (`heading`, level from `level`, default 1). For rich markup (a line
 * break, a gradient word) put inline content in the `heading` slot: the hero keeps the heading role.
 *
 * `align="center"` (default) centres everything; the `media` region goes below the actions. The media region
 * takes the content width (at most `--bk-page-hero-media-max-width`). A block in it fills this width: a product preview
 * in a `<bk-card>`, a `<bk-picture>`. An element with a width of its own centres: an `<img>`, a `<bk-picture>` with a
 * `--bk-picture-width`.
 * `align="start"` puts the text at the start; the `media` region goes beside it when the hero is
 * wide enough, and below it on narrow screens. The background is `--bk-page-hero-bg`: a colour, an image
 * or gradients (a glow behind the heading).
 *
 * @slot eyebrow - Small content above the heading (a `<bk-chip>`, `<bk-text variant="eyebrow">`, a logo).
 * @slot heading - Inline content of the heading, instead of the `heading` attribute.
 * @slot - The lead text.
 * @slot actions - The main buttons, in a row that wraps.
 * @slot proof - Small proof points under the actions ("No credit card", "Free for teams of five"). Each element is one point: a small `<bk-icon>` and a short text. The points stand in a row that wraps, with the alignment of the hero.
 * @slot media - A visual (image, illustration, preview).
 * @csspart inner - The box in the content width.
 * @csspart copy - The text column: eyebrow, heading, lead, actions and proof points.
 * @csspart eyebrow - Wrapper of the eyebrow.
 * @csspart heading - The heading.
 * @csspart lead - Wrapper of the lead text.
 * @csspart actions - Wrapper of the actions.
 * @csspart proof - Wrapper of the proof points.
 * @csspart media - Wrapper of the media.
 * @cssprop --bk-page-hero-bg - Background (default transparent). Put glow gradients or an image here.
 * @cssprop --bk-page-hero-fg - Text colour (default --bk-text).
 * @cssprop --bk-page-hero-width - Width of the content (default from `width`: --bk-width-page, --bk-width-narrow, --bk-width-wide or --bk-measure-prose).
 * @cssprop --bk-page-hero-min-height - Minimum height of the band (default auto).
 * @cssprop --bk-page-hero-padding-block - Space above and below the content (default --bk-space-16).
 * @cssprop --bk-page-hero-padding-inline - Space beside the content, inside the width (default --bk-space-6).
 * @cssprop --bk-page-hero-gap - Space between eyebrow, heading, lead and actions (default --bk-space-5).
 * @cssprop --bk-page-hero-actions-gap - Space between the actions (default --bk-space-cluster).
 * @cssprop --bk-page-hero-actions-spacing - Extra space above the actions (default 0).
 * @cssprop --bk-page-hero-media-gap - Space between the text and the media (default --bk-space-10).
 * @cssprop --bk-page-hero-media-max-width - Greatest width of the media region below the text in a centred hero (default none: the content width).
 * @cssprop --bk-page-hero-media-width - Width of the media column beside the text, a grid track (default minmax(0, 0.8fr)).
 * @cssprop --bk-page-hero-proof-gap - Space between the proof points: the rows, then the columns (default --bk-space-2 --bk-space-5).
 * @cssprop --bk-page-hero-proof-item-gap - Space between the icon and the text of a proof point (default --bk-space-1-5).
 * @cssprop --bk-page-hero-proof-fg - Colour of the proof points (default --bk-text-muted).
 * @cssprop --bk-page-hero-proof-font-size - Size of the proof points (default --bk-type-small).
 * @cssprop --bk-page-hero-measure - Maximum width of the lead text (default --bk-measure-lead).
 * @cssprop --bk-page-hero-heading-measure - Maximum width of the heading (default --bk-measure-display).
 * @cssprop --bk-page-hero-heading-font-size - Heading size (default --bk-type-display).
 * @cssprop --bk-heading-rule - Thickness of a rule under the heading, a knob of the app (default 0: no rule). With `-length`, `-start`, `-mid`, `-end`, `-gap`, `-dash` and `-track`. See "Look of an app" in BUILDING.md.
 * @cssprop --bk-page-hero-heading-font-weight - Heading weight (default --bk-weight-display, else --bk-weight-heading).
 * @cssprop --bk-page-hero-lead-font-size - Lead text size (default --bk-type-lead).
 * @cssprop --bk-page-hero-lead-fg - Lead text colour (default --bk-text-muted).
 *
 * @tag bk-page-hero
 * @a11y The heading is a `heading` of `level` (default 1), also with rich markup in the `heading` slot.
 */
export declare class BkPageHero extends LitElement {
    static properties: {
        heading: {};
        level: {
            type: NumberConstructor;
        };
        align: {
            reflect: boolean;
            useDefault: boolean;
        };
        width: {
            reflect: boolean;
            useDefault: boolean;
        };
    };
    /** Plain-text heading (the `heading` slot takes rich inline content instead). */
    heading: string;
    /** Heading level (default 1: the hero opens the page). */
    level: 1 | 2 | 3 | 4 | 5 | 6;
    /** `center` (default): everything centred, media below. `start`: text at the start, media beside it. */
    align: "center" | "start";
    /** The width of the content, the same widths as `<bk-page-section>`, so the hero lines up with the bands under it:
        `narrow`, `default` (the page width), `wide`, `prose` (a reading column of `--bk-measure-prose`, see
        `<bk-page-section>`), `full`. */
    width: "narrow" | "default" | "wide" | "prose" | "full";
    private slots;
    /** The plain text of the heading: the text of the `heading` slot (also with markup), else the `heading` attribute. Read-only. */
    get headingText(): string;
    constructor();
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-page-hero": BkPageHero;
    }
}
//# sourceMappingURL=bk-page-hero.d.ts.map