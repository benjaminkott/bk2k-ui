import { LitElement, css, html, isServer, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { repeat } from "lit/directives/repeat.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { dataChanged } from "../internal/same-data.js";
import { LayoutController, readSoon } from "../internal/layout.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { emit, emitDetail } from "../internal/events.js";
import { base, srOnly } from "../internal/styles.js";
import { levelScope } from "../internal/scope.js";
import { scrollEdgeStyles, scrollEdges } from "../internal/scroll-edges.js";
import "./bk-icon.js";
import "./bk-button.js";
import "./bk-spinner.js";
import { revealSoon } from "../internal/scroll.js";
import { LoadingController } from "../internal/loading.js";
import { setHostVars } from "../internal/host-vars.js";
import { SlotController } from "../internal/slots.js";
import { resizeObserver } from "../internal/server.js";
import { PanZoom, capture } from "../internal/pan-zoom.js";
import { DialogKeys, nextClickZoom } from "../internal/immersive.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/actual-size.js";
import "../icons/set/chevron-down.js";
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "../icons/set/chevron-up.js";
import "../icons/set/error.js";
import "../icons/set/fit-screen.js";
import "../icons/set/zoom-in.js";
import "../icons/set/zoom-out.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-image-viewer.js";
import "#bk/i18n/parts/de/components/bk-image-viewer.js";
import "#bk/i18n/parts/load/components/bk-image-viewer.js";
// end of texts

/** One image of the viewer. */
export interface ImageViewerItem {
  /**
   * Thumbnail (filmstrip, placeholder while `full` loads). Also the full image if `full` is missing.
   * Any aspect ratio: the viewer crops the placeholder to the shape of the full image.
   */
  src: string;
  /** Alternative text of the image. */
  alt: string;
  /** Visible caption under the image. */
  caption?: string;
  /** Full-size image, loaded only when shown. */
  full?: string;
  /** Width of the full image, if known (with `height`). The placeholder then uses its shape at once. */
  width?: number;
  /** Height of the full image, if known (with `width`). */
  height?: number;
}

export interface ImageViewerChangeDetail {
  /** Index of the image now shown. */
  index: number;
}

/** Detail of the `page` event: the picture that the user asks for in the list of the app. */
export interface ImageViewerPageDetail {
  direction: "previous" | "next";
}

/** One picture in the frame: the shown one, or the last one while the shown one loads. */
interface Shot {
  key: string;
  src: string;
  thumb: string;
  alt: string;
}

/**
 * The zoom and the visible part of the image: `zoom` is a factor of the fitted size (1 shows the whole image).
 * `x` and `y` are the point in the centre of the view, as fractions of the width and the height of the image.
 * The values do not depend on the resolution: two viewers with the same picture at different sizes show the same part.
 */
export interface ImageViewerView {
  zoom: number;
  x: number;
  y: number;
}

const MAX_SCALE = 8;
/** The maximum number of screen pixels per image pixel (a small screenshot zooms further than 8×). */
const MAX_PIXEL_ZOOM = 16;
/** From this number of screen pixels per image pixel, the viewer draws pixels sharp and not smoothed. */
const PIXELATED_FROM = 3;
const ZOOM_STEP = 1.5;
const DOUBLE_TAP_ZOOM = 2.5;
const SWIPE_DISTANCE = 48;
const TAP_SLOP = 8;
const DOUBLE_TAP_MS = 300;
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/**
 * An image viewer with zoom, pan, swipe, a counter, captions and an optional filmstrip.
 *
 * It renders inline. With a height (on the viewer or its container) it fills that height. Without a height, the
 * viewer is as high as the image at its width: the shape comes from `width` and `height` of the item, else from the
 * full image as soon as the browser knows its size, else from the thumbnail. Cap the height with `max-height`
 * (or `--bk-image-viewer-max-height`). `<bk-lightbox>` shows the viewer full-screen in a modal `<bk-dialog>`. The
 * viewer is dark in both themes (`--bk-media-backdrop`), so photos look the same in light and dark.
 *
 * ```html
 * <bk-image-viewer style="height: 480px" filmstrip></bk-image-viewer>
 * viewer.items = [{ src: "a-thumb.jpg", full: "a.jpg", alt: "Harbour at dusk", caption: "Hamburg, 2024" }, …];
 * ```
 *
 * The toolbar shows the zoom level in percent of the real pixels of the image (100 % = one image pixel
 * per screen pixel). It has buttons to zoom out and in, to fit the image to the view and to show
 * the image at its actual size. From 3 screen pixels per image pixel, the viewer draws pixels sharp, so text
 * in a zoomed screenshot stays readable. The zoom goes up to 8× the fitted size or 16 screen pixels
 * per image pixel, whichever is more. On narrow screens only the zoom buttons stay visible.
 *
 * Keys (while the viewer has focus; it is a focusable region): ← → go to the previous or next image (they pan when
 * zoomed, and ↑ ↓ pan too). Home/End go to the first or last image. + and − zoom, 0 fits the image, and 1 shows the actual size. Pointer: double-click or
 * double-tap toggles the zoom. Ctrl + wheel or a pinch zooms around the pointer. The plain wheel scrolls the page
 * while the image is fitted, and zooms while it is zoomed. Drag pans when zoomed. Swipe
 * left or right switches images. The full image loads only when it is shown. The viewer preloads the neighbouring images.
 * Previous and next stop at the first and the last image. With `loop` they wrap around.
 *
 * **Paging.** While the next image loads, the last image stays in view, so paging through large images shows no empty
 * frame. If the load takes longer than `--bk-loading-delay`, a spinner shows over the last image. The thumbnail of
 * `src` shows only when there is no last image.
 *
 * **The shape of the image.** With `shaped` the box of the viewer takes the shape of the image. The width follows the
 * ratio of the image under the cap `--bk-image-viewer-max-height`. The box is never wider than its container and never
 * larger than the natural size of the image (`width` of the item, else the loaded image). The toolbar lies over the top
 * of the image, and the caption and the filmstrip stay under it. Give the viewer no height. A 400 × 1200 image in a
 * 1200 px container with a cap of 600 px gives a box of 200 × 600 px.
 *
 * **The list of the app.** Set `pageable` when the app shows one picture and has the list itself. The previous and
 * next buttons then show also for one item, and the viewer fires `page` when the user asks for the previous or next
 * picture: with the buttons, the arrow keys or a swipe. The app then sets `items` to the other picture. Set `first`
 * and `last` at the ends of the list: they turn off the previous or the next button. With several items, the viewer
 * pages its own items first and fires `page` at their ends (not with `loop`). Set `position` (from 1) and `total` to
 * show the place of the picture in the list of the app in the counter ("3 / 12"). When the viewer has several items
 * itself, the counter shows the place among its own items, and `position` and `total` have no effect.
 *
 * ```js
 * viewer.addEventListener("page", (e) => show(position + (e.detail.direction === "next" ? 1 : -1)));
 * ```
 *
 * **Immersive.** Set `immersive` when the viewer is the main content of the screen or of a dialog
 * (`<bk-lightbox>` sets it). Then the plain wheel always zooms, because there is no page to scroll. A click
 * (mouse or pen) steps the zoom at the pointer: 2×, 4×, then back to the fitted size. A double tap stays the zoom
 * gesture of touch. The image uses the whole area: the toolbar, the previous and next buttons, the caption, the filmstrip
 * and the pan buttons float over it, each on its own glass background. The keys of the viewer also work while the focus is anywhere in the surrounding dialog (`<dialog>`,
 * `<bk-dialog>` or `role="dialog"`). A field or a widget that uses the key itself (a text field, a slider, a listbox,
 * tabs) keeps it, and so does a key that a handler already used (`preventDefault()`).
 *
 * A zoom key that changes nothing (0 at the fitted size, Minus at the minimum, Plus at the maximum, 1 at the actual
 * size) stays with the page: the viewer does not use it.
 *
 * **Mirror two viewers.** `view` is the zoom and the visible part in fractions of the image, so it does not depend on
 * the resolution. The viewer fires `viewchange` when the user changes the view. Set `view` of the other viewer in
 * the handler. Setting `view` fires no event, so two viewers can mirror each other:
 *
 * ```js
 * a.addEventListener("viewchange", () => (b.view = a.view));
 * b.addEventListener("viewchange", () => (a.view = b.view));
 * ```
 *
 * **The size of the image.** `naturalWidth` and `naturalHeight` give the size of the shown image in pixels, as on an
 * `<img>`. The viewer fires `load` when the shown image has loaded. Put a badge with the size in the `actions` slot,
 * and format the numbers with `Intl.NumberFormat`.
 *
 * **Pan without dragging.** While the image is zoomed, four small arrow buttons in a cross (`pan` part) at the
 * bottom end corner of the image move the image in steps (the same step as the arrow keys). A double click or double tap
 * zooms in at that point, and a second one zooms out. The group is hidden when the image is not zoomed.
 *
 * **Details.** Put the details of the shown picture in the `details` slot: its description, its data and the actions
 * of the app. From a width of more than 640px the details stand beside the picture, at its inline end. In a narrower
 * viewer, and with `shaped`, they stand under it. The picture uses the room that is left, and long details scroll on
 * their own. The viewer and its details are one dark surface in both themes: the details are one step lighter, and the
 * tokens of the library resolve dark in them, so text, fields and buttons need no styles of the app. The `actions` of
 * the toolbar are at the end of the whole viewer, over the details, and the details start under them. Without content in the slot, the viewer has no details region. Change the content in `change` (and in
 * `page` with `pageable`): `index` and `current` are then the new picture. The viewer scrolls the details back to
 * their start. The keys and the gestures of the viewer do not work inside the details. A field in the details fires
 * its own `change`, which bubbles to the viewer. So compare `event.target` with the viewer:
 *
 * ```js
 * viewer.addEventListener("change", (e) => e.target === viewer && showDetails(viewer.index));
 * ```
 *
 * i18n keys: `details` (name of the details), `imageViewer` (region name), `imageCounter`, `zoomIn`, `zoomOut`, `zoomFit`,
 * `zoomActual`, `zoomLevel`, `previousImage`, `nextImage`, `imageError`, `panGroup`, `panLeft`,
 * `panRight`, `panUp`, `panDown`. The `*-label` attributes override per instance.
 *
 * @slot actions - Extra buttons at the end of the toolbar, after the zoom tools in its middle (the lightbox puts its close button here).
 * @slot details - Details of the shown picture: beside the picture, or under it in a narrow viewer.
 * @csspart details - The scrolling region around the `details` slot.
 * @csspart base - The viewer region.
 * @csspart toolbar - The top row with counter and buttons.
 * @csspart counter - The "3 / 12" counter.
 * @csspart zoom-level - The zoom level in percent.
 * @csspart stage - The area that contains the image and receives the gestures.
 * @csspart image - The full-size `<img>`.
 * @csspart nav - The previous and next buttons.
 * @csspart pan - The group of pan buttons, shown while the image is zoomed.
 * @csspart caption - The caption under the image.
 * @csspart filmstrip - The row of thumbnails (with `filmstrip`).
 * @csspart thumb - One filmstrip button.
 * @cssprop --bk-image-viewer-max-height - Maximum height of the viewer, for a viewer without a height that takes the shape of the image (default none). With `shaped` it is the maximum height of the image: a length, and the width follows.
 * @cssprop --bk-image-viewer-color-scheme - Colour scheme inside; global tokens resolve in it (default dark).
 * @cssprop --bk-image-viewer-bg - Background (default --bk-media-backdrop).
 * @cssprop --bk-image-viewer-fg - Text and icon colour (default --bk-on-media).
 * @cssprop --bk-image-viewer-muted - Counter colour (default --bk-on-media-muted).
 * @cssprop --bk-image-viewer-padding - Space around toolbar, image and footer (default --bk-space-3).
 * @cssprop --bk-image-viewer-control-bg - Background of the buttons and of the zoom bar (default --bk-media-control-bg).
 * @cssprop --bk-image-viewer-tools-padding - Space between the edge of the zoom bar and its buttons (default --bk-space-1).
 * @cssprop --bk-image-viewer-tools-gap - Space between the buttons of the zoom bar (default --bk-space-0).
 * @cssprop --bk-image-viewer-pan-size - Visible size of a pan button (default --bk-target-floor, 24px). On a coarse pointer the hit area is --bk-target-min.
 * @cssprop --bk-image-viewer-control-fg - Icon colour of the buttons (default the viewer fg).
 * @cssprop --bk-image-viewer-control-hover - Hover overlay of the buttons (default --bk-hover).
 * @cssprop --bk-image-viewer-control-size - Size of the buttons (default --bk-control-lg).
 * @cssprop --bk-image-viewer-control-radius - Corner radius of the buttons (default --bk-radius-control, else --bk-radius-md).
 * @cssprop --bk-image-viewer-caption-color - Caption colour (default the viewer fg).
 * @cssprop --bk-image-viewer-caption-size - Caption font size (default --bk-type-body).
 * @cssprop --bk-image-viewer-filmstrip-size - Size of filmstrip thumbnails (default 56px).
 * @cssprop --bk-image-viewer-filmstrip-radius - Corner radius of filmstrip thumbnails (default --bk-radius-sm; immersive: concentric with the strip).
 * @cssprop --bk-image-viewer-filmstrip-gap - Space between two filmstrip thumbnails, also at the edge of the strip (default --bk-space-1).
 * @cssprop --bk-image-viewer-filmstrip-active - Border of the current filmstrip thumbnail (default --bk-accent-solid).
 * @cssprop --bk-image-viewer-thumb-bg - Background behind loading thumbnails (default --bk-surface-2).
 * @cssprop --bk-image-viewer-details-width - Width of the details beside the picture (default --bk-width-panel, at most half of the viewer).
 * @cssprop --bk-image-viewer-details-height - Maximum height of the details under the picture (default 40% of the viewer; with `shaped` 20rem).
 * @cssprop --bk-image-viewer-details-padding - Padding of the details (default --bk-padding-container, else --bk-space-4).
 * @cssprop --bk-image-viewer-details-bg - Background of the details (default --bk-media-backdrop, opaque and one --bk-surface-lift lighter).
 * @cssprop --bk-image-viewer-details-fg - Text colour of the details (default --bk-text).
 * @fires {CustomEvent<ImageViewerChangeDetail>} change - The user moved to another image. `event.detail.index` is the new index. The event bubbles. It does not cross a shadow root.
 * @fires {Event} dismiss - A single tap or click beside the (unzoomed) image. `<bk-lightbox>` closes on this event. The event bubbles and is composed.
 * @fires {CustomEvent<ImageViewerView>} viewchange - The user changed the zoom or the visible part (at most once per frame). `event.detail` is the new `view`. Setting `view`, `resetZoom()`, `actualSize()` and a change of the image fire no event. The event bubbles and is composed.
 * @fires {CustomEvent<ImageViewerPageDetail>} page - With `pageable`: the user asks for the previous or the next picture of the list of the app (a button, ← →, a swipe), and the viewer has no own item in that direction. `event.detail.direction` is `previous` or `next`. The app sets `items` to that picture. The event bubbles, is composed and is cancelable, as every event that navigates: `defaultPrevented` tells a later listener that a handler took the request. The viewer itself has no default action.
 * @fires {Event} load - The shown image has loaded (once for each image, also from the cache of the browser). `naturalWidth` and `naturalHeight` are known. The event does not bubble, as the `load` of an `<img>`.
 *
 * @tag bk-image-viewer
 * @keyboard ←, → - The previous or next image (they stop at the ends without `loop`; with `pageable` they fire `page`). In a zoomed image: pan.
 * @keyboard ↑, ↓ - In a zoomed image: pan.
 * @keyboard Home, End - The first or last image.
 * @keyboard Plus, Minus - Zoom in or out.
 * @keyboard 0 - Fit the image to the view.
 * @keyboard 1 - Show the image at its actual size.
 * @a11y The viewer is a focusable `region` with a name (`label`, otherwise the text of the library). A polite live region announces the position ("2 of 5"). Every pointer gesture has a button and a key. Without `loop`, the previous button is off on the first image and the next button on the last (with `pageable`: with `first` and `last`); the region gets the focus of an off button. With `immersive` the keys also work from the other controls of the surrounding dialog, except from fields and widgets that use the key. A zoom key that changes nothing (0 at the fitted size, Minus at the minimum, Plus at the maximum, 1 at the actual size) stays with the page. With `position` and `total` the counter and its live region announce the place in the list of the app. The content of the `details` slot is in a focusable `group` with a name (`details-label`, i18n `details`). It follows the viewer in the tab order, and its keys stay with it.
 */
export class BkImageViewer extends BkElement {
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static properties = {
    items: { attribute: false, hasChanged: dataChanged },
    index: { type: Number },
    filmstrip: { type: Boolean, reflect: true },
    loop: { type: Boolean, reflect: true },
    immersive: { type: Boolean, reflect: true },
    shaped: { type: Boolean, reflect: true },
    pageable: { type: Boolean, reflect: true },
    first: { type: Boolean, reflect: true },
    last: { type: Boolean, reflect: true },
    position: { type: Number, reflect: true, useDefault: true },
    total: { type: Number, reflect: true, useDefault: true },
    label: {},
    prevLabel: { attribute: "prev-label" },
    nextLabel: { attribute: "next-label" },
    zoomInLabel: { attribute: "zoom-in-label" },
    zoomOutLabel: { attribute: "zoom-out-label" },
    fitLabel: { attribute: "fit-label" },
    actualSizeLabel: { attribute: "actual-size-label" },
    errorLabel: { attribute: "error-label" },
    panLabel: { attribute: "pan-label" },
    detailsLabel: { attribute: "details-label" },
    loading: { state: true },
    failed: { state: true },
    zoomed: { state: true },
    ratio: { state: true },
    thumbRatio: { state: true },
    naturalSize: { state: true },
  };

  /** The images. */
  declare items: ImageViewerItem[];
  /** Index of the shown image. */
  declare index: number;
  /** Shows a row of thumbnails under the image. */
  declare filmstrip: boolean;
  /** Previous and next wrap around: after the last image comes the first. Without it, they stop at the ends. */
  declare loop: boolean;
  /**
   * The viewer is the main content of the screen or of its dialog (`<bk-lightbox>` sets it). The plain wheel zooms,
   * a click steps the zoom, and the keys of the viewer work while the focus is anywhere in the surrounding dialog.
   */
  declare immersive: boolean;
  /**
   * The box takes the shape of the image: under `--bk-image-viewer-max-height` the width follows the ratio of the image.
   * The box is never wider than its container and never larger than the natural size of the image.
   */
  declare shaped: boolean;
  /**
   * The app has the list of pictures. The previous and next buttons show also for one item, and the viewer fires `page`
   * when the user asks for a picture beyond its own items.
   */
  declare pageable: boolean;
  /** With `pageable`: the shown picture is the first of the list of the app. The previous button is off. */
  declare first: boolean;
  /** With `pageable`: the shown picture is the last of the list of the app. The next button is off. */
  declare last: boolean;
  /**
   * The place of the shown picture in the list of the app, from 1 (default 0: none). With `total` it fills the counter
   * while the viewer has one item. With several items of the viewer, its own index wins.
   */
  declare position: number;
  /** The number of pictures in the list of the app (default 0: none). See `position`. */
  declare total: number;
  /** Accessible name of the viewer region (default: i18n `imageViewer`). */
  declare label: string;
  /** Accessible name of the previous button (default from i18n). */
  declare prevLabel: string;
  /** Accessible name of the next button (default from i18n). */
  declare nextLabel: string;
  /** Accessible name of the zoom-in button (default from i18n). */
  declare zoomInLabel: string;
  /** Accessible name of the zoom-out button (default from i18n). */
  declare zoomOutLabel: string;
  /** Accessible name of the fit button (default from i18n). */
  declare fitLabel: string;
  /** Accessible name of the actual-size button (default from i18n). */
  declare actualSizeLabel: string;
  /** Shown when an image fails to load (default from i18n). */
  declare errorLabel: string;
  /** Accessible name of the pan button group (default from i18n). */
  declare panLabel: string;
  /** Accessible name of the details region (default from i18n). */
  declare detailsLabel: string;
  declare private loading: boolean;
  declare private failed: boolean;
  declare private zoomed: boolean;
  /** Aspect ratio (width / height) of the full image. It is 0 while unknown. */
  declare private ratio: number;
  /** Aspect ratio of the thumbnail. It gives the height of the viewer until the shape of the full image is known. */
  declare private thumbRatio: number;
  /** Width of the full image in image pixels (`width` of the item, else the loaded image). It is 0 while unknown. */
  declare private naturalSize: number;

  // Zoom and pan live outside Lit's update cycle: gestures write one transform per frame.
  private pz = new PanZoom(this, {
    // Below the fitted size only down to the actual size (a small image is fitted larger).
    min: () => Math.min(1, this.actualScale),
    max: () => Math.max(MAX_SCALE, this.actualScale * MAX_PIXEL_ZOOM),
    content: () => (this.box.w && this.box.h ? { w: this.fit.w / this.box.w, h: this.fit.h / this.box.h } : { w: 1, h: 1 }),
    onChange: () => this.onViewChange(),
  });
  /** While true, a change of the view is not a change of the user: no `viewchange`. */
  private quiet = false;
  private viewChanged = false;
  /** A view that the app set before the image had its shape. The viewer applies it again when the shape is known. */
  private pendingView: ImageViewerView | null = null;
  /** The image of the last `load` event (index and URL). */
  private loadedKey = "";
  /** The keys of the surrounding dialog (`immersive`). */
  private dialogKeys = new DialogKeys(this, () => this.immersive, (e) => this.onKey(e));
  private swipeX = 0;
  private smooth = false;
  private raf = 0;
  /** Frame box (centre in client coordinates, size) and the fitted image size inside it. */
  private box = { x: 0, y: 0, w: 0, h: 0 };
  private fit = { w: 0, h: 0 };
  /** Natural size of the shown image (0 while unknown). */
  private natural = { w: 0, h: 0 };
  private percent?: Intl.NumberFormat;
  private sizeWatch = 0;
  private pointers = new Map<number, { x: number; y: number }>();
  private drag = { x: 0, y: 0, vx: 0.5, vy: 0.5, moved: false };
  private pinch = { dist: 1, zoom: 1, x: 0, y: 0 };
  private lastTap = { t: 0, x: 0, y: 0 };
  private preloaded = new Set<string>();
  private observed: Element | null = null;
  /** The picture in the frame, and the last picture while it loads. */
  private shot: Shot | null = null;
  private previousShot: Shot | null = null;
  private loader = new LoadingController(this);
  private resizer = resizeObserver(() => {
    this.measure();
    this.clampPan();
    this.apply(false);
  });

  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);
  private internals = this.attachInternals();
  /** The next update shows another picture: the details start at the top again. */
  private newPicture = false;

  constructor() {
    super();
    this.items = [];
    this.index = 0;
    this.filmstrip = false;
    this.loop = false;
    this.immersive = false;
    this.shaped = false;
    this.pageable = false;
    this.first = false;
    this.last = false;
    this.position = 0;
    this.total = 0;
    this.label = "";
    this.prevLabel = "";
    this.nextLabel = "";
    this.zoomInLabel = "";
    this.zoomOutLabel = "";
    this.fitLabel = "";
    this.actualSizeLabel = "";
    this.errorLabel = "";
    this.panLabel = "";
    this.detailsLabel = "";
    this.loading = false;
    this.failed = false;
    this.zoomed = false;
    this.ratio = 0;
    this.thumbRatio = 0;
    this.naturalSize = 0;
  }

  static styles = [base, srOnly, scrollEdgeStyles, levelScope(".panel"), css`
    :host { display: block; height: 100%; min-height: 0; max-block-size: var(--bk-image-viewer-max-height, none); }
    .viewer {
      /* Without a height of the host, the sizer gives the height; a maximum height of the host caps it. */
      max-block-size: inherit;
      color-scheme: var(--bk-image-viewer-color-scheme, dark);
      --_bk-image-viewer-pad: var(--bk-image-viewer-padding, var(--bk-space-3));
      --_bk-image-viewer-control: var(--bk-image-viewer-control-size, var(--bk-control-lg));
      --_bk-image-viewer-fg: var(--bk-image-viewer-fg, var(--bk-on-media));
      --_bk-image-viewer-control-bg: var(--bk-image-viewer-control-bg, var(--bk-media-control-bg));
      --_bk-image-viewer-control-radius: var(--bk-image-viewer-control-radius, var(--bk-radius-control, var(--bk-radius-md)));
      position: relative; height: 100%; min-height: 0; overflow: hidden; border-radius: inherit;
      display: grid; grid-template-rows: auto minmax(0, 1fr) auto;
      background: var(--bk-image-viewer-bg, var(--bk-media-backdrop));
      color: var(--_bk-image-viewer-fg); font-family: var(--bk-font);
    }
    .viewer:focus { outline: none; }
    .viewer:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    /* Details: only with content in the slot. They are a part of the viewer: one box, one dark scheme, one toolbar.
       The panel is one step lighter than the viewer. It is a level of its own (levelScope), so a card or a field in it
       steps up from its colour. */
    .panel {
      position: relative; min-width: 0; min-height: 0; display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr);
      --bk-level: 1; --bk-ground: var(--_bk-image-viewer-details-bg); --bk-ground-tint: transparent;
      --_bk-image-viewer-details-bg: var(--bk-image-viewer-details-bg, oklch(from var(--bk-media-backdrop) calc(l + var(--bk-surface-lift)) c h / 1));
      background: var(--_bk-image-viewer-details-bg); color: var(--bk-image-viewer-details-fg, var(--bk-text));
      border-block-start: var(--bk-border-width) solid var(--bk-line);
    }
    .details {
      --_bk-scroll-edges-block: 1; --_bk-scroll-edges-inline: 0;
      min-width: 0; min-height: 0; overflow: auto; overscroll-behavior: contain;
      padding: var(--bk-image-viewer-details-padding, var(--bk-padding-container, var(--bk-space-4)));
      font-family: var(--bk-font); font-size: var(--bk-type-body); line-height: var(--bk-line-height-body);
    }
    .details:focus { outline: none; }
    /* The ring is on the panel: the scroll fade of the details would cover it. */
    .panel:has(> .details:focus-visible)::after {
      content: ""; position: absolute; inset: 0; z-index: 3; pointer-events: none;
      outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset);
    }
    :host(:state(details):not([shaped])) { container-type: inline-size; }
    /* On a dark page the viewer is as dark as the page: a hairline shows that the picture and the details are one box.
       It is on the host, in the colour scheme of the page. */
    :host(:state(details):not([immersive])) { position: relative; }
    :host(:state(details):not([immersive]))::after {
      content: ""; position: absolute; inset: 0; z-index: 5; pointer-events: none;
      border: var(--bk-border-width) solid var(--bk-media-line); border-radius: inherit;
    }
    /* Under the picture. The page does not show through: the viewer and the details are one surface. */
    :host(:state(details)) .viewer {
      display: flex; flex-direction: column;
      background: var(--bk-image-viewer-bg, oklch(from var(--bk-media-backdrop) l c h / 1));
    }
    :host(:state(details)) :is(.bar, .foot) { flex: none; }
    :host(:state(details)) .main { flex: 1 3 auto; }
    /* A share of the height applies only in a viewer with a height. Without one, all details show. */
    :host(:state(details)) .panel { flex: 0 1 auto; max-block-size: var(--bk-image-viewer-details-height, 40%); }

    .empty { height: 100%; background: var(--bk-image-viewer-bg, var(--bk-media-backdrop)); }

    /* shaped: the box takes the shape of the image. The width follows the ratio under the cap, never wider than
       the container and never wider than the natural image. The height comes from the ratio. */
    :host([shaped]) {
      height: auto; max-block-size: none;
      inline-size: min(100%, var(--_bk-image-viewer-natural, 100%), calc(var(--bk-image-viewer-max-height, calc(infinity * 1px)) * var(--_bk-image-viewer-ratio, 4 / 3)));
    }
    :host([shaped]) .viewer { height: auto; grid-template-rows: auto auto; container-type: inline-size; }
    /* A shaped box takes the shape of the image: the details stand under it, at its width. */
    :host([shaped]:state(details)) .main { flex: none; }
    :host([shaped]:state(details)) .panel { max-block-size: var(--bk-image-viewer-details-height, 20rem); }
    :host([shaped]) .empty { height: auto; aspect-ratio: 4 / 3; }
    :host([shaped]) .main { aspect-ratio: var(--_bk-image-viewer-ratio, 4 / 3); }
    :host([shaped]) .sizer { display: none; }
    :host([shaped]) .frame { inset: 0; }
    /* The toolbar lies over the top of the image. Only its controls take the pointer. */
    :host(:is([shaped], [immersive])) .bar { position: absolute; z-index: 4; inset-block-start: 0; inset-inline: 0; pointer-events: none; }
    :host(:is([shaped], [immersive])) :is(.tools, .actions) { pointer-events: auto; }
    /* A pill: the text keeps a distance from the round corners. */
    :host(:is([shaped], [immersive])) .counter:not(:empty) {
      display: inline-flex; align-items: center; min-block-size: var(--_bk-image-viewer-control);
      padding-inline: max(var(--bk-space-3), var(--_bk-image-viewer-control-radius));
      border-radius: var(--_bk-image-viewer-control-radius); background: var(--_bk-image-viewer-control-bg); backdrop-filter: var(--bk-glass);
    }

    .control {
      --bk-button-ghost-bg: var(--_bk-image-viewer-control-bg);
      --bk-button-neutral-text: var(--bk-image-viewer-control-fg, var(--_bk-image-viewer-fg));
      --bk-button-neutral-tint: var(--bk-image-viewer-control-hover, var(--bk-hover));
      --bk-button-height-lg: var(--_bk-image-viewer-control);
      --bk-button-radius: var(--_bk-image-viewer-control-radius);
      --bk-button-icon-size: var(--bk-icon-lg);
      backdrop-filter: var(--bk-glass); border-radius: var(--_bk-image-viewer-control-radius);
    }
    ::slotted([slot="actions"]) { border-radius: var(--_bk-image-viewer-control-radius); backdrop-filter: var(--bk-glass); }

    /* Counter at the start, the zoom tools in the middle, the actions (a close button) at the end. */
    .lead { display: contents; }
    .bar { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: var(--bk-space-2); padding: var(--_bk-image-viewer-pad); }
    .counter { justify-self: start; }
    .actions { display: flex; align-items: center; justify-self: end; gap: var(--bk-space-2); }
    .counter {
      padding-inline: var(--bk-space-2); font-size: var(--bk-type-body); font-variant-numeric: tabular-nums; white-space: nowrap;
      color: var(--bk-image-viewer-muted, var(--bk-on-media-muted));
    }
    /* The zoom tools are one bar: one glass background, the buttons in it have none of their own. The bar
       is as tall as a button outside it (the close button), so the toolbar stays one line. */
    .tools {
      --_bk-image-viewer-tools-pad: var(--bk-image-viewer-tools-padding, var(--bk-space-1));
      display: flex; align-items: center; gap: var(--bk-image-viewer-tools-gap, var(--bk-space-0)); padding: var(--_bk-image-viewer-tools-pad);
      border-radius: var(--_bk-image-viewer-control-radius); background: var(--_bk-image-viewer-control-bg); backdrop-filter: var(--bk-glass);
    }
    .tools .control {
      --bk-button-ghost-bg: transparent; --bk-button-height-lg: calc(var(--_bk-image-viewer-control) - 2 * var(--_bk-image-viewer-tools-pad));
      /* Concentric with the corner of the bar. */
      --bk-button-radius: max(0px, calc(var(--_bk-image-viewer-control-radius) - var(--_bk-image-viewer-tools-pad))); backdrop-filter: none;
    }
    .level {
      min-width: 5ch; text-align: center; font-size: var(--bk-type-small); font-variant-numeric: tabular-nums;
      color: var(--bk-image-viewer-muted, var(--bk-on-media-muted));
    }

    .main { position: relative; min-height: 0; }
    /* Without a height, the viewer is as high as the image at the width of the frame (the shape of the image, else of the thumbnail). */
    .sizer {
      visibility: hidden; pointer-events: none; aspect-ratio: var(--_bk-image-viewer-ratio, 4 / 3);
      margin-inline: calc(var(--_bk-image-viewer-control) + 2 * var(--_bk-image-viewer-pad)); max-block-size: 100%;
    }
    .stage { position: absolute; inset: 0; overflow: hidden; touch-action: none; user-select: none; -webkit-user-select: none; }
    .stage.steps { cursor: zoom-in; }
    .stage.zoomed { cursor: grab; }
    .stage.zoomed:active { cursor: grabbing; }
    .frame { position: absolute; inset: 0 calc(var(--_bk-image-viewer-control) + 2 * var(--_bk-image-viewer-pad)); transform-origin: 50% 50%; container-type: size; }
    .frame.animate { transition: transform var(--bk-duration) var(--bk-ease); }
    .frame img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; -webkit-user-drag: none; }
    .image { z-index: 1; opacity: 0; transition: opacity var(--bk-duration) var(--bk-ease); }
    .image.loaded { opacity: 1; }
    /* A broken image shows no alt text or broken-image mark; the error message says it. */
    .image.failed { visibility: hidden; }
    .image.pixelated { image-rendering: pixelated; }
    /* The placeholder shows only in the shape of the full image (cut to it), so nothing jumps when that arrives. */
    .placeholder { visibility: hidden; }
    .placeholder.shaped {
      visibility: inherit; margin: auto; object-fit: cover;
      width: min(100cqw, 100cqh * var(--_bk-image-viewer-ratio)); height: min(100cqh, 100cqw / var(--_bk-image-viewer-ratio));
    }
    .image.loaded ~ .placeholder { visibility: hidden; transition: visibility 0s var(--bk-duration); }
    /* The last image stays in view while the next one loads; the next one fades in over it. */
    .previous { z-index: 0; }
    .previous.gone { visibility: hidden; transition: visibility 0s var(--bk-duration); }
    .frame.swap .placeholder { visibility: hidden; }
    /* The LoadingController shows it only if loading takes longer than --bk-loading-delay. */
    .spinner {
      position: absolute; inset: 0; margin: auto; z-index: 2; width: fit-content; height: fit-content; display: flex;
      padding: var(--bk-space-2); border-radius: var(--bk-radius-full); background: var(--_bk-image-viewer-control-bg); color: var(--_bk-image-viewer-fg);
      animation: bk-image-viewer-appear var(--bk-duration) var(--bk-ease);
    }
    @keyframes bk-image-viewer-appear { from { opacity: 0; } }
    .error {
      position: absolute; inset: 0; margin: auto; z-index: 2; width: fit-content; height: fit-content;
      display: flex; align-items: center; gap: var(--bk-space-2); font-size: var(--bk-type-body);
    }
    /* A small closed cross: up above, left and right beside the centre, down below. The directions are physical,
       also right to left. Two glass bars draw the plus behind the arrows; the vertical bar leaves out the centre, so
       the glass is the same everywhere. Each bar has round ends. */
    .pan {
      position: absolute; z-index: 3; inset-block-end: var(--_bk-image-viewer-pad); inset-inline-end: var(--_bk-image-viewer-pad);
      display: grid; grid-template-areas: ". up ." "left . right" ". down ."; direction: ltr;
    }
    .pan[hidden] { display: none; }
    .pan::before, .pan::after {
      content: ""; z-index: -1; border-radius: var(--_bk-image-viewer-control-radius);
      background: var(--_bk-image-viewer-control-bg); backdrop-filter: var(--bk-glass);
    }
    .pan::before { grid-row: 2; grid-column: 1 / -1; }
    .pan::after {
      grid-row: 1 / -1; grid-column: 2;
      mask: linear-gradient(currentColor 0 0) top / 100% calc(100% / 3) no-repeat, linear-gradient(currentColor 0 0) bottom / 100% calc(100% / 3) no-repeat;
    }
    .pan .up { grid-area: up; }
    .pan .left { grid-area: left; }
    .pan .right { grid-area: right; }
    .pan .down { grid-area: down; }
    .pan .control {
      position: relative; backdrop-filter: none; --bk-button-ghost-bg: transparent;
      --bk-button-height-sm: var(--bk-image-viewer-pan-size, var(--bk-target-floor)); --bk-button-icon-size: var(--bk-icon-sm);
      --bk-button-radius: var(--_bk-image-viewer-control-radius);
    }
    /* On a coarse pointer the hit area grows to --bk-target-min; the visible arrow stays small. */
    .pan .control::before { content: ""; position: absolute; inset: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    .nav { position: absolute; top: 50%; translate: 0 -50%; z-index: 3; }
    .prev { left: var(--_bk-image-viewer-pad); }
    .next { right: var(--_bk-image-viewer-pad); }

    .foot { display: grid; justify-items: center; gap: var(--bk-space-3); padding: var(--_bk-image-viewer-pad); min-width: 0; }
    /* Immersive: the image uses the whole area, and the controls float over it. Only the controls take the pointer. */
    :host([immersive]) .viewer { grid-template-rows: minmax(0, 1fr); }
    :host([immersive]) .frame { inset: 0; }
    :host([immersive]) .foot { position: absolute; z-index: 4; inset-block-end: 0; inset-inline: 0; pointer-events: none; }
    :host([immersive]) .foot > * { pointer-events: auto; }
    /* The cross is at the end of the bottom area, out of the way of the image. */
    :host([immersive]) .foot .pan { position: static; justify-self: end; }
    :host([immersive]) .caption {
      padding: var(--bk-space-1-5) var(--bk-space-3); border-radius: var(--_bk-image-viewer-control-radius);
      background: var(--_bk-image-viewer-control-bg); backdrop-filter: var(--bk-glass);
    }
    :host([immersive]) .filmstrip {
      border-radius: var(--_bk-image-viewer-control-radius); background: var(--_bk-image-viewer-control-bg); backdrop-filter: var(--bk-glass);
      /* The corners of the thumbnails are concentric with the corners of the strip. */
      --_bk-image-viewer-thumb-radius: max(0px, calc(var(--_bk-image-viewer-control-radius) - var(--_bk-image-viewer-strip-pad)));
    }
    :host([immersive]:state(details)) .viewer { display: grid; grid-template: minmax(0, 1fr) fit-content(var(--bk-image-viewer-details-height, 40%)) / minmax(0, 1fr); }
    :host([immersive]:state(details)) :is(.bar, .main, .foot) { grid-area: 1 / 1; }
    :host([immersive]:state(details)) :is(.bar, .foot) { position: relative; inset: auto; }
    :host([immersive]:state(details)) .bar { align-self: start; }
    :host([immersive]:state(details)) .foot { align-self: end; }
    :host([immersive]:state(details)) .panel { grid-row: 2; max-block-size: none; }
    /* Beside the picture. The toolbar runs over both columns: its actions (the close button of the lightbox) are in the
       corner of the whole viewer, over the details. The details start under them. */
    @container (min-width: 641px) {
      :host(:state(details):not([shaped])) .viewer {
        display: grid; grid-template: auto minmax(0, 1fr) auto / minmax(0, 1fr) min(var(--bk-image-viewer-details-width, var(--bk-width-panel)), 50%);
      }
      :host(:state(details):not([shaped])) .bar { grid-area: 1 / 1 / 2 / -1; grid-template-columns: subgrid; column-gap: 0; }
      :host(:state(details):not([shaped])) .lead {
        display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: var(--bk-space-2);
        padding-inline-end: var(--_bk-image-viewer-pad); container-type: inline-size;
      }
      :host(:state(details):not([shaped])) .actions { grid-column: 2; z-index: 1; }
      :host(:state(details):not([shaped])) .main { grid-area: 2 / 1; }
      :host(:state(details):not([shaped])) .foot { grid-area: 3 / 1; }
      :host([immersive]:state(details):not([shaped])) .main { grid-area: 1 / 1 / -1 / 2; }
      :host(:state(details):not([shaped])) .panel {
        grid-area: 1 / 2 / -1 / 3; grid-template-rows: subgrid; max-block-size: none;
        border-block-start: 0; border-inline-start: var(--bk-border-width) solid var(--bk-line);
      }
      /* The picture gives the height of a viewer without one; long details do not. */
      :host(:not([shaped])) .details { contain: size; grid-row: 1 / -1; }
      :host(:not([shaped])) .corner { grid-row: 2 / -1; }
      :host(:not([shaped])) .details.corner { padding-block-start: var(--bk-space-1); }
    }
    .caption {
      margin: 0; max-width: var(--bk-measure-prose); text-align: center; line-height: var(--bk-line-height-body);
      font-size: var(--bk-image-viewer-caption-size, var(--bk-type-body));
      color: var(--bk-image-viewer-caption-color, var(--_bk-image-viewer-fg));
    }
    /* The space between two pictures and the space at the edge of the strip are the same: the edge gets the
       transparent border of one thumbnail on top of the gap. */
    .filmstrip {
      --_bk-image-viewer-thumb-border: 2px;
      --_bk-image-viewer-strip-gap: var(--bk-image-viewer-filmstrip-gap, var(--bk-space-1));
      --_bk-image-viewer-strip-pad: calc(var(--_bk-image-viewer-strip-gap) + var(--_bk-image-viewer-thumb-border));
      display: flex; gap: var(--_bk-image-viewer-strip-gap); max-width: 100%; overflow-x: auto;
      padding: var(--_bk-image-viewer-strip-pad); scrollbar-width: thin;
    }
    .thumb {
      --_bk-image-viewer-size: var(--bk-image-viewer-filmstrip-size, 56px);
      flex: none; width: var(--_bk-image-viewer-size); height: var(--_bk-image-viewer-size); padding: 0; overflow: hidden; cursor: pointer;
      border: var(--_bk-image-viewer-thumb-border) solid transparent;
      border-radius: var(--bk-image-viewer-filmstrip-radius, var(--_bk-image-viewer-thumb-radius, var(--bk-radius-sm)));
      /* The loading background stays inside the border: the picture has no light frame around it. */
      background: var(--bk-image-viewer-thumb-bg, var(--bk-surface-2)) padding-box; opacity: 0.6;
      -webkit-tap-highlight-color: transparent;
      transition: opacity var(--bk-duration-fast) var(--bk-ease), border-color var(--bk-duration-fast) var(--bk-ease);
    }
    @media (hover: hover) { .thumb:hover { opacity: 0.9; } }
    .thumb:active { opacity: 1; }
    .thumb[aria-current="true"] { opacity: 1; border-color: var(--bk-image-viewer-filmstrip-active, var(--bk-accent-solid)); }
    .thumb:focus { outline: none; }
    /* The filmstrip scrolls, so the ring sits inside the thumbnail. */
    .thumb:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); opacity: 1; }
    .thumb img { display: block; width: 100%; height: 100%; object-fit: cover; }

    @media (max-width: 640px) {
      .frame { inset: 0; }
      .sizer { margin-inline: 0; }
    }
    @media (max-width: 480px) {
      .level, .fit, .actual { display: none; }
      /* The counter, the zoom tools and a few actions fit in one line. */
      .bar, .actions { gap: var(--bk-space-1); }
      .counter { padding-inline: var(--bk-space-1); }
    }
    /* A shaped box can be narrow on a wide screen: its own width counts. */
    @container (max-width: 480px) {
      :host(:is([shaped], :state(details))) :is(.level, .fit, .actual) { display: none; }
    }
    @media (prefers-reduced-motion: reduce) { .frame.animate, .image, .previous.gone { transition: none; } .spinner { animation: none; } }
    @media (forced-colors: active) {
      .viewer { background: Canvas; color: CanvasText; }
      .panel { background: Canvas; color: CanvasText; border-color: CanvasText; }
      .spinner { background: Canvas; }
      .thumb { opacity: 1; border-color: CanvasText; }
      .thumb[aria-current="true"] { border-color: Highlight; outline: 2px solid Highlight; }
    }
  `];

  private get frame() { return this.renderRoot?.querySelector<HTMLElement>(".frame") ?? null; }
  private get image() { return this.renderRoot?.querySelector<HTMLImageElement>(".image") ?? null; }

  /** Focuses the viewer region, so its keys work. */
  focus(options?: FocusOptions) {
    const v = this.renderRoot?.querySelector<HTMLElement>(".viewer");
    if (v) v.focus(options);
    // Not rendered yet (for example autofocused by a dialog in the same update): focus once it is.
    else void this.updateComplete.then(() => this.renderRoot.querySelector<HTMLElement>(".viewer")?.focus(options));
  }

  /** Moves to the previous image. It wraps around with `loop`, else it stops at the first image. */
  previous() { this.go(this.index - 1); }

  /** Moves to the next image. It wraps around with `loop`, else it stops at the last image. */
  next() { this.go(this.index + 1); }

  /** Returns to the fitted size. It fires no `viewchange`. */
  resetZoom() { this.silently(() => this.zoomFit()); }

  /**
   * The zoom and the visible part of the image (`ImageViewerView`). Set it to show the same part as another
   * viewer, for example in `viewchange` of that viewer. Setting it fires no `viewchange`. A view that you set
   * before the image has its shape applies again when the shape is known.
   */
  get view(): ImageViewerView {
    const { zoom, x, y } = this.pz.get();
    const { kx, ky } = this.pictureScale();
    return { zoom, x: 0.5 + (x - 0.5) * kx, y: 0.5 + (y - 0.5) * ky };
  }

  set view(v: Partial<ImageViewerView>) {
    this.pendingView = { ...this.view, ...v };
    this.applyPendingView();
  }

  /** The width of the shown image in image pixels, as `naturalWidth` of an `<img>`. It is 0 while unknown. */
  get naturalWidth() { return this.failed ? 0 : this.image?.naturalWidth ?? 0; }

  /** The height of the shown image in image pixels, as `naturalHeight` of an `<img>`. It is 0 while unknown. */
  get naturalHeight() { return this.failed ? 0 : this.image?.naturalHeight ?? 0; }

  /** Shows the image at its actual size: one image pixel per screen pixel. It fires no `viewchange`. */
  actualSize() { this.silently(() => this.zoomActual()); }

  private zoomFit() {
    this.pz.set({ zoom: 1, x: 0.5, y: 0.5 });
    this.apply(true);
  }

  private zoomActual() {
    if (!this.box.w) this.measure();
    this.zoomTo(this.actualScale);
  }

  /** The image shown now. */
  get current(): ImageViewerItem | undefined {
    return this.items[this.index];
  }

  /** The scale (relative to the fitted size) at which one image pixel is one screen pixel. */
  private get actualScale() {
    return this.natural.w && this.fit.w ? this.natural.w / this.fit.w : 1;
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.resizer.disconnect();
    this.observed = null;
    this.pointers.clear();
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    cancelAnimationFrame(this.sizeWatch);
    this.sizeWatch = 0;
  }

  protected willUpdate(changed: PropertyValues<this>) {
    const n = this.items.length;
    this.index = clamp(Math.trunc(this.index) || 0, 0, Math.max(0, n - 1));
    // A previous or next button that goes off at the end loses the focus: the region gets it first.
    const active = this.hasUpdated && this.renderRoot instanceof ShadowRoot ? this.renderRoot.activeElement : null;
    if (active && ((active.matches(".prev") && !this.canStep(-1)) || (active.matches(".next") && !this.canStep(1)))) this.focus();
    if (changed.has("index") || changed.has("items")) {
      const item = this.items[this.index];
      const shot: Shot | null = item ? { key: `${this.index}|${item.full || item.src}`, src: item.full || item.src, thumb: item.src, alt: item.alt } : null;
      // The last image stays in view while the next one loads. A failed image leaves nothing to keep. While the last
      // image itself still loads, the one before it is still in view.
      if (!shot) this.previousShot = null;
      else if (this.shot && this.shot.key !== shot.key) {
        if (this.failed) this.previousShot = null;
        else if (!this.loading) this.previousShot = this.shot;
      }
      // Back to the image that is still in view: it is the shown image again.
      if (this.previousShot?.key === shot?.key) this.previousShot = null;
      this.newPicture = this.shot?.key !== shot?.key;
      this.shot = shot;
      this.loading = n > 0;
      this.failed = false;
      this.swipeX = 0;
      this.silently(() => this.pz.set({ zoom: 1, x: 0.5, y: 0.5 }));
      this.zoomed = false;
      this.natural = { w: 0, h: 0 };
      this.ratio = item?.width && item.height ? item.width / item.height : 0;
      this.naturalSize = item?.width && item.height ? item.width : 0;
      this.thumbRatio = 0;
      // An image in the cache of the browser is complete at once: set the state now, not after the update.
      if (item && !isServer) {
        const probe = new Image();
        probe.src = item.full || item.src;
        if (probe.complete && probe.naturalWidth && probe.naturalHeight) {
          this.loading = false;
          this.ratio = probe.naturalWidth / probe.naturalHeight;
          this.naturalSize = probe.naturalWidth;
        }
      }
    }
    this.loader.set(this.loading);
    this.slots.has("details") ? this.internals.states.add("details") : this.internals.states.delete("details");
    // The host reads the shape for its width (`shaped`); the parts inside inherit it.
    setHostVars(this, {
      "--_bk-image-viewer-ratio": String(this.ratio || this.thumbRatio || ""),
      "--_bk-image-viewer-natural": this.naturalSize && this.ratio ? `${this.naturalSize}px` : "",
    });
  }

  protected updated(changed: PropertyValues<this>) {
    const frame = this.frame;
    if (frame !== this.observed) {
      this.resizer.disconnect();
      if (frame) this.resizer.observe(frame);
      this.observed = frame;
    }
    if (changed.has("immersive")) this.dialogKeys.bind();
    if (changed.has("index") || changed.has("items")) {
      // A cached image can be complete before its load listener runs. willUpdate set the state already;
      // if it did not, the state changes after this update (a change in `updated()` schedules a second update).
      const img = this.image;
      if (img?.complete && img.naturalWidth) {
        if (this.loading || !this.ratio) queueMicrotask(() => this.onImageLoad());
        else this.place.request();
      }
      this.apply(false);
      if (!this.ratio) this.watchSize();
      this.preloadNeighbours();
      revealSoon(this, () => this.renderRoot.querySelector('.thumb[aria-current="true"]'));
      if (this.newPicture) {
        this.newPicture = false;
        readSoon(() => {
          const details = this.renderRoot.querySelector(".details"), at = details?.scrollTop;
          return () => { if (at) details!.scrollTo({ top: 0, behavior: "instant" }); };
        });
      }
      this.applyPendingView(); // structure-ok: only a view that the app set before the image was there
    }
  }

  /** Runs `fn` without a `viewchange`: a change that the app or the viewer makes, not the user. */
  private silently(fn: () => void) {
    const was = this.quiet;
    this.quiet = true;
    try { fn(); } finally { this.quiet = was; }
  }

  private onViewChange() {
    if (this.quiet) return;
    // The user changed the view: an older view of the app does not apply again.
    this.pendingView = null;
    this.viewChanged = true;
  }

  /** The factors from fractions of the frame to fractions of the fitted image. */
  private pictureScale() {
    return { kx: this.fit.w ? this.box.w / this.fit.w : 1, ky: this.fit.h ? this.box.h / this.fit.h : 1 };
  }

  private applyPendingView() {
    const v = this.pendingView;
    if (!v || !this.hasUpdated || this.isUpdatePending || !this.frame) return;
    this.measure();
    const { kx, ky } = this.pictureScale();
    this.silently(() => this.pz.set({ zoom: v.zoom, x: 0.5 + (v.x - 0.5) / kx, y: 0.5 + (v.y - 0.5) / ky }));
    this.apply(false);
    // The shape of the image is known: the view is final.
    if (this.ratio) this.pendingView = null;
  }

  /**
   * Reads the size of the full image as soon as the browser knows it (from the file header, long
   * before the whole image has loaded), so the placeholder can use its shape.
   */
  private watchSize() {
    cancelAnimationFrame(this.sizeWatch);
    const check = () => {
      this.sizeWatch = 0;
      const img = this.image;
      if (!img || this.failed || this.ratio) return;
      if (img.naturalWidth && img.naturalHeight) {
        this.ratio = img.naturalWidth / img.naturalHeight;
        this.naturalSize = img.naturalWidth;
        this.measure();
        this.apply(false);
        this.applyPendingView();
        return;
      }
      this.sizeWatch = requestAnimationFrame(check);
    };
    this.sizeWatch = requestAnimationFrame(check);
  }

  private preloadNeighbours() {
    const n = this.items.length;
    if (n < 2) return;
    for (const i of [this.index + 1, this.index - 1]) {
      if (!this.loop && (i < 0 || i >= n)) continue;
      const it = this.items[(i + n) % n];
      const url = it.full || it.src;
      if (this.preloaded.has(url)) continue;
      this.preloaded.add(url);
      const img = new Image();
      img.decoding = "async";
      img.src = url;
    }
  }

  // ---- navigation ----

  /** Moves to image `i`. It wraps around with `loop`, else it stops at the ends. Returns false when the image stays. */
  private go(i: number) {
    const n = this.items.length;
    if (n < 2) return false;
    const next = this.loop ? ((i % n) + n) % n : clamp(i, 0, n - 1);
    if (next === this.index) return false;
    this.index = next;
    emitDetail<ImageViewerChangeDetail>(this, "change", { index: next });
    return true;
  }

  /**
   * Where a step in direction `dir` goes: `own` to an item of the viewer, `app` to the list of the app (`pageable`),
   * false when there is nothing in that direction.
   */
  private canStep(dir: -1 | 1): "own" | "app" | false {
    const n = this.items.length;
    if (n > 1 && (this.loop || (dir < 0 ? this.index > 0 : this.index < n - 1))) return "own";
    if (this.pageable && !(dir < 0 ? this.first : this.last)) return "app";
    return false;
  }

  /** The previous (-1) or next (1) picture: an item of the viewer, else a `page` event for the list of the app. */
  private step(dir: -1 | 1) {
    const to = this.canStep(dir);
    if (to === "own") this.go(this.index + dir);
    else if (to === "app") emitDetail<ImageViewerPageDetail>(this, "page", { direction: dir < 0 ? "previous" : "next" }, true);
    return to;
  }

  /** How far a key or a pan button moves the image, in px. */
  private get panStep() {
    return Math.max(40, this.box.w * 0.1);
  }

  private onKey(e: KeyboardEvent) {
    // The keys in the details stay with the details.
    if (e.composedPath().some((n) => n instanceof Element && n.classList.contains("panel") && n.getRootNode() === this.renderRoot)) return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const pan = this.panStep;
    const keys: Record<string, () => void> = this.zoomed
      ? {
        ArrowLeft: () => this.panBy(pan, 0), ArrowRight: () => this.panBy(-pan, 0),
        ArrowUp: () => this.panBy(0, pan), ArrowDown: () => this.panBy(0, -pan),
      }
      : { ArrowLeft: () => this.step(-1), ArrowRight: () => this.step(1) };
    Object.assign(keys, {
      Home: () => this.go(0),
      End: () => this.go(this.items.length - 1),
    });
    // A zoom key that changes nothing (0 at the fitted size, Minus at the minimum, Plus at the maximum) stays with the page.
    const zoom: Record<string, () => void> = {
      "+": () => this.zoomTo(this.pz.zoom * ZOOM_STEP),
      "=": () => this.zoomTo(this.pz.zoom * ZOOM_STEP),
      "-": () => this.zoomTo(this.pz.zoom / ZOOM_STEP),
      "0": () => this.zoomFit(),
      "1": () => this.zoomActual(),
    };
    if (zoom[e.key]) {
      const was = this.pz.get();
      zoom[e.key]();
      const now = this.pz.get();
      if (now.zoom !== was.zoom || now.x !== was.x || now.y !== was.y) e.preventDefault();
      return;
    }
    const act = keys[e.key];
    if (!act) return;
    e.preventDefault();
    act();
  }

  // ---- zoom and pan ----

  private measure() {
    const f = this.frame;
    if (!f) return;
    // The untransformed box: the stage around the frame never moves, and the frame keeps the same space on both sides.
    // The transform of the frame can be from an older view (it changes in the next frame), so the viewer does not read it.
    const r = (f.parentElement ?? f).getBoundingClientRect();
    const inset = parseFloat(getComputedStyle(f).left) || 0;
    const w = Math.max(0, r.width - 2 * inset), h = r.height;
    this.box = { x: r.left + r.width / 2, y: r.top + r.height / 2, w, h };
    const img = this.image;
    if (img?.naturalWidth && img.naturalHeight) {
      const k = Math.min(w / img.naturalWidth, h / img.naturalHeight);
      this.fit = { w: img.naturalWidth * k, h: img.naturalHeight * k };
      this.natural = { w: img.naturalWidth, h: img.naturalHeight };
    } else if (this.ratio) {
      // Only the shape is known yet (width and height of the item): fit that.
      this.fit = this.ratio > w / h ? { w, h: w / this.ratio } : { w: h * this.ratio, h };
      this.natural = { w: 0, h: 0 };
    } else {
      this.fit = { w, h };
      this.natural = { w: 0, h: 0 };
    }
  }

  /** The shift of the frame (transform origin in its centre) that moves the centre of the view to the middle. */
  private offset(w = this.box.w, h = this.box.h) {
    const { zoom, x, y } = this.pz.get();
    return { tx: (0.5 - x) * w * zoom, ty: (0.5 - y) * h * zoom };
  }

  /** Writes the transform once per frame. */
  private apply(animate: boolean) {
    this.smooth = animate;
    const zoomed = this.pz.zoom > 1.001;
    if (zoomed !== this.zoomed) this.zoomed = zoomed;
    if (this.raf) return;
    this.raf = requestAnimationFrame(() => {
      this.raf = 0;
      const f = this.frame;
      if (!f) return;
      f.classList.toggle("animate", this.smooth);
      const { tx, ty } = this.offset();
      f.style.transform = `translate3d(${tx + this.swipeX}px, ${ty}px, 0) scale(${this.pz.zoom})`;
      // Screen pixels per image pixel: the zoom level, and whether the viewer draws pixels sharp.
      const ratio = this.natural.w ? this.pz.zoom / this.actualScale : 0;
      this.image?.classList.toggle("pixelated", ratio >= PIXELATED_FROM);
      const level = this.renderRoot.querySelector(".level");
      if (level) level.textContent = ratio ? this.formatPercent(ratio) : "";
      if (this.viewChanged) {
        this.viewChanged = false;
        emitDetail<ImageViewerView>(this, "viewchange", this.view);
      }
    });
  }

  private formatPercent(ratio: number) {
    const locale = this.i18n.locale;
    if (this.percent?.resolvedOptions().locale !== locale) {
      this.percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 });
    }
    return this.percent.format(ratio);
  }

  /** Keeps the image in view after a change of the size of the frame or the image. */
  private clampPan() {
    this.silently(() => this.pz.set({}));
  }

  /** Zooms to `s`. The image point under (cx, cy) stays in place. The default point is the centre. */
  private zoomTo(s: number, cx = this.box.x, cy = this.box.y, animate = true) {
    if (!this.box.w) this.measure();
    this.pz.zoomAt(s, 0.5 + (cx - this.box.x) / this.box.w, 0.5 + (cy - this.box.y) / this.box.h);
    this.apply(animate);
  }

  /** Moves the image by (dx, dy) screen pixels. */
  private panBy(dx: number, dy: number) {
    if (!this.box.w) this.measure();
    const { zoom, x, y } = this.pz.get();
    this.pz.set({ x: x - dx / (this.box.w * zoom), y: y - dy / (this.box.h * zoom) });
    this.apply(true);
  }

  private onWheel(e: WheelEvent) {
    // In a page, the plain wheel scrolls the page while the image is fitted. Ctrl + wheel (and a pinch on a trackpad) zooms.
    if (!this.immersive && !this.zoomed && !e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const delta = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY; // lines → pixels; pinch on trackpads arrives as ctrl+wheel
    this.zoomTo(this.pz.zoom * Math.exp(-delta * (e.ctrlKey ? 0.01 : 0.002)), e.clientX, e.clientY, false);
  }

  private onPointerDown(e: PointerEvent) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    capture(e);
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.pointers.size === 1) {
      this.measure();
      const { x, y } = this.pz.get();
      this.drag = { x: e.clientX, y: e.clientY, vx: x, vy: y, moved: false };
    } else if (this.pointers.size === 2) {
      const [a, b] = [...this.pointers.values()];
      this.pinch = { dist: Math.hypot(a.x - b.x, a.y - b.y) || 1, zoom: this.pz.zoom, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      this.swipeX = 0;
      this.drag.moved = true;
    }
  }

  private onPointerMove(e: PointerEvent) {
    const p = this.pointers.get(e.pointerId);
    if (!p) return;
    p.x = e.clientX;
    p.y = e.clientY;
    if (this.pointers.size === 2) {
      const [a, b] = [...this.pointers.values()];
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      // The image follows the middle of the two fingers, then zooms around it.
      const { zoom, x, y } = this.pz.get();
      this.pz.set({ x: x - (mx - this.pinch.x) / (this.box.w * zoom), y: y - (my - this.pinch.y) / (this.box.h * zoom) });
      this.pinch.x = mx;
      this.pinch.y = my;
      this.zoomTo(this.pinch.zoom * (Math.hypot(a.x - b.x, a.y - b.y) / this.pinch.dist), mx, my, false);
      return;
    }
    if (this.pointers.size !== 1) return;
    const dx = e.clientX - this.drag.x, dy = e.clientY - this.drag.y;
    if (!this.drag.moved && Math.hypot(dx, dy) < TAP_SLOP) return;
    this.drag.moved = true;
    if (this.zoomed) {
      const z = this.pz.zoom;
      this.pz.set({ x: this.drag.vx - dx / (this.box.w * z), y: this.drag.vy - dy / (this.box.h * z) });
    } else if (this.items.length > 1 || this.pageable) {
      this.swipeX = dx;
    }
    this.apply(false);
  }

  private onPointerUp(e: PointerEvent) {
    if (!this.pointers.delete(e.pointerId)) return;
    if (this.pointers.size === 1) {
      // Pinch ended: keep panning with the remaining finger.
      const [r] = [...this.pointers.values()];
      const { x, y } = this.pz.get();
      this.drag = { x: r.x, y: r.y, vx: x, vy: y, moved: true };
      return;
    }
    if (this.pointers.size) return;
    const dx = this.swipeX;
    if (dx) {
      this.swipeX = 0;
      // At an end without `loop`, the image springs back. It also springs back when the app pages: the image stays
      // until the app sets the other picture.
      if (e.type === "pointercancel" || Math.abs(dx) <= SWIPE_DISTANCE || this.step(dx < 0 ? 1 : -1) !== "own") this.apply(true);
      return;
    }
    if (!this.drag.moved && e.type === "pointerup") this.onTap(e);
  }

  /**
   * A double tap or double click toggles the zoom. A single tap beside the image closes the viewer.
   * In an `immersive` viewer a click (mouse or pen) steps the zoom: 2×, 4×, then the fitted size.
   */
  private onTap(e: PointerEvent) {
    const outside = Math.abs(e.clientX - this.box.x) > this.fit.w / 2 || Math.abs(e.clientY - this.box.y) > this.fit.h / 2;
    if (this.immersive && e.pointerType !== "touch") {
      if (!this.zoomed && outside) {
        emit(this, "dismiss");
        return;
      }
      const step = nextClickZoom(this.pz.zoom);
      if (step) this.zoomTo(step, e.clientX, e.clientY);
      else this.zoomFit();
      return;
    }
    const now = e.timeStamp;
    const last = this.lastTap;
    if (now - last.t < DOUBLE_TAP_MS && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 30) {
      this.lastTap = { t: 0, x: 0, y: 0 };
      if (this.zoomed) this.zoomFit();
      else this.zoomTo(DOUBLE_TAP_ZOOM, e.clientX, e.clientY);
      return;
    }
    this.lastTap = { t: now, x: e.clientX, y: e.clientY };
    if (!this.zoomed && outside) emit(this, "dismiss");
  }

  private onImageLoad(e?: Event) {
    if (e && e.target !== this.image) return; // a previous image finishing late
    this.loading = false;
    const img = this.image;
    if (img?.naturalWidth && img.naturalHeight) {
      this.ratio = img.naturalWidth / img.naturalHeight;
      this.naturalSize = img.naturalWidth;
    }
    this.place.request();
  }

  /** Reads the frame before the next paint, together with the other components, and then fits the image. */
  private place = new LayoutController(this, () => {
    this.measure();
    return () => this.placeImage();
  });

  /** Fits the loaded image into the frame. It does not change reactive state. */
  private placeImage() {
    const src = this.image?.getAttribute("src") ?? "";
    this.preloaded.add(src);
    this.apply(false);
    this.applyPendingView();
    // `load` once for each image that shows, also when the browser had it in its cache.
    const key = `${this.index}|${src}`;
    if (key !== this.loadedKey) {
      this.loadedKey = key;
      this.dispatchEvent(new Event("load"));
    }
  }

  /** The thumbnail gives the height of the viewer until the shape of the full image is known. */
  private onThumbLoad(e: Event) {
    const img = e.target as HTMLImageElement;
    if (img.naturalWidth && img.naturalHeight) this.thumbRatio = img.naturalWidth / img.naturalHeight;
  }

  private onImageError(e: Event) {
    if (e.target !== this.image) return;
    this.loading = false;
    this.failed = true;
  }

  /** The place in the counter: among the own items, else `position` of `total` of the list of the app. Null for none. */
  private counter(n: number) {
    if (n > 1) return { index: this.index + 1, total: n };
    const total = Math.trunc(Number(this.total)) || 0;
    const index = Math.trunc(Number(this.position)) || 0;
    return index >= 1 && total >= index ? { index, total } : null;
  }

  render() {
    const item = this.items[this.index];
    return item ? this.renderViewer(item) : html`<div class="empty" part="base"></div>`;
  }

  private renderViewer(item: ImageViewerItem) {
    const n = this.items.length;
    const many = n > 1;
    const strip = this.filmstrip && many;
    const shot = this.shot ?? { key: `${this.index}|${item.full || item.src}`, src: item.full || item.src, thumb: item.src, alt: item.alt };
    const shots = this.previousShot ? [this.previousShot, shot] : [shot];
    const swap = !!this.previousShot && this.loading;
    const count = this.counter(n);
    // The actions are in the corner over the details: the details start under them.
    const corner = this.slots.has("actions") ? "corner" : "";
    // The pan buttons: over the bottom of the image, or in an immersive viewer above the caption, with the other floating controls.
    const pan = html`<span class="pan" part="pan" role="group" aria-label=${this.panLabel || this.i18n.t("panGroup")} ?hidden=${!this.zoomed}>
          <bk-button variant="ghost" class="control up" size="sm" icon="chevron-up" label=${this.i18n.t("panUp")} @click=${() => this.panBy(0, this.panStep)}></bk-button>
          <bk-button variant="ghost" class="control left" size="sm" icon="chevron-left" label=${this.i18n.t("panLeft")} @click=${() => this.panBy(this.panStep, 0)}></bk-button>
          <bk-button variant="ghost" class="control right" size="sm" icon="chevron-right" label=${this.i18n.t("panRight")} @click=${() => this.panBy(-this.panStep, 0)}></bk-button>
          <bk-button variant="ghost" class="control down" size="sm" icon="chevron-down" label=${this.i18n.t("panDown")} @click=${() => this.panBy(0, -this.panStep)}></bk-button>
        </span>`;
    return html`<div class="viewer" part="base" role="region" tabindex="0"
        aria-label=${this.label || this.i18n.t("imageViewer")} @keydown=${this.onKey}>
      <div class="bar" part="toolbar"><div class="lead">
        <span class="counter" part="counter" aria-live="polite" aria-atomic="true">${count ? html`<span aria-hidden="true">${count.index} / ${count.total}</span><span class="sr-only">${this.i18n.t("imageCounter", count)}</span>` : nothing}</span>
        <span class="tools">
          <bk-button variant="ghost" class="control" size="lg" label=${this.zoomOutLabel || this.i18n.t("zoomOut")} icon="zoom-out" @click=${() => this.zoomTo(this.pz.zoom / ZOOM_STEP)}></bk-button>
          <output class="level" part="zoom-level" aria-live="off" aria-label=${this.i18n.t("zoomLevel")}></output>
          <bk-button variant="ghost" class="control" size="lg" label=${this.zoomInLabel || this.i18n.t("zoomIn")} icon="zoom-in" @click=${() => this.zoomTo(this.pz.zoom * ZOOM_STEP)}></bk-button>
          <bk-button variant="ghost" class="control fit" size="lg" label=${this.fitLabel || this.i18n.t("zoomFit")} icon="fit-screen" @click=${() => this.zoomFit()}></bk-button>
          <bk-button variant="ghost" class="control actual" size="lg" label=${this.actualSizeLabel || this.i18n.t("zoomActual")} icon="actual-size" @click=${() => this.zoomActual()}></bk-button>
        </span></div>
        <span class="actions"><slot name="actions"></slot></span>
      </div>
      <div class="main">
        <div class="sizer" aria-hidden="true"></div>
        <div class="stage ${this.zoomed ? "zoomed" : ""} ${this.immersive ? "steps" : ""}" part="stage" @wheel=${this.onWheel}
          @pointerdown=${this.onPointerDown} @pointermove=${this.onPointerMove}
          @pointerup=${this.onPointerUp} @pointercancel=${this.onPointerUp}>
          <div class="frame ${swap ? "swap" : ""}">${repeat(shots, (s) => s.key, (s) => {
            // One template for both roles: the shown image becomes the last image in place, without a new load.
            const shown = s === shot;
            const classes = shown ? `image ${this.loading ? "" : "loaded"} ${this.failed ? "failed" : ""}` : `previous ${swap ? "" : "gone"}`;
            return html`<img class=${classes}
              part=${ifDefined(shown ? "image" : undefined)} src=${s.src} alt=${shown ? s.alt : ""} aria-hidden=${ifDefined(shown ? undefined : "true")}
              decoding="async" draggable="false" @load=${this.onImageLoad} @error=${this.onImageError}>${shown && s.src !== s.thumb ? html`<img
              class="placeholder ${this.ratio ? "shaped" : ""}" src=${s.thumb} alt="" aria-hidden="true" decoding="async" draggable="false" @load=${this.onThumbLoad}>` : nothing}`;
          })}</div>
          ${this.loader.visible ? html`<span class="spinner"><bk-spinner size="lg"></bk-spinner></span>` : nothing}
          ${this.failed ? html`<p class="error" role="alert"><bk-icon name="error" size="md"></bk-icon>${this.errorLabel || this.i18n.t("imageError")}</p>` : nothing}
        </div>
        ${this.immersive ? nothing : pan}
        ${many || this.pageable ? html`
          <bk-button variant="ghost" class="control nav prev" part="nav" size="lg" icon="chevron-left" label=${this.prevLabel || this.i18n.t("previousImage")} ?disabled=${!this.canStep(-1)} @click=${() => this.step(-1)}></bk-button>
          <bk-button variant="ghost" class="control nav next" part="nav" size="lg" icon="chevron-right" label=${this.nextLabel || this.i18n.t("nextImage")} ?disabled=${!this.canStep(1)} @click=${() => this.step(1)}></bk-button>` : nothing}
      </div>
      <div class="foot" ?hidden=${!item.caption && !strip && !(this.immersive && this.zoomed)}>
        ${this.immersive ? pan : nothing}
        ${item.caption ? html`<p class="caption" part="caption">${item.caption}</p>` : nothing}
        ${strip ? html`<div class="filmstrip" part="filmstrip">
          ${this.items.map((it, i) => html`<button type="button" class="thumb" part="thumb" aria-label=${it.alt || this.i18n.t("imageCounter", { index: i + 1, total: n })}
            aria-current=${i === this.index ? "true" : "false"} @click=${() => this.go(i)}>
            <img src=${it.src} alt="" loading="lazy" decoding="async" draggable="false">
          </button>`)}
        </div>` : nothing}
      </div>
      <div class="panel bk-edges" ?hidden=${!this.slots.has("details")}>
        <div class="details bk-edges-viewport ${corner}" part="details" role="group" tabindex="0"
          aria-label=${this.detailsLabel || this.i18n.t("details")}><slot name="details"></slot></div>${scrollEdges("block")}
      </div>
    </div>`;
  }
}

define("bk-image-viewer", BkImageViewer);

declare global {
  interface HTMLElementTagNameMap { "bk-image-viewer": BkImageViewer; }
}
