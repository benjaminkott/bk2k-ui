import { LitElement, css, html } from "lit";
import { deepActiveElement } from "../internal/anchor.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { emitDetail, emitLifecycle } from "../internal/events.js";
import { adoptLightStyles } from "../internal/light-styles.js";
import { base } from "../internal/styles.js";
import "./bk-dialog.js";
import "./bk-button.js";
import "./bk-image-viewer.js";
import "../icons/set/close.js";
import "#bk/i18n/parts/en/components/bk-lightbox.js";
import "#bk/i18n/parts/de/components/bk-lightbox.js";
import "#bk/i18n/parts/load/components/bk-lightbox.js";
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
class BkLightbox extends LitElement {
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
    view: { state: true }
  };
  opener = null;
  /** The image of the last `load`, so that each image fires once. */
  loaded = "";
  i18n = new LocalizeController(this);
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
  get dialogEl() {
    return this.renderRoot?.querySelector("bk-dialog") ?? null;
  }
  /** The image that shows now. */
  get current() {
    return (this.view.length ? this.view : this.items)[this.index];
  }
  /** The inner viewer. */
  get viewer() {
    return this.renderRoot?.querySelector("bk-image-viewer") ?? null;
  }
  /** The width of the shown image in image pixels, as on `<bk-image-viewer>`. It is 0 while unknown and while the lightbox is closed. */
  get naturalWidth() {
    return this.open ? this.viewer?.naturalWidth ?? 0 : 0;
  }
  /** The height of the shown image in image pixels, as on `<bk-image-viewer>`. It is 0 while unknown and while the lightbox is closed. */
  get naturalHeight() {
    return this.open ? this.viewer?.naturalHeight ?? 0 : 0;
  }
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
  previous() {
    this.viewer?.previous();
  }
  /** Moves to the next image. It wraps around with `loop`, else it stops at the last image. */
  next() {
    this.viewer?.next();
  }
  async getUpdateComplete() {
    const done = await super.getUpdateComplete();
    await this.dialogEl?.updateComplete;
    await this.viewer?.updateComplete;
    return done;
  }
  // ---- gallery (light DOM) ----
  /** Direct children that are or contain an image. */
  galleryElements() {
    return [...this.children].filter((el) => el instanceof HTMLElement && !el.slot && (el instanceof HTMLImageElement || !!el.querySelector("img") || "index" in el.dataset));
  }
  readGallery() {
    return this.galleryElements().filter((el) => !("index" in el.dataset)).map((el) => {
      const img = el instanceof HTMLImageElement ? el : el.querySelector("img");
      const src = img.currentSrc || img.src;
      const href = el instanceof HTMLAnchorElement ? el.href : "";
      const caption = el.dataset.caption ?? img.dataset.caption ?? el.querySelector("figcaption")?.textContent?.trim() ?? "";
      const width = Number(el.dataset.width ?? img.dataset.width) || void 0;
      const height = Number(el.dataset.height ?? img.dataset.height) || void 0;
      return { src, alt: img.alt, caption, full: el.dataset.full || img.dataset.full || href || src, width, height };
    });
  }
  /**
   * Bare `<img>` children (and the image of a child without a link or button, such as a
   * `<figure>`) become keyboard-reachable buttons. Each trigger says that it opens a dialog.
   */
  onSlotChange() {
    for (const child of this.galleryElements()) {
      const link = child instanceof HTMLAnchorElement ? child : null;
      if (link) {
        if (!link.hasAttribute("aria-haspopup"))
          link.setAttribute("aria-haspopup", "dialog");
        continue;
      }
      const el = child instanceof HTMLImageElement ? child : child.querySelector("a[href], button, [tabindex]") ? null : child.querySelector("img");
      if (!el)
        continue;
      if (!el.hasAttribute("tabindex"))
        el.tabIndex = 0;
      if (!el.hasAttribute("role"))
        el.setAttribute("role", "button");
      if (!el.hasAttribute("aria-haspopup"))
        el.setAttribute("aria-haspopup", "dialog");
    }
  }
  /** The image that a gallery child opens: its `data-index`, else its position. */
  indexOf(child) {
    const at = Number(this.galleryElements()[child]?.dataset.index);
    return Number.isInteger(at) && at >= 0 ? at : child;
  }
  galleryIndexOf(e) {
    const path = e.composedPath();
    if (this.dialogEl && path.includes(this.dialogEl))
      return -1;
    return this.galleryElements().findIndex((el) => path.includes(el));
  }
  onGalleryClick = (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
      return;
    const i = this.galleryIndexOf(e);
    if (i < 0)
      return;
    e.preventDefault();
    this.show(this.indexOf(i));
  };
  onGalleryKey = (e) => {
    if (e.key !== "Enter" && e.key !== " ")
      return;
    if (!(e.target instanceof HTMLImageElement) || e.target.getAttribute("role") !== "button")
      return;
    const i = this.galleryIndexOf(e);
    if (i < 0)
      return;
    e.preventDefault();
    this.show(this.indexOf(i));
  };
  // ---- lifecycle ----
  willUpdate(changed) {
    if (changed.has("open") && !this.open)
      this.loaded = "";
    const opening = changed.has("open") && this.open;
    if (opening) {
      this.view = this.items.length ? this.items : this.readGallery();
      if (!this.view.length) {
        this.open = false;
        return;
      }
      const active = deepActiveElement();
      this.opener = active instanceof HTMLElement && active !== document.body ? active : null;
    } else if (changed.has("items") && this.open) {
      this.view = this.items.length ? this.items : this.readGallery();
    }
  }
  onDialogOpen(e) {
    if (e.target !== e.currentTarget)
      return;
    emitLifecycle(this, "open");
    this.viewer?.updateComplete.then(() => this.fireLoad());
  }
  /** Fires `load` once for the image that shows, when the viewer has it. */
  fireLoad() {
    const viewer = this.viewer;
    if (!this.open || !viewer?.naturalWidth)
      return;
    const item = this.view[viewer.index];
    const key = `${viewer.index}|${item?.full || item?.src}`;
    if (key === this.loaded)
      return;
    this.loaded = key;
    this.dispatchEvent(new Event("load"));
  }
  onLoad(e) {
    if (e.target === e.currentTarget)
      this.fireLoad();
  }
  onDialogClose(e) {
    if (e.target !== e.currentTarget)
      return;
    if (this.open)
      this.open = false;
    const opener = this.opener;
    this.opener = null;
    if (opener?.isConnected)
      opener.focus();
    emitLifecycle(this, "close");
  }
  onDismiss(e) {
    if (e.target === e.currentTarget)
      this.close();
  }
  onChange(e) {
    if (e.target !== e.currentTarget)
      return;
    this.index = e.detail.index;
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
function openLightbox(items, startIndex = 0, options = {}) {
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
    Promise.allSettled(d?.getAnimations().map((a) => a.finished) ?? []).then(() => el.remove());
  }, { once: true });
  document.body.append(el);
  el.show(startIndex);
  return el;
}
export {
  BkLightbox,
  openLightbox
};
//# sourceMappingURL=bk-lightbox.js.map
