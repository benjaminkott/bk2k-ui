import { BkElement } from "../internal/element.js";
/**
 * A call to action: a narrow, centred box with a heading, a short text and the actions. Put it at
 * the end of a page or between sections, for example in a `<bk-page-section>`.
 *
 * ```html
 * <bk-page-section>
 *   <bk-page-cta heading="Find one. Make it fit.">
 *     Every model is a starting point: open it, change what does not fit, print the result.
 *     <bk-button slot="actions" variant="solid" tone="accent" href="/models">Browse models</bk-button>
 *   </bk-page-cta>
 * </bk-page-section>
 * ```
 *
 * With `variant="card"` (the default) the box is a surface on the raised layer. `variant="plain"` has
 * no background, border or shadow: the CTA is on the canvas or in a tinted `bk-page-section`
 * band and uses the colours of the band. For rich markup in the heading (a gradient word), put
 * inline content in the `heading` slot. The box keeps the heading role.
 *
 * @slot heading - Inline content of the heading, instead of the `heading` attribute.
 * @slot - The text.
 * @slot actions - Buttons, centred in a row that wraps.
 * @csspart base - The box.
 * @csspart heading - The heading.
 * @csspart body - Wrapper of the text.
 * @csspart actions - Wrapper of the actions.
 * @cssprop --bk-page-cta-width - Maximum width of the box (default --bk-width-narrow).
 * @cssprop --bk-page-cta-bg - Background (default --bk-layer-raised-bg; `plain`: transparent). Put glow gradients here.
 * @cssprop --bk-page-cta-fg - Text colour (default --bk-text; `plain`: the colour of the band).
 * @cssprop --bk-page-cta-border - Border colour (default --bk-layer-raised-border; `plain`: transparent).
 * @cssprop --bk-page-cta-shadow - Shadow (default --bk-layer-raised-shadow; `plain`: none).
 * @cssprop --bk-page-cta-ring - An image (for example a gradient) that the box shows as its ring, in place of the border, in its radius
 *   (default none). It needs an opaque `--bk-page-cta-bg`. The `plain` variant shows no ring.
 * @cssprop --bk-page-cta-radius - Corner radius (default --bk-radius-xl).
 * @cssprop --bk-page-cta-padding-block - Space above and below the content (default --bk-space-10).
 * @cssprop --bk-page-cta-padding-inline - Space beside the content (default --bk-space-8).
 * @cssprop --bk-page-cta-gap - Space between heading, text and actions (default --bk-space-3).
 * @cssprop --bk-page-cta-measure - Maximum width of the text (default --bk-measure-lead).
 * @cssprop --bk-page-cta-heading-font-size - Heading size (default --bk-type-h2).
 * @cssprop --bk-page-cta-heading-font-weight - Heading weight (default --bk-weight-heading).
 * @cssprop --bk-page-cta-body-fg - Text colour of the body (default --bk-text-muted).
 *
 * @tag bk-page-cta
 * @a11y The heading is a `heading` of `level` (default 2), also with rich markup in the `heading` slot.
 */
export declare class BkPageCta extends BkElement {
    static properties: {
        heading: {};
        level: {
            type: NumberConstructor;
        };
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
    };
    /** Plain-text heading (the `heading` slot takes rich inline content instead). */
    heading: string;
    /** Heading level (default 2). */
    level: 1 | 2 | 3 | 4 | 5 | 6;
    /** `card` (default): a surface on the raised layer. `plain`: no background, border or shadow. */
    variant: "card" | "plain";
    private slots;
    /** The plain text of the heading: the text of the `heading` slot (also with markup), else the `heading` attribute. Read-only. */
    get headingText(): string;
    constructor();
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-page-cta": BkPageCta;
    }
}
//# sourceMappingURL=bk-page-cta.d.ts.map