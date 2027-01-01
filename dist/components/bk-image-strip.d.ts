import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import "./bk-icon.js";
import "#bk/i18n/parts/en/components/bk-image-strip.js";
import "#bk/i18n/parts/de/components/bk-image-strip.js";
/** A mark on a picture of `<bk-image-strip>`: a decision, a state, a duration. */
export interface ImageStripMark {
    /** Name of an icon. The app registers it. */
    icon?: string;
    /** A short text, for example `0:24` or `3`. */
    text?: string;
    /** What the mark means, for a screen reader and the tooltip. Without it, a screen reader reads `text`. */
    label?: string;
    /** Colour of the mark (default: the colour of text on a picture). */
    tone?: "success" | "danger";
}
/** One picture of `<bk-image-strip>`. */
export interface ImageStripItem {
    /** Identifies the picture; `value` and `pinned` of the strip name it. */
    value: string;
    /** Address of a small picture. */
    src: string;
    /** What the picture shows, or its name. */
    alt: string;
    /** Marks at the lower edge of the picture. */
    marks?: ImageStripMark[];
    /** The picture is quiet, for example because the user rejected it. */
    muted?: boolean;
}
/**
 * A strip of small pictures, one of them the current one: the film strip under a large picture. The user goes through
 * the pictures of a session and sees what comes before and after.
 *
 * ```html
 * <bk-image-strip value="12"></bk-image-strip>
 * <script type="module">
 *   strip.items = [{ value: "12", src: "12-small.jpg", alt: "Cups", marks: [{ icon: "star-fill", label: "Pick" }] }, …];
 *   strip.addEventListener("change", () => (viewer.items = [large(strip.value)]));
 * </script>
 * ```
 *
 * It is content: it has no surface of its own. Put it under the picture, across the whole width. The large picture is another element:
 * `<bk-image-viewer>`, `<bk-image-compare>` or `<bk-image-editor>`. A `<bk-image-viewer>` alone has a simple strip of its own (`filmstrip`).
 * For a collection of pictures that the user opens and selects use `<bk-image-tile>` in a `<bk-grid>`.
 *
 * **Compare.** `pinned` names a second picture, for example the best one until now. It has a ring in another form, and the
 * current picture moves on beside it. Show both in a `<bk-image-compare variant="side" zoomable>`.
 *
 * **Keys of the page.** `step(1)` and `step(-1)` move to the next and the previous picture, for a key that works anywhere on
 * the page. As with `stepUp()` of an input, no event fires.
 *
 * The strip scrolls by itself: the current picture stays in view with its neighbours. The wheel moves it sideways. A strip of more
 * than 100 pictures renders only those in view.
 *
 * i18n keys: `imageStrip`, `imageStripPinned`; `label` overrides the name of the strip.
 *
 * @csspart base - The box that scrolls (the listbox).
 * @csspart item - One picture (an option).
 * @csspart image - The `<img>` of a picture.
 * @csspart marks - The marks of a picture.
 * @cssprop --bk-image-strip-size - Height of a picture (default 1.5 × --bk-control-lg).
 * @cssprop --bk-image-strip-ratio - Width to height of each place, for example `3/2` (default) or `1`.
 * @cssprop --bk-image-strip-fit - How a picture of another shape fills its place: `cover` (default, cuts it) or `contain` (shows all of it).
 * @cssprop --bk-image-strip-gap - Space between two pictures (default --bk-space-1).
 * @cssprop --bk-image-strip-padding - Space around the pictures (default --bk-space-1).
 * @cssprop --bk-image-strip-radius - Corners of a picture (default --bk-radius-sm).
 * @cssprop --bk-image-strip-bg - Ground behind a picture (default --bk-layer-sunken-bg).
 * @cssprop --bk-image-strip-ring - Ring of the current picture (default --bk-accent-solid).
 * @cssprop --bk-image-strip-pinned-ring - Ring of the pinned picture (default --bk-text).
 * @cssprop --bk-image-strip-muted - Opacity of a `muted` picture (default 0.4).
 * @cssprop --bk-image-strip-mark-bg - Ground of the marks (default --bk-media-control-bg).
 * @cssprop --bk-image-strip-mark-fg - Colour of the marks (default --bk-on-media).
 * @fires {Event} input - The user goes to another picture.
 * @fires {Event} change - The user goes to another picture. Read `value`.
 * @keyboard ←, → - Go to the previous or next picture. They follow the writing direction.
 * @keyboard Page Up, Page Down - Go ten pictures back or on.
 * @keyboard Home, End - Go to the first or the last picture.
 * @a11y A `listbox` with one Tab stop and an `option` for each picture: its name is `alt` and the marks. The current picture has `aria-selected`; the name of the pinned one says "Compared".
 * @tag bk-image-strip
 */
export declare class BkImageStrip extends BkElement {
    static shadowRootOptions: ShadowRootInit;
    static properties: {
        items: {
            type: ArrayConstructor;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        value: {};
        pinned: {};
        label: {};
    };
    /** The pictures, in their order. */
    items: ImageStripItem[];
    /** The current picture: the `value` of an item. */
    value: string;
    /** A second picture that the user compares with the current one: the `value` of an item. */
    pinned: string;
    /** Accessible name (default: i18n `imageStrip`). */
    label: string | undefined;
    private i18n;
    private virtual;
    constructor();
    static styles: import("lit").CSSResult[];
    private get index();
    protected willUpdate(changed: PropertyValues<this>): void;
    protected updated(changed: PropertyValues<this>): void;
    /** In a long strip the current picture can be outside the page: its place comes from its number. */
    private scrollSoon;
    /** Goes `by` pictures on (or back, below 0) and stays at the ends. It returns whether the picture changed. No event fires. */
    step(by?: number): boolean;
    private to;
    private choose;
    private onKeydown;
    private onClick;
    /** The wheel of a mouse moves the strip sideways. At its ends the page scrolls on. */
    private onWheel;
    private item;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-image-strip": BkImageStrip;
    }
}
//# sourceMappingURL=bk-image-strip.d.ts.map