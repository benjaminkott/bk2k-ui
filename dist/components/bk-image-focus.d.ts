import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import "#bk/i18n/parts/en/components/bk-image-focus.js";
import "#bk/i18n/parts/de/components/bk-image-focus.js";
/** One focus field of a `<bk-image-focus>`: its centre and its size, in percent of the picture. */
export interface FocusField {
    x: number;
    y: number;
    width: number;
    height: number;
    /** `locked`: this field is sharp. `failed`: the camera finds nothing here. */
    status?: "idle" | "locked" | "failed";
}
/**
 * A frame on a picture that shows where a camera focuses: four corners round the area. Put it in a positioned box together
 * with the picture (`<bk-stage>`, or a box with `position: relative`): it covers the box and lets clicks
 * through, except on the frame.
 *
 * ```html
 * <bk-stage ratio="3/2"><img src="/live.jpg" alt="Live view">
 *   <bk-image-focus slot="overlay" x="66" y="62" status="locked" movable></bk-image-focus></bk-stage>
 * ```
 *
 * `x` and `y` are the centre, `width` and `height` the size, all in percent of the picture. So the frame stays in place at each
 * size of the picture.
 *
 * A camera with a zone or several focus fields: the frame is the zone, and `fields` are the small fields in it, each with its own
 * `status`. They show which part is sharp, so the frame keeps its colour while `locked`. The app gives new fields with each answer of the camera.
 *
 * With `movable` the user drags the frame or moves it with the arrow keys. Start the focus of the camera in `change` and set
 * `status`.
 *
 * i18n keys: `focusArea`, `focusAreaValue`, `focusSeeking`, `focusLocked`, `focusFailed`; `label` overrides the name.
 *
 * @csspart frame - The frame with its corners.
 * @csspart field - One focus field.
 * @cssprop --bk-image-focus-color - Colour of the corners (default --bk-on-media).
 * @cssprop --bk-image-focus-locked - Colour while `status="locked"` (default --bk-on-media-success).
 * @cssprop --bk-image-focus-failed - Colour while `status="failed"` (default --bk-on-media-danger).
 * @cssprop --bk-image-focus-line - Width of the corners (default --bk-indicator-width).
 * @cssprop --bk-image-focus-corner - Length of a corner (default 26% of the frame).
 * @cssprop --bk-image-focus-field-line - Width of the line of a field (default --bk-border-width).
 * @cssprop --bk-image-focus-shadow - Colour of the thin edge that keeps the corners visible on a bright picture (default --bk-media-backdrop).
 * @fires {Event} input - The user moves the frame. Read `x` and `y`.
 * @fires {Event} change - The user put the frame down, or pressed an arrow key.
 * @keyboard ←, →, ↑, ↓ - With `movable`: move the frame by 1 percent.
 * @keyboard Shift+← - With `movable`: move the frame by 10 percent, with each arrow key.
 * @keyboard Escape - During a drag: return to the place before the drag.
 * @a11y With `movable`, the frame is a `slider` that moves in two directions; `aria-valuetext` names the place. Without it, the frame is an image with a name. A live region announces the status, so the colour is not the only sign.
 * @tag bk-image-focus
 */
export declare class BkImageFocus extends BkElement {
    static properties: {
        x: {
            type: NumberConstructor;
        };
        y: {
            type: NumberConstructor;
        };
        width: {
            type: NumberConstructor;
        };
        height: {
            type: NumberConstructor;
        };
        status: {
            reflect: boolean;
            useDefault: boolean;
        };
        movable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        fields: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        label: {};
    };
    /** Centre from the left, in percent of the picture (default 50). */
    x: number;
    /** Centre from the top, in percent of the picture (default 50). */
    y: number;
    /** Width in percent of the picture (default 8). */
    width: number;
    /** Height in percent of the picture (default 12). */
    height: number;
    /** What the camera does: `idle` (default), `seeking`, `locked`, `failed`. */
    status: "idle" | "seeking" | "locked" | "failed";
    /** The user can move the frame. */
    movable: boolean;
    /** The focus fields that the camera uses: `{ x, y, width, height, status? }`. */
    fields: FocusField[];
    /** Accessible name (default: i18n `focusArea`). */
    label: string | undefined;
    private internals;
    private i18n;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    private moveTo;
    private onKeydown;
    private onPointerdown;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-image-focus": BkImageFocus;
    }
}
//# sourceMappingURL=bk-image-focus.d.ts.map