import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { encodeQr, qrPath, type QrCode, type QrErrorCorrection } from "../internal/qr.js";
import { base, srOnly } from "../internal/styles.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-qr-code.js";
import "#bk/i18n/parts/de/components/bk-qr-code.js";
import "#bk/i18n/parts/load/components/bk-qr-code.js";
// end of texts

/** Light modules around the code that scanners need (the quiet zone of the standard: four modules). */
const QUIET = 4;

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
export class BkQrCode extends BkElement {
  static properties = {
    value: {},
    errorCorrection: { attribute: "error-correction", reflect: true, useDefault: true },
    label: {},
    size: { reflect: true, useDefault: true },
    invalid: { type: Boolean, reflect: true },
  };

  /** The text to encode (a link, a secret). */
  declare value: string;
  /** How much of the code can be damaged: `L` (7 %), `M` (15 %, default), `Q` (25 %), `H` (30 %). */
  declare errorCorrection: QrErrorCorrection;
  /** Accessible name of the image (default: i18n `qrCode`). */
  declare label: string | undefined;
  /** `sm`, `md` (default), `lg`. */
  declare size: "sm" | "md" | "lg";
  /** The value is too long for a QR code (set by the element). */
  declare invalid: boolean;

  private i18n = new LocalizeController(this);
  private code?: QrCode;
  private path = "";

  constructor() {
    super();
    this.value = "";
    this.errorCorrection = "M";
    this.size = "md";
    this.invalid = false;
  }

  static styles = [base, srOnly, css`
    :host { display: inline-block; vertical-align: middle; --_bk-qr-code-size: var(--bk-qr-code-size, calc(3 * var(--bk-space-16))); }
    :host([size="sm"]) { --_bk-qr-code-size: var(--bk-qr-code-size, calc(2 * var(--bk-space-16))); }
    :host([size="lg"]) { --_bk-qr-code-size: var(--bk-qr-code-size, calc(4 * var(--bk-space-16))); }
    /* Dark on light in both themes and in forced colours: scanners need it. */
    svg {
      display: block; inline-size: var(--_bk-qr-code-size); block-size: var(--_bk-qr-code-size); shape-rendering: crispEdges; forced-color-adjust: none;
      color: var(--bk-qr-code-fg, black); background: var(--bk-qr-code-bg, white); border-radius: var(--bk-qr-code-radius, var(--bk-radius-md));
      print-color-adjust: exact;
    }
    path { fill: currentColor; }
  `];

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("value") || changed.has("errorCorrection")) {
      try {
        this.code = encodeQr(this.value ?? "", ["L", "M", "Q", "H"].includes(this.errorCorrection) ? this.errorCorrection : "M");
        this.path = qrPath(this.code, QUIET);
        this.invalid = false;
      } catch {
        this.code = undefined;
        this.path = "";
        this.invalid = !!this.value;
      }
    }
  }

  /** A standalone SVG (the current colours) for download or print: `new Blob([qr.toSVG()], { type: "image/svg+xml" })`. */
  toSVG(): string {
    const code = this.code;
    if (!code) return "";
    const svg = this.renderRoot.querySelector("svg");
    const cs = svg && getComputedStyle(svg);
    const n = code.size + 2 * QUIET;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" width="${n * 8}" height="${n * 8}" shape-rendering="crispEdges">`
      + `<rect width="${n}" height="${n}" fill="${cs?.backgroundColor ?? "white"}"/><path d="${this.path}" fill="${cs?.color ?? "black"}"/></svg>`;
  }

  render() {
    const code = this.code;
    if (!code) return nothing;
    const n = code.size + 2 * QUIET;
    return html`<svg part="svg" viewBox="0 0 ${n} ${n}" role="img" aria-label=${this.label || this.i18n.t("qrCode")}><path d=${this.path}></path></svg>
      <span class="sr-only">${this.value}</span>`;
  }
}

define("bk-qr-code", BkQrCode);

declare global {
  interface HTMLElementTagNameMap { "bk-qr-code": BkQrCode; }
}
