import { BkElement } from "../internal/element.js";
/**
 * One slide of a `<bk-carousel>`: a content box, as wide as the carousel or as `--bk-carousel-item-size`. The carousel names it
 * "Slide n of m" (i18n `slideOf`). `label` adds the own name of the slide before that text.
 *
 * ```html
 * <bk-carousel-item label="Harbour">…content…</bk-carousel-item>
 * ```
 *
 * @slot - The slide content.
 * @cssprop --bk-carousel-item-align - Vertical alignment of the slide (default start). `stretch` makes every slide as high as the highest slide, and a single child, for example a card, fills the slide.
 * @cssprop --bk-carousel-item-size - Width of a slide (default 100%). A smaller width shows several slides side by side, for example `280px`; `calc(100% - var(--bk-space-12))` shows a part of the next slide.
 *
 * @tag bk-carousel-item
 */
export declare class BkCarouselItem extends BkElement {
    static properties: {
        label: {};
    };
    /** The own name of the slide. It is the first part of the accessible name. */
    label: string | undefined;
    private readonly internals;
    private position;
    constructor();
    static styles: import("lit").CSSResult[];
    /** The carousel calls this method. It sets the text "Slide n of m". */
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