import { BkElement } from "../internal/element.js";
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
export declare class BkBadge extends BkElement {
    private slots;
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-badge": BkBadge;
    }
}
//# sourceMappingURL=bk-badge.d.ts.map