import { LitElement } from "lit";
import "./bk-button.js";
import "./bk-icon.js";
import "../icons/set/error.js";
import "../icons/set/refresh.js";
/**
 * A picture in a layout: a hero image, a product photo, a portrait, a picture in an article. It
 * fills the width of its column, keeps an aspect ratio, takes the corners of the containers and
 * shows a calm placeholder until the image loads.
 *
 * ```html
 * <bk-picture src="/oak.jpg" alt="A table top of five oak boards" ratio="16/9"></bk-picture>
 * ```
 *
 * - `ratio` fixes the aspect ratio (`16/9`, `1`, `3/2`); the image covers the box (`fit="contain"`
 *   shows all of it). Without `ratio` the image keeps its own ratio. `4:3` is the same as `4/3`.
 * - `--bk-picture-width` gives the picture a fixed width instead of the width of its column: a
 *   thumbnail in a row of pictures or in a table row. Set it in a class of the app.
 * - The image loads lazily; `loading="eager"` for the first picture of a page.
 * - `srcset` and `sizes` pass to the image. For a video or an image with its own attributes, put an
 *   `<img>` or a `<video>` in the default slot instead of `src`.
 * - A `caption` slot makes it a figure: the caption stands below the picture.
 * - `alt=""` marks a decorative picture.
 * - The image fades in when it has loaded. An image from the cache shows at once.
 * - A new `src` keeps the old image in view until the new one has loaded: a gallery or a preview
 *   that changes its picture does not flash the placeholder.
 * - An image that cannot load shows a message and a button that loads it again (`error-label`,
 *   `retry-label` change their texts).
 *
 * Content, not a container: no border, shadow or padding.
 *
 * @slot - Your own `<img>`, `<video>` or inline `<svg>` (an illustration in the colours of the palette), instead of `src`. An `<svg>` covers a fixed `ratio` with `preserveAspectRatio="xMidYMid slice"`.
 * @slot caption - The caption under the picture (the picture becomes a `<figure>`).
 * @csspart frame - The box of the picture.
 * @csspart image - The `<img>` made from `src`.
 * @csspart caption - The caption.
 * @csspart error - The message and the retry button of an image that cannot load.
 * @cssprop --bk-picture-width - Width of the picture (default auto: the width of its column).
 * @cssprop --bk-picture-radius - Corner radius (default --bk-radius-container, else --bk-radius-lg).
 * @cssprop --bk-picture-bg - Placeholder background while the image loads (default --bk-layer-sunken-bg).
 * @cssprop --bk-picture-ratio - Aspect ratio when `ratio` is not set (default auto: the image's own).
 * @cssprop --bk-picture-caption-gap - Space between the picture and its caption (default --bk-space-lines).
 * @cssprop --bk-picture-caption-fg - Colour of the caption (default --bk-text-muted).
 * @cssprop --bk-picture-caption-size - Size of the caption (default --bk-text-sm).
 * @cssprop --bk-picture-error-fg - Colour of the message of an image that cannot load (default --bk-text-muted).
 *
 * @a11y The image takes `alt`; `alt=""` hides it from assistive technology. With a caption the
 *   element renders a `<figure>` with a `<figcaption>`. The message of an image that cannot load is
 *   visible text; the retry button is a native button.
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
        errorLabel: {
            attribute: string;
        };
        retryLabel: {
            attribute: string;
        };
        loaded: {
            state: boolean;
        };
        failed: {
            state: boolean;
        };
        previous: {
            state: boolean;
        };
        attempt: {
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
    /** Aspect ratio of the box, as in CSS (`16/9`, `1`; `4:3` also works). Unset: the image's own ratio. */
    ratio: string | undefined;
    /** How the image fills a box with `ratio`: `cover` (default, crops) or `contain` (shows all). */
    fit: "cover" | "contain";
    /** `lazy` (default) or `eager`. */
    loading: "lazy" | "eager";
    /** The message of an image that cannot load (default: i18n `imageError`). */
    errorLabel: string;
    /** The text of the retry button (default: i18n `pictureRetry`). */
    retryLabel: string;
    private loaded;
    private failed;
    /** The last image that loaded: it stays in view until the image of a new `src` has loaded. */
    private previous;
    /** Counts the retries: a new count makes a new `<img>`, which loads the image again. */
    private attempt;
    private slots;
    private i18n;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: Map<PropertyKey, unknown>): void;
    protected updated(): void;
    private onLoad;
    private onError;
    private retry;
    private frame;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-picture": BkPicture;
    }
}
//# sourceMappingURL=bk-picture.d.ts.map