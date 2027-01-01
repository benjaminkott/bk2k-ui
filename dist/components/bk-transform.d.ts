import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { type TransformBox } from "../internal/transform-box.js";
import "#bk/i18n/parts/en/components/bk-transform.js";
import "#bk/i18n/parts/de/components/bk-transform.js";
/** One thing in the picture. All lengths are in pixels of the picture. */
export interface TransformItem {
    /** Identity in the data of the app. */
    value: string;
    /** Name for assistive technology. */
    label: string;
    /** The centre. */
    x: number;
    y: number;
    /** The size without the rotation. */
    width: number;
    height: number;
    /** Degrees, clockwise. */
    rotation?: number;
    /** What the four corners do: `free` (default) changes width and height, `ratio` keeps the ratio, `none`: no grips there. */
    corners?: "free" | "ratio" | "none";
    /** The sides with a grip: `all` (default), `x` (left and right) or `none`. */
    sides?: "all" | "x" | "none";
    /** `false`: the user cannot turn it. */
    turn?: boolean;
    /** The user can choose it, but not change it. */
    locked?: boolean;
    /** Something is wrong with the item, for example it is too small to print. It has a frame in the danger colour, chosen or not, and its description says it. */
    invalid?: boolean;
}
/** The grip that the user drags. The sides are those of the item without its rotation. */
export type TransformHandle = "top-left" | "top" | "top-right" | "right" | "bottom-right" | "bottom" | "bottom-left" | "left" | "turn";
/** The detail of `input` and `change`: the item with its new place. */
export interface TransformChange extends TransformBox {
    value: string;
    /** `pinch`: two fingers change the place, the size and the rotation together. The box says where the item is: no side of it stays. */
    type: "move" | "resize" | "turn" | "pinch";
    /** The grip. Undefined for a move and for a pinch. */
    handle: TransformHandle | undefined;
}
/** The detail of `select` and `edit`: the `value` of the item. In `select`, an empty text means none. */
export interface TransformSelectDetail {
    value: string;
}
/**
 * A frame with grips over the things in a picture: the user chooses one, moves it, changes its size and turns it. For an editor of films, slides or posters.
 * It draws only the frame. The app draws the picture.
 *
 * ```html
 * <bk-stage ratio="16/9">
 *   <canvas width="1920" height="1080"></canvas>
 *   <bk-transform slot="overlay" width="1920" height="1080" value="title" label="Picture"></bk-transform>
 * </bk-stage>
 * ```
 * ```js
 * transform.items = [{ value: "title", label: "Title", x: 960, y: 210, width: 1114, height: 190 }];
 * transform.addEventListener("input", (e) => draw(e.detail));
 * transform.addEventListener("change", (e) => save(e.detail));
 * ```
 *
 * - **Pixels**: all numbers are in pixels of the picture (`width`, `height`), at any size on the screen. `x` and `y` are the centre of an item: it stays there when
 *   the item turns.
 * - **Items**: `items` has all things that the user can choose. The last one is on top. A click chooses the top one under the pointer, a further click the one below it, and
 *   a click beside all clears the choice. `select` is cancelable. An item can be outside the picture: a dashed line shows where it is.
 * - **Edit**: a double click on the top item, or Enter on the chosen one, fires `edit`, for example to change the words of a text. A double click passes over `locked` items.
 * - **Change**: a drag of the item moves it, a grip changes its size, and the round grip beside it turns it. `input` tells each step and `change` the end, once: one drag is one step to
 *   undo. Escape during a drag puts the item back, with a last `input` and no `change`.
 * - **Own values**: the values belong to the app, which sets `items` again. It can set other values than the event has, also during a drag: the frame follows them.
 *   For example, a side of a text changes its width, and the app sets the height that the words need.
 * - **Grips**: `corners` and `sides` of an item say which grips it has. A picture has `corners: "ratio", sides: "none"`, a text `corners: "ratio", sides: "x"`. `handle` in
 *   the event names the grip. Shift switches between a free corner and one that keeps the ratio. A `locked` item has no grips: the user can only choose it.
 * - **Invalid**: `invalid` marks an item with a problem, for example a text that does not fit. Its frame has the danger colour, also when it is not chosen. The description says
 *   "Title is not valid.", and the live region says it after a change with the keyboard. The app says the reason, for example with a `<bk-alert>` or the `error` of a field.
 * - **Snapping**: the middle and the edges snap to those of the picture and of the other items, and a line shows it. An angle snaps to each eighth of a turn. Alt switches
 *   it off while the user holds the key, and `snap="off"` always. With Shift, a move stays on one axis, and a turn goes in steps of 15 degrees.
 * - **Touch**: a tap chooses an item. Then one finger moves it, and two fingers move, resize and turn it together. One of the two can be beside the item, anywhere on the `bk-stage`.
 *   The item keeps its ratio. With `corners: "none"` the fingers do not change its size, with `turn: false` they do not turn it. The event has the `type` `pinch` and no `handle`:
 *   use its box as it is, because no side stays. All until the last finger leaves is one change. Beside the item, the fingers scroll and zoom the page.
 *
 * Put it into the slot `overlay` of a `<bk-stage>`, or over any picture in a positioned box: it fills it.
 *
 * i18n keys: `transform` (the name without `label`), `transformHint`, `transformHintLocked`, `transformInvalid`, `transformPlace`.
 *
 * @csspart item - The area of an item.
 * @csspart frame - The frame of the chosen item.
 * @csspart grip - A grip that changes the size.
 * @csspart turn - The grip that turns the item.
 * @csspart guide - The line where the item snaps.
 * @cssprop --bk-transform-color - Colour of the frame and of the edge of the grips (default --bk-accent-solid).
 * @cssprop --bk-transform-invalid-color - Colour of the frame, the grips and the dashed line of an `invalid` item (default --bk-danger-solid).
 * @cssprop --bk-transform-line - Thickness of the frame (default --bk-focus-width).
 * @cssprop --bk-transform-contrast - Colour of the hairline around the frame, for a picture in the colour of the frame (default --bk-media-control-bg).
 * @cssprop --bk-transform-grip-size - Diameter of a grip (default --bk-space-3). The area that takes the pointer is --bk-target-min.
 * @cssprop --bk-transform-grip-bg - Colour of a grip (default --bk-on-media).
 * @cssprop --bk-transform-turn-distance - Distance of the grip that turns the item (default --bk-space-6).
 * @cssprop --bk-transform-guide - Colour of the guides (default --bk-transform-color).
 * @cssprop --bk-transform-snap - Distance on the screen where an item snaps (default --bk-space-2).
 * @fires {CustomEvent<TransformSelectDetail>} select - The user chooses an item, or none. `detail` is `{ value }`. Bubbles and is cancelable.
 * @fires {CustomEvent<TransformSelectDetail>} edit - A double click on an item, or Enter on the chosen one. `detail` is `{ value }`. Bubbles.
 * @fires {CustomEvent<TransformChange>} input - During a change, at most once per frame. `detail` is `{ value, type, handle, x, y, width, height, rotation }`, with the `type` `move`, `resize`, `turn` or `pinch`. Bubbles.
 * @fires {CustomEvent<TransformChange>} change - At the end of a change: the user releases the pointer or the key. Bubbles.
 * @keyboard Tab - The next item. The choice follows the focus.
 * @keyboard ←, →, ↑, ↓ - Move the item by one pixel, with Shift by ten.
 * @keyboard Alt + ←, Alt + →, Alt + ↑, Alt + ↓ - Move the right or the lower side by one pixel, with Shift by ten. An item without this grip changes at its corner.
 * @keyboard PageUp, PageDown - Turn the item by one degree, with Shift by 15.
 * @keyboard Enter - Edit the chosen item.
 * @keyboard Escape - During a drag: put the item back.
 * @a11y A `group` with the name `label`. Each item is a toggle button with its name, and its place in the description. The description of an `invalid` item starts with that. A live region tells the new place after a change with the keyboard.
 * @tag bk-transform
 */
export declare class BkTransform extends BkElement {
    static properties: {
        width: {
            type: NumberConstructor;
        };
        height: {
            type: NumberConstructor;
        };
        items: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        value: {};
        snap: {};
        label: {};
    };
    /** Width of the picture, in its own pixels. */
    width: number;
    /** Height of the picture. */
    height: number;
    /** The things that the user can choose, from the lowest to the top one. */
    items: readonly TransformItem[];
    /** The `value` of the chosen item. Empty: none. */
    value: string;
    /** `off`: nothing snaps. Default: `on`. */
    snap: "on" | "off";
    /** Name for assistive technology. */
    label: string;
    private i18n;
    private gesture;
    /** The box that shows until the app has set its new data. */
    private kept;
    /** Px of the screen for one pixel of the picture. */
    private scale;
    private ro;
    /** The observer reported the first size: before that, a measurement in an update is too early. */
    private sized;
    constructor();
    static styles: import("lit").CSSResult[];
    /** Ends a drag and puts the item back. */
    cancel(): void;
    connectedCallback(): void;
    disconnectedCallback(): void;
    protected firstUpdated(): void;
    private observe;
    private measure;
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    private item;
    /** The box of an item now: during a change the proposed one. */
    private shown;
    /** A place of the screen in pixels of the picture. */
    private pointAt;
    private topAt;
    private choose;
    private focusItem;
    private begin;
    /** Shows a new box and tells the app. */
    private propose;
    private finish;
    private pressed;
    private shift;
    private alt;
    private readonly drag;
    private onKeyState;
    private onPointerdown;
    /** The angle of a point from the centre of a box, in degrees. */
    private angleAt;
    private startDrag;
    /** The distance where an item snaps, in pixels of the picture. */
    private reach;
    private moveDrag;
    /** Escape ended the drag, and the pointer is still down. */
    private cancelled;
    private endDrag;
    /** The fingers on the stage, at most two, with their places on the screen. */
    private fingers;
    private pinch;
    /** The fingers belong to the item until the last one leaves, also after Escape. */
    private taken;
    /** Two fingers take the drag of one finger over: it does not end. */
    private handover;
    private pinchFrame;
    private area;
    /** Listens to the fingers on an area. Only `touchstart` and `touchmove` can stop the zoom of the page when a finger is beside the item. */
    private watchFingers;
    private keepPage;
    private onFinger;
    private forgetFingers;
    private startPinch;
    /** The item stays where it is, and the fingers go on from here. */
    private restPinch;
    private stepPinch;
    private endPinch;
    private onFingerMove;
    private onFingerUp;
    private onFingerCancel;
    private onPinchKey;
    private onPinchMenu;
    private below;
    private onClick;
    private onDblclick;
    private edit;
    private onFocusin;
    private onKeydown;
    /** The key goes up: the change is complete. */
    private endKeys;
    private placeText;
    /** The sentence that tells a problem first, with a space after it. Empty for a valid item. */
    private invalidText;
    private isOutside;
    private place;
    private turnSide;
    private frame;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-transform": BkTransform;
    }
}
//# sourceMappingURL=bk-transform.d.ts.map