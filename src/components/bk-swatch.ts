import { css, html, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { styleMap } from "../internal/style-map.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";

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
export class BkSwatch extends BkElement {
  static properties = {
    color: {},
    color2: {},
    size: { reflect: true, useDefault: true },
    shape: { reflect: true, useDefault: true },
    label: {},
    variant: { reflect: true, useDefault: true },
  };

  /** The colour: any CSS colour value. */
  declare color: string;
  /** A second colour: splits the swatch diagonally (first colour top left). */
  declare color2: string;
  /** `xs` (a legend mark, as in a chart legend), `sm`, `md` (default) or `lg`. */
  declare size: "xs" | "sm" | "md" | "lg";
  /** `square` (default, rounded corners) or `circle`. */
  declare shape: "square" | "circle";
  /** Accessible name, for example the colour name; without it the swatch is decorative. */
  declare label: string;
  /** `solid` (default), `hatched`, `outline` (empty) or `dashed` (empty, dashed ring). */
  declare variant: "solid" | "hatched" | "outline" | "dashed";

  private readonly internals: ElementInternals;

  constructor() {
    super();
    this.color = "";
    this.color2 = "";
    this.size = "md";
    this.shape = "square";
    this.label = "";
    this.variant = "solid";
    this.internals = this.attachInternals();
  }

  static styles = [base, css`
    :host {
      --_bk-swatch-s: var(--bk-swatch-size-md, var(--bk-avatar-size-sm));
      display: inline-block; flex: none; vertical-align: middle; inline-size: var(--_bk-swatch-s); block-size: var(--_bk-swatch-s);
    }
    :host([size="xs"]) { --_bk-swatch-s: var(--bk-swatch-size-xs, var(--bk-space-2-5)); }
    :host([size="sm"]) { --_bk-swatch-s: var(--bk-swatch-size-sm, var(--bk-icon-md)); }
    :host([size="lg"]) { --_bk-swatch-s: var(--bk-swatch-size-lg, var(--bk-avatar-size-md)); }
    .swatch {
      display: block; inline-size: 100%; block-size: 100%;
      border-radius: var(--bk-swatch-radius, var(--bk-radius-xs));
      background: linear-gradient(135deg, var(--_bk-swatch-c1, transparent) 50%, var(--_bk-swatch-c2, var(--_bk-swatch-c1, transparent)) 50%);
      box-shadow: inset 0 0 0 var(--bk-swatch-ring-width, var(--bk-border-width)) var(--bk-swatch-ring, var(--bk-line-strong));
    }
    :host([shape="circle"]) .swatch { border-radius: var(--bk-radius-full); }
    :host([variant="hatched"]) .swatch {
      --_bk-swatch-w: var(--bk-swatch-stripe, 2px);
      background: repeating-linear-gradient(135deg, var(--_bk-swatch-c1, var(--bk-line-hover)) 0 var(--_bk-swatch-w), transparent var(--_bk-swatch-w) calc(2 * var(--_bk-swatch-w)));
    }
    :host([variant="outline"]) .swatch, :host([variant="dashed"]) .swatch { background: none; }
    :host([variant="dashed"]) .swatch {
      box-shadow: none; box-sizing: border-box;
      border: var(--bk-swatch-ring-width, var(--bk-border-width)) dashed var(--bk-swatch-ring, var(--bk-line-strong));
    }
    /* The colour is the content: keep it in forced colours, with a system-colour frame. */
    @media (forced-colors: active) { .swatch { forced-color-adjust: none; outline: var(--bk-border-width) solid CanvasText; } }
  `];

  protected willUpdate(changed: PropertyValues) {
    if (!changed.has("label")) return;
    this.internals.role = this.label ? "img" : null;
    this.internals.ariaLabel = this.label || null;
    this.internals.ariaHidden = this.label ? null : "true";
  }

  render() {
    const vars: Record<string, string> = {};
    if (this.color) vars["--_bk-swatch-c1"] = this.color;
    if (this.color2) vars["--_bk-swatch-c2"] = this.color2;
    return html`<span class="swatch" part="swatch" style=${styleMap(vars)}></span>`;
  }
}

define("bk-swatch", BkSwatch);

declare global {
  interface HTMLElementTagNameMap { "bk-swatch": BkSwatch; }
}
