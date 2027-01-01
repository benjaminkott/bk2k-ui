import { BkElement } from "../internal/element.js";
import { imageLevels, type ImageLevels } from "../internal/image-levels.js";
import "#bk/i18n/parts/en/components/bk-chart-levels.js";
import "#bk/i18n/parts/de/components/bk-chart-levels.js";
export { imageLevels, type ImageLevels };
/**
 * The histogram of a picture: how many pixels are dark, medium and bright, for red, green and blue. The colours add up as
 * light does, so the part that all three share is grey. A bar at each end shows the colours that lost their detail.
 *
 * ```js
 * const canvas = new OffscreenCanvas(480, 320), ctx = canvas.getContext("2d");
 * ctx.drawImage(photo, 0, 0, 480, 320);
 * chart.levels = imageLevels(ctx.getImageData(0, 0, 480, 320));
 * ```
 *
 * The chart has a dark field in both themes, because light adds up only on a dark ground. For the distribution of
 * any other data use `<bk-chart-histogram>`. `compact` hides the texts below the chart, for a small copy next to a control.
 *
 * i18n keys: `chartLevels`, `chartShadows`, `chartHighlights`, `chartTooDark`, `chartTooBright`; `label` overrides the name.
 *
 * @csspart field - The dark field with the chart.
 * @csspart end - The bars at an end of the field.
 * @csspart texts - The texts below.
 * @cssprop --bk-chart-levels-height - Height of the field (default 2 × --bk-space-12; compact --bk-space-12).
 * @cssprop --bk-chart-levels-bg - Colour of the field (default --bk-media-backdrop).
 * @cssprop --bk-chart-levels-radius - Corners of the field (default --bk-radius-sm).
 * @cssprop --bk-chart-levels-grid - Colour of the lines at each quarter (default --bk-on-media at 14 %).
 * @cssprop --bk-chart-channel-red - Colour of red (also `-green`, `-blue`).
 * @cssprop --bk-chart-levels-text - Colour of the texts (default --bk-text-muted).
 * @cssprop --bk-chart-levels-lost - Colour of a text that says how much is lost (default --bk-text).
 * @a11y The chart is one image. Its name says what it shows and how much of the picture is too dark or too bright. The texts below are hidden from screen readers.
 * @tag bk-chart-levels
 */
export declare class BkChartLevels extends BkElement {
    static properties: {
        levels: {
            type: ObjectConstructor;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        label: {};
        compact: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** The levels of the picture, from `imageLevels()`. */
    levels: ImageLevels | undefined;
    /** Accessible name (default: i18n `chartLevels`). */
    label: string | undefined;
    /** A small chart without texts. */
    compact: boolean;
    private i18n;
    constructor();
    static styles: import("lit").CSSResult[];
    private plot;
    private end;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-chart-levels": BkChartLevels;
    }
}
//# sourceMappingURL=bk-chart-levels.d.ts.map