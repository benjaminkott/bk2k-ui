import { BkElement } from "../internal/element.js";
/**
 * Places content over a page, clear of the viewport safe areas. The default corner is bottom-end.
 * `start` and `end` follow the writing direction. The wrapper adds no surface or interactive role:
 * compose a normal button, a toolbar, or a `bk-surface layer="overlay"` inside it.
 *
 * With `contained`, placement is relative to the nearest positioned ancestor instead of the viewport.
 * That ancestor must have `position: relative` (or another non-static position). Contained placement
 * uses the same inset but does not add viewport safe areas. Reserve space in the page for important
 * content so that floating actions do not cover it. The wrapper does not change focus or tab order.
 *
 * @tag bk-float
 * @slot - A button, toolbar, surface or other floating content.
 * @cssprop --bk-float-inset - Distance from the edges (default --bk-space-4), plus safe areas in viewport mode.
 * @cssprop --bk-float-z-index - Stacking level (default --bk-z-dropdown).
 * @a11y No additional role or focus stop. Give the contained controls their own accessible names.
 */
export declare class BkFloat extends BkElement {
    static properties: {
        placement: {
            reflect: boolean;
            useDefault: boolean;
        };
        contained: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** Position: `bottom-end` (default), `bottom-start`, `top-end`, `top-start`, `top-center`, `bottom-center`, `center-start`, `center-end`. */
    placement: "bottom-end" | "bottom-start" | "top-end" | "top-start" | "top-center" | "bottom-center" | "center-start" | "center-end";
    /** Positions within the nearest positioned ancestor, without viewport safe-area insets. */
    contained: boolean;
    constructor();
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-float": BkFloat;
    }
}
//# sourceMappingURL=bk-float.d.ts.map