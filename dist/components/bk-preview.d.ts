import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import "./bk-icon.js";
import "../icons/set/play-arrow-fill.js";
import "#bk/i18n/parts/en/components/bk-preview.js";
import "#bk/i18n/parts/de/components/bk-preview.js";
/**
 * A page shown small: an `<iframe>` that lays the page out at a fixed width (`viewport`) and scales
 * to the space of its box. The page looks as on a screen of that width, however small the box is.
 *
 * ```html
 * <bk-card href="/projects/site">
 *   <bk-preview slot="media" src="https://view.example.com/site/" label="Home page of the site"></bk-preview>
 * </bk-card>
 * <bk-preview src="https://view.example.com/site/" viewport="phone" interactive label="The site on a phone"></bk-preview>
 * ```
 *
 * - Without `interactive` it is a picture of the page. It fills its box, ignores the pointer, cannot receive
 *   focus, has no scroll bar, and loads when it is near the screen. With `label` it is an image
 *   with that name. Without `label` it is decorative.
 * - With `interactive` it is a stage: the page can be used and scrolled. It is as wide as
 *   `viewport`. It gets smaller only when the box is narrower. In a wider box it is in the
 *   centre. `label` is the title of the frame.
 * - `src` is the address of the page, `srcdoc` its markup (a page the app made itself). `poster`
 *   is a picture that shows until the page has loaded. Without `src` and `srcdoc` only the picture
 *   shows: a screenshot needs fewer resources than a live page in a long list.
 * - The box needs a height: it has the ratio `--bk-preview-ratio` (16 / 10) by default. For a
 *   stage that fills its space, set a `block-size` on the element and set the ratio to `auto`.
 * - The element sets `sandbox` and `referrerpolicy` on the frame as they are. The element shows a page of
 *   another origin as the browser does. The frame decides what the page may do.
 *
 * - With `facade` the box shows the `poster` and a real play button (named "Play: label") and loads nothing else. The
 *   element creates the page, usually a video player of another origin, only when the user activates the button. The page
 *   then receives focus and is a stage (`interactive`). A heavy player uses no resources before a click. Nothing plays by
 *   itself. Audio does not need this element. Use a native `<audio controls>` with a `<bk-disclosure>` for its transcript
 *   (pattern story "Patterns/Media").
 *
 * i18n keys: `play`, `playMedia` (name of the facade button).
 *
 * It is content and has no surface: it draws no border, no shadow and no device around the page. Put it in the
 * `media` slot of a `<bk-card>` or in a `<bk-surface>`.
 *
 * @csspart frame - The `<iframe>`.
 * @csspart poster - The picture of `poster`.
 * @csspart facade - The play button of a `facade`.
 * @csspart play - The round play mark in it.
 * @cssprop --bk-preview-viewport-phone - Width of the page layout with `viewport="phone"` (default 390px).
 * @cssprop --bk-preview-viewport-tablet - Width of the page layout with `viewport="tablet"` (default 768px).
 * @cssprop --bk-preview-viewport-desktop - Width of the page layout with `viewport="desktop"` (default 1280px).
 * @cssprop --bk-preview-ratio - Width to height of the box (default 16 / 10; `auto`: the element's own `block-size`).
 * @cssprop --bk-preview-bg - Background behind the page and while it loads (default --bk-layer-sunken-bg).
 * @cssprop --bk-preview-poster-radius - Corner radius of the box and its poster (default 0: a card clips it).
 * @cssprop --bk-preview-play-size - Size of the play mark of a `facade` (default --bk-control-lg).
 * @fires {Event} load - The page in the frame has loaded. Does not bubble, like the `load` of an `<iframe>`.
 *
 * @tag bk-preview
 * @a11y A still preview with `label` is an image with that name; without `label` it is decoration. A page that loads on demand shows a native button first and receives focus after the user activates it.
 */
export declare class BkPreview extends BkElement {
    static properties: {
        src: {};
        srcdoc: {};
        viewport: {};
        interactive: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        label: {};
        poster: {};
        facade: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        sandbox: {};
        referrerpolicy: {};
        loaded: {
            state: boolean;
        };
        activated: {
            state: boolean;
        };
    };
    /** Address of the page. */
    src: string | undefined;
    /** Markup of the page, instead of `src`. */
    srcdoc: string | undefined;
    /** The screen that the page lays out for: `phone`, `tablet` or `desktop` (default). The widths are tokens. */
    viewport: "phone" | "tablet" | "desktop";
    /** A stage: the page can be used and scrolled, and is never larger than `viewport`. */
    interactive: boolean;
    /** Accessible name: of the picture, or the title of the frame with `interactive`. */
    label: string;
    /** Address of a picture that shows until the page has loaded. Without `src` and `srcdoc` only the picture shows. */
    poster: string | undefined;
    /** The box shows the `poster` and a play button; the page loads when the user activates the button (a video player that uses no resources before a click). */
    facade: boolean;
    /** The `sandbox` of the frame, as on an `<iframe>`. */
    sandbox: string | undefined;
    /** The `referrerpolicy` of the frame, as on an `<iframe>`. */
    referrerpolicy: string | undefined;
    private loaded;
    private activated;
    private i18n;
    private internals;
    private sizer;
    private box;
    constructor();
    static styles: import("lit").CSSResult[];
    connectedCallback(): void;
    disconnectedCallback(): void;
    protected willUpdate(changed: PropertyValues<this>): void;
    /** Scales the page to the box: a picture fills the box, a stage is never larger than the viewport.
        It reads a style and returns what to write: the previews of a page read first, and then they write. */
    private fit;
    private activate;
    protected updated(changed: PropertyValues<this>): void;
    private onLoad;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-preview": BkPreview;
    }
}
//# sourceMappingURL=bk-preview.d.ts.map