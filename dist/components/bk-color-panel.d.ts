import { LitElement, type PropertyValues } from "lit";
import { type Rgba } from "../internal/color/oklch.js";
import "./bk-button.js";
import "./bk-input-text.js";
import "./bk-input-slider.js";
import "./bk-segmented.js";
import "./bk-segmented-item.js";
import { type ColorSwatch } from "../internal/swatches.js";
import "../icons/set/eyedropper.js";
import "#bk/i18n/parts/en/components/bk-color-panel.js";
import "#bk/i18n/parts/de/components/bk-color-panel.js";
import "#bk/i18n/parts/load/components/bk-color-panel.js";
/** Output format of a colour value. */
export type ColorFormat = "hex" | "rgb" | "hsl" | "oklch";
/** Every format, in the order the format switch shows them. */
export declare const COLOR_FORMATS: readonly ColorFormat[];
/** Reads a `formats` attribute: the known formats in it, or every format when it has none. */
export declare function allowedFormats(formats: string | undefined): ColorFormat[];
export type { ColorSwatch } from "../internal/swatches.js";
/** A colour in the HSV model of the area: hue 0–360, saturation, value (brightness) and alpha 0–1. */
export interface Hsva {
    h: number;
    s: number;
    v: number;
    a: number;
}
/**
 * Parses any CSS colour the browser knows (hex, `rgb()`, `hsl()`, `hwb()`, `oklch()`, `lab()`,
 * named colours, ...) to sRGB channels 0–1 and alpha. The function clips out-of-gamut colours. Returns
 * null for text that is not a colour.
 */
export declare function parseCssColor(text: string): Rgba | null;
/** Writes sRGB channels as a CSS colour in `format`. Alpha shows only when it is below 1. */
export declare function formatColor([r, g, b, a]: Rgba, format?: ColorFormat): string;
/** sRGB → HSV. Hue and saturation are undefined for greys (and saturation for black): the function uses `prev` for them. */
export declare function rgbToHsva([r, g, b, a]: Rgba, prev?: Hsva): Hsva;
/** HSV → sRGB. */
export declare function hsvaToRgb({ h, s, v, a }: Hsva): Rgba;
/**
 * Normalises a colour value: parses it and writes it again in `format`. Without `alpha` the
 * colour becomes opaque. Empty or invalid text returns "".
 */
export declare function normalizeColor(value: string, format: ColorFormat, alpha: boolean): string;
/**
 * The content of a colour picker, inline. Use it where the choice stays on the page (an editor
 * sidebar, a theme form).
 *
 * It has a saturation/brightness area, a preview of the colour, a hue slider, an optional opacity
 * slider, a format switch, a text field for the value and optional swatches. `<bk-input-color>`
 * shows the same panel in a popup.
 *
 * - **Area**: a 2D slider (one `role="slider"` thumb with `aria-roledescription` "2D slider";
 *   `aria-valuetext` names both values). Saturation grows in the writing direction (to the left in
 *   right-to-left pages). ←/→ change the saturation by 1% and follow the writing direction. ↑/↓ change the brightness by 1%.
 *   With Shift the step is 10%. PageUp/PageDown change the brightness by 10%, Home/End set the saturation
 *   to 0% or 100%. Press anywhere on the area to move the thumb there, then drag. Escape during a drag
 *   restores the colour from before the drag.
 * - **Hue and opacity**: `<bk-input-slider>` elements with the slider keyboard; the tracks show the hue
 *   circle and the opacity ramp.
 * - **Format**: `formats` lists the formats that the user can select (`formats="hex rgb"`). Without
 *   `formats` the user can select every format: `hex`, `rgb`, `hsl` and `oklch`. With one format, for example
 *   `formats="hex"`, the panel shows no switch. The switch sets `format` and writes the value again.
 * - **Text**: type any CSS colour (hex, `rgb()`, `hsl()`, `oklch()`, a colour name) and press
 *   Enter or leave the field. Text that is not a colour stays in the field with an error message
 *   ("Enter a valid colour.") until the user corrects it or the colour changes. Empty text restores
 *   the current value.
 * - **Swatches**: `swatches` shows a radio group of colours (arrow keys move and pick).
 * - **Eyedropper**: a button that picks a colour from the screen, where the browser has the
 *   EyeDropper API.
 *
 * `value` is a CSS colour string in `format` (`hex`, `rgb`, `hsl` or `oklch`), "" for no colour. The panel
 * remembers the hue while the colour is grey, so a drag back to colour does not change the hue to red.
 *
 * @csspart area - The saturation/brightness area.
 * @csspart area-thumb - The thumb of the area (`role="slider"`). It receives focus.
 * @csspart hue - The hue `<bk-input-slider>`.
 * @csspart alpha - The opacity `<bk-input-slider>`.
 * @csspart preview - The preview of the colour, next to the sliders.
 * @csspart formats - The `<bk-segmented>` that selects the format.
 * @csspart input - The `<bk-input-text>` with the value text.
 * @csspart swatches - The group of swatches.
 * @csspart swatch - Each swatch button.
 * @csspart eyedropper - The eyedropper button.
 * @cssprop --bk-color-panel-gap - Space between area, sliders, field and swatches (default --bk-space-3).
 * @cssprop --bk-color-panel-area-height - Height of the area (default 4 × --bk-control-lg).
 * @cssprop --bk-color-panel-area-radius - Corner radius of the area (default --bk-radius-sm).
 * @cssprop --bk-color-panel-thumb-size - Size of the area thumb (default --bk-icon-md).
 * @cssprop --bk-color-panel-thumb-border - Border colour of the area thumb and the slider thumbs (default --bk-thumb).
 * @cssprop --bk-color-panel-thumb-ring - Hairline around the thumbs, so they show on light colours (default --bk-line-strong).
 * @cssprop --bk-color-panel-thumb-hover - Halo around every thumb of the panel on hover (default --bk-input-slider-thumb-hover, else --bk-accent-soft, as a slider).
 * @cssprop --bk-color-panel-thumb-pressed - Halo around every thumb of the panel while the user holds it (default --bk-input-slider-thumb-pressed, else as a slider). Then the thumb grows a little, like a slider knob.
 * @cssprop --bk-color-panel-preview-size - Size of the preview circle (default --bk-control-md).
 * @cssprop --bk-color-panel-track-height - Thickness of the hue and opacity tracks (default --bk-space-3).
 * @cssprop --bk-color-panel-checker - Colour of the checkerboard behind transparent colours (default --bk-line-mid, as `--bk-alpha-pattern`).
 * @cssprop --bk-color-panel-checker-size - Size of one checkerboard square (default --bk-space-1-5).
 * @cssprop --bk-color-panel-swatch-gap - Space between swatches (default --bk-space-1).
 * @cssprop --bk-color-panel-swatch-radius - Corner radius of the swatch buttons (default --bk-radius-sm).
 * @cssprop --bk-input-slider-* - The hue and opacity sliders read the `<bk-input-slider>` tokens for thumb and halo.
 * @fires {Event} input - While the colour changes (drag, keys, a typed value, a swatch, the eyedropper), and when the user selects a format.
 * @fires {Event} change - When the user commits a change: when a drag ends, on each key press, on a typed value, a swatch, the eyedropper or a format.
 *
 * @tag bk-color-panel
 * @keyboard ←, → - On the area: change the saturation by 1% (with Shift: 10%); the arrows follow the writing direction.
 * @keyboard ↑, ↓ - On the area: change the brightness by 1% (with Shift: 10%).
 * @keyboard PageUp, PageDown - On the area: change the brightness by 10%.
 * @keyboard Home, End - On the area: set the saturation to 0% or 100%.
 * @keyboard Escape - During a drag: return to the colour before the drag.
 * @keyboard Enter - In the text: commit the typed colour.
 * @a11y The area is one `role="slider"` thumb with `aria-roledescription` and an `aria-valuetext` that names both values. Hue and opacity are `<bk-input-slider>` elements. The format switch is a `<bk-segmented>` radio group. The swatches are a radio group.
 */
export declare class BkColorPanel extends LitElement {
    static properties: {
        value: {};
        format: {
            reflect: boolean;
            useDefault: boolean;
        };
        formats: {};
        alpha: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        swatches: {
            attribute: boolean;
        };
        disabled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        label: {};
        color: {
            state: boolean;
        };
        dragging: {
            state: boolean;
        };
        draft: {
            state: boolean;
        };
    };
    /** The colour as a CSS string in `format`; "" for no colour. */
    value: string;
    /** Format of `value`: `hex` (default; `#rrggbb`, `#rrggbbaa` with opacity), `rgb`, `hsl` or `oklch`. */
    format: ColorFormat;
    /** The formats that the user can select, separated by spaces (`"hex rgb"`). Empty: every format. One format: no switch. */
    formats: string;
    /** Shows the opacity slider; the value then has an alpha channel. */
    alpha: boolean;
    /** Colours to pick from: CSS colours, or `{ color, label }` with a name for the button. */
    swatches: ColorSwatch[];
    /** Disables the panel: the user cannot change the colour. */
    disabled: boolean;
    /** Accessible name of the panel (default: i18n `colorPicker`). */
    label: string;
    private color;
    private dragging;
    /** Text in the value field that is not a colour; it stays there with an error message. */
    private draft;
    private i18n;
    private readonly internals;
    /** The value that this panel wrote last. A value that the app sets differs from it, and the panel parses that value again. */
    private written;
    /** The value before the current slider gesture. */
    private sliderStart;
    /** No colour: the value is "". */
    private empty;
    private eyedropper;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    /** Focuses the area thumb. */
    focus(options?: FocusOptions): void;
    /** The current colour as sRGB channels 0–1 and alpha. */
    get rgba(): Rgba;
    /** Every focusable part, in order: area, sliders, eyedropper, formats, field, swatches. */
    get tabStops(): HTMLElement[];
    /** Sets the colour from user input; fires `input` when the value changed. */
    private setColor;
    private setRgba;
    private onAreaKeydown;
    private onAreaPointerdown;
    /** Stops the events of the inner controls: the panel fires its own. */
    private onSlider;
    private onFieldChange;
    /** The user selects a format: the panel writes the value again in it. */
    private onFormat;
    private pickSwatch;
    private pickFromScreen;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-color-panel": BkColorPanel;
    }
}
//# sourceMappingURL=bk-color-panel.d.ts.map