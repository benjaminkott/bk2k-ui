import { LitElement, css, html, type PropertyValues } from "lit";
import { deepActiveElement } from "../internal/anchor.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { emitDetail, emitLifecycle } from "../internal/events.js";
import { adoptLightStyles } from "../internal/light-styles.js";
import { base } from "../internal/styles.js";
import type { BkDialog } from "./bk-dialog.js";
import type { BkImageViewer, ImageViewerChangeDetail, ImageViewerItem, ImageViewerPageDetail } from "./bk-image-viewer.js";
import "./bk-dialog.js";
import "./bk-button.js";
import "./bk-image-viewer.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/close.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-lightbox.js";
import "#bk/i18n/parts/de/components/bk-lightbox.js";
import "#bk/i18n/parts/load/components/bk-lightbox.js";
// end of texts

/** One image of the viewer. */
export type LightboxItem = ImageViewerItem;
export type LightboxChangeDetail = ImageViewerChangeDetail;
export type LightboxPageDetail = ImageViewerPageDetail;

/**
 * Styles of the image inside a link, button or figure child. The image is light DOM below the slotted child, so
 * `::slotted()` cannot reach it. The layer gives any app CSS priority. `:has(> img)` keeps a "+5" tile without an image
 * as the tile of the shadow styles.
 */
const thumbStyles = css`
  @layer bk.components {
    bk-lightbox > :is(a, button):not([slot]):has(> img) {
      display: block; padding: 0; border: 0; background: none; overflow: hidden;
      aspect-ratio: auto; block-size: auto; inline-size: auto; max-inline-size: 100%;
    }
    bk-lightbox > figure:not([slot]):has(> img) { display: grid; align-content: start; gap: var(--bk-lightbox-caption-gap, var(--bk-space-1)); }
    bk-lightbox > :is(a, button, figure):not([slot]) > img {
      display: block; inline-size: 100%; block-size: auto; object-fit: cover;
      aspect-ratio: var(--bk-lightbox-thumb-aspect, 1);
      border-radius: var(--bk-lightbox-thumb-radius, var(--bk-radius-md));
      background: var(--bk-lightbox-thumb-bg, var(--bk-surface-2));
      transition: opacity var(--bk-duration-fast) var(--bk-ease);
    }
    bk-lightbox[variant="strip"] > :is(a, button, figure):not([slot]) > img {
      inline-size: auto; max-inline-size: 100%; block-size: var(--bk-lightbox-thumb-height, 72px);
      aspect-ratio: var(--bk-lightbox-thumb-aspect, auto);
    }
    @media (hover: hover) { bk-lightbox > :is(a, button, figure):not([slot]):hover > img { opacity: 0.88; } }
    bk-lightbox > :is(a, button, figure):not([slot]):active > img { opacity: 0.8; }
  }
`;

/**
 * A gallery that opens a full-screen `<bk-image-viewer>` (zoom, pan, swipe, counter, captions,
 * optional filmstrip) in a bare, modal `<bk-dialog>` (top layer, inert background, focus trap, Esc
 * closes). The lightbox is the behaviour. The viewer is the content, and you can use it inline.
 *
 * Composable: the children are the gallery. A click on a child opens the viewer at that image. When the viewer closes, the focus
 * returns to the child. A child is an `<img>`, or any element that contains one (`<a href>`,
 * `<button>`, `<figure>`):
 *
 * ```html
 * <bk-lightbox filmstrip>
 *   <img src="a-thumb.jpg" alt="Harbour at dusk" data-full="a.jpg" data-caption="Hamburg, 2024">
 *   <a href="b.jpg"><img src="b-thumb.jpg" alt="Old town"></a>
 *   <figure><img src="c.jpg" alt="Market"><figcaption>Saturday market</figcaption></figure>
 * </bk-lightbox>
 * ```
 *
 * The full image comes from `data-full` (on the child or the img), else the `href` of the link, else the
 * own source of the img. The caption comes from `data-caption`, else a `<figcaption>`. `data-width` and
 * `data-height` give the size of the full image, if known. The placeholder then has its shape at once. Bare `<img>`
 * children (and the image of a `<figure>` child) get `tabindex="0"`, `role="button"` and
 * `aria-haspopup="dialog"`, so the keyboard can reach them. Links get `aria-haspopup="dialog"` and still
 * work without JavaScript. The default gallery is a grid of square thumbnails. Style it with
 * the `--bk-lightbox-thumb-*` tokens or the `gallery` part.
 *
 * `variant="strip"` shows the thumbnails in a wrapping row at one height
 * (`--bk-lightbox-thumb-height`). The width of a thumbnail follows its aspect (`--bk-lightbox-thumb-aspect`, default the
 * aspect of the image). Use it for images in a chat message or the screenshots of a step.
 *
 * Without children, set `items` or call `openLightbox(items, index)` from this module. With
 * `items` and children, the children are thumbnails of the first images. A child with
 * `data-index` opens the viewer at that image, for example a "+5" button after the first three thumbnails.
 * It looks like a thumbnail. Give it a name that starts with its text ("+5: view all 8 images").
 *
 * An installed app can have window controls over the page (a PWA with the window controls
 * overlay, `titleBarOverlay` of Electron). Then the top of the viewer is the title bar of the window. The
 * toolbar stays clear of the controls (`env(titlebar-area-*)`), a band in `--bk-lightbox-titlebar-bg`
 * is under the title bar area, and the image starts below it. Give the band the colour of the
 * window controls (the header of the app), so the controls are on a bar and not over the image. In a browser tab
 * the title bar area has no height, so there is no band.
 *
 * For the keys and gestures of the viewer, see `<bk-image-viewer>`. The lightbox sets `immersive` on it: the plain
 * wheel zooms, a click steps the zoom, and the keys work from the close button and the actions too. Previous and
 * next stop at the ends; `loop` lets them wrap around. Esc or a tap beside the image closes the viewer. The
 * `--bk-image-viewer-*` tokens style the viewer (they inherit into it). The close button looks
 * like the controls of the viewer.
 *
 * Put further buttons for the toolbar of the viewer in the `actions` slot, before the close button. Use
 * `current` to act on the image that shows (open the original, download it):
 *
 * ```js
 * const box = openLightbox(items, 2);
 * const open = Object.assign(document.createElement("bk-button"), { variant: "ghost", icon: "external", label: "Open in a new tab", target: "_blank" });
 * const sync = () => (open.href = box.current?.full ?? box.current?.src);
 * open.slot = "actions";
 * box.append(open);
 * box.addEventListener("change", sync);
 * sync();
 * ```
 *
 * `openLightbox(items, index, { actions: [open] })` does the same appending in one step.
 *
 * When the app has the list of pictures and shows one at a time, set `pageable` (and `first` or `last` at the ends of
 * the list). The viewer then shows the previous and next buttons and fires `page`. Set `items` to the other picture in
 * the handler. While it loads, the last picture stays in view. Set `position` (from 1) and `total` to show the place of
 * the picture in the list of the app in the counter.
 *
 * **Details.** Put the details of the shown picture in the `details` slot: its description, its data and the actions
 * of the app. The viewer shows them beside the picture, or under it on a phone, as a part of its dark surface (see
 * `<bk-image-viewer>`). The close button stays in the corner of the whole viewer, over the details. Set the
 * content in `open` and in `change` (with `pageable` also in `page`). `current` is then the shown picture:
 *
 * ```js
 * const sync = () => (details.textContent = box.current?.caption ?? "");
 * box.addEventListener("open", sync);
 * box.addEventListener("change", (e) => e.target === box && sync());
 * ```
 *
 * A field in the details fires its own `change`, which bubbles to the lightbox: compare `event.target` with the
 * lightbox. `openLightbox(items, index, { details })` appends one element to the slot.
 *
 * **The size of the image.** The lightbox fires `load` for the image that shows, as `<bk-image-viewer>` does: once for the first
 * image of each opening and once for each change. `naturalWidth` and `naturalHeight` then give its size in pixels. A `load` of
 * your content in the details can bubble to the lightbox, for example of a `<bk-picture>`: compare `event.target` with the lightbox.
 *
 * ```js
 * box.addEventListener("load", (e) => e.target === box && (badge.textContent = `${box.naturalWidth} × ${box.naturalHeight}`));
 * ```
 *
 * @slot - The gallery: images, or links, buttons or figures that contain an image.
 * @slot actions - Extra buttons in the toolbar of the viewer, before the close button. They get the look of the controls of the viewer.
 * @slot details - Details of the shown picture, beside or under it in the viewer.
 * @csspart details - The scrolling region around the `details` slot.
 * @csspart gallery - The grid around the slotted thumbnails.
 * @csspart dialog - The native `<dialog>` of the viewer.
 * @csspart viewer - The `<bk-image-viewer>`.
 * @csspart toolbar - The top row with counter and buttons.
 * @csspart counter - The "3 / 12" counter.
 * @csspart zoom-level - The zoom level in percent.
 * @csspart close - The close button.
 * @csspart stage - The area that contains the image and receives the gestures.
 * @csspart image - The full-size `<img>`.
 * @csspart nav - The previous and next buttons.
 * @csspart caption - The caption under the image.
 * @csspart filmstrip - The row of thumbnails (with `filmstrip`).
 * @csspart thumb - One filmstrip button.
 * @cssprop --bk-lightbox-titlebar-bg - Band under the title bar area of an installed app, in the colour of its window controls (default --bk-media-backdrop).
 * @cssprop --bk-lightbox-thumb-size - Minimum width of a gallery column (default 160px).
 * @cssprop --bk-lightbox-thumb-height - Height of the thumbnails of `variant="strip"` (default 72px).
 * @cssprop --bk-lightbox-thumb-aspect - Aspect ratio of gallery thumbnails (default 1; `strip`: the image's own).
 * @cssprop --bk-lightbox-thumb-radius - Corner radius of gallery thumbnails (default --bk-radius-md).
 * @cssprop --bk-lightbox-thumb-bg - Background behind loading thumbnails (default --bk-surface-2).
 * @cssprop --bk-lightbox-gap - Gap between gallery thumbnails (default --bk-space-2).
 * @cssprop --bk-lightbox-caption-gap - Gap between the image and the `<figcaption>` of a figure child (default --bk-space-1).
 * @cssprop --bk-lightbox-blur - Backdrop filter for the page behind the viewer (default --bk-glass).
 * @cssprop --bk-image-viewer-* - The viewer tokens apply to the full-screen viewer (colours, padding, controls, caption, filmstrip). See `<bk-image-viewer>`.
 * @fires {Event} open - Fires after the viewer opens. Does not bubble.
 * @fires {Event} close - Fires after the viewer closes (Esc, close button, tap beside the image, `close()`). Does not bubble.
 * @fires {Event} load - The image that shows has loaded: once for the first image of each opening and once for each change. `naturalWidth` and `naturalHeight` are known. Does not bubble.
 * @fires {CustomEvent<LightboxChangeDetail>} change - The user moves to another image. `event.detail.index` is the new index. The event bubbles (from the viewer).
 * @fires {CustomEvent<LightboxPageDetail>} page - With `pageable`: the user asks for the previous or the next picture of the list of the app. `event.detail.direction` is `previous` or `next`. The event bubbles, is composed and is cancelable (from the viewer). See `<bk-image-viewer>`.
 *
 * @tag bk-lightbox
 * @keyboard Enter, Space - On an image of the gallery: open the image in the lightbox.
 * @a11y The viewer is a modal `<bk-dialog>` with a focus trap. An image of the gallery is a `button` in the tab order with `aria-haspopup="dialog"`; a link keeps its role. When the viewer closes, the focus returns to the image that opened it.
 */
export class BkLightbox extends LitElement {
  static properties = {
    open: { type: Boolean, reflect: true },
    index: { type: Number },
    items: { attribute: false },
    filmstrip: { type: Boolean, reflect: true },
    loop: { type: Boolean, reflect: true },
    pageable: { type: Boolean, reflect: true },
    first: { type: Boolean, reflect: true },
    last: { type: Boolean, reflect: true },
    position: { type: Number, reflect: true, useDefault: true },
    total: { type: Number, reflect: true, useDefault: true },
    variant: { reflect: true, useDefault: true },
    label: {},
    closeLabel: { attribute: "close-label" },
    prevLabel: { attribute: "prev-label" },
    nextLabel: { attribute: "next-label" },
    zoomInLabel: { attribute: "zoom-in-label" },
    zoomOutLabel: { attribute: "zoom-out-label" },
    fitLabel: { attribute: "fit-label" },
    actualSizeLabel: { attribute: "actual-size-label" },
    errorLabel: { attribute: "error-label" },
    detailsLabel: { attribute: "details-label" },
    view: { state: true },
  };

  /** Whether the viewer is open. Use `show()` and `close()` instead of setting it. */
  declare open: boolean;
  /** Index of the image that shows. */
  declare index: number;
  /** Images to show instead of the slotted gallery, for example from data. */
  declare items: LightboxItem[];
  /** Shows a row of thumbnails under the image. */
  declare filmstrip: boolean;
  /** Previous and next wrap around: after the last image comes the first. Without it, they stop at the ends. */
  declare loop: boolean;
  /** The app has the list of pictures: the viewer shows previous and next also for one image and fires `page` beyond its own images. */
  declare pageable: boolean;
  /** With `pageable`: the shown picture is the first of the list of the app. The previous button is off. */
  declare first: boolean;
  /** With `pageable`: the shown picture is the last of the list of the app. The next button is off. */
  declare last: boolean;
  /** The place of the shown picture in the list of the app, from 1 (default 0: none). See `<bk-image-viewer>`. */
  declare position: number;
  /** The number of pictures in the list of the app (default 0: none). See `<bk-image-viewer>`. */
  declare total: number;
  /** `grid`: square thumbnails that fill the width. `strip`: a wrapping row of thumbnails at one height. */
  declare variant: "grid" | "strip";
  /** Accessible name of the viewer (default from i18n). */
  declare label: string;
  /** Accessible name of the close button (default from i18n). */
  declare closeLabel: string;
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
  /** Text that shows when an image fails to load (default from i18n). */
  declare errorLabel: string;
  /** Accessible name of the details region (default from i18n). */
  declare detailsLabel: string;
  declare private view: LightboxItem[];

  private opener: HTMLElement | null = null;
  /** The image of the last `load`, so that each image fires once. */
  private loaded = "";
  private i18n = new LocalizeController(this);

  constructor() {
    super();
    this.open = false;
    this.index = 0;
    this.items = [];
    this.filmstrip = false;
    this.loop = false;
    this.pageable = false;
    this.first = false;
    this.last = false;
    this.position = 0;
    this.total = 0;
    this.variant = "grid";
    this.label = "";
    this.closeLabel = "";
    this.prevLabel = "";
    this.nextLabel = "";
    this.zoomInLabel = "";
    this.zoomOutLabel = "";
    this.fitLabel = "";
    this.actualSizeLabel = "";
    this.errorLabel = "";
    this.detailsLabel = "";
    this.view = [];
    this.addEventListener("click", this.onGalleryClick);
    this.addEventListener("keydown", this.onGalleryKey);
  }

  connectedCallback() {
    super.connectedCallback();
    adoptLightStyles(this, thumbStyles);
  }

  static styles = [base, css`
    :host { display: block; }

    /* Gallery: the slotted thumbnails in a grid */
    .gallery {
      display: grid; gap: var(--bk-lightbox-gap, var(--bk-space-2));
      grid-template-columns: repeat(auto-fill, minmax(min(var(--bk-lightbox-thumb-size, 160px), 100%), 1fr));
    }
    slot:not([name])::slotted(*) { margin: 0; min-width: 0; cursor: zoom-in; border-radius: var(--bk-lightbox-thumb-radius, var(--bk-radius-md)); }
    slot:not([name])::slotted(img) {
      display: block; width: 100%; height: auto; object-fit: cover;
      aspect-ratio: var(--bk-lightbox-thumb-aspect, 1);
      background: var(--bk-lightbox-thumb-bg, var(--bk-surface-2));
      transition: opacity var(--bk-duration-fast) var(--bk-ease);
    }
    @media (hover: hover) { slot:not([name])::slotted(img:hover) { opacity: 0.88; } }
    slot:not([name])::slotted(img:active) { opacity: 0.8; }
    /* Strip: a wrapping row at one height, each thumbnail as wide as its aspect. */
    :host([variant="strip"]) .gallery { display: flex; flex-wrap: wrap; align-items: flex-start; }
    :host([variant="strip"]) slot:not([name])::slotted(img), :host([variant="strip"]) slot:not([name])::slotted([data-index]) {
      inline-size: auto; max-inline-size: 100%; block-size: var(--bk-lightbox-thumb-height, 72px);
      aspect-ratio: var(--bk-lightbox-thumb-aspect, auto);
    }
    /* The tile has no aspect of its own: square, unless the thumbnails have one. */
    :host([variant="strip"]) slot:not([name])::slotted([data-index]) { aspect-ratio: var(--bk-lightbox-thumb-aspect, 1); }
    /* A "+5" tile: the size of a thumbnail, its count in the middle. */
    slot:not([name])::slotted([data-index]) {
      display: grid; place-items: center; aspect-ratio: var(--bk-lightbox-thumb-aspect, 1); padding: 0;
      border: var(--bk-border-width) solid var(--bk-line); background: var(--bk-lightbox-thumb-bg, var(--bk-surface-2));
      color: var(--bk-text-muted); font: inherit; font-weight: var(--bk-weight-semibold);
    }
    @media (hover: hover) { slot:not([name])::slotted([data-index]:hover) { background: linear-gradient(var(--bk-hover), var(--bk-hover)), var(--bk-lightbox-thumb-bg, var(--bk-surface-2)); } }
    slot:not([name])::slotted(:focus) { outline: none; }
    slot:not([name])::slotted(:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }

    /* The viewer fills the whole viewport; its own background is the media backdrop. */
    bk-dialog {
      --bk-dialog-width: 100vw;
      --bk-dialog-max-width: 100vw;
      --bk-dialog-height: 100dvh;
      --bk-dialog-max-height: 100dvh;
      --bk-dialog-margin: 0;
      --bk-dialog-radius: 0;
      --bk-dialog-border: 0;
      --bk-dialog-shadow: none;
      --bk-dialog-bg: transparent;
      --bk-dialog-backdrop: transparent;
      --bk-dialog-backdrop-filter: var(--bk-lightbox-blur, var(--bk-glass));
    }
    /* Full screen, the toolbar runs along the top edge of the window. In an installed app whose window
       controls sit over the page (window controls overlay: a PWA, Electron's titleBarOverlay) it keeps
       clear of them and is as tall as the title bar area at least, like the header of bk-shell-app. Both
       sides keep the same room, so the zoom tools stay in the middle of the window.
       Elsewhere the env() values are unset, so nothing changes. */
    bk-image-viewer::part(toolbar) {
      min-block-size: env(titlebar-area-height, 0px);
      /* The band is as tall as the title bar area: 0 in a browser tab. */
      background: linear-gradient(var(--bk-lightbox-titlebar-bg, var(--bk-media-backdrop)) 0 0) top / 100% env(titlebar-area-height, 0px) no-repeat;
      padding-inline: max(var(--bk-image-viewer-padding, var(--bk-space-3)), var(--bk-safe-start), var(--bk-safe-end), env(titlebar-area-x, 0px), calc(100vw - env(titlebar-area-x, 0px) - env(titlebar-area-width, 100vw)));
      padding-block-start: max(var(--bk-image-viewer-padding, var(--bk-space-3)), var(--bk-safe-top));
    }
    /* Safe areas: the caption, the filmstrip and the arrows keep clear of a notch and the home bar. */
    bk-image-viewer::part(caption), bk-image-viewer::part(filmstrip) { margin-block-end: var(--bk-safe-bottom); }
    bk-image-viewer::part(nav) { margin-inline: max(var(--bk-safe-start), var(--bk-safe-end)); }
    /* The image starts under the title bar: the window controls never lie over it. */
    bk-image-viewer::part(stage) { inset-block-start: env(titlebar-area-height, 0px); }
    /* The details keep clear of the safe areas. They start under the toolbar, so the title bar is never over them. */
    bk-image-viewer::part(details) {
      padding-block-end: calc(var(--bk-image-viewer-details-padding, var(--bk-padding-container, var(--bk-space-4))) + var(--bk-safe-bottom));
      padding-inline: max(var(--bk-image-viewer-details-padding, var(--bk-padding-container, var(--bk-space-4))), var(--bk-safe-start), var(--bk-safe-end));
      /* The full-screen tokens of the viewer's own dialog are not for a dialog of the app in the details. */
      --bk-dialog-width: initial; --bk-dialog-max-width: initial; --bk-dialog-height: initial; --bk-dialog-max-height: initial;
      --bk-dialog-margin: initial; --bk-dialog-radius: initial; --bk-dialog-border: initial; --bk-dialog-shadow: initial;
      --bk-dialog-bg: initial; --bk-dialog-backdrop: initial; --bk-dialog-backdrop-filter: initial;
    }
    /* The close button and the slotted actions sit in the viewer's toolbar and look like its controls. */
    .close, ::slotted([slot="actions"]) {
      --bk-button-ghost-bg: var(--bk-image-viewer-control-bg, var(--bk-media-control-bg));
      --bk-button-neutral-text: var(--bk-image-viewer-control-fg, var(--bk-image-viewer-fg, var(--bk-on-media)));
      --bk-button-neutral-tint: var(--bk-image-viewer-control-hover, var(--bk-hover));
      --bk-button-height-lg: var(--bk-image-viewer-control-size, var(--bk-control-lg));
      --bk-button-radius: var(--bk-image-viewer-control-radius, var(--bk-radius-control, var(--bk-radius-md)));
      --bk-button-icon-size: var(--bk-icon-lg);
    }
  `];

  private get dialogEl(): BkDialog | null { return this.renderRoot?.querySelector("bk-dialog") ?? null; }

  /** The image that shows now. */
  get current(): LightboxItem | undefined {
    return (this.view.length ? this.view : this.items)[this.index];
  }

  /** The inner viewer. */
  get viewer(): BkImageViewer | null { return this.renderRoot?.querySelector("bk-image-viewer") ?? null; }

  /** The width of the shown image in image pixels, as on `<bk-image-viewer>`. It is 0 while unknown and while the lightbox is closed. */
  get naturalWidth() { return this.open ? this.viewer?.naturalWidth ?? 0 : 0; }

  /** The height of the shown image in image pixels, as on `<bk-image-viewer>`. It is 0 while unknown and while the lightbox is closed. */
  get naturalHeight() { return this.open ? this.viewer?.naturalHeight ?? 0 : 0; }

  /** Opens the viewer at `index` (default: the current one). */
  show(index = this.index) {
    this.index = index;
    this.open = true;
  }

  /** Closes the viewer. The focus returns to the element that had it before. */
  close() {
    this.open = false;
  }

  /** Moves to the previous image. It wraps around with `loop`, else it stops at the first image. */
  previous() { this.viewer?.previous(); }

  /** Moves to the next image. It wraps around with `loop`, else it stops at the last image. */
  next() { this.viewer?.next(); }

  protected async getUpdateComplete() {
    const done = await super.getUpdateComplete();
    await this.dialogEl?.updateComplete;
    await this.viewer?.updateComplete;
    return done;
  }

  // ---- gallery (light DOM) ----

  /** Direct children that are or contain an image. */
  private galleryElements() {
    return [...this.children].filter((el): el is HTMLElement =>
      el instanceof HTMLElement && !el.slot && (el instanceof HTMLImageElement || !!el.querySelector("img") || "index" in el.dataset));
  }

  private readGallery(): LightboxItem[] {
    return this.galleryElements().filter((el) => !("index" in el.dataset)).map((el) => {
      const img = el instanceof HTMLImageElement ? el : el.querySelector("img")!;
      const src = img.currentSrc || img.src;
      const href = el instanceof HTMLAnchorElement ? el.href : "";
      const caption = el.dataset.caption ?? img.dataset.caption ?? el.querySelector("figcaption")?.textContent?.trim() ?? "";
      const width = Number(el.dataset.width ?? img.dataset.width) || undefined;
      const height = Number(el.dataset.height ?? img.dataset.height) || undefined;
      return { src, alt: img.alt, caption, full: el.dataset.full || img.dataset.full || href || src, width, height };
    });
  }

  /**
   * Bare `<img>` children (and the image of a child without a link or button, such as a
   * `<figure>`) become keyboard-reachable buttons. Each trigger says that it opens a dialog.
   */
  private onSlotChange() {
    for (const child of this.galleryElements()) {
      const link = child instanceof HTMLAnchorElement ? child : null;
      if (link) {
        if (!link.hasAttribute("aria-haspopup")) link.setAttribute("aria-haspopup", "dialog");
        continue;
      }
      const el = child instanceof HTMLImageElement ? child
        : child.querySelector("a[href], button, [tabindex]") ? null : child.querySelector("img");
      if (!el) continue;
      if (!el.hasAttribute("tabindex")) el.tabIndex = 0;
      if (!el.hasAttribute("role")) el.setAttribute("role", "button");
      if (!el.hasAttribute("aria-haspopup")) el.setAttribute("aria-haspopup", "dialog");
    }
  }

  /** The image that a gallery child opens: its `data-index`, else its position. */
  private indexOf(child: number) {
    const at = Number(this.galleryElements()[child]?.dataset.index);
    return Number.isInteger(at) && at >= 0 ? at : child;
  }

  private galleryIndexOf(e: Event) {
    const path = e.composedPath();
    if (this.dialogEl && path.includes(this.dialogEl)) return -1;
    return this.galleryElements().findIndex((el) => path.includes(el));
  }

  private onGalleryClick = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const i = this.galleryIndexOf(e);
    if (i < 0) return;
    e.preventDefault(); // links open the viewer instead of navigating
    this.show(this.indexOf(i));
  };

  private onGalleryKey = (e: KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    if (!(e.target instanceof HTMLImageElement) || e.target.getAttribute("role") !== "button") return;
    const i = this.galleryIndexOf(e);
    if (i < 0) return;
    e.preventDefault();
    this.show(this.indexOf(i));
  };

  // ---- lifecycle ----

  protected willUpdate(changed: PropertyValues<this>) {
    if (changed.has("open") && !this.open) this.loaded = "";
    const opening = changed.has("open") && this.open;
    if (opening) {
      this.view = this.items.length ? this.items : this.readGallery();
      if (!this.view.length) {
        this.open = false; // nothing to show
        return;
      }
      const active = deepActiveElement();
      this.opener = active instanceof HTMLElement && active !== document.body ? active : null;
    } else if (changed.has("items") && this.open) {
      this.view = this.items.length ? this.items : this.readGallery();
    }
  }

  private onDialogOpen(e: Event) {
    if (e.target !== e.currentTarget) return;
    emitLifecycle(this, "open");
    // The viewer still has the image of the last opening: it does not load again.
    this.viewer?.updateComplete.then(() => this.fireLoad());
  }

  /** Fires `load` once for the image that shows, when the viewer has it. */
  private fireLoad() {
    const viewer = this.viewer;
    if (!this.open || !viewer?.naturalWidth) return;
    const item = this.view[viewer.index];
    const key = `${viewer.index}|${item?.full || item?.src}`;
    if (key === this.loaded) return;
    this.loaded = key;
    this.dispatchEvent(new Event("load"));
  }

  private onLoad(e: Event) {
    // A `load` of the content in the slots can bubble through the viewer.
    if (e.target === e.currentTarget) this.fireLoad();
  }

  private onDialogClose(e: Event) {
    if (e.target !== e.currentTarget) return;
    if (this.open) this.open = false; // closed by Esc
    const opener = this.opener;
    this.opener = null;
    if (opener?.isConnected) opener.focus();
    emitLifecycle(this, "close");
  }

  private onDismiss(e: Event) {
    if (e.target === e.currentTarget) this.close();
  }

  private onChange(e: CustomEvent<ImageViewerChangeDetail>) {
    // A field in the details fires its own `change`: it stays an event of the field.
    if (e.target !== e.currentTarget) return;
    this.index = e.detail.index;
    // The `change` of the viewer stays in the shadow root: the lightbox fires its own.
    emitDetail(this, "change", e.detail);
  }

  // ---- render ----

  render() {
    return html`<div class="gallery" part="gallery"><slot @slotchange=${this.onSlotChange}></slot></div>
      <bk-dialog bare sheet="never" exportparts="dialog" heading=${this.label || this.i18n.t("imageViewer")} .open=${this.open}
          @open=${this.onDialogOpen} @close=${this.onDialogClose}>
        <bk-image-viewer part="viewer" autofocus immersive .items=${this.view} .index=${this.index} ?filmstrip=${this.filmstrip} ?loop=${this.loop}
            ?pageable=${this.pageable} ?first=${this.first} ?last=${this.last} .position=${this.position} .total=${this.total}
            label=${this.label || this.i18n.t("imageViewer")} prev-label=${this.prevLabel} next-label=${this.nextLabel}
            zoom-in-label=${this.zoomInLabel} zoom-out-label=${this.zoomOutLabel} fit-label=${this.fitLabel}
            actual-size-label=${this.actualSizeLabel} error-label=${this.errorLabel} details-label=${this.detailsLabel}
            exportparts="toolbar, counter, zoom-level, stage, image, nav, caption, filmstrip, thumb, details"
            @load=${this.onLoad} @change=${this.onChange} @dismiss=${this.onDismiss}>
          <slot name="details" slot="details"></slot>
          <slot name="actions" slot="actions"></slot>
          <bk-button slot="actions" class="close" part="close" size="lg" icon="close" variant="ghost"
            label=${this.closeLabel || this.i18n.t("close")} @click=${() => this.close()}></bk-button>
        </bk-image-viewer>
      </bk-dialog>`;
  }
}

define("bk-lightbox", BkLightbox);

declare global {
  interface HTMLElementTagNameMap { "bk-lightbox": BkLightbox; }
}

/**
 * Opens a viewer for `items` at `startIndex` without any markup. The function adds a temporary `<bk-lightbox>` to
 * `<body>` and removes it after it closes. It returns the element, for example to listen for `change`.
 * `actions` are elements for the toolbar of the viewer (they go in the `actions` slot). `details` is the element for
 * the `details` slot.
 */
export function openLightbox(items: LightboxItem[], startIndex = 0, options: { filmstrip?: boolean; loop?: boolean; actions?: HTMLElement[]; details?: HTMLElement } = {}): BkLightbox {
  const el = document.createElement("bk-lightbox");
  el.items = items;
  el.filmstrip = !!options.filmstrip;
  el.loop = !!options.loop;
  for (const action of options.actions ?? []) {
    action.slot = "actions";
    el.append(action);
  }
  if (options.details) {
    options.details.slot = "details";
    el.append(options.details);
  }
  el.addEventListener("close", () => {
    const d = el.shadowRoot?.querySelector("bk-dialog")?.shadowRoot?.querySelector("dialog");
    // Let the closing transition play before removing the element.
    Promise.allSettled(d?.getAnimations().map((a) => a.finished) ?? []).then(() => el.remove());
  }, { once: true });
  document.body.append(el);
  el.show(startIndex);
  return el;
}
