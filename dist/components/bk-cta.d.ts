import { LitElement } from "lit";
/**
 * A call to action: a narrow, centred box with a heading, a short text and the actions. Put it at
 * the end of a page or between sections, for example in a `<bk-section>`.
 *
 * ```html
 * <bk-section>
 *   <bk-cta heading="Find one. Make it fit.">
 *     Every model is a starting point: open it, change what does not fit, print the result.
 *     <bk-button slot="actions" variant="solid" tone="accent" href="/models">Browse models</bk-button>
 *   </bk-cta>
 * </bk-section>
 * ```
 *
 * The box is a surface on the raised layer. For rich markup in the heading (a gradient word) put
 * inline content in the `heading` slot: the box keeps the heading role.
 *
 * @slot heading - Inline content of the heading, instead of the `heading` attribute.
 * @slot - The text.
 * @slot actions - Buttons, centred in a row that wraps.
 * @csspart base - The box.
 * @csspart heading - The heading.
 * @csspart body - Wrapper of the text.
 * @csspart actions - Wrapper of the actions.
 * @cssprop --bk-cta-width - Maximum width of the box (default --bk-width-narrow).
 * @cssprop --bk-cta-bg - Background (default --bk-layer-raised-bg). Put glow gradients here.
 * @cssprop --bk-cta-fg - Text colour (default --bk-text).
 * @cssprop --bk-cta-border - Border colour (default --bk-layer-raised-border).
 * @cssprop --bk-cta-shadow - Shadow (default --bk-layer-raised-shadow).
 * @cssprop --bk-cta-radius - Corner radius (default --bk-radius-xl).
 * @cssprop --bk-cta-padding-block - Space above and below the content (default --bk-space-10).
 * @cssprop --bk-cta-padding-inline - Space beside the content (default --bk-space-8).
 * @cssprop --bk-cta-gap - Space between heading, text and actions (default --bk-space-3).
 * @cssprop --bk-cta-measure - Maximum width of the text (default --bk-measure-lead).
 * @cssprop --bk-cta-heading-font-size - Heading size (default --bk-type-h2).
 * @cssprop --bk-cta-heading-font-weight - Heading weight (default --bk-weight-heading).
 * @cssprop --bk-cta-body-fg - Text colour of the body (default --bk-text-muted).
 *
 * @tag bk-cta
 */
export declare class BkCta extends LitElement {
    static properties: {
        heading: {};
        level: {
            type: NumberConstructor;
        };
    };
    /** Plain-text heading (the `heading` slot takes rich inline content instead). */
    heading: string;
    /** Heading level (default 2). */
    level: 1 | 2 | 3 | 4 | 5 | 6;
    private slots;
    constructor();
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-cta": BkCta;
    }
}
//# sourceMappingURL=bk-cta.d.ts.map