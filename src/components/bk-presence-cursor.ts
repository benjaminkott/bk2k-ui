import { css, html, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { setHostVars } from "../internal/host-vars.js";
import { hue, hueColors } from "../internal/hue.js";
import { base } from "../internal/styles.js";

/**
 * The pointer of another person in a shared page: an arrow with a name chip. The colour comes from the name, as on a
 * `<bk-avatar>`. The same name always has the same colour. The app places and moves the element: it sets `position`,
 * `inset-inline-start` and `inset-block-start`, or a `translate`, on it. The element has no sync logic.
 *
 * ```html
 * <bk-presence-cursor name="Alex Rivera"></bk-presence-cursor>
 * ```
 *
 * It is decorative: it is hidden from assistive technology and ignores the pointer. Also show who is there with text or a
 * `<bk-avatar-group>`.
 *
 * @csspart arrow - The arrow.
 * @csspart name - The chip with the name.
 * @cssprop --bk-presence-cursor-bg - Background of the chip and colour of the arrow (default derived from the name's hue).
 * @cssprop --bk-presence-cursor-fg - Text colour of the chip (default derived from the name's hue).
 * @cssprop --bk-presence-cursor-size - Size of the arrow (default --bk-icon-md).
 * @cssprop --bk-presence-cursor-radius - Corner radius of the chip (default --bk-radius-sm).
 * @cssprop --bk-presence-cursor-padding - Padding of the chip (default --bk-space-0 --bk-space-1-5).
 *
 * @tag bk-presence-cursor
 */
export class BkPresenceCursor extends BkElement {
  static properties = { name: {} };

  /** The person's name. The chip shows it, and the colour comes from it. */
  declare name: string;

  private readonly internals = this.attachInternals();

  constructor() {
    super();
    this.name = "";
    this.internals.ariaHidden = "true";
  }

  static styles = [base, hueColors, css`
    :host { display: inline-flex; flex-direction: column; align-items: flex-start; pointer-events: none; --_bk-presence-cursor-c: var(--bk-presence-cursor-bg, var(--_bk-hue-bg)); }
    .arrow { inline-size: var(--bk-presence-cursor-size, var(--bk-icon-md)); block-size: var(--bk-presence-cursor-size, var(--bk-icon-md)); color: var(--_bk-presence-cursor-c); }
    :host(:dir(rtl)) .arrow { scale: -1 1; }
    .arrow path { fill: currentColor; stroke: var(--bk-presence-cursor-fg, var(--_bk-hue-fg)); stroke-width: 1; stroke-linejoin: round; }
    .name {
      margin-inline-start: var(--bk-space-2); padding: var(--bk-presence-cursor-padding, var(--bk-space-0) var(--bk-space-1-5));
      border-radius: var(--bk-presence-cursor-radius, var(--bk-radius-sm)); background: var(--_bk-presence-cursor-c); color: var(--bk-presence-cursor-fg, var(--_bk-hue-fg));
      font-size: var(--bk-text-xs); font-weight: var(--bk-weight-semibold); line-height: var(--bk-line-height-tight); white-space: nowrap;
    }
    @media (forced-colors: active) { .name { border: var(--bk-border-width) solid CanvasText; } .arrow path { fill: CanvasText; } }
  `];

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("name")) setHostVars(this, { "--_bk-hue-h": String(hue(this.name ?? "")) });
  }

  render() {
    return html`<svg class="arrow" part="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3l14 7.5-6.2 1.8L9.7 19z"></path></svg>
      <span class="name" part="name">${this.name}</span>`;
  }
}

define("bk-presence-cursor", BkPresenceCursor);

declare global {
  interface HTMLElementTagNameMap { "bk-presence-cursor": BkPresenceCursor; }
}
