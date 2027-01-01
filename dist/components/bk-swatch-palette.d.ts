import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { type BaseColors, type PaletteName } from "../palettes.js";
/**
 * A small picture of a palette: a page with a sidebar, a card with text lines, an accent button and
 * a status dot. It uses the colours of the palette and the scheme around it. It is decoration and has no role.
 * Name the choice next to it.
 *
 * ```html
 * <bk-swatch-palette palette="ocean"></bk-swatch-palette>
 * ```
 *
 * The host is a scope root: the palette's base colours re-derive every colour inside it. The element sets them in a
 * stylesheet of its shadow root, not in its `style` attribute.
 *
 * @tag bk-swatch-palette
 * @cssprop --bk-swatch-palette-width - Width (default --bk-space-16).
 * @cssprop --bk-swatch-palette-radius - Corner radius (default --bk-radius-sm).
 */
export declare class BkSwatchPalette extends BkElement {
    static properties: {
        palette: {
            reflect: boolean;
        };
        colors: {
            attribute: boolean;
        };
    };
    /** A palette of palettes.ts. */
    palette: PaletteName | undefined;
    /** Base colours of your own. They have priority over `palette`. */
    colors: Partial<BaseColors> | undefined;
    /** Decoration: the element hides itself through the internals, so the host has only the attributes of the app. */
    private internals;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-swatch-palette": BkSwatchPalette;
    }
}
//# sourceMappingURL=bk-swatch-palette.d.ts.map