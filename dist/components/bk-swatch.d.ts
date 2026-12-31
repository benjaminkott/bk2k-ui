import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
/**
 * A colour swatch: a small square or circle filled with one colour, or split diagonally into two.
 *
 * ```html
 * <bk-swatch color="#e4572e" label="Signal red"></bk-swatch>
 * <bk-swatch color="#ffffff" color2="#111111" shape="circle"></bk-swatch>
 * ```
 *
 * `variant` shows what a part of a whole is, as a chart legend needs it. `solid` (default) fills the
 * swatch. `hatched` stripes it in the colour (a reserve, a buffer). `outline` leaves it empty (free
 * room). `dashed` draws a dashed ring (something outside the whole, loaded on demand). The variants
 * match the parts of a `<bk-chart-stacked-bar>` with the same `pattern`.
 *
 * A hairline ring (`--bk-line-strong`) frames the colour, so white swatches show on a light page
 * and black swatches on a dark one. With `label` the swatch is an image with that accessible name;
 * without `label`, it is decorative: put visible text next to it.
 *
 * @csspart swatch - The coloured box.
 * @cssprop --bk-swatch-size-{xs|sm|md|lg} - Width and height per size (default --bk-space-2-5 / --bk-icon-md / --bk-avatar-size-sm / --bk-avatar-size-md: fixed steps, not tied to the control height). `xs` is the size of a chart legend's marks.
 * @cssprop --bk-swatch-radius - Corner radius of the square shape (default --bk-radius-xs).
 * @cssprop --bk-swatch-ring - Colour of the hairline ring (default --bk-line-strong).
 * @cssprop --bk-swatch-ring-width - Width of the ring (default --bk-border-width).
 * @cssprop --bk-swatch-stripe - Width of a stripe of `hatched` (default 2px).
 *
 * @tag bk-swatch
 */
export declare class BkSwatch extends BkElement {
    static properties: {
        color: {};
        color2: {};
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        shape: {
            reflect: boolean;
            useDefault: boolean;
        };
        label: {};
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
    };
    /** The colour: any CSS colour value. */
    color: string;
    /** A second colour: splits the swatch diagonally (first colour top left). */
    color2: string;
    /** `xs` (a legend mark, as in a chart legend), `sm`, `md` (default) or `lg`. */
    size: "xs" | "sm" | "md" | "lg";
    /** `square` (default, rounded corners) or `circle`. */
    shape: "square" | "circle";
    /** Accessible name, for example the colour name; without it the swatch is decorative. */
    label: string;
    /** `solid` (default), `hatched`, `outline` (empty) or `dashed` (empty, dashed ring). */
    variant: "solid" | "hatched" | "outline" | "dashed";
    private readonly internals;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-swatch": BkSwatch;
    }
}
//# sourceMappingURL=bk-swatch.d.ts.map