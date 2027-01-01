import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { styleMap } from "../internal/style-map.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { emit, emitDetail } from "../internal/events.js";
import { PanZoom, capture, type PanZoomView } from "../internal/pan-zoom.js";
import { DialogKeys, usesKeys } from "../internal/immersive.js";
import { base, srOnly } from "../internal/styles.js";
import { SlotController } from "../internal/slots.js";
import { setHostVars } from "../internal/host-vars.js";
import "./bk-icon.js";
import "./bk-segmented.js";
import "./bk-segmented-item.js";
import "./bk-button.js";
import "./bk-zoom.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "../icons/set/compare.js";
import "../icons/set/fit-screen.js";
import "../icons/set/group.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-image-compare.js";
import "#bk/i18n/parts/de/components/bk-image-compare.js";
// end of texts

/** How the component shows the two pictures. */
export type ImageCompareVariant = "slider" | "side" | "stacked" | "toggle";
/** One of the two pictures. */
export type ImageCompareSide = "before" | "after";
/** The zoom (1 to 8) and the point of the pictures in the centre, as fractions of their width and height. */
export type ImageCompareView = PanZoomView;
/** Detail of the `load` event: the side of the picture and its natural size in image pixels. */
export interface ImageCompareLoadDetail {
  side: ImageCompareSide;
  naturalWidth: number;
  naturalHeight: number;
}

const STEP = 2;
const PAGE = 10;
const MAX_ZOOM = 8;
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/**
 * Two pictures of the same subject, for example a photo and its edit, or an image and
 * its upscale. The pictures must have the same shape.
 *
 * ```html
 * <bk-image-compare before-src="photo.jpg" after-src="photo-edit.jpg" before-label="Original" after-label="Retouched"></bk-image-compare>
 * ```
 *
 * - `variant="slider"` (default): the pictures are on top of each other. The user drags a divider, or
 *   moves it with the arrow keys, to show more of one picture. `position` is the part of the before
 *   picture in percent.
 * - `variant="side"`: the pictures are next to each other, each with its caption under it.
 * - `variant="stacked"`: the pictures are one above the other, each with its name on it. Use it in a high, narrow
 *   place, for example on a phone: both pictures have the full width.
 * - `variant="toggle"`: one picture at a time. A segmented control under it chooses the picture (`show`).
 * - Without `before-src` the component shows the after picture alone.
 *
 * With `zoomable` the user can zoom and pan, and both pictures show the same part. Ctrl + wheel or a
 * pinch zooms at the pointer, a double click zooms in or back out, and a drag pans. The keys Plus,
 * Minus and 0, and a compact `<bk-zoom>` with a button that fits the picture, do the same. The arrow keys pan. `view` reads and
 * sets the zoom and the visible part. `resetZoom()` shows the whole picture again.
 *
 * **Immersive.** Set `immersive` together with `zoomable` when the pictures are the main content of the screen or of a
 * dialog. Then the plain wheel always zooms, because there is no page to scroll. A click (mouse or pen) steps the zoom
 * at the pointer: 2×, 4×, then back to the whole picture. A double tap stays the zoom gesture of touch. The zoom keys
 * also work while the focus is anywhere in the surrounding dialog (`<dialog>`, `<bk-dialog>` or `role="dialog"`). A
 * field or a widget that uses the key itself (a text field, the divider, a slider, tabs) keeps it, and so does a key
 * that a handler already used (`preventDefault()`). This is the behaviour of `<bk-image-viewer immersive>`.
 *
 * A zoom key that changes nothing (0 on the whole picture, Minus at the minimum, Plus at the maximum) stays with the
 * page: the element does not use it.
 *
 * The box uses the shape of the after picture when it loads (4 / 3 before the first one). When `after-src` or
 * `before-src` changes, the box keeps the last shape until the new picture has loaded. The pictures are on the
 * dark media backdrop in both themes, as in `<bk-image-viewer>`. `--bk-image-compare-max-height` caps the height
 * of the box. The box then keeps the full width, and the backdrop shows at the sides of the pictures.
 *
 * With `shaped` the box takes the shape of the pictures also under the cap: the width follows the ratio. The box is never
 * wider than its container and a picture never shows larger than its natural size (the after picture gives it). With
 * `side` the two boxes and the gap between them follow the same rules. A 400 × 1200 picture in a 1200 px container
 * with a cap of 600 px gives a box of 200 × 600 px. `shaped` has no effect with content in the slots.
 *
 * The element fires `load` for each picture that loads, with its side and its natural size. Each element that shows the
 * name of a side has the part `label`, in every variant: style the names with `::part(label)`.
 *
 * Content instead of pictures: fill the slot `before` or `after` with any content, for example two cards
 * with the same layout. The slot replaces the picture of its side, and the `*-src` attributes still work
 * for the other side. Both sides lie in one grid cell, so the box takes the size of the larger side (no
 * ratio). The divider cuts the before side as it cuts a picture. Each side has a surface
 * (`--bk-image-compare-content-bg`), because the side below must not show through. Zoom and the tags are off with content: the content shows its own headings.
 * Each side is a `group` with its label as its name. Assistive technology reads both sides in full, also the
 * part that the divider hides. Tab reaches interactive content in both sides, also in the hidden part. So
 * use content that is not interactive, or that stays correct when its hidden part has focus. A side that the
 * divider hides completely (`position` 0 or 100) is `inert`. The pointer works in the content as usual:
 * only the divider and its grip start a drag.
 *
 * i18n keys: `imageCompare` (the name of the group), `compareBefore`, `compareAfter`, `compareDivider`,
 * `compareShown`, `compareShow`, `compareZoomHelp`, and the keys of `<bk-zoom>`.
 *
 * @slot before - Content for the before side. It replaces the before picture.
 * @slot after - Content for the after side. It replaces the after picture.
 * @csspart view - The box of the pictures. It handles the zoom keys with `zoomable` (with `immersive` also the keys of its controls).
 * @csspart stage - The box of the pictures (`side`, `stacked`: the box of one picture).
 * @csspart before - The box of the before side (a picture or the slot), with the corners of the pictures. Style a ring with `outline` and a negative `outline-offset`, or an inset `box-shadow`. With `slider` the divider cuts it.
 * @csspart after - The box of the after side, as `before`.
 * @csspart image - One `<img>`.
 * @csspart label - Each element that shows the name of a side, in every variant: the tags (`slider`, `stacked`), the captions (`side`) and the items of the segmented control (`toggle`).
 * @csspart tag - The label of a picture in a top corner (`slider`).
 * @csspart divider - The area around the line that the user drags (`slider`). It is a `slider` for assistive technology.
 * @csspart line - The divider line. The corners of the pictures cut the line.
 * @csspart handle - The round grip in the middle of the line. At the ends it extends past the edge.
 * @csspart caption - The caption under a picture (`side`).
 * @csspart switch - The segmented control that chooses the picture (`toggle`).
 * @csspart zoom - The zoom control (`zoomable`).
 * @cssprop --bk-image-compare-max-height - Maximum height of the box of the pictures, a length (default none). With `shaped` the width follows the ratio under it.
 * @cssprop --bk-image-compare-ratio - Shape of the pictures, for example `16 / 9` (default: the shape of the after picture, 4 / 3 before it loads).
 * @cssprop --bk-image-compare-color-scheme - Colour scheme of the tags and the zoom control over the pictures (default dark).
 * @cssprop --bk-image-compare-content-bg - Surface of a side with slotted content (default --bk-layer-base-bg).
 * @cssprop --bk-image-compare-bg - Background around a picture that does not fill its box (default --bk-media-backdrop).
 * @cssprop --bk-image-compare-radius - Corner radius of a picture box (default --bk-radius-md).
 * @cssprop --bk-image-compare-gap - Space between the pictures (`side`, `stacked`) and between the pictures and the parts under them (default --bk-space-2).
 * @cssprop --bk-image-compare-padding - Space between the edge of the pictures and the tags and the zoom control (default --bk-space-2).
 * @cssprop --bk-image-compare-divider-color - Colour of the divider line (default --bk-on-media, --bk-accent-solid with content).
 * @cssprop --bk-image-compare-divider-width - Thickness of the divider line (default 2 × --bk-border-width).
 * @cssprop --bk-image-compare-divider-active-width - Thickness of the divider line under the pointer, while the user drags it and with keyboard focus (default 4 × --bk-border-width).
 * @cssprop --bk-image-compare-handle-size - Size of the grip on the divider (default --bk-control-md).
 * @cssprop --bk-image-compare-handle-radius - Corner radius of the grip (default round, scaled by --bk-radius-scale like the thumb of a slider).
 * @cssprop --bk-image-compare-handle-bg - Surface of the grip (default --bk-thumb).
 * @cssprop --bk-image-compare-handle-fg - Icon colour of the grip (default --bk-accent-solid, as the dot of a slider thumb).
 * @cssprop --bk-image-compare-handle-border - Border colour of the grip (default --bk-line).
 * @cssprop --bk-image-compare-handle-shadow - Shadow of the grip (default --bk-shadow-control).
 * @cssprop --bk-image-compare-handle-halo - Width of the halo around the grip under the pointer and while the user drags (default --bk-space-1-5).
 * @cssprop --bk-image-compare-handle-hover - Halo under the pointer (default --bk-accent-soft).
 * @cssprop --bk-image-compare-handle-pressed - Halo while the user drags (default the accent soft colour mixed with the solid accent).
 * @cssprop --bk-image-compare-control-bg - Background of the tags and the zoom control (default --bk-media-control-bg).
 * @cssprop --bk-image-compare-control-fg - Text and icon colour of the tags and the zoom control (default --bk-on-media).
 * @cssprop --bk-image-compare-caption-color - Colour of the captions (default --bk-text-muted).
 * @cssprop --bk-image-compare-label-transform - Text transform of the names of the sides (default none).
 * @cssprop --bk-image-compare-label-tracking - Letter spacing of the names of the sides, a length (default 0em; for uppercase use --bk-tracking-label). The element takes the space after the last letter back, so the name stays centred.
 * @fires {Event} input - The element fires this event while the user moves the divider.
 * @fires {Event} change - The element fires this event when the user moves the divider (on release, on a key) or chooses the other picture (`toggle`).
 * @fires {CustomEvent<ImageCompareLoadDetail>} load - A picture has loaded, also from the cache of the browser. `event.detail` is `{ side, naturalWidth, naturalHeight }` with `side` `before` or `after`. The event bubbles and is composed: the native `load` of the inner `<img>` does not leave the shadow root.
 * @fires {CustomEvent<ImageCompareView>} viewchange - The user zoomed or panned (`zoomable`). `event.detail` is the new `view`. Setting `view` and `resetZoom()` fire no event. Use it to show the same part in another `<bk-image-compare>` or `<bk-image-viewer>`. The event bubbles and is composed.
 *
 * @tag bk-image-compare
 * @keyboard ←, → - On the divider: move it. The arrows follow the writing direction. Shift: larger steps.
 * @keyboard ↑, ↓ - On the divider: move it.
 * @keyboard PageUp, PageDown - On the divider: move it in large steps.
 * @keyboard Home, End - On the divider: show only the after picture or only the before picture.
 * @keyboard Plus, Minus - In the pictures (`zoomable`): zoom in or out. With `immersive`: from anywhere in the surrounding dialog.
 * @keyboard 0 - In the pictures (`zoomable`): show the whole picture. With `immersive`: from anywhere in the surrounding dialog.
 * @keyboard ←, →, ↑, ↓ - In a zoomed picture: pan. With `immersive`: from anywhere in the surrounding dialog.
 * @a11y The component is a named `group`. Each picture has its label as its text alternative. The divider is a `slider` with the part of the before picture as its value. With `zoomable` the box of the pictures can have focus and describes its keys. Every gesture has a key and a button. With `immersive` the keys also work from the other controls of the surrounding dialog, except from fields and widgets that use the key. A zoom key that changes nothing stays with the page.
 */
export class BkImageCompare extends BkElement {
  static properties = {
    beforeSrc: { attribute: "before-src" },
    afterSrc: { attribute: "after-src" },
    beforeLabel: { attribute: "before-label" },
    afterLabel: { attribute: "after-label" },
    label: {},
    variant: { reflect: true, useDefault: true },
    position: { type: Number },
    show: { reflect: true, useDefault: true },
    zoomable: { type: Boolean, reflect: true },
    immersive: { type: Boolean, reflect: true },
    shaped: { type: Boolean, reflect: true },
    ratio: { state: true },
    naturalSize: { state: true },
    sliding: { state: true },
  };

  /** The URL of the before picture (the source). Unset: the component shows the after picture alone. */
  declare beforeSrc: string;
  /** The URL of the after picture (the result). */
  declare afterSrc: string;
  /** The label and text alternative of the before picture (default: i18n `compareBefore`). */
  declare beforeLabel: string;
  /** The label and text alternative of the after picture (default: i18n `compareAfter`). */
  declare afterLabel: string;
  /** The name of the group (default: i18n `imageCompare`). */
  declare label: string;
  /** `slider` (default): on top of each other with a divider. `side`: next to each other. `stacked`: one above the other. `toggle`: one at a time. */
  declare variant: ImageCompareVariant;
  /** With `slider`: the part of the before picture in percent, from 0 to 100 (default 50). */
  declare position: number;
  /** With `toggle`: the picture that shows (default `after`). */
  declare show: ImageCompareSide;
  /** The user can zoom and pan. Both pictures show the same part. */
  declare zoomable: boolean;
  /**
   * With `zoomable`: the pictures are the main content of the screen or of a dialog. The plain wheel zooms, a click
   * steps the zoom, and the zoom keys work while the focus is anywhere in the surrounding dialog.
   */
  declare immersive: boolean;
  /**
   * The box takes the shape of the pictures: under `--bk-image-compare-max-height` the width follows the ratio. The box
   * is never wider than its container and never larger than the natural size of the pictures.
   */
  declare shaped: boolean;
  /** Width / height of the after picture. It is 0 while the size is unknown. */
  declare private ratio: number;
  /** Width of the after picture in image pixels. It is 0 while the size is unknown. */
  declare private naturalSize: number;
  declare private sliding: boolean;

  private i18n = new LocalizeController(this);
  private pz = new PanZoom(this, { max: MAX_ZOOM, onChange: () => this.onViewChange() });
  /** While true, a change of the view is not a change of the user: no `viewchange`. */
  private quiet = false;
  private viewChanged = false;
  private internals = this.attachInternals();
  private slots = new SlotController(this);
  /** The keys of the surrounding dialog (`immersive`). */
  private dialogKeys = new DialogKeys(this, () => this.immersive && this.zoomable, (e) => this.pz.key(e));

  constructor() {
    super();
    this.beforeSrc = "";
    this.afterSrc = "";
    this.beforeLabel = "";
    this.afterLabel = "";
    this.label = "";
    this.variant = "slider";
    this.position = 50;
    this.show = "after";
    this.zoomable = false;
    this.immersive = false;
    this.shaped = false;
    this.ratio = 0;
    this.naturalSize = 0;
    this.sliding = false;
    this.internals.role = "group";
  }

  static styles = [base, srOnly, css`
    :host {
      display: block; min-width: 0;
      --_bk-image-compare-gap: var(--bk-image-compare-gap, var(--bk-space-2));
      --_bk-image-compare-pad: var(--bk-image-compare-padding, var(--bk-space-2));
      --_bk-image-compare-control-bg: var(--bk-image-compare-control-bg, var(--bk-media-control-bg));
      --_bk-image-compare-control-fg: var(--bk-image-compare-control-fg, var(--bk-on-media));
      --_bk-image-compare-radius: var(--bk-image-compare-radius, var(--bk-radius-md));
    }
    /* shaped: the width follows the ratio under the cap, never wider than the container or the natural pictures. With
       side, the width is two boxes and the gap. */
    :host([shaped]:not(:state(content))) {
      --_bk-image-compare-cap: var(--bk-image-compare-max-height, calc(infinity * 1px));
      --_bk-image-compare-shape: var(--bk-image-compare-ratio, var(--_bk-image-compare-ratio, 4 / 3));
      inline-size: min(100%,
        calc(var(--_bk-image-compare-cols, 1) * var(--_bk-image-compare-natural, calc(infinity * 1px)) + (var(--_bk-image-compare-cols, 1) - 1) * var(--_bk-image-compare-gap)),
        calc(var(--_bk-image-compare-cols, 1) * var(--_bk-image-compare-cap) * var(--_bk-image-compare-shape) + (var(--_bk-image-compare-cols, 1) - 1) * var(--_bk-image-compare-gap)));
    }
    .compare { display: grid; gap: var(--_bk-image-compare-gap); min-width: 0; }
    .view { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--_bk-image-compare-gap); border-radius: var(--_bk-image-compare-radius); }
    .view.side { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
    .view:focus { outline: none; }
    .view:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .view.zoomable { touch-action: pan-x pan-y; }
    .view.steps .stage { cursor: zoom-in; }
    .view.zoomed, .view.zoomed .stage { touch-action: none; cursor: grab; }
    .view.zoomed:active, .view.zoomed:active .stage { cursor: grabbing; }
    /* One rounded box cuts all its pictures: the edge is drawn once, with one smooth curve. */
    .stage {
      position: relative; grid-row: 1; grid-column: 1; overflow: hidden; isolation: isolate;
      aspect-ratio: var(--bk-image-compare-ratio, var(--_bk-image-compare-ratio, 4 / 3));
      /* Under the cap the box keeps the full width: stretch, not the width from the ratio of a grid item. */
      max-block-size: var(--bk-image-compare-max-height, none); justify-self: stretch;
      border-radius: var(--_bk-image-compare-radius); user-select: none; -webkit-user-select: none;
    }
    /* The backdrop stays a hairline inside the edge: the smoothed edge of a picture never mixes with it. */
    .stage::before {
      content: ""; position: absolute; z-index: -1; inset: var(--bk-border-width);
      border-radius: max(0px, calc(var(--_bk-image-compare-radius) - var(--bk-border-width)));
      background: var(--bk-image-compare-bg, var(--bk-media-backdrop));
    }
    /* Content: the sides lie in one grid cell, and the larger side gives the size of the box. */
    .stage.content { display: grid; aspect-ratio: auto; max-block-size: none; user-select: text; -webkit-user-select: text; }
    .stage.content::before { display: none; }
    .stage.content > .layer { position: relative; inset: auto; grid-area: 1 / 1; min-inline-size: 0; }
    .layer.slotted {
      display: grid; grid-template-columns: minmax(0, 1fr);
      background: var(--bk-image-compare-content-bg, var(--bk-layer-base-bg));
    }
    .side .stage.after { grid-column: 2; }
    .stacked .stage.after { grid-row: 2; }
    .stacked .over { grid-row: 1 / span 2; }
    /* The box of one side has the corners of the pictures: a ring on the part follows them. */
    .layer { position: absolute; inset: 0; border-radius: inherit; }
    .layer.hidden { visibility: hidden; }
    .frame { position: absolute; inset: 0; transform-origin: 0 0; transition: transform var(--bk-duration-fast) var(--bk-ease); }
    .frame.instant { transition: none; }
    .frame img { display: block; inline-size: 100%; block-size: 100%; object-fit: contain; -webkit-user-drag: none; }
    /* The before picture lies over the after picture; the divider cuts it at the position. */
    .slider .layer.before { z-index: 1; clip-path: inset(0 calc(100% - var(--_bk-image-compare-pos)) 0 0); }
    :host(:dir(rtl)) .slider .layer.before { clip-path: inset(0 0 0 calc(100% - var(--_bk-image-compare-pos))); }

    .over { grid-row: 1; grid-column: 1 / -1; position: relative; z-index: 2; pointer-events: none; }
    /* The labels and the zoom control are media controls: dark in both themes, as in the image viewer. The grip is a control of the page. */
    .tags, .zoom { color-scheme: var(--bk-image-compare-color-scheme, dark); }
    .tags { position: absolute; inset: 0; }
    .tags.before { clip-path: inset(0 calc(100% - var(--_bk-image-compare-pos)) 0 0); }
    .tags.after { clip-path: inset(0 0 0 var(--_bk-image-compare-pos)); }
    :host(:dir(rtl)) .tags.before { clip-path: inset(0 0 0 calc(100% - var(--_bk-image-compare-pos))); }
    :host(:dir(rtl)) .tags.after { clip-path: inset(0 var(--_bk-image-compare-pos) 0 0); }
    .tag {
      position: absolute; inset-block-start: var(--_bk-image-compare-pad); max-inline-size: 40%;
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      /* Letter spacing also follows the last letter: the end padding gives it back, so the text stays centred. */
      padding-block: var(--bk-space-1); padding-inline: var(--bk-space-2) calc(var(--bk-space-2) - var(--bk-image-compare-label-tracking, 0em));
      border-radius: var(--bk-radius-full);
      background: var(--_bk-image-compare-control-bg); color: var(--_bk-image-compare-control-fg); backdrop-filter: var(--bk-glass);
      font-size: var(--bk-type-small); line-height: var(--bk-line-height-tight);
      text-transform: var(--bk-image-compare-label-transform, none); letter-spacing: var(--bk-image-compare-label-tracking, 0em);
    }
    .tags.before .tag { inset-inline-start: var(--_bk-image-compare-pad); }
    .stacked .tag { inset-inline-start: var(--_bk-image-compare-pad); }
    .tags.after .tag { inset-inline-end: var(--_bk-image-compare-pad); }
    /* The line lies in a box with the corners of the pictures: at the ends it does not cross the rounded edge. */
    .rail { position: absolute; z-index: 0; inset: 0; overflow: hidden; border-radius: var(--_bk-image-compare-radius); }
    .line.ends { visibility: hidden; }
    /* Content lies on a surface of the page, not on the dark backdrop: the line needs the accent. */
    .view.has-content .line { background: var(--bk-image-compare-divider-color, var(--bk-accent-solid)); }
    .line {
      position: absolute; inset-block: 0; inset-inline-start: var(--_bk-image-compare-pos);
      --_bk-image-compare-line: var(--bk-image-compare-divider-width, calc(2 * var(--bk-border-width)));
      inline-size: var(--_bk-image-compare-line); margin-inline-start: calc(var(--_bk-image-compare-line) / -2);
      background: var(--bk-image-compare-divider-color, var(--bk-on-media));
      transition: inline-size var(--bk-duration-fast) var(--bk-ease), margin var(--bk-duration-fast) var(--bk-ease);
    }
    /* The line grows while the user points at it, drags it or moves it with the keys. */
    @media (hover: hover) {
      .divider:hover ~ .rail .line, .handle:hover ~ .rail .line {
        --_bk-image-compare-line: var(--bk-image-compare-divider-active-width, calc(4 * var(--bk-border-width)));
      }
    }
    .handle.sliding ~ .rail .line, .divider:focus-visible ~ .rail .line {
      --_bk-image-compare-line: var(--bk-image-compare-divider-active-width, calc(4 * var(--bk-border-width)));
    }
    .divider {
      position: absolute; z-index: 1; inset-block: 0; inset-inline-start: var(--_bk-image-compare-pos);
      inline-size: var(--bk-target-min); margin-inline-start: calc(var(--bk-target-min) / -2);
      pointer-events: auto; touch-action: none; cursor: ew-resize; outline: none;
    }
    /* The grip stands in the middle of the line, also at the ends, where it reaches past the edge. */
    .handle {
      --_bk-image-compare-handle: var(--bk-image-compare-handle-size, var(--bk-control-md));
      position: absolute; z-index: 2; inset-block-start: 50%;
      inset-inline-start: var(--_bk-image-compare-pos);
      margin-block-start: calc(var(--_bk-image-compare-handle) / -2); margin-inline-start: calc(var(--_bk-image-compare-handle) / -2);
      pointer-events: auto; touch-action: none; cursor: ew-resize;
      display: inline-flex; align-items: center; justify-content: center;
      inline-size: var(--_bk-image-compare-handle); block-size: var(--_bk-image-compare-handle);
      /* The look of the thumb of a slider: its surface, border, shadow and halo, and corners that follow the radius scale of the theme. */
      border-radius: var(--bk-image-compare-handle-radius, calc(var(--_bk-image-compare-handle) / 2 * min(1, var(--bk-radius-scale))));
      background: var(--bk-image-compare-handle-bg, var(--bk-thumb)); color: var(--bk-image-compare-handle-fg, var(--bk-accent-solid));
      border: var(--bk-border-width) solid var(--bk-image-compare-handle-border, var(--bk-line));
      box-shadow: 0 0 0 var(--bk-image-compare-handle-halo, var(--bk-space-1-5)) var(--_bk-image-compare-ring, transparent), var(--bk-image-compare-handle-shadow, var(--bk-shadow-control));
      transition: box-shadow var(--bk-duration-fast) var(--bk-ease);
      --bk-icon-size: var(--bk-icon-sm);
    }
    @media (hover: hover) { .divider:hover + .handle, .handle:hover { --_bk-image-compare-ring: var(--bk-image-compare-handle-hover, var(--bk-accent-soft)); } }
    /* The grip is one target: an app with a gesture of its own around the element sees the grip, not an arrow in it. */
    .handle bk-icon { pointer-events: none; }
    .handle.sliding { --_bk-image-compare-ring: var(--bk-image-compare-handle-pressed, color-mix(in oklch, var(--bk-accent-soft), var(--bk-accent-solid) 25%)); }
    .divider:focus-visible + .handle { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .zoom {
      position: absolute; inset-block-end: var(--_bk-image-compare-pad); inset-inline-end: var(--_bk-image-compare-pad);
      padding: var(--bk-space-1); border-radius: var(--bk-radius-full); pointer-events: auto;
      background: var(--_bk-image-compare-control-bg); backdrop-filter: var(--bk-glass); color: var(--_bk-image-compare-control-fg);
      --bk-zoom-value-color: var(--_bk-image-compare-control-fg);
    }
    .captions { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: var(--_bk-image-compare-gap); }
    .caption {
      min-width: 0; text-align: center; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      font-size: var(--bk-type-small); color: var(--bk-image-compare-caption-color, var(--bk-text-muted));
      text-transform: var(--bk-image-compare-label-transform, none); letter-spacing: var(--bk-image-compare-label-tracking, 0em);
      padding-inline-start: var(--bk-image-compare-label-tracking, 0em);
    }
    .switch { justify-self: center; }
    @media (prefers-reduced-motion: reduce) { .frame, .line, .handle { transition: none; } }
    @media (forced-colors: active) {
      .line { background: CanvasText; }
      .handle, .tag, .zoom { border: var(--bk-border-width) solid CanvasText; }
    }
  `];

  /** The zoom and the part that shows: `zoom` from 1 to 8, `x` and `y` are the point in the centre as fractions of the picture. */
  get view(): ImageCompareView { return this.pz.get(); }
  /** Setting the view fires no `viewchange`. */
  set view(v: Partial<ImageCompareView>) { this.silently(() => this.pz.set(v)); }

  /** Shows the whole picture again. It fires no `viewchange`. */
  resetZoom() { this.silently(() => this.pz.set({ zoom: 1 })); }

  private silently(fn: () => void) {
    const was = this.quiet;
    this.quiet = true;
    try { fn(); } finally { this.quiet = was; }
  }

  private onViewChange() {
    this.requestUpdate();
    if (!this.quiet) this.viewChanged = true;
  }

  protected updated(changed: PropertyValues<this>) {
    if (changed.has("immersive") || changed.has("zoomable")) this.dialogKeys.bind();
    if (!this.viewChanged) return;
    this.viewChanged = false;
    emitDetail<ImageCompareView>(this, "viewchange", this.view);
  }

  protected willUpdate(changed: PropertyValues<this>) {
    if (changed.has("position")) this.position = clamp(Number(this.position) || 0, 0, 100);
    // A new picture keeps the last shape until it has loaded (`onLoad`): the box does not jump to 4 / 3 in between.
    const zoom = this.zoomable && !this.content;
    this.pz.immersive = zoom && this.immersive;
    if (this.pz.enabled !== zoom) {
      this.pz.enabled = zoom;
      if (!zoom) this.silently(() => this.pz.set({ zoom: 1 }));
    }
    // Every update: the name follows the language (a change of `lang`, texts that load late).
    this.internals.ariaLabel = this.label || this.i18n.t("imageCompare");
    // `shaped` sizes the host from the shape of the pictures; content in the slots has a size of its own.
    if (this.content) this.internals.states?.add("content");
    else this.internals.states?.delete("content");
    setHostVars(this, {
      "--_bk-image-compare-ratio": this.ratio ? String(this.ratio) : "",
      "--_bk-image-compare-natural": this.naturalSize && this.ratio ? `${this.naturalSize}px` : "",
      "--_bk-image-compare-cols": this.mode === "side" ? "2" : "",
    });
  }

  private get content() { return this.slots.has("before") || this.slots.has("after"); }
  private get single() { return !this.beforeSrc && !this.slots.has("before"); }
  private get mode(): ImageCompareVariant | "single" { return this.single ? "single" : this.variant; }
  private labelOf(side: ImageCompareSide) {
    return side === "before" ? this.beforeLabel || this.i18n.t("compareBefore") : this.afterLabel || this.i18n.t("compareAfter");
  }

  private onLoad(side: ImageCompareSide, e: Event) {
    const img = e.target as HTMLImageElement;
    // The after picture gives the shape; the before picture only while there is no after picture.
    if ((side === "after" || !this.afterSrc) && img.naturalWidth && img.naturalHeight) {
      this.ratio = img.naturalWidth / img.naturalHeight;
      this.naturalSize = img.naturalWidth;
    }
    emitDetail<ImageCompareLoadDetail>(this, "load", { side, naturalWidth: img.naturalWidth, naturalHeight: img.naturalHeight });
  }

  // ---- the divider ----

  private setPosition(p: number, commit: boolean) {
    const next = Math.round(clamp(p, 0, 100) * 10) / 10;
    if (next !== this.position) {
      this.position = next;
      emit(this, "input");
    }
    if (commit) emit(this, "change");
  }

  private slideTo(e: PointerEvent) {
    const r = (e.currentTarget as HTMLElement).parentElement!.getBoundingClientRect();
    if (!r.width) return;
    const rtl = getComputedStyle(this).direction === "rtl";
    this.setPosition(((rtl ? r.right - e.clientX : e.clientX - r.left) / r.width) * 100, false);
  }

  private onDividerDown(e: PointerEvent) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.stopPropagation();
    capture(e);
    this.sliding = true;
    this.slideTo(e);
  }

  private onDividerMove(e: PointerEvent) {
    if (this.sliding) this.slideTo(e);
  }

  private onDividerUp() {
    if (!this.sliding) return;
    this.sliding = false;
    emit(this, "change");
  }

  private onDividerKey(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const rtl = getComputedStyle(this).direction === "rtl";
    const step = e.shiftKey ? PAGE : STEP;
    const p = this.position;
    const next: Record<string, number> = {
      ArrowLeft: rtl ? p + step : p - step, ArrowRight: rtl ? p - step : p + step,
      ArrowDown: p - step, ArrowUp: p + step, PageDown: p - PAGE, PageUp: p + PAGE, Home: 0, End: 100,
    };
    if (!(e.key in next)) return;
    e.preventDefault();
    e.stopPropagation();
    this.setPosition(next[e.key], true);
  }

  // ---- zoom ----

  private onViewKey(e: KeyboardEvent) {
    // A key on a control in the box (the zoom buttons) zooms only with `immersive`. A widget that uses the key keeps it.
    if (e.target !== e.currentTarget && (!this.immersive || e.defaultPrevented || usesKeys(e.composedPath(), e.currentTarget))) return;
    this.pz.key(e);
  }

  private onZoomInput(e: Event) {
    e.stopPropagation();
    this.pz.zoomAt((e.target as HTMLElement & { value: number }).value);
  }

  private onShow(e: Event) {
    e.stopPropagation();
    if (e.type !== "change") return;
    const value = (e.target as HTMLElement & { value: string }).value;
    if (value !== "before" && value !== "after") return;
    this.show = value;
    emit(this, "change");
  }

  render() {
    const mode = this.mode;
    const shown: ImageCompareSide = mode === "single" ? "after" : this.show === "before" ? "before" : "after";
    const content = this.content;
    const zoomable = this.zoomable && !content;
    const zoomed = this.pz.zoom > 1;
    const transform = this.pz.transform();
    const sel = ".stage";
    const layer = (side: ImageCompareSide) => {
      const src = side === "before" ? this.beforeSrc : this.afterSrc;
      const hidden = mode === "toggle" && side !== shown;
      const slotted = this.slots.has(side);
      // A side that the divider hides completely is not reachable. A partly hidden side stays.
      const cut = mode === "slider" && (side === "before" ? this.position <= 0 : this.position >= 100);
      return html`<div class="layer ${side} ${hidden ? "hidden" : ""} ${slotted ? "slotted" : ""}" part=${side}
        role=${ifDefined(slotted ? "group" : undefined)} aria-label=${ifDefined(slotted ? this.labelOf(side) : undefined)}
        aria-hidden=${ifDefined(hidden ? "true" : undefined)} ?inert=${slotted && cut}>
        <slot name=${side}></slot>
        <div class="frame ${this.pz.instant ? "instant" : ""}" style=${styleMap({ transform })} ?hidden=${slotted}>
          ${src && !slotted ? html`<img part="image" src=${src} alt=${this.labelOf(side)} decoding="async" draggable="false"
            @load=${(e: Event) => this.onLoad(side, e)}>` : nothing}
        </div>
      </div>`;
    };
    // Side by side each picture has its own box; otherwise one box holds them on top of each other.
    const name = (side: ImageCompareSide) => mode === "stacked" && !content ? html`<div class="tags"><span class="tag" part="tag label">${this.labelOf(side)}</span></div>` : nothing;
    const stages = mode === "side" || mode === "stacked"
      ? html`<div class="stage before ${content ? "content" : ""}" part="stage">${layer("before")}${name("before")}</div><div class="stage after ${content ? "content" : ""}" part="stage">${layer("after")}${name("after")}</div>`
      : html`<div class="stage ${content ? "content" : ""}" part="stage">${mode === "single" ? html`<slot name="before" hidden></slot>` : layer("before")}${layer("after")}</div>`;
    const pct = Math.round(this.position);
    const percent = new Intl.NumberFormat(this.i18n.locale, { style: "percent", maximumFractionDigits: 0 }).format(pct / 100);
    const slider = mode === "slider" ? html`
      ${content ? nothing : html`<div class="tags before"><span class="tag" part="tag label">${this.labelOf("before")}</span></div>
      <div class="tags after"><span class="tag" part="tag label">${this.labelOf("after")}</span></div>`}
      <div class="divider" part="divider" role="slider" tabindex="0"
        aria-label=${this.i18n.t("compareDivider", { before: this.labelOf("before"), after: this.labelOf("after") })}
        aria-orientation="horizontal" aria-valuemin="0" aria-valuemax="100" aria-valuenow=${pct}
        aria-valuetext=${this.i18n.t("compareShown", { percent, item: this.labelOf("before") })}
        @pointerdown=${this.onDividerDown} @pointermove=${this.onDividerMove} @pointerup=${this.onDividerUp}
        @pointercancel=${this.onDividerUp} @keydown=${this.onDividerKey}></div>
      <span class="handle ${this.sliding ? "sliding" : ""}" part="handle" aria-hidden="true"
        @pointerdown=${this.onDividerDown} @pointermove=${this.onDividerMove} @pointerup=${this.onDividerUp}
        @pointercancel=${this.onDividerUp}><bk-icon name="chevron-left"></bk-icon><bk-icon name="chevron-right"></bk-icon></span>
      <div class="rail"><span class="line ${this.position <= 0 || this.position >= 100 ? "ends" : ""}" part="line"></span></div>` : nothing;
    const zoom = zoomable ? html`<span class="zoom" part="zoom"><bk-zoom variant="compact" size="sm" min="1" max=${MAX_ZOOM} .value=${this.pz.zoom}
      @input=${this.onZoomInput} @change=${(e: Event) => e.stopPropagation()}>
      <bk-button slot="end" variant="ghost" size="sm" icon="fit-screen" label=${this.i18n.t("zoomFit")} ?disabled=${this.pz.zoom <= 1}
        @click=${() => this.pz.set({ zoom: 1 })}></bk-button>
    </bk-zoom></span>` : nothing;
    return html`<div class="compare">
      <div class="view ${mode} ${content ? "has-content" : ""} ${zoomable ? "zoomable" : ""} ${zoomable && this.immersive ? "steps" : ""} ${zoomed ? "zoomed" : ""}" part="view"
        style=${styleMap({ "--_bk-image-compare-pos": `${this.position}%` })}
        tabindex=${ifDefined(zoomable ? "0" : undefined)} role=${ifDefined(zoomable ? "group" : undefined)}
        aria-label=${ifDefined(zoomable ? this.label || this.i18n.t("imageCompare") : undefined)}
        aria-describedby=${ifDefined(zoomable ? "zoom-help" : undefined)}
        @keydown=${this.onViewKey}
        @wheel=${(e: WheelEvent) => this.pz.wheel(e, sel)} @dblclick=${(e: MouseEvent) => this.pz.doubleClick(e, sel)}
        @pointerdown=${(e: PointerEvent) => this.pz.pointerDown(e, sel)} @pointermove=${(e: PointerEvent) => this.pz.pointerMove(e, sel)}
        @pointerup=${(e: PointerEvent) => this.pz.pointerUp(e, sel)} @pointercancel=${(e: PointerEvent) => this.pz.pointerUp(e, sel)}>
        ${stages}
        ${slider !== nothing || zoom !== nothing ? html`<div class="over">${slider}${zoom}</div>` : nothing}
      </div>
      ${zoomable ? html`<span class="sr-only" id="zoom-help">${this.i18n.t("compareZoomHelp")}</span>` : nothing}
      ${mode === "side" ? html`<div class="captions">
        <span class="caption" part="caption label" aria-hidden="true">${this.labelOf("before")}</span>
        <span class="caption" part="caption label" aria-hidden="true">${this.labelOf("after")}</span>
      </div>` : nothing}
      ${mode === "toggle" ? html`<bk-segmented class="switch" part="switch" size="sm" aria-label=${this.i18n.t("compareShow")}
        .value=${shown} @input=${this.onShow} @change=${this.onShow}>
        <bk-segmented-item part="label" value="before">${this.labelOf("before")}</bk-segmented-item>
        <bk-segmented-item part="label" value="after">${this.labelOf("after")}</bk-segmented-item>
      </bk-segmented>` : nothing}
    </div>`;
  }
}

define("bk-image-compare", BkImageCompare);

declare global {
  interface HTMLElementTagNameMap { "bk-image-compare": BkImageCompare; }
}
