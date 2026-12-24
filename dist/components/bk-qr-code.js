import { LitElement, css, html, nothing } from "lit";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { encodeQr, qrPath } from "../internal/qr.js";
import { base, srOnly } from "../internal/styles.js";
import "#bk/i18n/parts/en/components/bk-qr-code.js";
import "#bk/i18n/parts/de/components/bk-qr-code.js";
import "#bk/i18n/parts/load/components/bk-qr-code.js";
const QUIET = 4;
class BkQrCode extends LitElement {
  static properties = {
    value: {},
    errorCorrection: { attribute: "error-correction", reflect: true, useDefault: true },
    label: {},
    size: { reflect: true, useDefault: true },
    invalid: { type: Boolean, reflect: true }
  };
  i18n = new LocalizeController(this);
  code;
  path = "";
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
  willUpdate(changed) {
    if (changed.has("value") || changed.has("errorCorrection")) {
      try {
        this.code = encodeQr(this.value ?? "", ["L", "M", "Q", "H"].includes(this.errorCorrection) ? this.errorCorrection : "M");
        this.path = qrPath(this.code, QUIET);
        this.invalid = false;
      } catch {
        this.code = void 0;
        this.path = "";
        this.invalid = !!this.value;
      }
    }
  }
  /** A standalone SVG (the current colours) for download or print: `new Blob([qr.toSVG()], { type: "image/svg+xml" })`. */
  toSVG() {
    const code = this.code;
    if (!code)
      return "";
    const svg = this.renderRoot.querySelector("svg");
    const cs = svg && getComputedStyle(svg);
    const n = code.size + 2 * QUIET;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" width="${n * 8}" height="${n * 8}" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="${cs?.backgroundColor ?? "white"}"/><path d="${this.path}" fill="${cs?.color ?? "black"}"/></svg>`;
  }
  render() {
    const code = this.code;
    if (!code)
      return nothing;
    const n = code.size + 2 * QUIET;
    return html`<svg part="svg" viewBox="0 0 ${n} ${n}" role="img" aria-label=${this.label || this.i18n.t("qrCode")}><path d=${this.path}></path></svg>
      <span class="sr-only">${this.value}</span>`;
  }
}
define("bk-qr-code", BkQrCode);
export {
  BkQrCode
};
//# sourceMappingURL=bk-qr-code.js.map
