import { LitElement, type PropertyValues } from "lit";
import type * as Three from "three";
import "./bk-button.js";
import "./bk-icon.js";
import "./bk-spinner.js";
import "../icons/set/arrow-down.js";
import "../icons/set/arrow-up.js";
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "../icons/set/error.js";
import "../icons/set/fit-screen.js";
import "../icons/set/refresh.js";
import "../icons/set/rotate-left.js";
import "../icons/set/rotate-right.js";
import "../icons/set/zoom-in.js";
import "../icons/set/zoom-out.js";
import "#bk/i18n/parts/en/components/bk-model-viewer.js";
import "#bk/i18n/parts/de/components/bk-model-viewer.js";
import "#bk/i18n/parts/load/components/bk-model-viewer.js";
/** The file formats of a model. */
export type ModelType = "stl" | "3mf" | "obj";
/** One model of the viewer. */
export interface ModelViewerItem {
    /** Address of the file: STL (binary or ASCII), 3MF or OBJ. */
    src: string;
    /** Name of the model: the status line and the accessible name of the view show it. */
    label?: string;
    /** File format, when the address does not end in `.stl`, `.3mf` or `.obj` (a blob or an API address). Default `stl`. */
    type?: ModelType;
    /** Colour of the part, any CSS colour (default the `color` of the viewer, else `--bk-model-viewer-part-color`). */
    color?: string;
}
export interface ModelViewerChangeDetail {
    /** Index of the model now shown. */
    index: number;
}
/** What the viewer gives to an overlay. Z points up, and one unit is one unit of the file (a millimetre). */
export interface ModelViewerScene {
    /** The three.js module of the viewer. An overlay uses this one, so the page loads three only once. */
    THREE: typeof Three;
    camera: Three.PerspectiveCamera;
    /** The canvas that receives the pointer. The viewer makes a new canvas when it returns to the screen. */
    canvas: HTMLCanvasElement;
    /** The model on the bed. An overlay reads it and does not change it. */
    model: Three.Object3D;
    /** The group for the objects of overlays. An overlay removes and frees its own objects. */
    layer: Three.Group;
    /** Draws a new frame. The viewer draws only when something changes. */
    requestRender(): void;
}
/** A drawing or a tool of the app in the view (`addOverlay()`). */
export interface ModelViewerOverlay {
    /** The viewer shows another model or has a new canvas. `null`: it shows no model, or the app removed the overlay. */
    update(scene: ModelViewerScene | null): void;
    /** Runs before each frame. */
    draw?(): void;
}
/**
 * A 3D model on a print bed: an STL, 3MF or OBJ file, lit, on a grid, and the user turns and zooms
 * it. One model or several, with an area for details beside it.
 *
 * ```html
 * <bk-model-viewer src="/models/bracket.stl" label="Wall bracket"></bk-model-viewer>
 * ```
 *
 * - three.js draws the model. It is an optional peer dependency: install `three` in the app. An app
 *   with a bundler imports `@bk2k/ui/model-viewer-three.js` once. A page without a bundler maps
 *   `three` and `three/addons/` in its import map. The viewer loads three only when it shows a model.
 * - `src` is the address of a binary or ASCII STL file, a 3MF file or an OBJ file. The extension of
 *   the address selects the format. `type` sets it for an address without one (a blob, an API).
 * - The library reads 3MF files itself, without the 3MF loader of three. It works in short slices, so a
 *   large file of a slicer does not block the page. A new `src` stops the reading of the old file.
 * - The viewer places the part on the bed, centred on the grid, with its lowest point at z = 0. Z points
 *   up. The camera looks at the part from the front right, from above.
 * - A drag turns and tilts the part. The wheel or a pinch zooms. A drag with the right button moves the part.
 *   The keys and the buttons under the view do the same: each move has a button, so no move needs a drag.
 *   The left and right arrow keys follow the writing direction. The view continues to move with a small inertia. With
 *   reduced motion it has no inertia.
 * - The colours come from the tokens: the background, the grid and the part. They follow the theme
 *   at once. `color` (or `color` of an item) sets the colour of the part: the colour of a filament.
 * - A 3MF file can have its own colours (materials, colour groups, textures), and an OBJ file can have
 *   vertex colours. The viewer uses them. The part colour fills the meshes without colours. An
 *   explicit `color` replaces all colours of the file.
 * - The viewer limits the lightness of each colour that it draws, so a black or a white part shows its faces and
 *   edges. It lifts very dark colours and lowers very light colours, and keeps their hue. Other colours stay as they
 *   are. The limits change the drawing only, not `color`.
 * - `items` sets several models. The previous and next buttons, and Page Up and Page Down, step
 *   through them. The viewer fires `change` with the new `index`, so the app can keep its address in sync.
 *   The status line shows the position and the name: "2 of 9 · Wall bracket".
 * - The `details` slot is beside the view: the parameters or the description of the model.
 *   Below `--bk-model-viewer-stack-below` (the width of the viewer) it is under the view.
 * - The view has the ratio `--bk-model-viewer-ratio`, or the height `--bk-model-viewer-height`. With `fill`, the viewer
 *   takes the height of its container instead, for example the body of a `<bk-dialog size="full">`. The view takes the height
 *   that the row under it leaves, and the details scroll when they are taller. The container needs a definite height.
 * - While a model loads, a quiet spinner shows after `--bk-loading-delay`. A model that cannot load
 *   shows a message and a button that loads it again.
 * - The viewer draws only when something changes. It frees the renderer, the geometries and the
 *   materials when it leaves the page, and the old model when `src` changes.
 * - `addOverlay()` lets an app draw in the view, for example a tool that measures the model. The viewer gives the overlay its
 *   camera, its canvas and the model, and tells it when they change.
 * - A viewer outside the screen for a second (scrolled away, in a closed tab or dialog) frees its WebGL context. It keeps the
 *   model and the view, and makes a new context when it comes back. So a page can have many viewers: a browser
 *   gives a page only about 16 contexts.
 *
 * It is content, not a container: the view has the sunken background and round corners, and no border or shadow.
 *
 * @slot details - Content beside the view (under it in a narrow viewer): the parameters, a description, a download.
 * @csspart base - The layout of the view and the details.
 * @csspart stage - The box of the view: the background, the corners and the ratio.
 * @csspart view - The focusable area that contains the canvas and receives the gestures and keys.
 * @csspart bar - The row under the view: the status line and the buttons.
 * @csspart status - The status line: the position and the name of the model.
 * @csspart tools - The buttons that turn, tilt, zoom and reset the view.
 * @csspart nav - The previous and next buttons (with more than one item).
 * @csspart message - The message of a model that cannot load, with its retry button.
 * @csspart details - The area of the `details` slot.
 * @cssprop --bk-model-viewer-bg - Background of the view, also the clear colour of the canvas (default --bk-layer-sunken-bg).
 * @cssprop --bk-model-viewer-grid - Colour of the grid of the bed (default --bk-line).
 * @cssprop --bk-model-viewer-part-color - Colour of the part when it has no `color` (default --bk-model-part).
 * @cssprop --bk-model-viewer-radius - Corner radius of the view (default --bk-radius-container, else --bk-radius-lg).
 * @cssprop --bk-model-viewer-ratio - Aspect ratio of the view (default 4/3).
 * @cssprop --bk-model-viewer-height - Height of the view instead of the ratio (default auto). With `fill`, the view takes the height that the bar leaves.
 * @cssprop --bk-model-viewer-min-height - With `fill`: the minimum height of the view (default 10rem). A lower container scrolls.
 * @cssprop --bk-model-viewer-details-height - With `fill`, when the details are under the view: their maximum height, a length or a percentage of the viewer (default 40%). Taller details scroll.
 * @cssprop --bk-model-viewer-gap - Space between the view and the details (default --bk-space-components).
 * @cssprop --bk-model-viewer-bar-gap - Space between the view and the row under it (default --bk-space-2).
 * @cssprop --bk-model-viewer-tools-gap - Space between the buttons under the view (default --bk-space-1).
 * @cssprop --bk-model-viewer-details-width - Width of the details beside the view (default 20rem).
 * @cssprop --bk-model-viewer-stack-below - Below this width of the viewer, the details are under the view (default 56rem).
 * @cssprop --bk-model-viewer-status-fg - Colour of the status line (default --bk-text-muted).
 * @cssprop --bk-model-viewer-message-fg - Colour of the message of a model that cannot load (default --bk-text-muted).
 * @fires {CustomEvent<ModelViewerChangeDetail>} change - The user moves to another model. `event.detail.index` is the new index. Bubbles.
 * @tag bk-model-viewer
 * @keyboard ←, → - Turn the part around the vertical axis. In right-to-left text the keys swap: → turns as ← does in left-to-right text.
 * @keyboard ↑, ↓ - Tilt the view up or down.
 * @keyboard Plus, Minus - Zoom in or out.
 * @keyboard Home - Reset the view.
 * @keyboard PageUp, PageDown - The previous or next model (with more than one item).
 * @a11y The view is a focusable `application` with the name of the model and the role description "3D view". A hidden text lists its keys. The status line is a polite live region. Every gesture has a button and a key. The spinner is a status with a name; the message of a model that cannot load is an alert.
 */
export declare class BkModelViewer extends LitElement {
    static properties: {
        src: {};
        type: {};
        label: {};
        color: {};
        fill: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        items: {
            attribute: boolean;
        };
        index: {
            type: NumberConstructor;
        };
        prevLabel: {
            attribute: string;
        };
        nextLabel: {
            attribute: string;
        };
        errorLabel: {
            attribute: string;
        };
        retryLabel: {
            attribute: string;
        };
        state: {
            state: boolean;
        };
        stacked: {
            state: boolean;
        };
        attempt: {
            state: boolean;
        };
    };
    /** Address of the model (STL, 3MF or OBJ). `items` replaces it. */
    src: string;
    /** File format, when the address has no extension: `stl` (default), `3mf` or `obj`. */
    type: ModelType | undefined;
    /** Name of the model: the status line and the accessible name of the view. */
    label: string;
    /** Colour of the part, any CSS colour (default `--bk-model-viewer-part-color`). It replaces the colours of a 3MF or OBJ file. */
    color: string | undefined;
    /** The viewer fills the height of its container: the view takes the height that the row under it leaves. The container needs a definite height. */
    fill: boolean;
    /** Several models; the viewer shows the one at `index`. */
    items: ModelViewerItem[];
    /** Index of the shown item. */
    index: number;
    /** Accessible name of the previous button (default from i18n). */
    prevLabel: string;
    /** Accessible name of the next button (default from i18n). */
    nextLabel: string;
    /** The message of a model that cannot load (default: i18n `modelError`). */
    errorLabel: string;
    /** The text of the retry button (default: i18n `pictureRetry`). */
    retryLabel: string;
    private state;
    /** The viewer is narrower than `--bk-model-viewer-stack-below`: the details are under the view. */
    private stacked;
    /** Counts the retries: a new count loads the model again. */
    private attempt;
    private i18n;
    private slots;
    private loader;
    private resizer;
    private kit?;
    private renderer?;
    private scene?;
    private camera?;
    private controls?;
    private model?;
    private grid?;
    /** The material in the colour of the part: the meshes without colours of their own, or all with an explicit colour. */
    private partMaterial?;
    /** The sun, in a group that turns with the camera. */
    private lights?;
    /** The objects of the overlays. */
    private layer?;
    private overlays;
    private frame;
    /** Counts the loads: only the last one shows its model. */
    private ticket;
    private abort?;
    /** The source of the model in the scene (or loading). */
    private shown;
    private motion?;
    /** The viewer is on the screen or near it: only then does it have a renderer and a WebGL context. */
    private visible;
    /** Resolves when the observer has reported the visibility once: until then the viewer does not know it. */
    private sighted;
    private seen?;
    /** The timer that frees the context of a viewer that stays outside the screen. */
    private away;
    constructor();
    static styles: import("lit").CSSResult[];
    /** The model to show: the item at `index`, else the attributes of the element. */
    private get current();
    /** The explicit colour of the part: `color` of the item, else `color` of the viewer. */
    private get partColour();
    private get many();
    connectedCallback(): void;
    disconnectedCallback(): void;
    protected willUpdate(changed: PropertyValues<this>): void;
    protected firstUpdated(): void;
    protected updated(changed: PropertyValues<this>): void;
    /** Measures the width of the viewer against the token of the breakpoint, and the size of the view. */
    private measure;
    private resize;
    /** Builds the scene, the camera, the lights and the controls once. False when the viewer left the page. */
    private ensureScene;
    /** Makes the renderer and its WebGL context when the viewer is on the screen. False without WebGL. */
    private attach;
    /** Frees the renderer and its WebGL context. The scene, the model and the view stay for the next attach. */
    private release;
    /** Loads the model of `key`. A later load replaces one that still runs. */
    private load;
    /** Puts a parsed model on the bed, frames it and draws it. */
    private show;
    /**
     * Adds a drawing or a tool of the app to the view. The overlay gets the scene at once when the viewer shows a model, and again with each new
     * model or canvas. Returns a function that removes the overlay.
     */
    addOverlay(overlay: ModelViewerOverlay): () => void;
    /** What an overlay gets: nothing without a model or a canvas. */
    private lent;
    private updateOverlays;
    /** Reads the colours of the tokens through the probe and sets them on the scene. */
    private applyColours;
    /** A colour of the probe has changed: the theme, a scope or the colour of the part. */
    private onProbe;
    private requestRender;
    /** Draws one frame. The controls ask for the next one while the view still moves (damping). */
    private draw;
    private onMotion;
    private clearModel;
    /** Frees everything that the viewer made: the model, the controls and the renderer with its context. */
    private teardown;
    private turn;
    private zoom;
    /** The view of the start: the camera from the front right, from above. */
    private resetView;
    private go;
    private retry;
    private onKey;
    private status;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-model-viewer": BkModelViewer;
    }
}
//# sourceMappingURL=bk-model-viewer.d.ts.map