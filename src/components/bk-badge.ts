import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";

/**
 * A visual with a small badge on its bottom end corner: the owner on a project logo, the app on
 * a file icon, a flag on an avatar. It is layout only. The badge is on a small plate in the colour of the surface under it, so it
 * stays apart from the visual. The plate and its ring use the ground (`--bk-ground`) with its tint (`--bk-ground-tint`) on
 * top. On a card, a toned card, and in a nav row with hover or current state, the badge separates cleanly from the visual.
 *
 * ```html
 * <bk-badge>
 *   <bk-avatar name="Anton" shape="square"></bk-avatar>
 *   <bk-icon slot="badge" name="smart-toy"></bk-icon>
 * </bk-badge>
 * ```
 *
 * The badge extends past the corner of the visual. The badged element reserves that space at its end,
 * so a neighbour never goes under the badge. Set the size of the badge itself (an icon size, an avatar
 * `size`). The badge is part of the visual. Name both together, for example with a `title` or the
 * accessible name of the visual.
 *
 * @slot - The visual: an avatar, an icon tile, an image.
 * @slot badge - The badge: a small icon or image.
 * @csspart badge - The plate of the badge.
 * @cssprop --bk-badge-offset-inline - How far the badge extends past the end edge of the visual (default --bk-space-1-5).
 * @cssprop --bk-badge-offset-block - How far the badge extends past the bottom edge of the visual (default --bk-space-1).
 * @cssprop --bk-badge-bg - Plate behind the badge, any background value (default the tint of the ground over the ground: --bk-ground-tint over --bk-ground).
 * @cssprop --bk-badge-ring - Ring around the plate, any box-shadow (default a ring of the width of --bk-ring-separator in the colour of the plate).
 * @cssprop --bk-badge-radius - Corner radius of the plate (default --bk-radius-sm).
 *
 * @tag bk-badge
 */
export class BkBadge extends BkElement {
  private slots = new SlotController(this);

  static styles = [base, css`
    :host {
      position: relative; display: inline-flex; flex: none; vertical-align: middle;
      padding-inline-end: var(--bk-badge-offset-inline, var(--bk-space-1-5));
    }
    .badge {
      position: absolute; inset-inline-end: 0; bottom: calc(-1 * var(--bk-badge-offset-block, var(--bk-space-1)));
      display: inline-flex; border-radius: var(--bk-badge-radius, var(--bk-radius-sm));
      /* The colour under the badge: the tint over the ground, as a gradient over a colour and as two stacked rings. */
      --_bk-badge-ground: var(--bk-ground, var(--bk-layer-raised-bg));
      --_bk-badge-tint: var(--bk-ground-tint, transparent);
      background: var(--bk-badge-bg, linear-gradient(var(--_bk-badge-tint), var(--_bk-badge-tint)) var(--_bk-badge-ground));
      box-shadow: var(--bk-badge-ring, 0 0 0 var(--bk-ring-separator-width) var(--_bk-badge-tint), 0 0 0 var(--bk-ring-separator-width) var(--_bk-badge-ground));
    }
    .badge[hidden] { display: none; }
    @media (forced-colors: active) { .badge { box-shadow: none; outline: var(--bk-border-width) solid Canvas; } }
  `];

  render() {
    return html`<slot></slot><span class="badge" part="badge" ?hidden=${!this.slots.has("badge")}><slot name="badge"></slot></span>`;
  }
}

define("bk-badge", BkBadge);

declare global {
  interface HTMLElementTagNameMap { "bk-badge": BkBadge; }
}
