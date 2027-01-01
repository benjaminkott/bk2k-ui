import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { noImageEdits, type ImageEdits, type ImageFocus } from "../image-edits.js";
import type { ImageCropRect } from "./bk-image-crop.js";
import "./bk-button.js";
import "./bk-chip.js";
import "./bk-chip-group.js";
import "./bk-icon.js";
import "./bk-input-slider.js";
import "./bk-menu.js";
import "./bk-menu-item.js";
import "./bk-segmented.js";
import "./bk-segmented-item.js";
import "./bk-spinner.js";
import "./bk-zoom.js";
import "../icons/set/center-focus.js";
import "../icons/set/compare.js";
import "../icons/set/contrast.js";
import "../icons/set/crop.js";
import "../icons/set/crop-rotate.js";
import "../icons/set/error.js";
import "../icons/set/fit-screen.js";
import "../icons/set/flip.js";
import "../icons/set/group.js";
import "../icons/set/help.js";
import "../icons/set/photo-library.js";
import "../icons/set/redo.js";
import "../icons/set/restart-alt.js";
import "../icons/set/rotate-left.js";
import "../icons/set/rotate-right.js";
import "../icons/set/straighten.js";
import "../icons/set/tune.js";
import "../icons/set/undo.js";
import "#bk/i18n/parts/en/components/bk-image-editor.js";
import "#bk/i18n/parts/de/components/bk-image-editor.js";
export { noImageEdits, type ImageEdits, type ImageFocus };
/** The tools of the editor. */
export type ImageEditorTool = "crop" | "filters" | "adjust" | "focus";
type Tool = ImageEditorTool;
/**
 * An image editor: one surface to crop, turn, mirror and straighten a picture, to give it a filter, to adjust its light and
 * colour, and to set its focus and the crops of the viewports of a responsive picture.
 *
 * ```html
 * <bk-image-editor src="photo.jpg" viewports="sm:4/5 md:4/3 lg:16/9">
 *   <bk-button slot="actions" variant="solid" tone="accent">Save</bk-button>
 * </bk-image-editor>
 * ```
 *
 * - **The top bar**: undo and redo at the start, the tools in the middle, the zoom (crop) or the comparison (filters, adjust), "Reset" and the `actions` of the app (save,
 *   cancel) at the end. The slot `start` puts the name of the picture after undo and redo. On a narrow surface the tools move to a bar at the bottom, under the thumb. A top bar without
 *   room shows the tools and "Reset" as icons.
 * - **The picture** fills the surface. It keeps its place when the user changes the tool.
 * - **The panel** contains the controls of the tool: beside the picture on a wide surface, under it on a narrow one. On a wide
 *   surface it has the name of the tool and its reset.
 * - **Crop**: a frame with L-shaped grips is over the picture, as in `<bk-image-crop variant="free">`. Drag in the frame
 *   to move it. Drag a grip to change its size. Drag outside the frame to draw a new frame. A click without a drag changes nothing.
 *   While the frame moves, thirds help to place it, and the corner of the stage shows its size. The panel has the format (`formats`, with a
 *   button that swaps width and height), quarter turns and mirrors (a turn animates) and a slider that straightens the
 *   picture from its centre. The slider turns the picture live under a fine grid, snaps to 0 and cuts the empty corners off; a double click
 *   sets 0. The wheel and a pinch zoom the picture behind the frame. A turn or a straightening starts the crops again.
 * - **Viewports**: `viewports` names the crops of a responsive picture with their ratios (`sm:4/5 md:4/3 lg:16/9`). In
 *   the crop tool the user chooses the crop to edit: the picture or a viewport, each with a preview. A viewport that the
 *   user did not crop uses the largest crop of its ratio around the focus. A button lets a cropped viewport follow the focus again.
 * - **Focus**: the user sets a point on the part of the picture that every crop contains: a drag, a click, the arrow keys or
 *   two sliders. The outlines of the viewports follow it live. `focusOf()` returns the point in a crop, for `object-position`.
 * - **Filters**: previews of the crop with each filter, and a slider for the strength of the chosen one. A filter sets all
 *   adjustments.
 * - **Adjust**: brightness, contrast, highlights, shadows, saturation, warmth and vignette. Each one is a row: the name, the slider, the value. The slider fills from its
 *   centre. A double click sets it back to 0. A changed value shows bright. On a narrow surface a row of names selects the
 *   one slider that shows. A dot marks a changed adjustment.
 * - **Compare**: in the filters and the adjustments a button in the top bar opens the choice: the edited picture, or before and
 *   after with a divider or side by side (`<bk-image-compare>`). A press and hold on the picture
 *   shows it without the adjustments.
 * - **Panel of the app**: the slot `panel` puts controls of the app over the sliders of Adjust, for example a preset and a colour profile. They have the
 *   edges of the sliders; give them no surface. On a narrow surface they are the first name in the row of names (`panel-label`) and show in the place
 *   of the slider, so the picture keeps its size. Long content scrolls there. Their `change` events bubble through the editor: check `event.target`.
 * - **Histogram**: with `levels` a `<bk-chart-levels>` is over the filters and the adjustments of a wide surface. It follows each slider.
 * - **Undo and redo**: the buttons, Ctrl + Z and Ctrl + Shift + Z (Ctrl + Y). "Reset" returns to the untouched picture.
 *   Undo restores the edits.
 *
 * The picture stays in the browser. `toBlob()` applies all edits to the picture at its full size, with the same
 * computation as the preview; the source must be same-origin or allow CORS (`crossorigin`). `edits` is the edits as
 * an object, for a server that edits the original itself; set it to start from earlier edits. For several pictures, set `src`
 * and `edits` together: each picture starts its own history. Edits that the app sets later are a step that the user can undo.
 * `renderImageEdits()` from `@bk2k/ui/image-edits.js` applies edits without the editor, for example for thumbnails. `cropOf()` returns the crop of
 * the picture or of a viewport in pixels, also where it follows the focus. The editor is dark in both themes, as the image
 * viewer. It is content: it works inline and in a `<bk-dialog>`. Give it a height, or it uses `--bk-image-editor-height`.
 *
 * i18n keys: `imageEditor`, `editorTool`, the names of the tools (`editorCrop`, `editorFilters`, `editorAdjust`,
 * `editorFocus`), the resets of the tools (`editorResetCrop`, `editorResetFilters`, `editorResetAdjust`, `editorResetFocus`), `editorFormat`, `editorFormatFree`, `editorFormatOriginal`, `editorFormatSquare`,
 * `editorSwapRatio`, `editorTarget`, `editorTargetPicture`, `editorAuto`, `editorFollowFocus`, `editorTurn`, `editorRotateLeft`,
 * `editorRotateRight`, `editorFlipX`, `editorFlipY`, `editorStraighten`, `editorSize`, `editorLight`, `editorColour`,
 * `editorEffects`, the names of the adjustments (`editorBrightness`, …, `editorVignette`), the names of the filters
 * (`editorFilterOriginal`, …), `editorStrength`, `editorFocusX`, `editorFocusY`, `editorFocusHint`,
 * `editorFocusHelp`, `editorCompare` (the button of the comparison), `editorCompareEdited`, `editorCompareSlider`,
 * `editorCompareSide`, `editorBefore`, `editorAfter`, `editorUndo`, `editorRedo`, `editorReset`,
 * `more` (the name of the `panel` slot), `cropFrame`, `cropHelpFree`, `zoomFit`, `loading` (the spinner while the picture loads), `imageError`.
 *
 * @slot start - At the start of the top bar, before undo and redo, for example a way back and the name of the picture.
 * @slot actions - The buttons of the app at the end of the top bar, for example "Save".
 * @slot panel - Controls of the app over the sliders of Adjust.
 * @csspart base - The surface of the editor.
 * @csspart header - The top bar.
 * @csspart tabs - The bar of the tools at the bottom of a narrow surface.
 * @csspart stage - The area of the picture; it receives the keys of the crop and of the focus.
 * @csspart image - The picture.
 * @csspart frame - The crop frame.
 * @csspart grip - One of the eight grips of the frame.
 * @csspart focus - The focus point.
 * @csspart outline - The outline of a viewport in the focus tool.
 * @csspart size - The size of the crop or of the picture, in the corner of the stage (crop, focus).
 * @csspart compare - The menu of the comparison in the top bar (filters, adjust).
 * @csspart zoom - The zoom in the top bar (crop).
 * @csspart panel - The panel of the tool.
 * @csspart levels - The histogram (with `levels`).
 * @csspart straighten - The slider that straightens the picture.
 * @csspart format - One format of the crop.
 * @csspart target - One crop to edit: the picture or a viewport.
 * @csspart filter - One filter.
 * @cssprop --bk-image-editor-label-width - Width of the names of the adjustments beside the picture (default 2 × --bk-control-lg).
 * @cssprop --bk-image-editor-height - Height of the editor (default 14 × --bk-control-lg).
 * @cssprop --bk-image-editor-color-scheme - Colour scheme inside; the global tokens resolve in it (default dark).
 * @cssprop --bk-image-editor-bg - Background of the surface (default --bk-media-backdrop).
 * @cssprop --bk-image-editor-bar-bg - Background of the bars and the panel (default --bk-media-control-bg).
 * @cssprop --bk-image-editor-fg - Text colour (default --bk-on-media).
 * @cssprop --bk-image-editor-muted - Colour of quiet text: the size, the names of the filters, the headings of the panel (default --bk-on-media-muted).
 * @cssprop --bk-image-editor-radius - Corner radius (default --bk-radius-container, else --bk-radius-lg).
 * @cssprop --bk-image-editor-padding - Space inside the bars (default --bk-space-2).
 * @cssprop --bk-image-editor-panel-padding - Space inside the panel (default --bk-space-4).
 * @cssprop --bk-image-editor-gap - Space between the controls in a bar (default --bk-space-3).
 * @cssprop --bk-image-editor-divider - Line between the bars, the panel and the picture (default --bk-line).
 * @cssprop --bk-image-editor-track - Track of the sliders (default --bk-on-media at 22 %).
 * @cssprop --bk-image-editor-mask - Colour over the picture outside the frame (default --bk-scrim).
 * @cssprop --bk-image-editor-panel-width - Width of the panel beside the picture (default 6 × --bk-control-lg).
 * @cssprop --bk-image-editor-accent - Colour of the chosen filter, format and crop, and of the dots of changed tools (default --bk-accent-solid).
 * @cssprop --bk-image-editor-tile-bg - Background of a format and of a crop in the panel (default --bk-on-media at 8 %).
 * @cssprop --bk-image-editor-filter-size - Size of the preview of a filter in the row of a narrow surface (default 1.5 × --bk-control-lg).
 * @fires {CustomEvent<ImageEdits>} change - The user changed an edit (a crop, a turn, a filter, a slider on release, the focus, undo, redo, reset). `detail` is `edits`. Bubbles.
 * @fires {Event} load - The picture loaded: `cropOf()`, `focusOf()` and `toBlob()` work from now on. Does not bubble.
 * @fires {Event} error - The picture cannot load. The stage shows a message. Does not bubble.
 *
 * @tag bk-image-editor
 * @keyboard ←, →, ↑, ↓ - In the picture: move the crop frame (crop) or the focus (focus).
 * @keyboard Shift + ←, Shift + →, Shift + ↑, Shift + ↓ - In the picture: make the frame narrower, wider, lower or higher (crop); move the focus by a larger step (focus).
 * @keyboard Escape - In the picture: cancel the drag of the frame or of the focus.
 * @keyboard Plus, Minus - In the picture (crop): zoom the picture behind the frame.
 * @keyboard 0 - In the picture (crop): select the whole picture.
 * @keyboard Space - On the compare button: show the picture without the adjustments while the key is down.
 * @keyboard Ctrl + Z - Undo the last edit.
 * @keyboard Ctrl + Shift + Z, Ctrl + Y - Redo the edit.
 * @a11y The editor is a named `group`. In the crop and the focus tools the picture is a focusable `group` ("Crop area", "Focus") that describes its keys. The straightening and the focus are `slider`s. The filters, the formats and the crops are `radiogroup`s: one Tab stop each, the arrow keys move and choose (they follow the writing direction). Every tool has a name; icon buttons show it as a tooltip.
 */
export declare class BkImageEditor extends BkElement {
    static properties: {
        src: {};
        crossorigin: {};
        formats: {};
        viewports: {};
        tools: {};
        label: {};
        edits: {
            attribute: boolean;
        };
        levels: {
            type: BooleanConstructor;
        };
        panelLabel: {
            attribute: string;
        };
        tool: {
            reflect: boolean;
            useDefault: boolean;
        };
        target: {
            state: boolean;
        };
        holding: {
            state: boolean;
        };
        comparing: {
            state: boolean;
        };
        compareUrls: {
            state: boolean;
        };
        compareMode: {
            state: boolean;
        };
        active: {
            state: boolean;
        };
        straightening: {
            state: boolean;
        };
        spin: {
            state: boolean;
        };
        gliding: {
            state: boolean;
        };
        thumbs: {
            state: boolean;
        };
        targetThumbs: {
            state: boolean;
        };
        history: {
            state: boolean;
        };
        at: {
            state: boolean;
        };
        status: {
            state: boolean;
        };
        compact: {
            state: boolean;
        };
    };
    /** Address of the picture. */
    src: string | undefined;
    /** CORS mode of the picture (`anonymous`): needed for `toBlob()` with a picture of another origin. */
    crossorigin: string | undefined;
    /**
     * The formats of the crop, separated by spaces: `free` (any shape), `original` (the shape of the picture) and ratios
     * (`1`, `4/3`, `16/9`). The user can swap width and height of a ratio. Default `free original 1 4/3 16/9`.
     */
    formats: string;
    /** The viewports of a responsive picture, each `name:ratio`, separated by spaces, for example `sm:4/5 md:4/3 lg:16/9`. Each viewport has its own crop. */
    viewports: string;
    /** The tools, separated by spaces, in their order: `crop`, `filters`, `adjust`, `focus`. Default all four. */
    tools: string;
    /** Accessible name of the editor (default: i18n `imageEditor`). */
    label: string | undefined;
    /** The edits. Setting it applies the edits, and the editor keeps the value up to date. */
    edits: ImageEdits;
    /** Shows the histogram of the crop over the filters and the adjustments, on a wide surface. It follows each slider. */
    levels: boolean;
    /** Name of the `panel` slot in the row of names on a narrow surface, for example "Preset" (default: i18n `more`). */
    panelLabel: string | undefined;
    /** The tool that shows: `crop` (default), `filters`, `adjust` or `focus`. The user changes it in the bar of the tools. */
    tool: Tool;
    /** The crop that the crop tool edits: `""` for the picture, or the name of a viewport. */
    private target;
    /** The user holds the picture or the compare button down: it shows without the adjustments. */
    private holding;
    /** The view shows the picture before and after the adjustments. */
    private comparing;
    private compareUrls;
    /** The view of the filters and the adjustments: the edited picture, or before and after with a divider or side by side. */
    private compareMode;
    /** On a narrow surface one slider shows: the adjustment that the user chose in the row above it. */
    private active;
    /** The straightening slider moves: a fine grid is over the picture. */
    private straightening;
    /** The turn that animates, in degrees (0 at rest). */
    private spin;
    /** The picture moves smoothly to its place in a new tool. */
    private gliding;
    /** A preview of the crop for each filter. */
    private thumbs;
    /** A preview of each crop that the user can edit: the picture (`""`) and the viewports. */
    private targetThumbs;
    private history;
    private at;
    /** The state of the picture: it loads, it cannot load, or it shows. */
    private status;
    private loader;
    /** The top bar has no room for the names of the tools and the name of "Reset": they show as icons. */
    private compact;
    /** The width that the top bar needs with the names of the tools. */
    private roomForNames;
    private headerSize;
    /** The actions of the app changed size: the editor tries again to show the names. */
    private actionsSize;
    private i18n;
    private internals;
    private frame;
    private sizes;
    private original?;
    /** The turned and straightened picture without adjustments, at the size of the preview. */
    private baseCanvas?;
    private baseData?;
    /** Preview pixels per pixel of the picture at full size. */
    private slots;
    private scale;
    /** The edits that the base shows: a new turn draws it again. */
    private drawn?;
    private paintFrame;
    private wheelTimer;
    private glideTimer;
    private pointers;
    private pinch?;
    /** A drag of the focus point. */
    private focusDrag?;
    /** The view of the crop tool while another tool shows: the zoom comes back with the crop tool. */
    private cropView?;
    constructor();
    static styles: import("lit").CSSResult[];
    disconnectedCallback(): void;
    protected settling(): Promise<unknown> | undefined;
    protected firstUpdated(): void;
    protected willUpdate(changed: PropertyValues<this>): void;
    protected updated(changed: PropertyValues<this>): void;
    /**
     * Shows the names of the tools in the top bar while they fit. A bar that overflows hides them and remembers the width
     * that it needs. A bar that grows to that width shows them again. The width follows the language and the actions.
     */
    private fitHeader;
    /** New actions of the app: the editor watches their size, not the size of its own bar, which changes with the icons. */
    private onActions;
    /** The tools that the editor offers, in their order. */
    private get toolList();
    /** The viewports of the attribute `viewports`. */
    private get viewportList();
    private get canvas();
    private get base();
    /** Loads the picture: only in the browser, after an update. */
    private load;
    /** The size of the turned and straightened picture at full size. */
    private get fullSize();
    /** The format of the crop of the picture: the chosen one, or the first of `formats` if they do not offer `free`. */
    private formatOf;
    /** The ratio of a crop: of a viewport, or of the format of the picture. */
    private lockFor;
    /**
     * The crop of the picture (`""`) or of a viewport in pixels of the turned and straightened picture at full size, also
     * where the user did not set it: the whole picture (or the largest crop of its format), or for a viewport the largest
     * crop of its ratio around the focus. `null` before the picture loads.
     */
    cropOf(viewport?: string): ImageCropRect | null;
    /**
     * The focus in the crop of the picture (`""`) or of a viewport, in fractions of the crop (0 to 1): for
     * `object-position: calc(x * 100%) calc(y * 100%)` on a picture that the page cuts again.
     */
    focusOf(viewport?: string): ImageFocus;
    /** The crop of a target in pixels of the preview. */
    private previewCrop;
    /** The crop that the frame shows: in the crop tool the chosen one, else the crop of the picture. */
    private get frameTarget();
    /** Shows `edits`: draws the picture again after a new turn, puts the frame on the crop and paints the adjustments. */
    private show;
    /** Paints the preview with the adjustments, once per frame. */
    private queuePaint;
    private paint;
    /** The levels of the crop with its adjustments. The chart gets them directly: the editor does not render for them. */
    private counted;
    /** Counts the levels of the crop from each third pixel: a large picture costs little, and the curve is the same. */
    private count;
    private levelsChart;
    /** The edits that the editor knows: any other value of `edits` comes from the app. */
    private known;
    /**
     * Edits of the app: with a new picture, and before the first edit, the history starts with them. Later they are one
     * more step, so the user can undo them (settings that the app pastes). Edits that the app gives back change nothing.
     */
    private follow;
    /** Shows edits of the user: the value of `edits` now, a step of the history only after `commit()`. */
    private put;
    /** Records new edits: they become the value, the history stores them, and the editor fires `change`. */
    private commit;
    /** The frame changed: its crop becomes the crop of the target, in pixels of the full picture. */
    private commitCrop;
    /** True if the edits differ from the edits that the editor started with. */
    get modified(): boolean;
    /** Undoes the last edit. */
    undo(): void;
    /** Redoes the edit that `undo()` reverted. */
    redo(): void;
    /** Goes back to the untouched picture. Undo restores the edits. */
    reset(): void;
    /** Reverts the edits of one tool. */
    private resetTool;
    /**
     * Applies all edits to the picture at its full size and returns the result. `viewport` uses the crop of a viewport;
     * `width` scales the output (default the width of the crop); `type` and `quality` as for `canvas.toBlob()` (PNG by default).
     */
    toBlob(options?: {
        viewport?: string;
        width?: number;
        type?: string;
        quality?: number;
    }): Promise<Blob | null>;
    private setTool;
    /** The picture and the frame move smoothly to their new place for a moment: after a new tool, format or crop to edit. */
    private glide;
    private setTarget;
    /** Turns a quarter; the picture animates from its old place into the new one. The focus turns with it. */
    private turn;
    /** Mirrors the picture as it shows: on a quarter turn the other axis of the picture. The focus mirrors with it. */
    private flip;
    private setFormat;
    private onZoom;
    private zoomBy;
    private setAngle;
    /** The straightening slider: the picture turns live under a fine grid; the release records the angle. */
    private onStraighten;
    private onSlider;
    private applyFilter;
    private onStrength;
    /** Makes a small preview of the crop for each filter. */
    private makeThumbs;
    /** Makes a small preview of each crop: the picture and the viewports, with the adjustments. */
    private makeTargetThumbs;
    private revokeCompare;
    /** The view of the filters and the adjustments: the edited picture, or the picture before and after with a divider or side by side. */
    private setView;
    /** The crop before and after the adjustments, as two pictures for `<bk-image-compare>`. */
    private refreshCompare;
    private setFocus;
    /** The point of a pointer on the stage, in fractions of the picture. */
    private focusPoint;
    private onFocusSlider;
    private onKeydown;
    private onStageKey;
    private onDown;
    private onMove;
    private onUp;
    private onWheel;
    private onDoubleClick;
    /** A group of tiles with one choice: one Tab stop; the arrow keys, Home and End move and choose, as native radio buttons. */
    private onRadioKey;
    private t;
    /**
     * The place of the comparison. With a divider it is exactly on the crop, so it looks like the picture itself. Side by
     * side the two pictures share the stage, as large as it allows.
     */
    private compareStyle;
    private formatLabel;
    /** The shape of a format: a box of its ratio. */
    private shape;
    private panelHead;
    /** The tiles of the crops: the picture and the viewports, each with its preview. */
    private targetTiles;
    private renderCropPanel;
    private renderFiltersPanel;
    private renderAdjustPanel;
    private renderFocusPanel;
    /** The focus point and the outlines of the viewports around it, over the whole picture. */
    private renderFocusLayer;
    /** The choice of the tool: icons and names in the top bar, the names alone in the bar at the bottom of a narrow surface. */
    private renderTools;
    /** The comparison, one button in the top bar: the edited picture, a divider, or the two side by side. */
    private renderCompare;
    /** The size of the crop, or of the picture in the focus tool, in the corner of the stage. */
    private renderSize;
    /** The zoom of the picture behind the crop frame, in the top bar. */
    private renderZoom;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-image-editor": BkImageEditor;
    }
}
//# sourceMappingURL=bk-image-editor.d.ts.map