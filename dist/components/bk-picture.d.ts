import { LitElement } from "lit";
/**
 * A picture in a layout: a hero image, a product photo, a portrait, a picture in an article. It
 * fills the width of its column, keeps an aspect ratio, takes the corners of the containers and
 * shows a calm placeholder until the image is loaded.
 *
 * ```html
 * <bk-picture src="/oak.jpg" alt="A table top of five oak boards" ratio="16/9"></bk-picture>
 * ```
 *
 * - `ratio` fixes the aspect ratio (`16/9`, `1`, `3/2`); the image covers the box (`fit="contain"`
 *   shows all of it). Without `ratio` the image keeps its own ratio.
 * - The image loads lazily; `loading="eager"` for the first picture of a page.
 * - `srcset` and `sizes` pass to the image. For a video or an image with its own attributes, put an
 *   `<img>` or a `<video>` in the default slot instead of `src`.
 * - A `caption` slot makes it a figure: the caption stands below the picture.
 * - `alt=""` marks a decorative picture.
 *
 * Content, not a container: no border, shadow or padding.
 *
 * @slot - Your own `<img>` or `<video>`, instead of `src`.
 * @slot caption - The caption under the picture (the picture becomes a `<figure>`).
 * @csspart frame - The box of the picture.
 * @csspart image - The `<img>` made from `src`.
 * @csspart caption - The caption.
 * @cssprop --bk-picture-radius - Corner radius (default --bk-radius-container, else --bk-radius-lg).
 * @cssprop --bk-picture-bg - Placeholder background while the image loads (default --bk-layer-sunken-bg).
 * @cssprop --bk-picture-ratio - Aspect ratio when `ratio` is not set (default auto: the image's own).
 * @cssprop --bk-picture-caption-gap - Space between the picture and its caption (default --bk-space-lines).
 * @cssprop --bk-picture-caption-fg - Colour of the caption (default --bk-text-muted).
 * @cssprop --bk-picture-caption-size - Size of the caption (default --bk-text-sm).
 *
 * @a11y The image takes `alt`; `alt=""` hides it from assistive technology. With a caption the
 *   element renders a `<figure>` with a `<figcaption>`.
 * @tag bk-picture
 */
export declare class BkPicture extends LitElement {
    static properties: {
        src: {};
        alt: {};
        srcset: {};
        sizes: {};
        ratio: {
            reflect: boolean;
        };
        fit: {
            reflect: boolean;
        };
        loading: {};
        loaded: {
            state: boolean;
        };
    };
    /** Address of the image. */
    src: string;
    /** Text of the image; `""` for a decorative picture. */
    alt: string;
    /** Candidate images for the browser (passed to the `<img>`). */
    srcset: string | undefined;
    /** Layout widths for `srcset`. */
    sizes: string | undefined;
    /** Aspect ratio of the box, as in CSS (`16/9`, `1`). Unset: the image's own ratio. */
    ratio: string | undefined;
    /** How the image fills a box with `ratio`: `cover` (default, crops) or `contain` (shows all). */
    fit: "cover" | "contain";
    /** `lazy` (default) or `eager`. */
    loading: "lazy" | "eager";
    private loaded;
    private slots;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: Map<PropertyKey, unknown>): void;
    private frame;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-picture": BkPicture;
    }
}
//# sourceMappingURL=bk-picture.d.ts.map