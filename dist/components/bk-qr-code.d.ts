import { LitElement, nothing, type PropertyValues } from "lit";
import { type QrErrorCorrection } from "../internal/qr.js";
import "#bk/i18n/parts/en/components/bk-qr-code.js";
import "#bk/i18n/parts/de/components/bk-qr-code.js";
import "#bk/i18n/parts/load/components/bk-qr-code.js";
/**
 * A QR code for a pairing link, a share link or a two-factor secret. An encoder in the component makes the code in the browser.
 * It uses no library and no service that sees the data. The component draws the code as one SVG path.
 *
 * ```html
 * <bk-qr-code value="https://example.com/pair/8f3k" label="Pairing code"></bk-qr-code>
 * ```
 *
 * The code is always dark on light, in both themes, with a quiet zone. A scanner needs that contrast.
 * `--bk-qr-code-fg` and `--bk-qr-code-bg` change the colours: keep the contrast high. The code prints as it is.
 * The SVG is a named image (`label`, default i18n `qrCode`). The page also has the value as text for screen readers,
 * because a person who cannot scan needs it. `toSVG()` returns a standalone SVG for download. A value that is too long for a QR code at the chosen level
 * shows nothing and sets the `invalid` attribute.
 *
 * i18n keys: `qrCode` (default `label`).
 *
 * @csspart svg - The image.
 * @cssprop --bk-qr-code-fg - Colour of the dark modules (default black).
 * @cssprop --bk-qr-code-bg - Colour of the light modules and the quiet zone (default white).
 * @cssprop --bk-qr-code-size - Side of the code (default from `size`).
 * @cssprop --bk-qr-code-radius - Corner radius of the light box (default --bk-radius-md).
 *
 * @tag bk-qr-code
 */
export declare class BkQrCode extends LitElement {
    static properties: {
        value: {};
        errorCorrection: {
            attribute: string;
            reflect: boolean;
            useDefault: boolean;
        };
        label: {};
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        invalid: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** The text to encode (a link, a secret). */
    value: string;
    /** How much of the code can be damaged: `L` (7 %), `M` (15 %, default), `Q` (25 %), `H` (30 %). */
    errorCorrection: QrErrorCorrection;
    /** Accessible name of the image (default: i18n `qrCode`). */
    label: string | undefined;
    /** `sm`, `md` (default), `lg`. */
    size: "sm" | "md" | "lg";
    /** The value is too long for a QR code (set by the element). */
    invalid: boolean;
    private i18n;
    private code?;
    private path;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    /** A standalone SVG (the current colours) for download or print: `new Blob([qr.toSVG()], { type: "image/svg+xml" })`. */
    toSVG(): string;
    render(): typeof nothing | import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-qr-code": BkQrCode;
    }
}
//# sourceMappingURL=bk-qr-code.d.ts.map