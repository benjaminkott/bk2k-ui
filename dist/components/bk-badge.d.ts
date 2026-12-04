import { LitElement } from "lit";
/**
 * A visual with a small badge on its bottom end corner: the owner on a project's logo, the app on
 * a file icon, a flag on an avatar. Layout only: the badge sits on a small plate in the colour under it, so it stays
 * apart from the visual. The plate and its ring take the ground (`--bk-ground`) with its tint (`--bk-ground-tint`) on
 * top: on a card, a toned card, and in a nav row under hover or current, the badge cuts cleanly into the visual.
 *
 * ```html
 * <bk-badge>
 *   <bk-avatar name="Anton" shape="square"></bk-avatar>
 *   <bk-icon slot="badge" name="smart-toy"></bk-icon>
 * </bk-badge>
 * ```
 *
 * The badge reaches past the corner of the visual. The badged element keeps that room at its end,
 * so a neighbour never runs under the badge. Size the badge itself (an icon size, an avatar
 * `size`). The badge is part of the visual: name both together, for example with a `title` or the
 * accessible name of the visual.
 *
 * @slot - The visual: an avatar, an icon tile, an image.
 * @slot badge - The badge: a small icon or image.
 * @csspart badge - The plate of the badge.
 * @cssprop --bk-badge-offset-inline - How far the badge reaches past the end edge of the visual (default --bk-space-1-5).
 * @cssprop --bk-badge-offset-block - How far the badge reaches past the bottom edge of the visual (default --bk-space-1).
 * @cssprop --bk-badge-bg - Plate behind the badge, any background value (default the tint of the ground over the ground: --bk-ground-tint over --bk-ground).
 * @cssprop --bk-badge-ring - Ring around the plate, any box-shadow (default a ring of the width of --bk-ring-separator in the colour of the plate).
 * @cssprop --bk-badge-radius - Corner radius of the plate (default --bk-radius-sm).
 *
 * @tag bk-badge
 */
export declare class BkBadge extends LitElement {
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