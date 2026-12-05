import { LitElement } from "lit";
import "./bk-icon-tile.js";
/**
 * One feature of a product: an icon, a heading, a short text and an optional link. Put a row of
 * three or four in a `<bk-grid>`, or stack them in a column.
 *
 * ```html
 * <bk-grid min="220px">
 *   <bk-feature icon="bolt" heading="Fast by default">
 *     Pages load in under a second, also on a slow network.
 *     <bk-link slot="actions" href="/performance">Learn more</bk-link>
 *   </bk-feature>
 * </bk-grid>
 * ```
 *
 * `icon` draws a neutral `<bk-icon-tile>`. The `media` slot takes a visual of your own instead (a
 * picture, an illustration). All features of a row keep the same tile: a tone carries a meaning,
 * not variety (see "Look of an app" in BUILDING.md).
 *
 * The feature renders a real heading (`heading`, level from `level`, default 3), so the outline of
 * the page holds it. For rich markup, put inline content in the `heading` slot: the feature keeps
 * the heading role.
 *
 * Content, no surface: the feature stands on the page. Put it in a `<bk-card>` when it needs a frame.
 *
 * @slot media - A visual of your own, instead of the icon tile.
 * @slot heading - Inline content of the heading, instead of the `heading` attribute.
 * @slot - The text.
 * @slot actions - A link or a button under the text (a `<bk-link>` "Learn more").
 * @csspart media - Wrapper of the icon tile or of the `media` slot.
 * @csspart icon - The icon tile.
 * @csspart heading - The heading.
 * @csspart body - Wrapper of the text.
 * @csspart actions - Wrapper of the actions.
 * @cssprop --bk-feature-gap - Space between the media, the heading, the text and the actions (default --bk-space-3).
 * @cssprop --bk-feature-actions-gap - Space between two actions (default --bk-space-cluster).
 * @cssprop --bk-feature-icon-size - Size of the icon tile (default --bk-control-lg).
 * @cssprop --bk-feature-fg - Text colour (default --bk-text). The heading takes --bk-text-heading where the app sets it.
 * @cssprop --bk-feature-heading-font-size - Size of the heading (default --bk-type-lead).
 * @cssprop --bk-feature-heading-font-weight - Weight of the heading (default --bk-weight-heading, else --bk-weight-semibold).
 * @cssprop --bk-feature-body-fg - Colour of the text (default --bk-text-muted).
 * @cssprop --bk-feature-body-font-size - Size of the text (default --bk-type-body).
 * @cssprop --bk-feature-measure - Maximum width of the text (default none: the width of the column).
 *
 * @tag bk-feature
 * @a11y The heading is a `heading` of `level` (default 3), also with rich markup in the `heading` slot. The icon tile is decorative.
 */
export declare class BkFeature extends LitElement {
    static properties: {
        heading: {};
        level: {
            type: NumberConstructor;
        };
        icon: {};
    };
    /** Plain-text heading (the `heading` slot takes rich inline content instead). */
    heading: string;
    /** Heading level for the outline of the page (default 3: a feature stands under the heading of a section). */
    level: 1 | 2 | 3 | 4 | 5 | 6;
    /** Icon name: a neutral icon tile above the heading. The `media` slot replaces it. */
    icon: string | undefined;
    private slots;
    constructor();
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-feature": BkFeature;
    }
}
//# sourceMappingURL=bk-feature.d.ts.map