import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import "./bk-icon.js";
import "../icons/set/check.js";
import "../icons/set/image.js";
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
    /** Address of a small picture. `""` while it is not ready: the place shows a quiet icon. */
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
 * **Several pictures.** With `selectable`, the user selects pictures for one action on all of them, for example the same settings or Delete.
 * A circle in the corner of a picture shows under the pointer, and on each picture while some are selected: a click on it, or Ctrl (⌘) and a click on
 * the picture, adds or removes the picture. Shift and a click selects a range. `value` stays the large picture. `selected` has
 * the values, in the order of the strip; it is empty while the user works with the current picture only. A click without a key goes to
 * that picture and ends the selection. Act on `selected.length ? selected : [value]`. Show the actions in a `<bk-action-bar>`, and the same ones in a
 * `<bk-menu-context>` around the strip: a right-click (or a long press) on a picture outside the selection goes to that picture first.
 * On a touch screen, offer "Select" in that menu and set `selected` there. While pictures are selected, a tap adds or removes one.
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
 * @csspart check - The circle that selects a picture, with a check mark when it is selected.
 * @cssprop --bk-image-strip-size - Height of a picture (default 1.5 × --bk-control-lg).
 * @cssprop --bk-image-strip-ratio - Width to height of each place, for example `3/2` (default) or `1`.
 * @cssprop --bk-image-strip-fit - How a picture of another shape fills its place: `cover` (default, cuts it) or `contain` (shows all of it).
 * @cssprop --bk-image-strip-gap - Space between two pictures (default --bk-space-1).
 * @cssprop --bk-image-strip-padding - Space around the pictures (default --bk-space-1).
 * @cssprop --bk-image-strip-radius - Corners of a picture (default --bk-radius-sm).
 * @cssprop --bk-image-strip-bg - Ground behind a picture (default --bk-layer-sunken-bg).
 * @cssprop --bk-image-strip-ring - Ring of the current picture (default --bk-accent-solid).
 * @cssprop --bk-image-strip-selected-ring - Ring of a selected picture (default --bk-text).
 * @cssprop --bk-image-strip-rest - Opacity of the pictures that are not selected, while some are (default 0.45).
 * @cssprop --bk-image-strip-check-size - Size of the circle that selects a picture (default --bk-icon-md).
 * @cssprop --bk-image-strip-check-bg - Circle of a picture, and its ground when the picture is selected (default --bk-on-media).
 * @cssprop --bk-image-strip-check-fg - Colour of the check mark (default --bk-media-backdrop).
 * @cssprop --bk-image-strip-pinned-ring - Ring of the pinned picture (default --bk-text).
 * @cssprop --bk-image-strip-muted - Opacity of a `muted` picture (default 0.4).
 * @cssprop --bk-image-strip-mark-bg - Ground of the marks (default --bk-media-control-bg).
 * @cssprop --bk-image-strip-mark-fg - Colour of the marks (default --bk-on-media).
 * @fires {Event} input - The user goes to another picture or changes the selection.
 * @fires {Event} change - The user goes to another picture or changes the selection. Read `value` and `selected`.
 * @keyboard ←, → - Go to the previous or next picture. They follow the writing direction.
 * @keyboard Page Up, Page Down - Go ten pictures back or on.
 * @keyboard Home, End - Go to the first or the last picture.
 * @keyboard Shift + ←, Shift + → - With `selectable`: go on and select the pictures from the start of the range.
 * @keyboard Space - With `selectable`: add the current picture to the selection, or remove it.
 * @keyboard Ctrl + A - With `selectable`: select all pictures.
 * @keyboard Escape - End the selection.
 * @a11y A `listbox` with one Tab stop and an `option` for each picture: its name is `alt` and the marks. The current picture has `aria-selected`; the name of the pinned one says "Compared". With `selectable` the listbox has `aria-multiselectable`: each selected picture has `aria-selected`, and the current one has `aria-current`.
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
        selectable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        selected: {
            type: ArrayConstructor;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
    };
    /** The pictures, in their order. */
    items: ImageStripItem[];
    /** The current picture: the `value` of an item. */
    value: string;
    /** A second picture that the user compares with the current one: the `value` of an item. */
    pinned: string;
    /** Accessible name (default: i18n `imageStrip`). */
    label: string | undefined;
    /** The user can select several pictures. */
    selectable: boolean;
    /** The selected pictures: the `value` of each item, in the order of the strip. Empty while the user selects none. */
    selected: string[];
    /** The start of a range: the picture that the user added or went to last. */
    private anchor;
    private press?;
    private i18n;
    private virtual;
    constructor();
    disconnectedCallback(): void;
    static styles: import("lit").CSSResult[];
    private get index();
    protected willUpdate(changed: PropertyValues<this>): void;
    protected updated(changed: PropertyValues<this>): void;
    /** In a long strip the current picture can be outside the page: its place comes from its number. */
    private scrollSoon;
    /** Goes `by` pictures on (or back, below 0) and stays at the ends. It returns whether the picture changed. No event fires. */
    step(by?: number): boolean;
    private to;
    /** Goes to a picture and ends the selection. */
    private choose;
    private tell;
    private ordered;
    private select;
    /** Adds a picture to the selection or removes it. The first one comes to the current picture. */
    private toggle;
    /** Selects from the start of the range to a picture. */
    private range;
    /** A menu opens for a picture: one outside the selection becomes the current one. */
    private aim;
    private indexOf;
    private onContextMenu;
    /** Not every browser fires `contextmenu` for a long press. */
    private onPointerdown;
    private onPointermove;
    private endPress;
    private onKeydown;
    /** The keys of the selection alone. It returns whether it used the key. */
    private onSelectKey;
    /** The circle selects where it shows: on a touch screen, that is only while pictures are selected. */
    private onCircle;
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