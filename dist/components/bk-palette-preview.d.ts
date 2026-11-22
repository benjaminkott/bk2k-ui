import { LitElement, type PropertyValues } from "lit";
import { type BaseColors, type PaletteName } from "../palettes.js";
/**
 * A small picture of a palette: a page with a sidebar, a card with text lines, an accent button and
 * a status dot, in the palette's colours and the scheme around it. Decoration: it has no role; name
 * the choice next to it.
 *
 * ```html
 * <bk-palette-preview palette="ocean"></bk-palette-preview>
 * ```
 *
 * The host is a scope root: the palette's base colours re-derive every colour inside it.
 *
 * @tag bk-palette-preview
 * @cssprop --bk-palette-preview-width - Width (default --bk-space-16).
 * @cssprop --bk-palette-preview-radius - Corner radius (default --bk-radius-sm).
 */
export declare class BkPalettePreview extends LitElement {
    static properties: {
        palette: {
            reflect: boolean;
        };
        colors: {
            attribute: boolean;
        };
    };
    /** A preset of palettes.ts. */
    palette: PaletteName | undefined;
    /** Base colours of your own (win over `palette`). */
    colors: Partial<BaseColors> | undefined;
    connectedCallback(): void;
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-palette-preview": BkPalettePreview;
    }
}
//# sourceMappingURL=bk-palette-preview.d.ts.map