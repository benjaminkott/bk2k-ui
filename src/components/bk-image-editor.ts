import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { styleMap, type StyleInfo } from "../internal/style-map.js";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { LocalizeController, type MessageKey } from "../i18n.js";
import { CropFrame, cropFrameStyles, type CropFrameRect } from "../internal/crop-frame.js";
import { adjustPixels, adjustmentKeys, filterAt, imageFilters, isNeutral, matchFilter, noAdjustments, type ImageAdjustments } from "../internal/image-adjust.js";
import { LoadingController } from "../internal/loading.js";
import { sameData } from "../internal/same-data.js";
import { resizeObserver } from "../internal/server.js";
import { SlotController } from "../internal/slots.js";
import { base, srOnly, srOnlyRules } from "../internal/styles.js";
import { adjustmentsOf, cropAround, drawTurned, noImageEdits, ratioOf, renderImageEdits, turnedSize, type ImageEdits, type ImageFocus } from "../image-edits.js";
import { imageLevels, type ImageLevels } from "../internal/image-levels.js";
import type { BkChartLevels } from "./bk-chart-levels.js";
import type { ImageCropRect } from "./bk-image-crop.js";
import "./bk-button.js";
import "./bk-chip.js";
import "./bk-chip-group.js";
import "./bk-icon.js";
import { LateLoad, lateLoads } from "../internal/late.js";
import { lateParts } from "#bk/internal/late/bk-image-editor.js";
import "./bk-input-slider.js";
import "./bk-menu.js";
import "./bk-menu-item.js";
import "./bk-segmented.js";
import "./bk-segmented-item.js";
import "./bk-spinner.js";
import "./bk-zoom.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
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
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-image-editor.js";
import "#bk/i18n/parts/de/components/bk-image-editor.js";
// end of texts

export { noImageEdits, type ImageEdits, type ImageFocus };

type AdjustKey = keyof ImageAdjustments;
const adjustNames: Record<AdjustKey, MessageKey> = {
  brightness: "editorBrightness", contrast: "editorContrast", highlights: "editorHighlights", shadows: "editorShadows",
  saturation: "editorSaturation", warmth: "editorWarmth", vignette: "editorVignette",
};

/** The tools of the editor. */
export type ImageEditorTool = "crop" | "filters" | "adjust" | "focus";
type Tool = ImageEditorTool;
const toolNames: Record<Tool, MessageKey> = { crop: "editorCrop", filters: "editorFilters", adjust: "editorAdjust", focus: "editorFocus" };
const toolResets: Record<Tool, MessageKey> = { crop: "editorResetCrop", filters: "editorResetFilters", adjust: "editorResetAdjust", focus: "editorResetFocus" };
const toolIcons: Record<Tool, string> = { crop: "crop", filters: "photo-library", adjust: "tune", focus: "center-focus" };
const allTools: Tool[] = ["crop", "filters", "adjust", "focus"];

/** A viewport of the attribute `viewports`: a name and a ratio. */
interface Viewport { name: string; ratio: string }
type CompareMode = "edited" | "slider" | "side";

/** The longest side of the picture that the editor shows. The output of `toBlob()` uses the full size. */
const PREVIEW_MAX = 1280;
const MAX_ZOOM = 4;
/** A straightening this close to 0 snaps to 0 while the slider moves. */
const SNAP = 1;
const degreeFormat: Intl.NumberFormatOptions = { style: "unit", unit: "degree", unitDisplay: "narrow", maximumFractionDigits: 1 };
const percentFormat: Intl.NumberFormatOptions = { style: "unit", unit: "percent", maximumFractionDigits: 0 };
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** The same format turned a quarter: `4/3` becomes `3/4`. */
function swapped(r: string) {
  const [a, b] = r.split("/");
  return b ? `${b}/${a}` : r === "1" || !Number(r) ? r : `1/${r}`;
}

const sameTurn = (a: ImageEdits, b: ImageEdits) => a.rotate === b.rotate && a.flipX === b.flipX && a.flipY === b.flipY && a.angle === b.angle;
const sameRect = (a: CropFrameRect, b: CropFrameRect) => Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5 && Math.abs(a.w - b.w) < 0.5 && Math.abs(a.h - b.h) < 0.5;

/** The tools that have edits: their tabs show a dot, and their reset is active. */
function edited(e: ImageEdits, tool: Tool) {
  if (tool === "crop") return !!(e.rotate || e.flipX || e.flipY || e.angle || e.ratio || e.crop || Object.values(e.viewports ?? {}).some(Boolean));
  if (tool === "focus") return !!e.focus;
  if (tool === "filters") return !isNeutral(adjustmentsOf(e)) && !!matchFilter(adjustmentsOf(e));
  return !isNeutral(adjustmentsOf(e));
}

const compareParts = new LateLoad(lateParts, "bk-image-compare");
const levelParts = new LateLoad(lateParts, "bk-chart-levels");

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
export class BkImageEditor extends BkElement {
  static properties = {
    src: {},
    crossorigin: {},
    formats: {},
    viewports: {},
    tools: {},
    label: {},
    edits: { attribute: false },
    levels: { type: Boolean },
    panelLabel: { attribute: "panel-label" },
    tool: { reflect: true, useDefault: true },
    target: { state: true },
    holding: { state: true },
    comparing: { state: true },
    compareUrls: { state: true },
    compareMode: { state: true },
    active: { state: true },
    straightening: { state: true },
    spin: { state: true },
    gliding: { state: true },
    thumbs: { state: true },
    targetThumbs: { state: true },
    history: { state: true },
    at: { state: true },
    status: { state: true },
    compact: { state: true },
  };

  /** Address of the picture. */
  declare src: string | undefined;
  /** CORS mode of the picture (`anonymous`): needed for `toBlob()` with a picture of another origin. */
  declare crossorigin: string | undefined;
  /**
   * The formats of the crop, separated by spaces: `free` (any shape), `original` (the shape of the picture) and ratios
   * (`1`, `4/3`, `16/9`). The user can swap width and height of a ratio. Default `free original 1 4/3 16/9`.
   */
  declare formats: string;
  /** The viewports of a responsive picture, each `name:ratio`, separated by spaces, for example `sm:4/5 md:4/3 lg:16/9`. Each viewport has its own crop. */
  declare viewports: string;
  /** The tools, separated by spaces, in their order: `crop`, `filters`, `adjust`, `focus`. Default all four. */
  declare tools: string;
  /** Accessible name of the editor (default: i18n `imageEditor`). */
  declare label: string | undefined;
  /** The edits. Setting it applies the edits, and the editor keeps the value up to date. */
  declare edits: ImageEdits;
  /** Shows the histogram of the crop over the filters and the adjustments, on a wide surface. It follows each slider. */
  declare levels: boolean;
  /** Name of the `panel` slot in the row of names on a narrow surface, for example "Preset" (default: i18n `more`). */
  declare panelLabel: string | undefined;
  /** The tool that shows: `crop` (default), `filters`, `adjust` or `focus`. The user changes it in the bar of the tools. */
  declare tool: Tool;
  /** The crop that the crop tool edits: `""` for the picture, or the name of a viewport. */
  private declare target: string;
  /** The user holds the picture or the compare button down: it shows without the adjustments. */
  private declare holding: boolean;
  /** The view shows the picture before and after the adjustments. */
  private declare comparing: boolean;
  private declare compareUrls: { before: string; after: string } | undefined;
  /** The view of the filters and the adjustments: the edited picture, or before and after with a divider or side by side. */
  private declare compareMode: CompareMode;
  /** On a narrow surface one slider shows: the adjustment that the user chose in the row above it. */
  private declare active: AdjustKey | "panel";
  /** The straightening slider moves: a fine grid is over the picture. */
  private declare straightening: boolean;
  /** The turn that animates, in degrees (0 at rest). */
  private declare spin: number;
  /** The picture moves smoothly to its place in a new tool. */
  private declare gliding: boolean;
  /** A preview of the crop for each filter. */
  private declare thumbs: string[];
  /** A preview of each crop that the user can edit: the picture (`""`) and the viewports. */
  private declare targetThumbs: Record<string, string>;
  private declare history: ImageEdits[];
  private declare at: number;
  /** The state of the picture: it loads, it cannot load, or it shows. */
  private declare status: "loading" | "error" | "ready";
  private loader = new LoadingController(this);
  /** The top bar has no room for the names of the tools and the name of "Reset": they show as icons. */
  private declare compact: boolean;
  /** The width that the top bar needs with the names of the tools. */
  private roomForNames = 0;
  private headerSize = resizeObserver(() => this.fitHeader());
  /** The actions of the app changed size: the editor tries again to show the names. */
  private actionsSize = resizeObserver(() => {
    this.compact = false;
    requestAnimationFrame(() => this.fitHeader());
  });

  private i18n = new LocalizeController(this);
  private internals = this.attachInternals();
  private frame = new CropFrame(this, {
    maxZoom: MAX_ZOOM,
    changed: (type) => {
      if (type === "change") this.commitCrop();
      else this.queuePaint();
    },
  });
  private sizes = resizeObserver(([entry]) => {
    this.frame.box = { w: entry.contentRect.width, h: entry.contentRect.height };
    this.requestUpdate();
  });
  private original?: HTMLImageElement;
  /** The turned and straightened picture without adjustments, at the size of the preview. */
  private baseCanvas?: HTMLCanvasElement;
  private baseData?: ImageData;
  /** Preview pixels per pixel of the picture at full size. */
  private slots = new SlotController(this);
  private scale = 1;
  /** The edits that the base shows: a new turn draws it again. */
  private drawn?: ImageEdits;
  private paintFrame = 0;
  private wheelTimer = 0;
  private glideTimer = 0;
  private pointers = new Map<number, { x: number; y: number }>();
  private pinch?: { dist: number; zoom: number };
  /** A drag of the focus point. */
  private focusDrag?: number;
  /** The view of the crop tool while another tool shows: the zoom comes back with the crop tool. */
  private cropView?: CropFrame["view"];

  constructor() {
    super();
    this.formats = "free original 1 4/3 16/9";
    this.viewports = "";
    this.tools = allTools.join(" ");
    this.levels = false;
    this.edits = { ...noImageEdits };
    this.tool = "crop";
    this.target = "";
    this.holding = false;
    this.comparing = false;
    this.compareMode = "edited";
    this.active = "brightness";
    this.straightening = false;
    this.spin = 0;
    this.gliding = false;
    this.thumbs = [];
    this.targetThumbs = {};
    this.history = [{ ...noImageEdits }];
    this.at = 0;
    this.status = "ready";
    this.compact = false;
    this.internals.role = "group";
    this.addEventListener("keydown", this.onKeydown);
  }

  static styles = [base, srOnly, cropFrameStyles, css`
    :host {
      display: block; min-width: 0; container-type: inline-size; block-size: var(--bk-image-editor-height, calc(14 * var(--bk-control-lg)));
      --_bk-image-editor-pad: var(--bk-image-editor-padding, var(--bk-space-2));
      --_bk-image-editor-panel-pad: var(--bk-image-editor-panel-padding, var(--bk-space-4));
      --_bk-image-editor-gap: var(--bk-image-editor-gap, var(--bk-space-3));
      --_bk-image-editor-bar: var(--bk-image-editor-bar-bg, var(--bk-media-control-bg));
      --_bk-image-editor-line: var(--bk-border-width) solid var(--bk-image-editor-divider, var(--bk-line));
      --_bk-image-editor-fg: var(--bk-image-editor-fg, var(--bk-on-media));
      --_bk-image-editor-muted: var(--bk-image-editor-muted, var(--bk-on-media-muted));
      --_bk-image-editor-accent: var(--bk-image-editor-accent, var(--bk-accent-solid));
      --_bk-image-editor-tile: var(--bk-image-editor-tile-bg, color-mix(in oklch, var(--bk-on-media) 8%, transparent));
      --_bk-crop-frame-mask: var(--bk-image-editor-mask);
    }
    .editor {
      color-scheme: var(--bk-image-editor-color-scheme, dark);
      block-size: 100%; display: grid; grid-template-rows: auto minmax(0, 1fr) auto; grid-template-columns: minmax(0, 1fr); overflow: hidden;
      background: var(--bk-image-editor-bg, var(--bk-media-backdrop)); color: var(--_bk-image-editor-fg);
      border-radius: var(--bk-image-editor-radius, var(--bk-radius-container, var(--bk-radius-lg)));
    }

    /* The top bar: the name, undo and redo at the start, the tools in the middle, reset and the actions at the end. */
    .header {
      /* The sides keep their content: the tools stand in the middle as long as the room allows, and never cover a side. */
      display: grid; grid-template-columns: minmax(max-content, 1fr) max-content minmax(max-content, 1fr); align-items: center; gap: var(--_bk-image-editor-gap);
      padding: var(--_bk-image-editor-pad); background: var(--_bk-image-editor-bar); border-block-end: var(--_bk-image-editor-line);
    }
    .start, .end, .group { display: flex; align-items: center; gap: var(--bk-space-1); }
    .end { justify-content: flex-end; }
    /* A dot after the name of a tool with edits. */
    .dot {
      inline-size: var(--bk-space-1-5); block-size: var(--bk-space-1-5); border-radius: var(--bk-radius-full);
      background: var(--_bk-image-editor-accent);
    }
    /* The bar of the tools at the bottom: only on a narrow surface. */
    .tabbar { display: none; padding: var(--_bk-image-editor-pad); background: var(--_bk-image-editor-bar); border-block-start: var(--_bk-image-editor-line); }

    /* The picture with its bar, and the panel of the tool beside it (under it on a narrow surface). */
    .main { display: grid; grid-template-columns: minmax(0, 1fr) var(--bk-image-editor-panel-width, calc(6 * var(--bk-control-lg))); min-block-size: 0; }
    .viewport { display: grid; grid-template-rows: minmax(0, 1fr); min-block-size: 0; min-inline-size: 0; }
    /* The picture keeps a usable height also where a container squeezes the editor, for example a flex column. */
    .stage { position: relative; overflow: hidden; touch-action: none; user-select: none; -webkit-user-select: none; outline: none; min-block-size: calc(4 * var(--bk-control-lg)); }
    .stage:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .crop .stage { cursor: crosshair; }
    .focus .stage { cursor: pointer; }
    /* A quarter turn animates: the picture and the frame turn into their new place. */
    .turn { position: absolute; inset: 0; transition: rotate var(--bk-duration) var(--bk-ease); }
    .turn.jump { transition: none; }
    /* Side by side the two pictures take the stage: the picture under them does not show through. */
    .turn.covered { visibility: hidden; }
    .turn.spinning .crop-frame, .turn.spinning .crop-grips { opacity: 0; }
    .picture { position: absolute; left: 0; top: 0; max-width: none; transform-origin: 0 0; pointer-events: none; }
    /* In a new tool the picture glides from its old place to the new one. */
    .gliding :is(.picture, .crop-frame, .crop-grips) {
      transition: transform var(--bk-duration) var(--bk-ease), left var(--bk-duration) var(--bk-ease), top var(--bk-duration) var(--bk-ease),
        width var(--bk-duration) var(--bk-ease), height var(--bk-duration) var(--bk-ease);
    }
    /* Outside the crop tool only the crop shows: the mask takes the colour of the surface. */
    .filters, .adjust { --_bk-crop-frame-mask: var(--bk-image-editor-bg, var(--bk-media-backdrop)); }
    :is(.filters, .adjust) .crop-frame { border-color: transparent; pointer-events: none; }

    /* Around the whole picture the surface darkens as around a crop, so the stage keeps one colour in every tool. */
    .backdrop { position: absolute; pointer-events: none; box-shadow: 0 0 0 100vmax var(--bk-image-editor-bg, var(--bk-media-backdrop)); }
    /* The picture loads or cannot load: a spinner or a message in the middle of the stage. */
    .status {
      position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: var(--bk-space-2); margin: 0;
      padding: var(--bk-space-4); color: var(--_bk-image-editor-muted); font-size: var(--bk-type-body); text-align: center; pointer-events: none;
    }
    /* The focus: a ring with a dot in its centre, and the outlines of the viewports around it. */
    .focus-point {
      position: absolute; inline-size: calc(2 * var(--bk-target-min)); block-size: calc(2 * var(--bk-target-min));
      margin: calc(-1 * var(--bk-target-min)) 0 0 calc(-1 * var(--bk-target-min)); border-radius: var(--bk-radius-full); pointer-events: none;
      background: radial-gradient(circle closest-side, var(--bk-on-media) calc(var(--bk-space-1) - 0.5px), transparent var(--bk-space-1),
        transparent calc(100% - 3 * var(--bk-border-width) - 0.5px), var(--bk-on-media) calc(100% - 3 * var(--bk-border-width)), var(--bk-on-media) calc(100% - 0.5px), transparent 100%);
      filter: drop-shadow(0 0 var(--bk-border-width) var(--bk-media-backdrop)) drop-shadow(0 0 var(--bk-space-1) var(--bk-media-backdrop));
    }
    .outline {
      position: absolute; pointer-events: none; border: var(--bk-border-width) dashed var(--bk-on-media);
      box-shadow: 0 0 0 var(--bk-border-width) color-mix(in oklch, var(--bk-media-backdrop) 60%, transparent);
    }
    .outline-name {
      position: absolute; margin: var(--bk-space-1) 0 0 var(--bk-space-1); padding: 0 var(--bk-space-1-5); pointer-events: none;
      border-radius: var(--bk-radius-sm); background: var(--bk-media-backdrop); color: var(--bk-on-media); font-size: var(--bk-type-small);
      line-height: var(--bk-line-height-body);
    }

    /* The size stands beside the picture, in the corner of the stage. It has a ground of its own where a narrow stage leaves no room. */
    .readout {
      position: absolute; inset-block-end: var(--bk-space-1); inset-inline-start: var(--bk-space-1); padding: 0 var(--bk-space-1-5); pointer-events: none;
      border-radius: var(--bk-radius-sm); background: color-mix(in oklch, var(--bk-media-backdrop) 70%, transparent);
      color: var(--_bk-image-editor-muted); font-size: var(--bk-type-small); line-height: var(--bk-line-height-body); font-variant-numeric: tabular-nums; white-space: nowrap;
    }
    .zoom { --bk-zoom-value-color: var(--_bk-image-editor-muted); }
    /* With a divider the comparison lies exactly on the crop; side by side it fills the stage. */
    .compare { position: absolute; --bk-image-compare-radius: 0px; --bk-image-compare-bg: transparent; }
    .compare.side {
      inset: 0; display: grid; place-items: center; padding: var(--_bk-image-editor-pad); background: var(--bk-image-editor-bg, var(--bk-media-backdrop));
      --bk-image-compare-radius: var(--bk-radius-sm);
    }

    /* The panel of the tool. */
    .panel {
      display: flex; flex-direction: column; gap: var(--bk-space-4); min-block-size: 0; overflow-y: auto; scrollbar-width: thin;
      padding: var(--_bk-image-editor-panel-pad); background: var(--_bk-image-editor-bar); border-inline-start: var(--_bk-image-editor-line);
      /* On the dark surface the track of a slider is a light veil, not the soft accent of a page. */
      --bk-input-slider-track: var(--bk-image-editor-track, color-mix(in oklch, var(--bk-on-media) 22%, transparent));
    }
    /* The height of the chart is there before its code: the sliders do not move. */
    .levels { --bk-chart-levels-height: calc(2 * var(--bk-space-12)); flex: none; min-block-size: calc(var(--bk-chart-levels-height) + var(--bk-space-1) + var(--bk-line-height-body)); }
    .panel-head { display: flex; align-items: center; justify-content: space-between; gap: var(--bk-space-2); margin-block: calc(-1 * var(--bk-space-1-5)); }
    .title { margin: 0; font-size: var(--bk-type-body); font-weight: var(--bk-weight-semibold); line-height: var(--bk-line-height-body); }
    .section { display: grid; align-content: start; gap: var(--bk-space-2); min-inline-size: 0; }
    .heading-row { display: flex; align-items: center; justify-content: space-between; gap: var(--bk-space-2); min-block-size: var(--bk-control-sm); margin-block: calc((var(--bk-line-height-body) - var(--bk-control-sm)) / 2); }
    .heading {
      margin: 0; font-size: var(--bk-type-small); font-weight: var(--bk-weight-semibold); color: var(--_bk-image-editor-muted);
      text-transform: uppercase; letter-spacing: var(--bk-tracking-label); line-height: var(--bk-line-height-body);
    }
    .hint { margin: 0; color: var(--_bk-image-editor-muted); font-size: var(--bk-type-small); line-height: var(--bk-line-height-body); }
    /* A slider with a changed value shows it bright; at 0 it stays quiet. */
    .panel bk-input-slider::part(value) { color: var(--_bk-image-editor-muted); }
    .panel bk-input-slider.changed::part(value) { color: var(--_bk-image-editor-fg); }
    /* A comparison is on: its button shows it. */
    .compare-menu.on > bk-button { --bk-button-fg: var(--_bk-image-editor-accent); }
    /* Beside the picture an adjustment is one row: the name, the slider, the value. */
    .adjustment {
      display: grid; grid-template-columns: var(--bk-image-editor-label-width, calc(2 * var(--bk-control-lg))) minmax(0, 1fr); align-items: center; gap: var(--bk-space-2);
      min-block-size: var(--bk-control-sm); font-size: var(--bk-type-small); line-height: var(--bk-line-height-body); color: var(--_bk-image-editor-muted);
    }
    .adjustment > span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .adjustment.changed { color: var(--_bk-image-editor-fg); }
    .adjust-panel .section { gap: var(--bk-space-1); }
    .own { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--bk-space-2); flex: none; min-inline-size: 0; }
    .straighten { --bk-input-slider-value-min-width: 6ch; }

    /* Tiles: the formats, the crops and the filters. A tile shows a picture or a shape and a name under it. */
    .tiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(calc(1.5 * var(--bk-control-lg)), 1fr)); gap: var(--bk-space-2); }
    .tile {
      display: grid; justify-items: center; align-content: start; gap: var(--bk-space-1); min-inline-size: 0; margin: 0;
      padding: var(--bk-space-2) var(--bk-space-1); border: calc(2 * var(--bk-border-width)) solid transparent; border-radius: var(--bk-radius-md);
      background: var(--_bk-image-editor-tile); color: var(--_bk-image-editor-muted); font: inherit; font-size: var(--bk-type-small);
      line-height: var(--bk-line-height-body); cursor: pointer; outline: none; text-align: center;
    }
    .tile > span { max-inline-size: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .tile .sub { font-size: var(--bk-type-caption, var(--bk-type-small)); color: var(--_bk-image-editor-muted); }
    @media (hover: hover) { .tile:hover { color: var(--_bk-image-editor-fg); background: color-mix(in oklch, var(--bk-on-media) 14%, transparent); } }
    .tile:active { background: color-mix(in oklch, var(--bk-on-media) 18%, transparent); }
    .tile[aria-checked="true"] { color: var(--_bk-image-editor-fg); border-color: var(--_bk-image-editor-accent); }
    .tile:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    /* The shape of a format: a box of its ratio in a square of an icon; free is dashed, original is filled. */
    .shape { display: grid; place-items: center; inline-size: var(--bk-icon-md); block-size: var(--bk-icon-md); }
    .shape i { display: block; max-inline-size: 100%; max-block-size: 100%; border: calc(2 * var(--bk-border-width)) solid currentColor; border-radius: var(--bk-radius-xs, 2px); }
    .shape.free i { inline-size: 100%; block-size: 100%; border-style: dashed; }
    .shape.original i { background: currentColor; }
    /* In the menu of a narrow surface the shape stands at the end of each format. */
    .menu-shape { display: flex; color: var(--bk-text-muted); }
    /* The preview of a crop: a box of the height of a control, as wide as its ratio. */
    .preview { display: block; inline-size: 100%; aspect-ratio: 1; object-fit: contain; }
    span.preview { border-radius: var(--bk-radius-sm); background: var(--_bk-image-editor-tile); }
    .sub { display: inline-flex; align-items: center; gap: var(--bk-space-1); }
    /* The crops stand in one row: a small preview of each, its name and its ratio. */
    .target-tiles { grid-template-columns: repeat(auto-fit, minmax(calc(1.125 * var(--bk-control-lg)), 1fr)); gap: var(--bk-space-1-5); }
    .target-tiles .tile { padding: var(--bk-space-1-5) var(--bk-space-1); gap: 0; }
    .target-tiles .preview { margin-block-end: var(--bk-space-1); }
    .filter-tiles { grid-template-columns: repeat(auto-fill, minmax(calc(1.5 * var(--bk-control-lg)), 1fr)); }
    .filter-tiles .tile { padding: var(--bk-space-1); }
    /* Beside the picture the strength stands above the filters, so it stays in view while they scroll. */
    @container (width > 42rem) { .strength-section { order: -1; } .own { order: -2; } .panel-head { order: -2; } .levels { order: -3; } }
    .thumb { display: block; inline-size: 100%; aspect-ratio: 1; border-radius: var(--bk-radius-sm); object-fit: cover; background: var(--_bk-image-editor-bar); }

    /* The controls that only a narrow surface shows: a menu of formats, a choice of the crop, a row of filters, a row of names. */
    .row { display: flex; align-items: center; justify-content: space-between; gap: var(--bk-space-2); min-inline-size: 0; }
    .picker { overflow-x: auto; scrollbar-width: none; margin-inline: calc(-1 * var(--_bk-image-editor-panel-pad)); padding-inline: var(--_bk-image-editor-panel-pad); }
    .picker bk-chip-group::part(base) { flex-wrap: nowrap; }
    .format { --bk-button-padding-md: calc((var(--bk-control-md) - var(--bk-icon-md)) / 2); }
    .filters-row {
      display: flex; gap: var(--bk-space-2); overflow-x: auto; scrollbar-width: none;
      margin: calc(-1 * var(--bk-space-1)) calc(-1 * var(--_bk-image-editor-panel-pad)); padding: var(--bk-space-1) var(--_bk-image-editor-panel-pad);
    }
    .filters-row .tile { flex: none; inline-size: var(--bk-image-editor-filter-size, calc(1.5 * var(--bk-control-lg))); padding: 0; background: none; border: 0; }
    .filters-row .thumb { border: calc(2 * var(--bk-border-width)) solid transparent; }
    .filters-row .tile[aria-checked="true"] .thumb { border-color: var(--_bk-image-editor-accent); }
    .filters-row .tile:focus-visible { outline: none; }
    .filters-row .tile:focus-visible .thumb { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    @media (hover: hover) { .filters-row .tile:hover { background: none; } }
    /* One flip icon for both axes: turned a quarter, it mirrors from top to bottom. */
    .flip-y { rotate: 90deg; }

    /* A narrow surface: the panel under the picture, the tools at the bottom, one compact panel for each tool. */
    @container (max-width: 42rem) {
      .header .tools-choice { display: none; }
      .header { grid-template-columns: max-content minmax(max-content, 1fr); }
      .tabbar { display: block; }
      .main { grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1fr) auto; }
      .panel {
        border-inline-start: 0; border-block-start: var(--_bk-image-editor-line); overflow: visible; gap: var(--bk-space-3);
        padding: var(--bk-space-3) var(--_bk-image-editor-panel-pad);
        /* Every tool takes the same height: the picture keeps its size when the tool changes. */
        min-block-size: calc(var(--bk-image-editor-filter-size, calc(1.5 * var(--bk-control-lg))) + var(--bk-line-height-body) + var(--bk-space-1)
          + var(--bk-control-sm) + 3 * var(--bk-space-3));
        justify-content: center;
      }
      .wide-only, .heading, .panel-head { display: none; }
      .section { gap: var(--bk-space-3); }
      .section:empty { display: none; }
      /* The controls of the app take the room under the row of names, never more: the picture keeps its size. */
      .own:not(.shown) { display: none; }
      .adjust-panel > .narrow-only { order: -1; }
      /* The row of names stays in its place, whatever shows under it. */
      .has-own { justify-content: flex-start; }
      .own {
        align-content: safe center; flex: 1 1 0; min-block-size: 0;
        overflow: hidden auto; scrollbar-width: thin; margin-inline: calc(-1 * var(--_bk-image-editor-panel-pad)); padding-inline: var(--_bk-image-editor-panel-pad);
      }
      /* The crop: the format and the turns in one row, the straightening under it. */
      .crop-panel .turns-section, .crop-panel .straighten-section, .crop-panel .format-section { display: contents; }
      .crop-panel { display: grid; grid-template-columns: auto minmax(0, 1fr); align-content: center; }
      .crop-panel .targets-section { grid-column: 1 / -1; }
      .crop-panel .format-row { grid-column: 1; }
      .crop-panel .turns { grid-column: 2; justify-content: flex-end; }
      .crop-panel .straighten { grid-column: 1 / -1; }
      .crop-panel.no-format .turns { grid-column: 1 / -1; justify-content: space-between; }
      /* The focus: the two sliders side by side. */
      .focus-sliders { grid-template-columns: 1fr 1fr; column-gap: var(--bk-space-4); }
    }
    @container (width > 42rem) { .narrow-only { display: none; } }
    /* A top bar without room for the names: the tools show their icons; the names stay for assistive technology and in the tooltip. */
    .header.compact .tool-name { ${srOnlyRules} }
    /* The zoom keeps its two buttons. */
    .header.compact .zoom::part(value), .header.compact .zoom > bk-button { display: none; }
    @media (prefers-reduced-motion: reduce) { .turn, .gliding :is(.picture, .crop-frame, .crop-grips) { transition: none; } }
    @media (forced-colors: active) {
      .editor { border: var(--bk-border-width) solid CanvasText; }
      .tile[aria-checked="true"] { border-color: Highlight; }
      .focus-point { background: none; border: calc(3 * var(--bk-border-width)) solid CanvasText; }
    }
  `];

  disconnectedCallback() {
    super.disconnectedCallback();
    this.sizes.disconnect();
    this.headerSize.disconnect();
    this.actionsSize.disconnect();
    cancelAnimationFrame(this.paintFrame);
    clearTimeout(this.wheelTimer);
    clearTimeout(this.glideTimer);
    this.revokeCompare();
  }

  protected settling() {
    return lateLoads(this.levels && (this.tool === "filters" || this.tool === "adjust") && levelParts.start());
  }

  protected firstUpdated() {
    const stage = this.renderRoot.querySelector(".stage");
    if (stage) this.sizes.observe(stage);
    const header = this.renderRoot.querySelector(".header");
    if (header) this.headerSize.observe(header);

  }

  protected willUpdate(changed: PropertyValues<this>) {
    // The name follows `label` and the language of the page.
    this.internals.ariaLabel = this.label || this.i18n.t("imageEditor");
    if (changed.has("src")) {
      this.original = undefined;
      this.drawn = undefined;
      this.baseData = undefined;
      this.frame.setImage(undefined);
    }
    if (changed.has("edits") || changed.has("src")) this.follow(changed.has("src"));
    if (this.levels && (this.tool === "filters" || this.tool === "adjust")) void levelParts.start();
    if (changed.has("status" as keyof BkImageEditor)) this.loader.set(this.status === "loading");
    // A tool that the editor does not offer, or a viewport that it no longer has, falls back to the first one.
    const tools = this.toolList;
    if (!tools.includes(this.tool)) this.tool = tools[0] ?? "crop";
    if (this.target && !this.viewportList.some((v) => v.name === this.target)) this.target = "";
  }

  protected updated(changed: PropertyValues<this>) {
    const own = changed as Map<string, unknown>;
    if (changed.has("src")) void this.load();
    else if ((changed.has("edits") || own.has("tool") || own.has("target") || changed.has("viewports")) && this.original) this.show();
    if ((own.has("tool") || changed.has("edits")) && this.tool === "filters") this.makeThumbs();
    if (own.has("holding") || changed.has("levels")) this.queuePaint();
  }

  /**
   * Shows the names of the tools in the top bar while they fit. A bar that overflows hides them and remembers the width
   * that it needs. A bar that grows to that width shows them again. The width follows the language and the actions.
   */
  private fitHeader() {
    const header = this.renderRoot.querySelector<HTMLElement>(".header");
    if (!header) return;
    if (!this.compact) {
      if (header.scrollWidth > header.clientWidth + 1) {
        this.roomForNames = header.scrollWidth;
        this.compact = true;
      }
    } else if (header.clientWidth >= this.roomForNames) this.compact = false;
  }

  /** New actions of the app: the editor watches their size, not the size of its own bar, which changes with the icons. */
  private onActions = (e: Event) => {
    this.actionsSize.disconnect();
    for (const el of (e.target as HTMLSlotElement).assignedElements()) this.actionsSize.observe(el);
  };

  /** The tools that the editor offers, in their order. */
  private get toolList(): Tool[] {
    const list = this.tools.split(/\s+/).filter((t): t is Tool => (allTools as string[]).includes(t));
    return list.length ? list : allTools;
  }

  /** The viewports of the attribute `viewports`. */
  private get viewportList(): Viewport[] {
    return this.viewports.split(/\s+/).filter(Boolean).map((v) => {
      const at = v.lastIndexOf(":");
      return at > 0 ? { name: v.slice(0, at), ratio: v.slice(at + 1) } : { name: v, ratio: "" };
    });
  }

  private get canvas() {
    return this.renderRoot.querySelector<HTMLCanvasElement>("canvas.picture");
  }

  private get base() {
    return (this.baseCanvas ??= document.createElement("canvas"));
  }

  /** Loads the picture: only in the browser, after an update. */
  private async load() {
    if (!this.src) {
      this.status = "ready";
      return;
    }
    this.status = "loading";
    const img = new Image();
    if (this.crossorigin) img.setAttribute("crossorigin", this.crossorigin);
    img.src = this.src;
    try {
      await img.decode();
    } catch {
      // A newer picture may have come in the meantime: only the last one counts.
      if (img.src !== new URL(this.src ?? "", document.baseURI).href) return;
      this.status = "error";
      this.dispatchEvent(new Event("error"));
      return;
    }
    if (img.src !== new URL(this.src ?? "", document.baseURI).href) return;
    this.status = "ready";
    this.original = img;
    this.show();
    this.dispatchEvent(new Event("load"));
  }

  /** The size of the turned and straightened picture at full size. */
  private get fullSize() {
    const img = this.original;
    return img ? turnedSize(img.naturalWidth, img.naturalHeight, this.edits) : undefined;
  }

  /** The format of the crop of the picture: the chosen one, or the first of `formats` if they do not offer `free`. */
  private formatOf(e = this.edits) {
    if (e.ratio) return e.ratio;
    const list = this.formats.split(/\s+/).filter(Boolean);
    return list.length && !list.includes("free") ? list[0] : "";
  }

  /** The ratio of a crop: of a viewport, or of the format of the picture. */
  private lockFor(target: string, e = this.edits) {
    // Before the picture loads (and on the server) `original` has no shape yet.
    const picture = this.baseData && { w: this.baseData.width, h: this.baseData.height };
    if (target) return ratioOf(this.viewportList.find((v) => v.name === target)?.ratio ?? "", picture);
    return ratioOf(this.formatOf(e), picture);
  }

  /**
   * The crop of the picture (`""`) or of a viewport in pixels of the turned and straightened picture at full size, also
   * where the user did not set it: the whole picture (or the largest crop of its format), or for a viewport the largest
   * crop of its ratio around the focus. `null` before the picture loads.
   */
  cropOf(viewport = ""): ImageCropRect | null {
    const full = this.fullSize;
    if (!full) return null;
    const e = this.edits;
    const own = viewport ? e.viewports?.[viewport] : e.crop;
    if (own) return { ...own };
    const k = viewport ? ratioOf(this.viewportList.find((v) => v.name === viewport)?.ratio ?? "", full) : ratioOf(this.formatOf(e), full);
    const r = cropAround(full.w, full.h, k, viewport ? e.focus : null);
    return { x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.w), height: Math.round(r.h) };
  }

  /**
   * The focus in the crop of the picture (`""`) or of a viewport, in fractions of the crop (0 to 1): for
   * `object-position: calc(x * 100%) calc(y * 100%)` on a picture that the page cuts again.
   */
  focusOf(viewport = ""): ImageFocus {
    const r = this.cropOf(viewport), full = this.fullSize, f = this.edits.focus ?? { x: 0.5, y: 0.5 };
    if (!r || !full) return { ...f };
    return { x: clamp01((f.x * full.w - r.x) / r.width), y: clamp01((f.y * full.h - r.y) / r.height) };
  }

  /** The crop of a target in pixels of the preview. */
  private previewCrop(target: string): CropFrameRect | undefined {
    const r = this.cropOf(target), k = this.scale;
    return r ? { x: r.x * k, y: r.y * k, w: r.width * k, h: r.height * k } : undefined;
  }

  /** The crop that the frame shows: in the crop tool the chosen one, else the crop of the picture. */
  private get frameTarget() {
    return this.tool === "crop" ? this.target : "";
  }

  /** Shows `edits`: draws the picture again after a new turn, puts the frame on the crop and paints the adjustments. */
  private show() {
    const img = this.original;
    if (!img) return;
    const e = this.edits, target = this.frameTarget;
    // The fit of the other tools leaves while the frame changes; the crop tool keeps its own zoom.
    this.frame.fit = undefined;
    if (!this.drawn || !sameTurn(this.drawn, e)) {
      const full = turnedSize(img.naturalWidth, img.naturalHeight, e);
      this.scale = Math.min(1, PREVIEW_MAX / Math.max(full.w, full.h));
      drawTurned(this.base, img, img.naturalWidth, img.naturalHeight, e, this.scale);
      this.baseData = this.base.getContext("2d", { willReadFrequently: true })!.getImageData(0, 0, this.base.width, this.base.height);
      this.drawn = { ...e };
      this.frame.lock = this.lockFor(target);
      this.frame.setImage({ w: this.base.width, h: this.base.height });
      this.cropView = undefined;
    } else if (this.frame.lock !== this.lockFor(target)) this.frame.setLock(this.lockFor(target));
    if (!this.frame.dragging) {
      const r = this.previewCrop(target);
      if (r && (!this.frame.sel || !sameRect(r, this.frame.sel))) {
        if (this.tool === "crop") this.frame.setRect(r);
        else this.frame.sel = this.frame.clamp(r);
      }
    }
    // The other tools show only the crop of the picture, as large as the stage allows; the focus shows the whole picture.
    if (this.tool === "filters" || this.tool === "adjust") this.frame.fit = this.frame.sel;
    else if (this.tool === "focus") this.frame.fit = { x: 0, y: 0, w: this.base.width, h: this.base.height };
    this.queuePaint();
    // The previews of the filters follow the picture and the crop.
    if (this.tool === "filters") this.makeThumbs();
  }

  /** Paints the preview with the adjustments, once per frame. */
  private queuePaint() {
    if (this.paintFrame) return;
    this.paintFrame = requestAnimationFrame(() => {
      this.paintFrame = 0;
      this.paint();
    });
  }

  private paint() {
    const canvas = this.canvas, data = this.baseData;
    if (!canvas || !data) return;
    if (canvas.width !== data.width || canvas.height !== data.height) {
      canvas.width = data.width;
      canvas.height = data.height;
    }
    const out = new ImageData(new Uint8ClampedArray(data.data), data.width, data.height);
    const area = this.previewCrop("");
    if (!this.holding) adjustPixels(out, adjustmentsOf(this.edits), area);
    canvas.getContext("2d")!.putImageData(out, 0, 0);
    this.count(out, area);
    // A comparison shows the adjustments as they are now.
    if (this.comparing) void this.refreshCompare();
    if (this.viewportList.length && (this.tool === "crop" || this.tool === "focus")) this.makeTargetThumbs();
  }

  /** The levels of the crop with its adjustments. The chart gets them directly: the editor does not render for them. */
  private counted: ImageLevels | undefined;

  /** Counts the levels of the crop from each third pixel: a large picture costs little, and the curve is the same. */
  private count(picture: ImageData, area: CropFrameRect | undefined) {
    if (!this.levels || (this.tool !== "filters" && this.tool !== "adjust")) return;
    const { x, y, w, h } = area ?? { x: 0, y: 0, w: picture.width, h: picture.height }, from = new Uint32Array(picture.data.buffer), step = 3;
    const part: number[] = [];
    for (let row = Math.round(y); row < Math.round(y + h); row += step) {
      for (let i = row * picture.width + Math.round(x), end = i + Math.round(w); i < end; i += step) part.push(from[i]);
    }
    this.counted = imageLevels({ data: new Uint8ClampedArray(new Uint32Array(part).buffer) });
    const chart = this.renderRoot.querySelector<BkChartLevels>("bk-chart-levels");
    if (chart) chart.levels = this.counted;
  }

  private levelsChart() {
    return this.levels ? html`<bk-chart-levels class="levels wide-only" part="levels" .levels=${this.counted}></bk-chart-levels>` : nothing;
  }

  /** The edits that the editor knows: any other value of `edits` comes from the app. */
  private known: ImageEdits | undefined;

  /**
   * Edits of the app: with a new picture, and before the first edit, the history starts with them. Later they are one
   * more step, so the user can undo them (settings that the app pastes). Edits that the app gives back change nothing.
   */
  private follow(newPicture: boolean) {
    const same = this.known && sameData(this.edits, this.known);
    this.known = this.edits;
    if (newPicture || (!same && this.history.length === 1)) {
      this.history = [this.edits];
      this.at = 0;
    } else if (!same) {
      this.history = [...this.history.slice(0, this.at + 1), this.edits];
      this.at = this.history.length - 1;
    }
  }

  /** Shows edits of the user: the value of `edits` now, a step of the history only after `commit()`. */
  private put(edits: ImageEdits) {
    this.known = this.edits = edits;
  }

  /** Records new edits: they become the value, the history stores them, and the editor fires `change`. */
  private commit(next: ImageEdits) {
    this.history = [...this.history.slice(0, this.at + 1), next];
    this.at = this.history.length - 1;
    this.put(next);
    emitDetail<ImageEdits>(this, "change", { ...next });
  }

  /** The frame changed: its crop becomes the crop of the target, in pixels of the full picture. */
  private commitCrop() {
    const r = this.frame.rect, k = this.scale;
    if (!r || this.tool !== "crop") return;
    const crop = { x: Math.round(r.x / k), y: Math.round(r.y / k), width: Math.round(r.width / k), height: Math.round(r.height / k) };
    const e = this.edits;
    if (this.target) this.commit({ ...e, viewports: { ...e.viewports, [this.target]: crop } });
    else this.commit({ ...e, crop });
  }

  /** True if the edits differ from the edits that the editor started with. */
  get modified() {
    return JSON.stringify(this.edits) !== JSON.stringify(this.history[0]);
  }

  /** Undoes the last edit. */
  undo() {
    if (this.at <= 0) return;
    this.at--;
    this.put({ ...this.history[this.at] });
    emitDetail<ImageEdits>(this, "change", { ...this.edits });
  }

  /** Redoes the edit that `undo()` reverted. */
  redo() {
    if (this.at >= this.history.length - 1) return;
    this.at++;
    this.put({ ...this.history[this.at] });
    emitDetail<ImageEdits>(this, "change", { ...this.edits });
  }

  /** Goes back to the untouched picture. Undo restores the edits. */
  reset() {
    this.commit({ ...noImageEdits });
  }

  /** Reverts the edits of one tool. */
  private resetTool(tool: Tool) {
    const e = this.edits;
    if (tool === "crop") {
      const turned = e.rotate || e.flipX || e.flipY;
      this.commit({ ...e, rotate: 0, flipX: false, flipY: false, angle: 0, ratio: "", crop: null, viewports: {}, focus: turned ? null : e.focus });
    } else if (tool === "focus") this.commit({ ...e, focus: null });
    else this.commit({ ...e, ...noAdjustments });
  }

  /**
   * Applies all edits to the picture at its full size and returns the result. `viewport` uses the crop of a viewport;
   * `width` scales the output (default the width of the crop); `type` and `quality` as for `canvas.toBlob()` (PNG by default).
   */
  async toBlob(options: { viewport?: string; width?: number; type?: string; quality?: number } = {}): Promise<Blob | null> {
    const img = this.original;
    if (!img) return null;
    const out = renderImageEdits(img, { ...this.edits, crop: this.cropOf(options.viewport) }, { width: options.width });
    return new Promise((resolve) => out.toBlob(resolve, options.type ?? "image/png", options.quality));
  }

  // ---- tools ----

  private setTool(tool: Tool) {
    if (tool === this.tool) return;
    // The crop tool keeps its zoom while another tool shows the crop alone.
    if (this.tool === "crop") this.cropView = { ...this.frame.view };
    else if (tool === "crop" && this.cropView) this.frame.view = this.cropView;
    this.tool = tool;
    if (this.comparing && tool !== "filters" && tool !== "adjust") void this.setView("edited");
    this.glide();
  }

  /** The picture and the frame move smoothly to their new place for a moment: after a new tool, format or crop to edit. */
  private glide() {
    this.gliding = true;
    clearTimeout(this.glideTimer);
    this.glideTimer = window.setTimeout(() => (this.gliding = false), 400);
  }

  private setTarget(name: string) {
    if (name === this.target) return;
    this.target = name;
    this.glide();
  }

  // ---- crop ----

  /** Turns a quarter; the picture animates from its old place into the new one. The focus turns with it. */
  private turn(by: 90 | -90) {
    const e = this.edits, f = e.focus;
    this.spin = -by;
    this.commit({
      ...e, rotate: (((e.rotate + by) % 360) + 360) % 360 as ImageEdits["rotate"], crop: null, viewports: {},
      focus: f && (by > 0 ? { x: 1 - f.y, y: f.x } : { x: f.y, y: 1 - f.x }),
    });
    // Two frames: the first shows the new picture at its old angle, the second lets it turn into place.
    requestAnimationFrame(() => requestAnimationFrame(() => { this.spin = 0; }));
  }

  /** Mirrors the picture as it shows: on a quarter turn the other axis of the picture. The focus mirrors with it. */
  private flip(axis: "x" | "y") {
    const e = this.edits, f = e.focus;
    const across = e.rotate % 180 ? (axis === "x" ? "y" : "x") : axis;
    const focus = f && (axis === "x" ? { x: 1 - f.x, y: f.y } : { x: f.x, y: 1 - f.y });
    this.commit(across === "x" ? { ...e, flipX: !e.flipX, crop: null, viewports: {}, focus } : { ...e, flipY: !e.flipY, crop: null, viewports: {}, focus });
  }

  private setFormat(value: string) {
    this.glide();
    this.commit({ ...this.edits, ratio: value === "free" ? "" : value, crop: null });
  }

  private onZoom(e: Event) {
    e.stopPropagation();
    this.frame.zoomTo((e.target as HTMLElement & { value: number }).value);
    if (e.type === "change") this.commitCrop();
  }

  private zoomBy(f: number, commit = true) {
    this.frame.zoomTo(this.frame.view.z * f);
    if (commit) this.commitCrop();
  }

  // ---- the straightening ----

  private setAngle(angle: number, commit: boolean) {
    let a = Math.round(Math.min(45, Math.max(-45, angle)) * 10) / 10;
    // Near 0 the slider snaps to a straight picture.
    if (Math.abs(a) < SNAP) a = 0;
    const next = { ...this.edits, angle: a, crop: null, viewports: {} };
    if (commit) this.commit(next);
    else this.put(next);
  }

  /** The straightening slider: the picture turns live under a fine grid; the release records the angle. */
  private onStraighten(e: Event) {
    e.stopPropagation();
    const value = (e.target as HTMLElement & { value: number }).value;
    this.straightening = e.type === "input";
    this.setAngle(value, e.type === "change");
  }

  // ---- adjust and filters ----

  private onSlider(key: AdjustKey, e: Event) {
    e.stopPropagation();
    const value = (e.target as HTMLElement & { value: number }).value;
    if (e.type === "change") this.commit({ ...this.edits, [key]: value });
    else this.put({ ...this.edits, [key]: value });
  }

  private applyFilter(index: number, strength = 100, commit = true) {
    const next = { ...this.edits, ...filterAt(imageFilters[index], strength) };
    if (commit) this.commit(next);
    else this.put(next);
  }

  private onStrength(e: Event) {
    e.stopPropagation();
    const match = matchFilter(adjustmentsOf(this.edits));
    if (!match || !match.index) return;
    const value = Math.max(1, (e.target as HTMLElement & { value: number }).value);
    this.applyFilter(match.index, value, e.type === "change");
  }

  /** Makes a small preview of the crop for each filter. */
  private makeThumbs() {
    const data = this.baseData, s = this.frame.sel;
    if (!data || !s) return;
    const size = 128, k = size / Math.min(s.w, s.h);
    const small = document.createElement("canvas");
    small.width = Math.max(1, Math.round(Math.min(s.w * k, size * 2)));
    small.height = Math.max(1, Math.round(Math.min(s.h * k, size * 2)));
    const ctx = small.getContext("2d", { willReadFrequently: true })!;
    ctx.drawImage(this.base, s.x, s.y, s.w, s.h, 0, 0, small.width, small.height);
    const source = ctx.getImageData(0, 0, small.width, small.height);
    this.thumbs = imageFilters.map((f) => {
      const d = new ImageData(new Uint8ClampedArray(source.data), source.width, source.height);
      adjustPixels(d, { ...noAdjustments, ...f.values });
      ctx.putImageData(d, 0, 0);
      return small.toDataURL("image/jpeg", 0.8);
    });
  }

  /** Makes a small preview of each crop: the picture and the viewports, with the adjustments. */
  private makeTargetThumbs() {
    if (!this.baseData) return;
    const a = adjustmentsOf(this.edits), next: Record<string, string> = {};
    for (const name of ["", ...this.viewportList.map((v) => v.name)]) {
      const s = this.tool === "crop" && name === this.frameTarget && this.frame.sel ? this.frame.sel : this.previewCrop(name);
      if (!s) continue;
      const k = 96 / Math.max(s.w, s.h);
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(s.w * k));
      c.height = Math.max(1, Math.round(s.h * k));
      const ctx = c.getContext("2d", { willReadFrequently: true })!;
      ctx.drawImage(this.base, s.x, s.y, s.w, s.h, 0, 0, c.width, c.height);
      if (!isNeutral(a)) {
        const d = ctx.getImageData(0, 0, c.width, c.height);
        adjustPixels(d, a);
        ctx.putImageData(d, 0, 0);
      }
      next[name] = c.toDataURL("image/jpeg", 0.8);
    }
    this.targetThumbs = next;
  }

  private revokeCompare() {
    if (this.compareUrls) {
      URL.revokeObjectURL(this.compareUrls.before);
      URL.revokeObjectURL(this.compareUrls.after);
    }
    this.compareUrls = undefined;
  }

  /** The view of the filters and the adjustments: the edited picture, or the picture before and after with a divider or side by side. */
  private async setView(mode: CompareMode) {
    this.compareMode = mode;
    if (mode === "edited") {
      this.comparing = false;
      this.revokeCompare();
      return;
    }
    await compareParts.start();
    if (!this.compareUrls) await this.refreshCompare();
    // The user can go back to the edited picture while the comparison loads.
    if (this.compareMode === "edited") return this.revokeCompare();
    this.comparing = !!this.compareUrls;
  }

  /** The crop before and after the adjustments, as two pictures for `<bk-image-compare>`. */
  private async refreshCompare() {
    const s = this.frame.sel, canvas = this.canvas;
    if (!s || !canvas) return;
    const cut = async (source: CanvasImageSource) => {
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(s.w));
      c.height = Math.max(1, Math.round(s.h));
      c.getContext("2d")!.drawImage(source, s.x, s.y, s.w, s.h, 0, 0, c.width, c.height);
      const blob = await new Promise<Blob | null>((resolve) => c.toBlob(resolve));
      return blob ? URL.createObjectURL(blob) : "";
    };
    const next = { before: await cut(this.base), after: await cut(canvas) };
    this.revokeCompare();
    this.compareUrls = next;
  }

  // ---- the focus ----

  private setFocus(f: ImageFocus, commit: boolean) {
    const focus = { x: Math.round(clamp01(f.x) * 1000) / 1000, y: Math.round(clamp01(f.y) * 1000) / 1000 };
    const next = { ...this.edits, focus };
    if (commit) this.commit(next);
    else this.put(next);
  }

  /** The point of a pointer on the stage, in fractions of the picture. */
  private focusPoint(e: PointerEvent): ImageFocus | undefined {
    const g = this.frame.geometry(), stage = e.currentTarget as HTMLElement;
    if (!g) return undefined;
    const r = stage.getBoundingClientRect();
    return { x: clamp01((e.clientX - r.left - g.ox) / g.s / this.base.width), y: clamp01((e.clientY - r.top - g.oy) / g.s / this.base.height) };
  }

  private onFocusSlider(axis: "x" | "y", e: Event) {
    e.stopPropagation();
    const value = (e.target as HTMLElement & { value: number }).value / 100;
    const f = this.edits.focus ?? { x: 0.5, y: 0.5 };
    this.setFocus(axis === "x" ? { ...f, x: value } : { ...f, y: value }, e.type === "change");
  }

  // ---- the stage ----

  private onKeydown = (e: KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && !e.altKey) {
      const k = e.key.toLowerCase();
      if (k === "z" && !e.shiftKey) { e.preventDefault(); this.undo(); }
      else if ((k === "z" && e.shiftKey) || k === "y") { e.preventDefault(); this.redo(); }
    }
  };

  private onStageKey(e: KeyboardEvent) {
    if (e.target !== e.currentTarget) return;
    // Escape takes back the drag that runs: the frame or the focus goes back to where it was.
    if (e.key === "Escape" && (this.frame.dragging || this.focusDrag !== undefined)) {
      e.preventDefault();
      if (this.focusDrag !== undefined) {
        this.focusDrag = undefined;
        this.put({ ...this.history[this.at] });
      } else this.frame.cancel();
      return;
    }
    if (this.tool === "crop") this.frame.key(e);
    else if (this.tool === "focus" && !e.altKey && !e.ctrlKey && !e.metaKey) {
      const dir = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key];
      if (!dir) return;
      e.preventDefault();
      const f = this.edits.focus ?? { x: 0.5, y: 0.5 }, step = e.shiftKey ? 0.1 : 0.01;
      this.setFocus({ x: f.x + dir[0] * step, y: f.y + dir[1] * step }, true);
    }
  }

  private onDown(e: PointerEvent) {
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.pointers.size === 2 && this.tool === "crop") {
      // A second finger: a pinch zooms; the frame keeps where it was.
      this.frame.cancel();
      const [a, b] = [...this.pointers.values()];
      this.pinch = { dist: Math.hypot(a.x - b.x, a.y - b.y) || 1, zoom: this.frame.view.z };
      return;
    }
    if (this.tool === "crop") this.frame.pointerDown(e, e.currentTarget as HTMLElement);
    else if (this.tool === "focus" && (e.pointerType !== "mouse" || e.button === 0)) {
      const p = this.focusPoint(e);
      if (!p) return;
      e.preventDefault();
      const stage = e.currentTarget as HTMLElement;
      try { stage.setPointerCapture(e.pointerId); } catch { /* a synthetic pointer */ }
      stage.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
      this.focusDrag = e.pointerId;
      this.setFocus(p, false);
    } else if (e.pointerType !== "mouse" || e.button === 0) this.holding = true;
  }

  private onMove(e: PointerEvent) {
    const p = this.pointers.get(e.pointerId);
    if (p) { p.x = e.clientX; p.y = e.clientY; }
    if (this.pinch && this.pointers.size === 2) {
      const [a, b] = [...this.pointers.values()];
      this.frame.zoomTo(this.pinch.zoom * (Math.hypot(a.x - b.x, a.y - b.y) / this.pinch.dist));
      return;
    }
    if (this.tool === "crop") this.frame.pointerMove(e, e.currentTarget as HTMLElement);
    else if (this.tool === "focus" && this.focusDrag === e.pointerId) {
      const f = this.focusPoint(e);
      if (f) this.setFocus(f, false);
    }
  }

  private onUp(e: PointerEvent) {
    this.pointers.delete(e.pointerId);
    if (this.pinch) {
      if (!this.pointers.size) { this.pinch = undefined; this.commitCrop(); }
      return;
    }
    if (this.tool === "crop") this.frame.pointerUp(e);
    else if (this.tool === "focus") {
      if (this.focusDrag !== e.pointerId) return;
      this.focusDrag = undefined;
      const f = this.focusPoint(e);
      if (f && e.type === "pointerup") this.setFocus(f, true);
    } else this.holding = false;
  }

  private onWheel(e: WheelEvent) {
    if (this.tool !== "crop") return;
    e.preventDefault();
    const delta = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
    this.zoomBy(Math.exp(-delta * (e.ctrlKey ? 0.01 : 0.002)), false);
    // The crop of a wheel is recorded once the wheel rests.
    clearTimeout(this.wheelTimer);
    this.wheelTimer = window.setTimeout(() => this.commitCrop(), 300);
  }

  private onDoubleClick() {
    if (this.tool !== "crop" || this.frame.view.z === 1) return;
    this.frame.zoomTo(1);
    this.commitCrop();
  }

  /** A group of tiles with one choice: one Tab stop; the arrow keys, Home and End move and choose, as native radio buttons. */
  private onRadioKey = (e: KeyboardEvent) => {
    const group = e.currentTarget as HTMLElement;
    const items = [...group.querySelectorAll<HTMLElement>("[role=radio]")];
    // Only a key on a tile of this group: not on a control inside another one.
    const i = items.indexOf(e.target as HTMLElement);
    if (i < 0 || e.altKey || e.ctrlKey || e.metaKey) return;
    const back = getComputedStyle(group).direction === "rtl" ? 1 : -1;
    const step = ({ ArrowLeft: back, ArrowRight: -back, ArrowUp: -1, ArrowDown: 1 } as Record<string, number>)[e.key];
    const next = step ? (i + step + items.length) % items.length : e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : -1;
    if (next < 0) return;
    e.preventDefault();
    items[next].focus();
    items[next].scrollIntoView?.({ block: "nearest", inline: "nearest" });
    items[next].click();
  };

  // ---- render ----

  private t(key: MessageKey, params?: Record<string, string | number>) {
    return this.i18n.t(key, params);
  }

  /**
   * The place of the comparison. With a divider it is exactly on the crop, so it looks like the picture itself. Side by
   * side the two pictures share the stage, as large as it allows.
   */
  private compareStyle(): StyleInfo {
    const s = this.frame.sel, g = this.frame.geometry();
    if (!s || !g) return {};
    if (this.compareMode === "slider") return { left: `${g.ox + s.x * g.s}px`, top: `${g.oy + s.y * g.s}px`, inlineSize: `${s.w * g.s}px` };
    return { inlineSize: `${Math.floor(Math.min(g.w, g.h * (s.w / s.h) * 2) * 0.9)}px` };
  }

  private formatLabel(f: string) {
    if (f === "free" || f === "") return this.t("editorFormatFree");
    if (f === "original") return this.t("editorFormatOriginal");
    if (f === "1" || f === "1/1") return this.t("editorFormatSquare");
    return f.replace("/", ":");
  }

  /** The shape of a format: a box of its ratio. */
  private shape(f: string) {
    const k = f === "free" || f === "" ? 1 : this.lockFor("", { ...this.edits, ratio: f }) ?? 1;
    const style = k >= 1 ? { inlineSize: "100%", aspectRatio: String(k) } : { blockSize: "100%", aspectRatio: String(k) };
    return html`<span class="shape ${f === "free" || f === "" ? "free" : f === "original" ? "original" : ""}" aria-hidden="true"><i style=${styleMap(style)}></i></span>`;
  }

  private panelHead(tool: Tool) {
    const name = this.t(toolNames[tool]);
    return html`<div class="panel-head">
      <span class="title">${name}</span>
      <bk-button variant="ghost" size="sm" icon="restart-alt" label=${this.t(toolResets[tool])} ?disabled=${!edited(this.edits, tool)}
        @click=${() => this.resetTool(tool)}></bk-button>
    </div>`;
  }

  /** The tiles of the crops: the picture and the viewports, each with its preview. */
  private targetTiles(pressed: boolean) {
    const e = this.edits;
    const tiles = [{ name: "", label: this.t("editorTargetPicture"), ratio: this.formatOf(e) ? this.formatLabel(this.formatOf(e)) : "" }, ...this.viewportList.map((v) => ({ name: v.name, label: v.name, ratio: this.formatLabel(v.ratio) }))];
    return html`<div class="tiles target-tiles" role=${pressed ? "radiogroup" : "group"} aria-label=${this.t("editorTarget")} @keydown=${pressed ? this.onRadioKey : nothing}>
      ${tiles.filter((x) => pressed || x.name).map((x) => html`<button type="button" class="tile" part="target" role=${pressed ? "radio" : nothing}
        aria-checked=${pressed ? String(this.target === x.name) : nothing} tabindex=${pressed && this.target !== x.name ? "-1" : "0"}
        @click=${() => { this.setTarget(x.name); if (this.tool !== "crop") this.setTool("crop"); }}>
        ${this.targetThumbs[x.name] ? html`<img class="preview" src=${this.targetThumbs[x.name]} alt="">` : html`<span class="preview"></span>`}
        <span>${x.label}</span>
        <span class="sub">${x.ratio || html`&nbsp;`}${x.name && !e.viewports?.[x.name]
          ? html`<bk-icon name="center-focus" size="sm" title=${this.t("editorAuto")}></bk-icon><span class="sr-only">${this.t("editorAuto")}</span>` : nothing}</span>
      </button>`)}
    </div>`;
  }

  private renderCropPanel() {
    const e = this.edits, t = (k: MessageKey) => this.t(k);
    const formats = this.formats.split(/\s+/).filter(Boolean);
    const current = this.formatOf(e) || "free";
    const pick = (f: string) => current === f || (f !== "free" && f !== "original" && current === swapped(f));
    const canSwap = !!ratioOf(current) && ratioOf(current) !== 1 && current !== "original";
    const vps = this.viewportList;
    const swap = html`<bk-button variant="ghost" size="sm" icon="crop-rotate" label=${t("editorSwapRatio")} ?disabled=${!canSwap}
      @click=${() => this.setFormat(swapped(current))}></bk-button>`;
    const onMain = !this.target;
    return html`<div class="panel crop-panel ${onMain && formats.length > 1 ? "" : "no-format"}" part="panel">
      ${this.panelHead("crop")}
      ${vps.length ? html`<div class="section targets-section" role="group" aria-labelledby="targets-heading">
        <div class="heading-row"><span class="heading" id="targets-heading">${t("editorTarget")}</span>
          ${this.target && e.viewports?.[this.target] ? html`<bk-button variant="ghost" size="sm" icon="center-focus" label=${t("editorFollowFocus")}
            @click=${() => this.commit({ ...this.edits, viewports: { ...this.edits.viewports, [this.target]: null } })}></bk-button>` : nothing}</div>
        <div class="wide-only">${this.targetTiles(true)}</div>
        <bk-segmented class="narrow-only" size="sm" aria-label=${t("editorTarget")} .value=${this.target}
          @input=${(ev: Event) => ev.stopPropagation()}
          @change=${(ev: Event) => { ev.stopPropagation(); this.setTarget((ev.target as HTMLElement & { value: string }).value); }}>
          <bk-segmented-item value="">${t("editorTargetPicture")}</bk-segmented-item>
          ${vps.map((v) => html`<bk-segmented-item value=${v.name}>${v.name}</bk-segmented-item>`)}
        </bk-segmented>
      </div>` : nothing}
      <div class="section format-section">
        ${onMain && formats.length > 1 ? html`<div class="heading-row wide-only"><span class="heading" id="format-heading">${t("editorFormat")}</span>${swap}</div>
          <div class="tiles wide-only" role="radiogroup" aria-labelledby="format-heading" @keydown=${this.onRadioKey}>
            ${formats.map((f) => html`<button type="button" class="tile" part="format" role="radio" aria-checked=${String(pick(f))}
              tabindex=${pick(f) ? "0" : "-1"} @click=${() => this.setFormat(f)}>
              ${this.shape(pick(f) ? current : f)}<span>${this.formatLabel(pick(f) ? current : f)}</span>
            </button>`)}
          </div>` : nothing}
        <div class="format-row narrow-only row">${onMain && formats.length > 1 ? html`<bk-menu class="format-menu" @select=${(ev: CustomEvent<{ value: string }>) => { ev.stopPropagation(); this.setFormat(ev.detail.value); }}>
            <bk-button slot="trigger" class="format" variant="ghost" icon="crop" aria-label=${`${t("editorFormat")}: ${this.formatLabel(current)}`}>${this.formatLabel(current)}</bk-button>
            ${formats.map((f) => html`<bk-menu-item type="radio" value=${pick(f) ? current : f} ?checked=${pick(f)}><span slot="end" class="menu-shape">${this.shape(pick(f) ? current : f)}</span>${this.formatLabel(pick(f) ? current : f)}</bk-menu-item>`)}
          </bk-menu>${swap}` : nothing}</div>
      </div>
      <div class="section turns-section" role="group" aria-labelledby="turn-heading">
        <span class="heading" id="turn-heading">${t("editorTurn")}</span>
        <div class="group turns">
          <bk-button variant="ghost" icon="rotate-left" label=${t("editorRotateLeft")} @click=${() => this.turn(-90)}></bk-button>
          <bk-button variant="ghost" icon="rotate-right" label=${t("editorRotateRight")} @click=${() => this.turn(90)}></bk-button>
          <bk-button variant="ghost" icon="flip" label=${t("editorFlipX")} @click=${() => this.flip("x")}></bk-button>
          <bk-button variant="ghost" icon="flip" class="flip-y" label=${t("editorFlipY")} @click=${() => this.flip("y")}></bk-button>
        </div>
      </div>
      <div class="section straighten-section">
        <span class="heading" aria-hidden="true">${t("editorStraighten")}</span>
        <bk-input-slider class="straighten ${e.angle ? "changed" : ""}" part="straighten" aria-label=${t("editorStraighten")} size="sm" min="-45" max="45" step="0.5"
          origin="0" show-value .value=${e.angle} .formatOptions=${degreeFormat}
          @input=${this.onStraighten} @change=${this.onStraighten} @dblclick=${() => this.setAngle(0, true)}><bk-icon slot="start" name="straighten"></bk-icon></bk-input-slider>
      </div>
    </div>`;
  }

  private renderFiltersPanel() {
    const e = this.edits, t = (k: MessageKey) => this.t(k);
    const match = matchFilter(adjustmentsOf(e));
    // Adjustments of no filter: the first filter takes the Tab stop of the group.
    const stop = match?.index ?? 0;
    const tile = (f: (typeof imageFilters)[number], i: number) => html`<button type="button" class="tile" part="filter" role="radio"
      aria-checked=${String(match?.index === i)} tabindex=${i === stop ? "0" : "-1"}
      @click=${() => this.applyFilter(i)}>
      ${this.thumbs[i] ? html`<img class="thumb" src=${this.thumbs[i]} alt="">` : html`<span class="thumb"></span>`}
      <span>${t(f.name as MessageKey)}</span>
    </button>`;
    return html`<div class="panel filters-panel" part="panel">
      ${this.levelsChart()}
      ${this.panelHead("filters")}
      <div class="section">
        <div class="tiles filter-tiles wide-only" role="radiogroup" aria-label=${t("editorFilters")} @keydown=${this.onRadioKey}>${imageFilters.map(tile)}</div>
        <div class="filters-row narrow-only" role="radiogroup" aria-label=${t("editorFilters")} @keydown=${this.onRadioKey}>${imageFilters.map(tile)}</div>
      </div>
      <div class="section strength-section">
        <span class="heading" aria-hidden="true">${t("editorStrength")}</span>
        <bk-input-slider class="strength ${match?.index ? "changed" : ""}" aria-label=${t("editorStrength")} size="sm" min="0" max="100" step="1" show-value
          .formatOptions=${percentFormat} .value=${match?.index ? match.strength : 100} ?disabled=${!match?.index}
          @input=${this.onStrength} @change=${this.onStrength}></bk-input-slider>
      </div>
    </div>`;
  }

  private renderAdjustPanel() {
    const e = this.edits, t = (k: MessageKey) => this.t(k);
    const slider = (key: AdjustKey) => html`<bk-input-slider class=${e[key] ? "changed" : ""} aria-label=${t(adjustNames[key])} size="sm"
      min=${key === "vignette" ? 0 : -100} max="100" step="1" origin=${key === "vignette" ? nothing : 0} show-value .value=${e[key]}
      @input=${(ev: Event) => this.onSlider(key, ev)} @change=${(ev: Event) => this.onSlider(key, ev)}
      @dblclick=${() => this.commit({ ...this.edits, [key]: 0 })}></bk-input-slider>`;
    const group = (id: string, heading: MessageKey, keys: AdjustKey[]) =>
      html`<div class="section" role="group" aria-labelledby=${id}><span class="heading" id=${id}>${t(heading)}</span>${keys.map((k) => html`<div class="adjustment ${e[k] ? "changed" : ""}"><span aria-hidden="true">${t(adjustNames[k])}</span>${slider(k)}</div>`)}</div>`;
    const own = this.slots.has("panel"), active = this.active === "panel" && !own ? "brightness" : this.active;
    return html`<div class="panel adjust-panel ${own ? "has-own" : ""}" part="panel">
      ${this.levelsChart()}
      <div class="own ${active === "panel" ? "shown" : ""}" ?hidden=${!own}><slot name="panel"></slot></div>
      ${this.panelHead("adjust")}
      <div class="wide-only section">${group("light", "editorLight", ["brightness", "contrast", "highlights", "shadows"])}</div>
      <div class="wide-only section">${group("colour", "editorColour", ["saturation", "warmth"])}</div>
      <div class="wide-only section">${group("effects", "editorEffects", ["vignette"])}</div>
      <div class="narrow-only section">
        <div class="picker">
          <bk-chip-group selection="single" aria-label=${t("editorAdjust")} .value=${active}
            @input=${(ev: Event) => ev.stopPropagation()}
            @change=${(ev: Event) => { ev.stopPropagation(); this.active = (ev.target as HTMLElement & { value: AdjustKey | "panel" }).value; }}>
            ${own ? html`<bk-chip value="panel" size="sm">${this.panelLabel || t("more")}</bk-chip>` : nothing}${adjustmentKeys.map((k) => html`<bk-chip value=${k} size="sm" ?dot=${!!e[k]}>${t(adjustNames[k])}</bk-chip>`)}
          </bk-chip-group>
        </div>
        ${active === "panel" ? nothing : slider(active)}
      </div>
    </div>`;
  }

  private renderFocusPanel() {
    const e = this.edits, t = (k: MessageKey) => this.t(k), f = e.focus ?? { x: 0.5, y: 0.5 };
    const slider = (axis: "x" | "y") => html`<bk-input-slider class=${e.focus ? "changed" : ""} label=${t(axis === "x" ? "editorFocusX" : "editorFocusY")} size="sm"
      min="0" max="100" step="1" show-value .formatOptions=${percentFormat} .value=${Math.round(f[axis] * 100)}
      @input=${(ev: Event) => this.onFocusSlider(axis, ev)} @change=${(ev: Event) => this.onFocusSlider(axis, ev)}
      @dblclick=${() => this.setFocus(axis === "x" ? { ...f, x: 0.5 } : { ...f, y: 0.5 }, true)}></bk-input-slider>`;
    return html`<div class="panel focus-panel" part="panel">
      ${this.panelHead("focus")}
      <p class="hint">${t("editorFocusHint")}</p>
      <div class="section focus-sliders">${slider("x")}${slider("y")}</div>
      ${this.viewportList.length ? html`<div class="section wide-only">
        <span class="heading">${t("editorTarget")}</span>
        ${this.targetTiles(false)}
      </div>` : nothing}
    </div>`;
  }

  /** The focus point and the outlines of the viewports around it, over the whole picture. */
  private renderFocusLayer() {
    const g = this.frame.geometry();
    if (!g || !this.baseData) return nothing;
    const f = this.edits.focus ?? { x: 0.5, y: 0.5 };
    const n = this.base, placed: { x: number; y: number; w: number; h: number }[] = [];
    // The crop of the picture shows too, once the user cropped it.
    const e = this.edits, main = e.crop || e.ratio ? [{ name: "", label: this.t("editorTargetPicture") }] : [];
    const outlines = [...main, ...this.viewportList.map((v) => ({ name: v.name, label: v.name }))];
    // The names lie above all outlines and do not cover each other: a name that would lie on an earlier one moves down.
    const boxes = outlines.flatMap((v) => {
      const r = this.previewCrop(v.name);
      if (!r) return [];
      const b = { x: g.ox + r.x * g.s, y: g.oy + r.y * g.s, w: r.w * g.s, h: r.h * g.s };
      const tag = { x: b.x, y: b.y, w: v.label.length * 8 + 16, h: 24 };
      while (placed.some((p) => tag.x < p.x + p.w && p.x < tag.x + tag.w && tag.y < p.y + p.h && p.y < tag.y + tag.h)) tag.y += tag.h;
      placed.push({ ...tag });
      return [{ ...b, label: v.label, tag }];
    });
    return html`<div class="backdrop" style=${styleMap({ left: `${g.ox}px`, top: `${g.oy}px`, width: `${n.width * g.s}px`, height: `${n.height * g.s}px` })}></div>
    ${boxes.map((b) => html`<div class="outline" part="outline" style=${styleMap({ left: `${b.x}px`, top: `${b.y}px`, width: `${b.w}px`, height: `${b.h}px` })}><span class="sr-only">${b.label}</span></div>`)}
    ${boxes.map((b) => html`<span class="outline-name" aria-hidden="true" style=${styleMap({ left: `${b.tag.x}px`, top: `${b.tag.y}px` })}>${b.label}</span>`)}
    <span class="focus-point" part="focus" style=${styleMap({ left: `${Math.round(g.ox + f.x * this.base.width * g.s)}px`, top: `${Math.round(g.oy + f.y * this.base.height * g.s)}px` })}></span>`;
  }

  /** The choice of the tool: icons and names in the top bar, the names alone in the bar at the bottom of a narrow surface. */
  private renderTools(where: "header" | "tabbar") {
    const tools = this.toolList;
    if (tools.length < 2) return nothing;
    if (where === "tabbar") return html`<bk-segmented size="sm" block aria-label=${this.t("editorTool")} .value=${this.tool}
      @input=${(ev: Event) => ev.stopPropagation()}
      @change=${(ev: Event) => { ev.stopPropagation(); this.setTool((ev.target as HTMLElement & { value: Tool }).value); }}>
      ${tools.map((tool) => html`<bk-segmented-item value=${tool}>${this.t(toolNames[tool])}${edited(this.edits, tool) ? html`<span slot="end" class="dot" aria-hidden="true"></span>` : nothing}</bk-segmented-item>`)}
    </bk-segmented>`;
    return html`<bk-segmented size="sm" class="tools-choice" aria-label=${this.t("editorTool")} .value=${this.tool}
      @input=${(ev: Event) => ev.stopPropagation()}
      @change=${(ev: Event) => { ev.stopPropagation(); this.setTool((ev.target as HTMLElement & { value: Tool }).value); }}>
      ${tools.map((tool) => html`<bk-segmented-item value=${tool} icon=${toolIcons[tool]} title=${this.t(toolNames[tool])}>
        <span class="tool-name">${this.t(toolNames[tool])}</span>${edited(this.edits, tool) ? html`<span slot="end" class="dot" aria-hidden="true"></span>` : nothing}
      </bk-segmented-item>`)}
    </bk-segmented>`;
  }

  /** The comparison, one button in the top bar: the edited picture, a divider, or the two side by side. */
  private renderCompare() {
    const t = (k: MessageKey) => this.t(k), mode = this.compareMode;
    const item = (value: CompareMode, key: MessageKey) => html`<bk-menu-item type="radio" name="compare" value=${value} ?checked=${mode === value}>${t(key)}</bk-menu-item>`;
    return html`<bk-menu class="compare-menu ${mode === "edited" ? "" : "on"}" part="compare" placement="bottom-end" label=${t("editorCompare")}
        @select=${(ev: CustomEvent<{ value: string }>) => { ev.stopPropagation(); void this.setView(ev.detail.value as CompareMode); }}>
      <bk-button slot="trigger" variant="ghost" icon="compare" label=${t("editorCompare")}></bk-button>
      ${item("edited", "editorCompareEdited")}${item("slider", "editorCompareSlider")}${item("side", "editorCompareSide")}
    </bk-menu>`;
  }

  /** The size of the crop, or of the picture in the focus tool, in the corner of the stage. */
  private renderSize() {
    const r = this.tool === "crop" ? this.frame.rect && { width: this.frame.rect.width / this.scale, height: this.frame.rect.height / this.scale }
      : this.tool === "focus" ? this.fullSize && { width: this.fullSize.w, height: this.fullSize.h } : undefined;
    if (!r) return nothing;
    const count = new Intl.NumberFormat(this.i18n.locale);
    return html`<span class="readout" part="size">${this.t("editorSize", { width: count.format(Math.round(r.width)), height: count.format(Math.round(r.height)) })}</span>`;
  }

  /** The zoom of the picture behind the crop frame, in the top bar. */
  private renderZoom() {
    return html`<bk-zoom class="zoom" part="zoom" variant="compact" min="1" max=${MAX_ZOOM} step="0.05" increment="0.25"
        .value=${this.frame.view.z} @input=${this.onZoom} @change=${this.onZoom}>
      <bk-button slot="end" variant="ghost" icon="fit-screen" label=${this.t("zoomFit")} ?disabled=${this.frame.view.z <= 1}
        @click=${() => { this.frame.zoomTo(1); this.commitCrop(); }}></bk-button>
    </bk-zoom>`;
  }

  render() {
    const t = (k: MessageKey) => this.t(k);
    const tool = this.tool;
    const interactive = tool === "crop" || tool === "focus";
    return html`<div class="editor ${tool} ${this.gliding ? "gliding" : ""}" part="base">
      <div class="header ${this.compact ? "compact" : ""}" part="header">
        <div class="start">
          <slot name="start" @slotchange=${this.onActions}></slot>
          <bk-button variant="ghost" icon="undo" label=${t("editorUndo")} ?disabled=${this.at <= 0} @click=${() => this.undo()}></bk-button>
          <bk-button variant="ghost" icon="redo" label=${t("editorRedo")} ?disabled=${this.at >= this.history.length - 1} @click=${() => this.redo()}></bk-button>
        </div>
        ${this.renderTools("header")}
        <div class="end">
          ${tool === "filters" || tool === "adjust" ? this.renderCompare() : tool === "crop" ? this.renderZoom() : nothing}
          ${this.compact
            ? html`<bk-button variant="ghost" icon="restart-alt" label=${t("editorReset")} ?disabled=${allTools.every((tool) => !edited(this.edits, tool))} @click=${() => this.reset()}></bk-button>`
            : html`<bk-button variant="ghost" ?disabled=${allTools.every((tool) => !edited(this.edits, tool))} @click=${() => this.reset()}>${t("editorReset")}</bk-button>`}
          <slot name="actions" @slotchange=${this.onActions}></slot>
        </div>
      </div>
      <div class="main">
        <div class="viewport">
          <div class="stage" part="stage" aria-busy=${this.status === "loading" ? "true" : nothing} tabindex=${interactive ? "0" : "-1"} role=${interactive ? "group" : nothing}
            aria-label=${tool === "crop" ? t("cropFrame") : tool === "focus" ? t("editorFocus") : nothing} aria-describedby=${interactive ? "help" : nothing}
            @keydown=${this.onStageKey} @pointerdown=${this.onDown} @pointermove=${this.onMove} @pointerup=${this.onUp} @pointercancel=${this.onUp}
            @wheel=${this.onWheel} @dblclick=${this.onDoubleClick}>
            <div class="turn ${this.spin ? "jump spinning" : ""} ${this.comparing && this.compareMode === "side" ? "covered" : ""}" style=${styleMap({ rotate: `${this.spin}deg` })}>
              <canvas class="picture" part="image" role="img" aria-label=${t("imageEditor")} style=${styleMap(this.frame.imageStyle())}></canvas>
              ${tool === "focus" ? nothing : this.frame.template(tool === "crop", { fine: this.straightening })}
            </div>
            ${tool === "focus" ? this.renderFocusLayer() : nothing}
            ${this.comparing && this.compareUrls ? html`${this.compareMode === "side"
              ? html`<div class="compare side"><bk-image-compare style=${styleMap(this.compareStyle())} variant="side" before-src=${this.compareUrls.before}
                  after-src=${this.compareUrls.after} before-label=${t("editorBefore")} after-label=${t("editorAfter")}></bk-image-compare></div>`
              : html`<bk-image-compare class="compare" style=${styleMap(this.compareStyle())} before-src=${this.compareUrls.before}
                  after-src=${this.compareUrls.after} before-label=${t("editorBefore")} after-label=${t("editorAfter")}></bk-image-compare>`}` : nothing}
            ${this.loader.visible ? html`<div class="status"><bk-spinner size="lg" label=${t("loading")}></bk-spinner></div>` : nothing}
            ${this.status === "error" ? html`<p class="status error" role="alert"><bk-icon name="error" size="md"></bk-icon>${t("imageError")}</p>` : nothing}
            ${this.renderSize()}
            <span class="sr-only" id="help">${tool === "focus" ? t("editorFocusHelp") : t("cropHelpFree")}</span>
          </div>
        </div>
        ${tool === "crop" ? this.renderCropPanel() : tool === "filters" ? this.renderFiltersPanel() : tool === "adjust" ? this.renderAdjustPanel() : this.renderFocusPanel()}
      </div>
      <div class="tabbar" part="tabs">${this.renderTools("tabbar")}</div>
    </div>`;
  }
}

define("bk-image-editor", BkImageEditor);

declare global {
  interface HTMLElementTagNameMap { "bk-image-editor": BkImageEditor; }
}
