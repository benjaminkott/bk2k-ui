import { LitElement } from "lit";
/**
 * One slide of a `<bk-carousel>`: a content box, as wide as the carousel or as `--bk-carousel-item-size`. The carousel names it
 * "Slide n of m" (i18n `slideOf`); `label` adds the slide's own name in front of that.
 *
 * ```html
 * <bk-carousel-item label="Harbour">…content…</bk-carousel-item>
 * ```
 *
 * @slot - The slide content.
 * @cssprop --bk-carousel-item-align - Vertical alignment of the slide (default start). `stretch` makes every slide as high as the highest, and a single child, for example a card, fills it.
 * @cssprop --bk-carousel-item-size - Width of a slide (default 100%). A smaller width shows several slides side by side, for example `280px`; `calc(100% - var(--bk-space-12))` lets the next slide peek in.
 *
 * @tag bk-carousel-item
 */
export declare class BkCarouselItem extends LitElement {
    static properties: {
        label: {};
    };
    /** The slide's own name; it comes first in the accessible name. */
    label: string | undefined;
    private readonly internals;
    private position;
    constructor();
    static styles: import("lit").CSSResult[];
    /** Called by the carousel: the text "Slide n of m". */
    setPosition(text: string): void;
    private syncName;
    protected updated(): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-carousel-item": BkCarouselItem;
    }
}
//# sourceMappingURL=bk-carousel-item.d.ts.map