import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
/**
 * The container primitive: a surface on one elevation layer. Everything that needs a background,
 * border, shadow and padding uses a container like this. Content components draw none.
 *
 * ```html
 * <bk-surface layer="raised"><bk-nav>…</bk-nav></bk-surface>
 * <bk-surface layer="sunken" padding="sm" radius="md">…</bk-surface>
 * ```
 *
 * Layers use the elevation model (--bk-layer-*-bg/-border/-shadow), so presets such as
 * applyElevation("flat") change the style of every surface at once.
 *
 * `layered` makes the surface the base layer of its content, for a closed area such as a document
 * pane or a tool window. Surfaces, fields and cards in it are one step above its own colour, as they are
 * above the page (it sets --bk-level to 1 and becomes a scope root). An overlay (`bk-dialog`, `bk-drawer`, `bk-popover`)
 * does this for its content: a surface in an overlay needs no `layered`.
 *
 * `padding` is a role, as on `bk-card`: `md` (default) follows --bk-padding-container, `sm` is a compact surface (a note,
 * a group of tool steps), `lg` a roomy one (a block of a page), `none` lets the content reach the edges (a list, a
 * pane). A deliberate other inset is a token in CSS (`--bk-surface-padding-sm`, `--bk-surface-padding`).
 *
 * `tone` tints the surface (soft background and tone border) for status blocks and notes. There
 * is no coloured bar on one edge: a surface shows its meaning with its whole border.
 *
 * `selected` marks the chosen one of several surfaces of the same rank (the active pane among
 * tiles) with a firmer border and a soft ring. It is visual only. Also give the state to assistive
 * technology (`aria-current`, or the name).
 *
 * @tag bk-surface
 * @slot - Content.
 * @cssprop --bk-surface-bg - Background (default from `layer`).
 * @cssprop --bk-surface-border - Border colour (default from `layer`; none for base/sunken).
 * @cssprop --bk-surface-shadow - Shadow (default from `layer`).
 * @cssprop --bk-surface-radius - Corner radius (default from `radius`: --bk-radius-lg).
 * @cssprop --bk-surface-padding - Inner padding of every size (default: the padding of the size).
 * @cssprop --bk-surface-padding-sm - Inner padding with `padding="sm"` (default --bk-space-3).
 * @cssprop --bk-surface-padding-lg - Inner padding with `padding="lg"` (default --bk-space-6).
 * @cssprop --bk-surface-tone-bg - Tint over the background with `tone` (default --bk-{tone}-soft).
 * @cssprop --bk-surface-tone-border - Border colour with `tone` (default 22 % of --bk-{tone}-solid mixed into --bk-line).
 * @cssprop --bk-surface-selected-border - Border colour of a `selected` surface (default --bk-line-hover).
 * @cssprop --bk-surface-selected-ring - Ring around a `selected` surface, a box-shadow (default --bk-ring-focus).
 */
export declare class BkSurface extends BkElement {
    static properties: {
        layer: {
            reflect: boolean;
            useDefault: boolean;
        };
        padding: {
            reflect: boolean;
            useDefault: boolean;
        };
        radius: {
            reflect: boolean;
            useDefault: boolean;
        };
        bordered: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        tone: {
            reflect: boolean;
        };
        layered: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        selected: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** `raised` (default: cards, panels), `sunken` (wells), `base` (page), `sticky` (bars), `overlay`, `modal`. */
    layer: "base" | "sunken" | "sticky" | "raised" | "overlay" | "modal";
    /** Inner padding: `none`, `sm`, `md` (default: --bk-padding-container, else --bk-space-4), `lg`. */
    padding: "none" | "sm" | "md" | "lg";
    /** `none`, `sm`, `md`, `lg` (default), `xl`, `full`. */
    radius: "none" | "sm" | "md" | "lg" | "xl" | "full";
    /** Shows the layer border also on base/sunken surfaces. */
    bordered: boolean;
    /** The surface is the base layer of its content. The content in it is one step above its colour. */
    layered: boolean;
    /** Marks the chosen surface among several of the same rank. */
    selected: boolean;
    /** Tints the surface: soft background and tone border. Unset (default): no tint. */
    tone: "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention" | undefined;
    /** The state `bk-scope` of a layered surface. */
    private internals;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues<this>): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-surface": BkSurface;
    }
}
//# sourceMappingURL=bk-surface.d.ts.map