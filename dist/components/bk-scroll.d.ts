import { LitElement, type PropertyValues } from "lit";
import "#bk/i18n/parts/en/components/bk-scroll.js";
import "#bk/i18n/parts/de/components/bk-scroll.js";
import "#bk/i18n/parts/load/components/bk-scroll.js";
/**
 * A box that scrolls and shows that it has more content: a soft shadow is on each edge that hides content and disappears when
 * the user scrolls to the edge. Use it for lists, menus, code blocks and any content that has a fixed height or width. The shadows come
 * from CSS scroll-driven animations: there are no scroll listeners. A browser without them shows no shadow, and the area still scrolls.
 *
 * ```html
 * <bk-scroll axis="block" label="Recent files"><bk-menu-list>…</bk-menu-list></bk-scroll>
 * ```
 *
 * Give the element a height (`max-block-size`) or, for `axis="inline"`, let its container limit the width. With
 * `axis="inline"` the content keeps its natural width (`max-content`): a row of columns does not shrink. While the
 * content overflows, the scroll area is a named region. The user can focus it with Tab and scroll it with the arrow keys, Page Up and
 * Page Down. It works in right-to-left text: the inline shadows are at the inline start and end. In forced colours a hairline
 * replaces each shadow.
 *
 * Content, not a container: it draws no surface. Put it in a card or panel for one.
 *
 * i18n keys: `content` (default name of the region; `label` overrides it).
 *
 * @slot - The content that scrolls.
 * @csspart viewport - The scrolling box.
 * @cssprop --bk-scroll-shadow-size - Thickness of the shadow at an edge (default --bk-space-4).
 * @cssprop --bk-scroll-shadow-color - Colour of the shadow (default --bk-shadow-edge).
 *
 * @tag bk-scroll
 * @a11y While the content overflows, the viewport is a focusable `region` (`label`, i18n `content`), so keyboard users can scroll it. Without overflow it has no role and no Tab stop.
 */
export declare class BkScroll extends LitElement {
    static properties: {
        axis: {
            reflect: boolean;
            useDefault: boolean;
        };
        label: {};
        scrolling: {
            state: boolean;
        };
    };
    /** The direction that scrolls: `block` (default, vertical), `inline` (horizontal) or `both`. */
    axis: "block" | "inline" | "both";
    /** Accessible name of the region while it scrolls (default: i18n `content`). */
    label: string | undefined;
    private scrolling;
    private i18n;
    private sizes;
    private observed;
    constructor();
    static styles: import("lit").CSSResult[];
    disconnectedCallback(): void;
    protected firstUpdated(): void;
    protected updated(changed: PropertyValues): void;
    /** The viewport and the slotted content: either changing size can start or end overflow. */
    private observe;
    private measure;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-scroll": BkScroll;
    }
}
//# sourceMappingURL=bk-scroll.d.ts.map