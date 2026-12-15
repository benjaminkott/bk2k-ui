import { LitElement, type PropertyValues } from "lit";
import "./bk-button.js";
import "./bk-input-slider.js";
import "./bk-input-text.js";
import "../icons/set/zoom-in.js";
import "../icons/set/zoom-out.js";
import "#bk/i18n/parts/en/components/bk-zoom.js";
import "#bk/i18n/parts/de/components/bk-zoom.js";
import "#bk/i18n/parts/load/components/bk-zoom.js";
/**
 * A zoom control: a button to zoom out, a slider, a button to zoom in and the zoom level in percent.
 * It controls the zoom of a view that the app draws: a map, a canvas, a document, a picture.
 *
 * ```html
 * <bk-zoom value="1" min="0.25" max="4"></bk-zoom>
 * <bk-zoom orientation="vertical"></bk-zoom>
 * ```
 *
 * **The value** is a factor: `1` is 100 %. The slider moves in `step`, counted from `min`. The buttons set the next multiple of
 * `increment` (from 1.1 the zoom-in button sets 1.25, not 1.35). The step is additive: there is no multiplicative step (a factor
 * of 1.25 for each press). Use a `toLevel` and `fromLevel` pair with `increment` for a logarithmic scale. The component clamps the value to
 * `min` and `max`. At a limit, the button for that direction is off but stays focusable and shows the reason.
 *
 * **Orientation.** `horizontal` (default) puts the controls in a row: zoom out, slider, zoom in, level.
 * `vertical` puts them in a column, as on a map: zoom in at the top, the slider (low at the bottom), zoom out
 * and the level at the bottom.
 *
 * **Editable.** `editable` turns the printed level into a small field. The user types a level ("150" or "150 %") and
 * presses Enter or leaves the field; Escape restores the level. The component clamps the level to `min` and `max`.
 * Text that is not a number stays in the field, and the field shows "Enter a valid zoom level in percent." and is
 * invalid until the user types again or presses Escape. The value does not change, and the zoom fires no event.
 * Empty text restores the level.
 *
 * **A value that is not a factor.** When the app stores another number (a camera distance as a position from 0 to 1),
 * `toLevel` turns the value into the zoom factor and `fromLevel` turns a factor back into the value. The level, the
 * text of the slider and the field show the factor in percent; `value`, `min`, `max`, `step` and `increment` stay in
 * the units of the app. `toLevel` must increase when the value increases.
 *
 * ```js
 * zoom.toLevel = (t) => 0.4 * 10 ** t;          // 0 → 40 %, 1 → 400 %
 * zoom.fromLevel = (level) => Math.log10(level / 0.4);
 * ```
 *
 * **Compact.** `variant="compact"` has no slider: zoom out, the level and zoom in, for a small floating bar over a
 * picture. The level is then a polite live region. The `end` slot contains more controls after them, for example a button
 * that fits the picture.
 *
 * The control has no surface. Over a map or a canvas, put it in a `<bk-toolbar variant="floating">` or in a
 * container. The app applies the zoom in `input` (live, while the user drags) or in `change`.
 *
 * i18n keys: `zoom` (the name of the group), `zoomIn`, `zoomOut`, `zoomLevel` (the name of the slider),
 * `zoomAtMax`, `zoomAtMin`, `zoomInvalid` (the error of the field).
 *
 * @csspart base - The row or column of the controls.
 * @csspart zoom-in - The button that zooms in.
 * @csspart zoom-out - The button that zooms out.
 * @csspart slider - The `bk-input-slider`.
 * @csspart value - The zoom level in percent (with `editable`: the `bk-input-text` of the level).
 * @slot end - More controls after the zoom controls, for example a "Fit" button.
 * @cssprop --bk-zoom-gap - Space between the controls (default --bk-space-1).
 * @cssprop --bk-zoom-length - Length of the slider (default 4 × the control height of `size`).
 * @cssprop --bk-zoom-value-color - Colour of the zoom level (default --bk-text-muted).
 * @cssprop --bk-zoom-value-size - Font size of the zoom level (default --bk-type-small).
 * @cssprop --bk-zoom-value-min-width - Smallest width of the zoom level, so that the row does not change its width (default 5ch).
 * @cssprop --bk-zoom-input-width - Width of the field of `editable` (default the control height of `size` plus 4ch).
 * A press on a button fires `input` and then `change`, both for the one press, like a key on a native range. Apply the zoom in one of them.
 * @fires {Event} input - While the value changes: on a drag of the slider, on a key, on a button, on a commit of the field.
 * @fires {Event} change - When a change is committed: on release of a drag, on a key, on a button, on Enter or blur in the field.
 *
 * @keyboard Tab - Move between the zoom-out button, the slider and the zoom-in button.
 * @keyboard ↓, ↑ - On the slider: zoom out or in by `step`.
 * @keyboard ←, → - On the slider: zoom out or in by `step`; the arrows follow the writing direction in a row.
 * @keyboard PageDown, PageUp - On the slider: zoom out or in by 10% of the range.
 * @keyboard Home, End - On the slider: go to `min` or `max`.
 * @keyboard Enter, Space - On a button: zoom out or in by `increment`.
 * @keyboard Enter - In the field of `editable`: set the typed level.
 * @keyboard Escape - In the field of `editable`: restore the level and remove the error.
 * @a11y The host is a `group` named by `label` (default i18n `zoom`). The slider is an APG slider named by i18n `zoomLevel`; its value text is the level in percent. The buttons have the names `zoomOut` and `zoomIn`. The printed level is hidden from assistive technology: the slider announces it. With `variant="compact"` (no slider) the level is a polite live region. With `editable` the level is a text field named by i18n `zoomLevel`.
 * @tag bk-zoom
 */
export declare class BkZoom extends LitElement {
    static shadowRootOptions: {
        clonable?: boolean;
        customElementRegistry?: CustomElementRegistry | null;
        mode: ShadowRootMode;
        serializable?: boolean;
        slotAssignment?: SlotAssignmentMode;
        delegatesFocus: boolean;
    };
    static properties: {
        value: {
            type: NumberConstructor;
        };
        min: {
            type: NumberConstructor;
        };
        max: {
            type: NumberConstructor;
        };
        step: {
            type: NumberConstructor;
        };
        increment: {
            type: NumberConstructor;
        };
        orientation: {
            reflect: boolean;
            useDefault: boolean;
        };
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        disabled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        label: {};
        zoomInLabel: {
            attribute: string;
        };
        zoomOutLabel: {
            attribute: string;
        };
        editable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        toLevel: {
            attribute: boolean;
        };
        fromLevel: {
            attribute: boolean;
        };
    };
    /** The zoom as a factor: `1` (default) is 100 %. Clamped to `min` and `max`. */
    value: number;
    /** The smallest zoom (default 0.25). */
    min: number;
    /** The largest zoom (default 4). */
    max: number;
    /** Granularity of the slider and its keys (default 0.05). */
    step: number;
    /** The buttons go to the next multiple of this value (default 0.25). */
    increment: number;
    /** `horizontal` (default): a row. `vertical`: a column with zoom in at the top. */
    orientation: "horizontal" | "vertical";
    /** `default`: buttons, slider and level. `compact`: zoom out, the level and zoom in, without a slider. */
    variant: "default" | "compact";
    /** Size of the buttons and the slider: `sm`, `md` (default), `lg`. */
    size: "sm" | "md" | "lg";
    /** Turns all controls off. */
    disabled: boolean;
    /** Accessible name of the group (default from i18n `zoom`). */
    label: string | undefined;
    /** Accessible name of the zoom-in button (default from i18n `zoomIn`). */
    zoomInLabel: string | undefined;
    /** Accessible name of the zoom-out button (default from i18n `zoomOut`). */
    zoomOutLabel: string | undefined;
    /** The level is a field: the user types a level in percent and presses Enter. */
    editable: boolean;
    /** Turns the value into the zoom factor (`1` is 100 %), for a value that is not a factor. Unset: the value is the factor. */
    toLevel: ((value: number) => number) | undefined;
    /** Turns a zoom factor back into the value: the opposite of `toLevel`. */
    fromLevel: ((level: number) => number) | undefined;
    private i18n;
    private internals;
    constructor();
    static styles: import("lit").CSSResult[];
    private get lo();
    private get hi();
    private clamp;
    willUpdate(changed: PropertyValues): void;
    /** The zoom level as text, in percent, formatted for the locale. */
    get valueText(): string;
    /** The zoom factor of a value: `toLevel`, else the value itself. */
    private level;
    /** The value of a zoom factor: `fromLevel`, else the factor itself. */
    private fromFactor;
    /** The level of a value as text, in percent. */
    private format;
    /**
     * The text of the slider. The slider snaps the value to `step`; at the position of the value it shows the level of
     * the value itself, so the slider and the field show the same level (150 %, not 149 %).
     */
    private sliderText;
    /** Zooms in to the next multiple of `increment`, like a press on the zoom-in button; fires no events. */
    zoomIn(): void;
    /** Zooms out to the next multiple of `increment`, like a press on the zoom-out button; fires no events. */
    zoomOut(): void;
    /** Sets the zoom to 100 %; fires no events. */
    reset(): void;
    /** The next multiple of `increment` in the direction `dir`. */
    private next;
    private press;
    /** The events of the slider stop here; the zoom element fires its own. */
    private onSlider;
    private get field();
    /** Sets the level typed in the field. Text without a number stays and shows the error; empty text restores the level. */
    private commitField;
    private clearError;
    /** Typing removes the error of the last commit, as in `bk-input-color`. */
    private onFieldInput;
    private onFieldKeydown;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-zoom": BkZoom;
    }
}
//# sourceMappingURL=bk-zoom.d.ts.map