import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";

/**
 * A visual with a small badge on its bottom end corner: the owner on a project's logo, the app on
 * a file icon, a flag on an avatar. Layout only: the badge sits on a small plate in the colour of
 * the layer, so it stays apart from the visual.
 *
 * ```html
 * <bk-badged>
 *   <bk-avatar name="Anton" shape="square"></bk-avatar>
 *   <bk-icon slot="badge" name="smart-toy"></bk-icon>
 * </bk-badged>
 * ```
 *
 * The badge reaches past the corner of the visual. The badged element keeps that room at its end,
 * so a neighbour never runs under the badge. Size the badge itself (an icon size, an avatar
 * `size`). The badge is part of the visual: name both together, e.g. with a `title` or the
 * accessible name of the visual.
 *
 * @slot - The visual: an avatar, an icon tile, an image.
 * @slot badge - The badge: a small icon or image.
 * @csspart badge - The plate of the badge.
 * @cssprop --bk-badged-offset-inline - How far the badge reaches past the end edge of the visual (default --bk-space-1-5).
 * @cssprop --bk-badged-offset-block - How far the badge reaches past the bottom edge of the visual (default --bk-space-1).
 * @cssprop --bk-badged-bg - Plate behind the badge, any background value (default --bk-layer-raised-bg).
 * @cssprop --bk-badged-ring - Ring around the plate, any box-shadow (default --bk-ring-separator).
 * @cssprop --bk-badged-radius - Corner radius of the plate (default --bk-radius-sm).
 *
 * @tag bk-badged
 */
export class BkBadged extends LitElement {
  private slots = new SlotController(this);

  static styles = [base, css`
    :host {
      position: relative; display: inline-flex; flex: none; vertical-align: middle;
      padding-inline-end: var(--bk-badged-offset-inline, var(--bk-space-1-5));
    }
    .badge {
      position: absolute; inset-inline-end: 0; bottom: calc(-1 * var(--bk-badged-offset-block, var(--bk-space-1)));
      display: inline-flex; border-radius: var(--bk-badged-radius, var(--bk-radius-sm));
      background: var(--bk-badged-bg, var(--bk-layer-raised-bg));
      box-shadow: var(--bk-badged-ring, var(--bk-ring-separator));
    }
    .badge[hidden] { display: none; }
    @media (forced-colors: active) { .badge { box-shadow: none; outline: var(--bk-border-width) solid Canvas; } }
  `];

  render() {
    return html`<slot></slot><span class="badge" part="badge" ?hidden=${!this.slots.has("badge")}><slot name="badge"></slot></span>`;
  }
}

define("bk-badged", BkBadged);

declare global {
  interface HTMLElementTagNameMap { "bk-badged": BkBadged; }
}
