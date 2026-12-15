import { LitElement } from "lit";
import "./bk-button.js";
import "./bk-icon.js";
import "#bk/i18n/parts/en/components/bk-picture.js";
import "#bk/i18n/parts/de/components/bk-picture.js";
import "#bk/i18n/parts/load/components/bk-picture.js";
export type { NavigateDetail } from "../internal/link.js";
import "../icons/set/error.js";
import "../icons/set/image.js";
import "../icons/set/refresh.js";
/** Detail of the `load` event of `bk-picture`. */
export interface PictureLoadDetail {
    src: string;
    naturalWidth: number;
    naturalHeight: number;
}
/** Detail of the `error` event of `bk-picture`. */
export interface PictureErrorDetail {
    src: string;
}
/**
 * A picture in a layout: a hero image, a product photo, a portrait, a picture in an article. It
 * fills the width of its column and keeps an aspect ratio. It uses the corner radius of the containers and
 * shows a calm placeholder until the image loads.
 *
 * ```html
 * <bk-picture src="/oak.jpg" alt="A table top of five oak boards" ratio="16/9"></bk-picture>
 * ```
 *
 * - `ratio` sets the aspect ratio (`16/9`, `1`, `3/2`). The image covers the box (`fit="contain"`
 *   shows all of it). Without `ratio` the image keeps its own ratio. `4:3` is the same as `4/3`.
 *   `--bk-picture-ratio` does the same from a stylesheet: the image covers the box too.
 * - `--bk-picture-width` sets a fixed width for the picture instead of the width of its column: a
 *   thumbnail in a row of pictures or in a table row. Set it in a class of the app.
 * - The image loads lazily. Use `loading="eager"` for the first picture of a page.
 * - The element sets `srcset` and `sizes` on the image. For a video or an image with its own attributes, put an
 *   `<img>` or a `<video>` in the default slot instead of `src`.
 * - A `caption` slot makes it a figure: the caption is below the picture.
 * - `alt=""` marks a decorative picture.
 * - The image fades in when it has loaded. An image from the cache shows at once.
 * - A new `src` shows the old image until the new one has loaded: a gallery or a preview
 *   that changes its picture does not flash the placeholder.
 * - An image that cannot load shows a message and a button that loads it again (`error-label` and
 *   `retry-label` change the texts). A picture narrower than `--bk-picture-error-min-width` (a
 *   thumbnail in a list row) shows the error icon, with the message as its name and tooltip, and an icon-only
 *   retry button.
 * - A picture without `src` and without content in the default slot shows an empty frame: the
 *   placeholder background, the corners, the ratio and a quiet image icon. The `empty` slot replaces
 *   the icon. Without `ratio`, an empty frame has the ratio 4/3.
 * - A loaded image has no background behind it. `--bk-picture-loaded-bg` sets one behind a
 *   transparent image (a PNG thumbnail).
 *
 * - `href` makes the picture a link. The link covers the frame, so a click anywhere opens it. `alt`
 *   names the link, so set a text. The element sets `target`, `rel` and `download` on the link. The frame
 *   shows the hover and pressed tint of the library and the focus ring of the keyboard.
 *
 * It is content, not a container: it has no border, shadow or padding.
 *
 * @slot - Your own `<img>`, `<video>` or inline `<svg>` (an illustration in the colours of the palette), instead of `src`. An `<svg>` covers a fixed `ratio` with `preserveAspectRatio="xMidYMid slice"`.
 * @slot caption - The caption under the picture (the picture becomes a `<figure>`).
 * @slot empty - The content of an empty frame (no `src`, no default slot content), instead of the image icon.
 * @csspart frame - The box of the picture.
 * @csspart image - The `<img>` made from `src`.
 * @csspart caption - The caption.
 * @csspart link - The link that covers the frame of a picture with `href`.
 * @csspart error - The message and the retry button of an image that cannot load (the icon and an icon-only button in a small picture).
 * @csspart placeholder - The content of an empty frame: the image icon or the `empty` slot.
 * @cssprop --bk-picture-width - Width of the picture (default auto: the width of its column).
 * @cssprop --bk-picture-radius - Corner radius (default --bk-radius-container, else --bk-radius-lg).
 * @cssprop --bk-picture-bg - Placeholder background while the image loads, of an empty frame and of a failed image (default --bk-layer-sunken-bg).
 * @cssprop --bk-picture-loaded-bg - Background behind a loaded image, seen through a transparent image (default none).
 * @cssprop --bk-picture-placeholder-color - Colour of the icon of an empty frame and of the error icon in a small picture (default --bk-text-faint).
 * @cssprop --bk-picture-placeholder-icon-size - Size of the icon of an empty frame and of the error icon in a small picture (default --bk-icon-lg).
 * @cssprop --bk-picture-error-min-width - Below this width, an image that cannot load shows the error icon and an icon-only retry button (default 5 × --bk-control-md).
 * @cssprop --bk-picture-ratio - Aspect ratio when `ratio` is not set (default auto: the image's own).
 * @cssprop --bk-picture-caption-gap - Space between the picture and its caption (default --bk-space-lines).
 * @cssprop --bk-picture-caption-fg - Colour of the caption (default --bk-text-muted).
 * @cssprop --bk-picture-caption-size - Size of the caption (default --bk-text-sm).
 * @cssprop --bk-picture-hover-bg - Tint over a picture with `href` on hover (default --bk-hover).
 * @cssprop --bk-picture-pressed-bg - Tint over a picture with `href` while it is pressed (default --bk-pressed).
 * @cssprop --bk-picture-error-fg - Colour of the message of an image that cannot load (default --bk-text-muted).
 *
 * @a11y The image uses `alt`. `alt=""` hides it from assistive technology. With `href` the picture is a
 *   native link named by `alt`, and the image itself is decoration. With a caption the
 *   element renders a `<figure>` with a `<figcaption>`. The message of an image that cannot load is
 *   visible text. The retry button is a native button. In a small picture the error icon is an image
 *   with the message as its name and tooltip, and the retry button has the retry text as its name. The icon of an empty frame is decoration.
 * @fires {CustomEvent<PictureLoadDetail>} load - Fires when the image of `src` has loaded. `detail` is `{ src, naturalWidth, naturalHeight }`. It bubbles and is composed: the native `load` of the inner `<img>` does not leave the shadow root. A viewer reads the size of the stage from it. An image that comes from the cache fires it too.
 * @fires {CustomEvent<PictureErrorDetail>} error - Fires when the image of `src` cannot load. `detail` is `{ src }`. It bubbles and is composed. A gallery tile reads it to show its own state. A retry that fails fires it again.
 * @fires {CustomEvent<NavigateDetail>} navigate - Fires on a plain click on the link (primary button, no modifier key, no other `target`, no `download`). `detail.href` is the resolved address. It bubbles, is composed and is cancelable. `preventDefault()` stops the browser, and the router of the app handles the navigation.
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
            useDefault: boolean;
        };
        loading: {};
        href: {};
        target: {};
        rel: {};
        download: {};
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
        compact: {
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
    /** Makes the picture a link. */
    href: string | undefined;
    /** Link target. The picture sets it on the link when `href` is set. */
    target: string | undefined;
    /** Link relation. Default `noopener noreferrer` with `target="_blank"`. */
    rel: string | undefined;
    /** File name for a download. The picture sets it on the link when `href` is set. */
    download: string | undefined;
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
    /** The picture is narrower than `--bk-picture-error-min-width`: a failed image shows only the icon. */
    private compact;
    private slots;
    private i18n;
    /** Watches the frame and the probe while the image has failed, to compare their widths. */
    private sizer;
    private links;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: Map<PropertyKey, unknown>): void;
    protected updated(changed: Map<PropertyKey, unknown>): void;
    disconnectedCallback(): void;
    private measure;
    private onLoad;
    private onError;
    private retry;
    /** The link that covers the frame of a picture with `href`. */
    private cover;
    private frame;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-picture": BkPicture;
    }
}
//# sourceMappingURL=bk-picture.d.ts.map