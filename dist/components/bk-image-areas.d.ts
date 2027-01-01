import { type ImagePoint } from "../internal/area-path.js";
import { BkElement } from "../internal/element.js";
import "../icons/set/add.js";
import "../icons/set/delete.js";
import "../icons/set/line-curve.js";
import "../icons/set/polyline.js";
import "#bk/i18n/parts/en/components/bk-image-areas.js";
import "#bk/i18n/parts/de/components/bk-image-areas.js";
export { imageAreaOutline, imageAreaPath, type ImagePoint, type ImagePointHandle } from "../internal/area-path.js";
/** A closed area on a picture. */
export interface ImageArea {
    /** Names the area in `value` and in the events. */
    id: string;
    /** The text of its tag. Empty: no tag. */
    label: string;
    /** The points in the order of the line. The last one connects to the first. */
    points: ImagePoint[];
}
/**
 * Points on a picture with lines between them: the four corners of a colour card, the outline of a table, a part that keeps its
 * colours. Each area is closed and has a name. The chosen area shows its points. Put the element in a positioned box that has the size of the
 * picture (the slot `overlay` of a `<bk-stage>`).
 *
 * ```html
 * <bk-stage ratio="3/2"><img src="photo.jpg" alt="Colour card on a table">
 *   <bk-image-areas slot="overlay" fixed value="card"
 *     areas='[{"id":"card","label":"Colour card","points":[{"x":0.2,"y":0.3},{"x":0.5,"y":0.3},{"x":0.5,"y":0.6},{"x":0.2,"y":0.6}]}]'></bk-image-areas>
 * </bk-stage>
 * ```
 *
 * - **Draw**: a button of the app calls `draw({ id, label })`. Each click on the picture sets a point. Press and drag pulls a curve out of the point.
 *   A click on the first point, a double click or Enter closes the area. Backspace takes the last point back, Escape stops. For buttons of the app, call
 *   `finishDrawing()`, `undoPoint()` and `stopDrawing()`. `drawnPoints` is the number of points, and `draw` fires when it changes.
 * - **Curves**: the point that the user touched last shows its two handles. Drag a handle to bend the line. The other handle turns with it; with Alt
 *   it stays, and the point gets a corner. The menu of a point changes between a curve and a corner.
 * - **Move**: drag a point, or focus it and use the arrow keys. Drag in the chosen area to move the whole area.
 * - **Add**: hold Ctrl (Command on a Mac) and press anywhere on the line. The pointer shows a plus. Keep the button down to move the new point. On a
 *   point, Enter adds the next one.
 * - **Remove**: hold Alt and press a point. The pointer shows a minus. A double click and the Delete key do the same. An area keeps at least three points.
 * - **Menu**: a right click on a point or in the chosen area, or a tap of a finger on it, opens a menu with the same actions. For a button of the app, call
 *   `removePoint()`: it removes the point that the user touched last.
 *
 * `fixed` keeps the number of points: the user only moves them. Use it for the corners of a known thing.
 *
 * A curve is data of its two points: `in` and `out` are the handles, counted from the point. `imageAreaPath(points, width, height)` gives the outline as an SVG
 * path (also for `new Path2D()`), and `imageAreaOutline(points)` a list of points without curves.
 *
 * The points are parts of the picture from 0 to 1, so they stay right at each size of the picture. The element changes `areas` and `value`
 * itself. Listen to `change` to store them. To add an area, set `areas` with one more entry and choose it with `value`.
 *
 * i18n keys: `areasLabel`, `areasHelp`, `areasHelpFixed`, `areaPoint`, `areaPointAdded`, `areaPointRemoved`, `areaPointRemove`, `areaPointAdd`, `areaPointCurve`, `areaPointCorner`, `areaCurves`, `areaCorners`, `areaHandleIn`, `areaHandleOut`, `areaDraw`, `areaDrawHelp`, `focusAreaValue`; `label` overrides the name.
 *
 * @csspart line - The line of an area.
 * @csspart point - A point of the chosen area.
 * @csspart handle - A handle of the curve at the chosen point.
 * @csspart canvas - The layer over the picture while the user draws.
 * @csspart tag - The button with the name of an area.
 * @cssprop --bk-image-areas-line - Colour of the lines (default --bk-on-media).
 * @cssprop --bk-image-areas-line-width - Width of the line of the chosen area (default --bk-indicator-width).
 * @cssprop --bk-image-areas-fill - Colour in the chosen area (default --bk-on-media at 12%).
 * @cssprop --bk-image-areas-shadow - Thin edge that keeps the lines visible on a bright picture (default --bk-media-backdrop).
 * @cssprop --bk-image-areas-point-size - Size of a point (default --bk-icon-sm). The area that receives the pointer is --bk-target-min.
 * @cssprop --bk-image-areas-point-bg - Colour of a point (default --bk-on-media).
 * @cssprop --bk-image-areas-point-active-bg - Colour of the point that the user touched last (default --bk-accent-solid).
 * @cssprop --bk-image-areas-handle-size - Size of a handle (default 5/8 of a point).
 * @cssprop --bk-image-areas-handle-bg - Colour of a handle and its line (default --bk-accent-solid).
 * @cssprop --bk-image-areas-tag-bg - Background of a tag (default --bk-media-backdrop).
 * @cssprop --bk-image-areas-tag-fg - Text colour of a tag (default --bk-on-media).
 * @cssprop --bk-image-areas-tag-chosen-bg - Background of the tag of the chosen area (default --bk-accent-solid).
 * @cssprop --bk-image-areas-tag-chosen-fg - Text colour of the tag of the chosen area (default --bk-on-accent).
 * @fires {CustomEvent<ImageArea>} select - The user chooses an area. `detail` is the area. Cancel it to keep the area of before.
 * @fires {CustomEvent<ImageArea>} input - While the user drags a point or the area. `detail` is the area.
 * @fires {CustomEvent<ImageArea>} change - The user drew an area, moved, added or removed a point, changed a curve or moved the area. `detail` is the area.
 * @fires {CustomEvent<ImageArea>} draw - While the user draws: the drawing started, or it has one point more or less. `detail` is the area so far.
 * @fires {Event} cancel - The user stopped drawing. Does not bubble.
 * @keyboard Ctrl - With a press on the line: add a point there (Command on a Mac).
 * @keyboard Alt - With a press on a point: remove it.
 * @keyboard Enter, Space - On a tag: choose the area.
 * @keyboard ←, →, ↑, ↓ - On a point: move it by `step` (0.5 percent of the picture).
 * @keyboard Shift + ←, Shift + →, Shift + ↑, Shift + ↓ - On a point: move it by ten steps.
 * @keyboard Enter - On a point, without `fixed`: add a point on the line after it.
 * @keyboard Delete, Backspace - On a point, without `fixed`: remove it.
 * @keyboard ←, →, ↑, ↓ - On a handle: bend the curve.
 * @keyboard Enter - While drawing: close the area. Without a point: set an area in the middle, which the keys then shape.
 * @keyboard Backspace - While drawing: take the last point back.
 * @keyboard Escape - While drawing: stop.
 * @keyboard Shift + F10, ContextMenu - On a point, without `fixed`: open its menu.
 * @keyboard Escape - During a drag: return to the place before the drag.
 * @a11y Each point is a `slider` that moves in two directions; `aria-valuetext` names its place. The tags are buttons with `aria-pressed`. A live region announces a new and a removed point.
 * @tag bk-image-areas
 */
export declare class BkImageAreas extends BkElement {
    static properties: {
        areas: {
            type: ArrayConstructor;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        value: {};
        fixed: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        readonly: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        step: {
            type: NumberConstructor;
        };
        label: {};
        active: {
            state: boolean;
        };
        menu: {
            state: boolean;
        };
        sketch: {
            state: boolean;
        };
    };
    /** The areas. In HTML, pass the array as JSON. */
    areas: ImageArea[];
    /** The `id` of the chosen area. Empty: all areas show and none has points. */
    value: string;
    /** The user moves the points but cannot add or remove one. */
    fixed: boolean;
    /** The user can choose an area but not change it. */
    readonly: boolean;
    /** How far an arrow key moves a point or a handle, as a part of the picture (default 0.005). Shift makes ten steps. */
    step: number;
    /** Accessible name (default: i18n `areasLabel`). */
    label: string | undefined;
    /** The point that the user touched last. */
    private active;
    /** What the menu is for: a point, or a place on the line after a point. It renders with the first use. */
    private menu;
    /** The area that the user draws now. */
    private sketch;
    private i18n;
    private refocus;
    constructor();
    static styles: import("lit").CSSResult[];
    private get chosen();
    protected willUpdate(): void;
    protected updated(): void;
    private pointAt;
    private choose;
    /** Sets the points of the chosen area; fires `input`. */
    private setPoints;
    private commit;
    private movePoint;
    /** Adds a point on the line after the point `index` (default: the point that the user touched last), at `t` of its length (0 to 1), and focuses it. A curve keeps its shape. Returns false when it cannot. */
    addPoint(index?: number, t?: number): boolean;
    /** Makes the point `index` (default: the point that the user touched last) a curve or a corner. */
    curvePoint(curved: boolean, index?: number): boolean;
    private curveAll;
    /** The user draws a new area on the picture. It is in `areas` and chosen when it is complete (`change`). Escape stops (`cancel`). */
    draw(area: {
        id: string;
        label: string;
    }): void;
    /** True while the user draws an area. */
    get drawing(): boolean;
    /** How many points the area has that the user draws now. 0 when the user does not draw. */
    get drawnPoints(): number;
    /** The point that the user touched last in the chosen area, counted from 0. -1: none. */
    get activePoint(): number;
    /** Puts the focus on the point `index` of the chosen area, also directly after the app set `areas` or `value`. Its handles show. */
    focusPoint(index: number): Promise<void>;
    /** Closes the area that the user draws, as Enter does. Returns false when it has fewer than three points. */
    finishDrawing(): boolean;
    /** Takes back the last point of the area that the user draws, as Backspace does. Returns false when there is none. */
    undoPoint(): boolean;
    private setSketch;
    /** Stops drawing without an area (`cancel`). */
    stopDrawing(): void;
    private closeSketch;
    /** Removes the point `index` (default: the point that the user touched last). Returns false when the area has only three points, or no such point. */
    removePoint(index?: number): boolean;
    private insert;
    /** Moves the end of a handle to a place. The other handle of a smooth point turns with it and keeps its length. */
    private moveHandle;
    private onHandleDown;
    private onHandleKeydown;
    private onCanvasDown;
    /** The line from the last point to the pointer. It changes with each move, so it does not render the element. */
    private rubber;
    private onCanvasMove;
    private onCanvasKeydown;
    private renderCanvas;
    private onKeydown;
    /** The way of an arrow key in parts of the picture. */
    private keyStep;
    /** Follows the pointer: `move` gets the way from the press, in parts of the picture. Escape restores the points of before. */
    private drag;
    private onPointDown;
    /** A right click on a point, or Shift + F10. A finger that stays on the point sends the event too: its menu opens when the finger lifts. */
    private onPointMenu;
    /** A right click in the chosen area adds a point on the nearest line. */
    private onAreaMenu;
    /** The place on the lines of an area that is the nearest to a point of the screen. */
    private nearest;
    /** The stage shows the key that the user holds over the picture. The listeners are there only while the pointer is over the element. */
    private onKey;
    private watchKeys;
    disconnectedCallback(): void;
    private openMenu;
    private renderMenu;
    /** Ctrl and a press on the line: a new point, which follows the pointer until the user releases it. */
    private onLineDown;
    private onAreaDown;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-image-areas": BkImageAreas;
    }
}
//# sourceMappingURL=bk-image-areas.d.ts.map