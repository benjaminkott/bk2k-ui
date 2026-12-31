import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { keyed } from "lit/directives/keyed.js";
import { styleMap } from "../internal/style-map.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { LinkController } from "../internal/link.js";
import { resizeObserver } from "../internal/server.js";
import { SlotController } from "../internal/slots.js";
import { base, interactive } from "../internal/styles.js";
import "./bk-button.js";
import "./bk-icon.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-picture.js";
import "#bk/i18n/parts/de/components/bk-picture.js";
import "#bk/i18n/parts/load/components/bk-picture.js";
// end of texts
export type { NavigateDetail } from "../internal/link.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/error.js";
import "../icons/set/image.js";
import "../icons/set/refresh.js";
// end of icons

/** Detail of the `load` event of `bk-picture`. */
export interface PictureLoadDetail { src: string; naturalWidth: number; naturalHeight: number; }
/** Detail of the `error` event of `bk-picture`. */
export interface PictureErrorDetail { src: string; }

/**
 * A picture in a layout: a hero image, a product photo, a portrait, a picture in an article. It
 * fills the width of its column and keeps an aspect ratio. It uses the corner radius of the containers and
 * shows a calm placeholder until the image loads.
 *
 * ```html
 * <bk-picture src="/oak.jpg" alt="A table top of five oak boards" ratio="16/9"></bk-picture>
 * ```
 *
 * - `ratio` sets the aspect ratio (`16/9`, `1`, `3/2`). The image covers the box (`fit="contain"`
 *   shows all of it). Without `ratio` the image keeps its own ratio. `4:3` is the same as `4/3`.
 *   `--bk-picture-ratio` does the same from a stylesheet: the image covers the box too.
 * - `--bk-picture-width` sets a fixed width for the picture instead of the width of its column: a
 *   thumbnail in a row of pictures or in a table row. Set it in a class of the app.
 * - The image loads lazily. Use `loading="eager"` for the first picture of a page.
 * - The element sets `srcset` and `sizes` on the image. For a video or an image with its own attributes, put an
 *   `<img>` or a `<video>` in the default slot instead of `src`.
 * - A `caption` slot makes it a figure: the caption is below the picture.
 * - `alt=""` marks a decorative picture.
 * - The image fades in when it has loaded. An image from the cache shows at once.
 * - A new `src` shows the old image until the new one has loaded: a gallery or a preview
 *   that changes its picture does not flash the placeholder.
 * - An image that cannot load shows a message and a button that loads it again (`error-label` and
 *   `retry-label` change the texts). A picture narrower than `--bk-picture-error-min-width` (a
 *   thumbnail in a list row) shows the error icon, with the message as its name and tooltip, and an icon-only
 *   retry button.
 * - A picture without `src` and without content in the default slot shows an empty frame: the
 *   placeholder background, the corners, the ratio and a quiet image icon. The `empty` slot replaces
 *   the icon. Without `ratio`, an empty frame has the ratio 4/3.
 * - A loaded image has no background behind it. `--bk-picture-loaded-bg` sets one behind a
 *   transparent image (a PNG thumbnail).
 *
 * - `href` makes the picture a link. The link covers the frame, so a click anywhere opens it. `alt`
 *   names the link, so set a text. The element sets `target`, `rel` and `download` on the link. The frame
 *   shows the hover and pressed tint of the library and the focus ring of the keyboard.
 *
 * It is content, not a container: it has no border, shadow or padding.
 *
 * @slot - Your own `<img>`, `<video>` or inline `<svg>` (an illustration in the colours of the palette), instead of `src`. An `<svg>` covers a fixed `ratio` with `preserveAspectRatio="xMidYMid slice"`.
 * @slot caption - The caption under the picture (the picture becomes a `<figure>`).
 * @slot empty - The content of an empty frame (no `src`, no default slot content), instead of the image icon.
 * @csspart frame - The box of the picture.
 * @csspart image - The `<img>` made from `src`.
 * @csspart caption - The caption.
 * @csspart link - The link that covers the frame of a picture with `href`.
 * @csspart error - The message and the retry button of an image that cannot load (the icon and an icon-only button in a small picture).
 * @csspart placeholder - The content of an empty frame: the image icon or the `empty` slot.
 * @cssprop --bk-picture-width - Width of the picture (default auto: the width of its column).
 * @cssprop --bk-picture-radius - Corner radius (default --bk-radius-container, else --bk-radius-lg).
 * @cssprop --bk-picture-bg - Placeholder background while the image loads, of an empty frame and of a failed image (default --bk-layer-sunken-bg).
 * @cssprop --bk-picture-loaded-bg - Background behind a loaded image, seen through a transparent image (default none).
 * @cssprop --bk-picture-placeholder-color - Colour of the icon of an empty frame and of the error icon in a small picture (default --bk-text-faint).
 * @cssprop --bk-picture-placeholder-icon-size - Size of the icon of an empty frame and of the error icon in a small picture (default --bk-icon-lg).
 * @cssprop --bk-picture-error-min-width - Below this width, an image that cannot load shows the error icon and an icon-only retry button (default 5 × --bk-control-md).
 * @cssprop --bk-picture-ratio - Aspect ratio when `ratio` is not set (default auto: the image's own).
 * @cssprop --bk-picture-caption-gap - Space between the picture and its caption (default --bk-space-lines).
 * @cssprop --bk-picture-caption-fg - Colour of the caption (default --bk-text-muted).
 * @cssprop --bk-picture-caption-size - Size of the caption (default --bk-text-sm).
 * @cssprop --bk-picture-hover-bg - Tint over a picture with `href` on hover (default --bk-hover).
 * @cssprop --bk-picture-pressed-bg - Tint over a picture with `href` while it is pressed (default --bk-pressed).
 * @cssprop --bk-picture-error-fg - Colour of the message of an image that cannot load (default --bk-text-muted).
 *
 * @a11y The image uses `alt`. `alt=""` hides it from assistive technology. With `href` the picture is a
 *   native link named by `alt`, and the image itself is decoration. With a caption the
 *   element renders a `<figure>` with a `<figcaption>`. The message of an image that cannot load is
 *   visible text. The retry button is a native button. In a small picture the error icon is an image
 *   with the message as its name and tooltip, and the retry button has the retry text as its name. The icon of an empty frame is decoration.
 * @fires {CustomEvent<PictureLoadDetail>} load - Fires when the image of `src` has loaded. `detail` is `{ src, naturalWidth, naturalHeight }`. It bubbles and is composed: the native `load` of the inner `<img>` does not leave the shadow root. A viewer reads the size of the stage from it. An image that comes from the cache fires it too.
 * @fires {CustomEvent<PictureErrorDetail>} error - Fires when the image of `src` cannot load. `detail` is `{ src }`. It bubbles and is composed. A gallery tile reads it to show its own state. A retry that fails fires it again.
 * @fires {CustomEvent<NavigateDetail>} navigate - Fires on a plain click on the link (primary button, no modifier key, no other `target`, no `download`). `detail.href` is the resolved address. It bubbles, is composed and is cancelable. `preventDefault()` stops the browser, and the router of the app handles the navigation.
 * @tag bk-picture
 */
export class BkPicture extends BkElement {
  static properties = {
    src: {},
    alt: {},
    srcset: {},
    sizes: {},
    ratio: { reflect: true },
    fit: { reflect: true, useDefault: true },
    loading: {},
    href: {},
    target: {},
    rel: {},
    download: {},
    errorLabel: { attribute: "error-label" },
    retryLabel: { attribute: "retry-label" },
    loaded: { state: true },
    failed: { state: true },
    previous: { state: true },
    attempt: { state: true },
    compact: { state: true },
  };

  /** Address of the image. */
  declare src: string;
  /** Text of the image; `""` for a decorative picture. */
  declare alt: string;
  /** Candidate images for the browser (passed to the `<img>`). */
  declare srcset: string | undefined;
  /** Layout widths for `srcset`. */
  declare sizes: string | undefined;
  /** Aspect ratio of the box, as in CSS (`16/9`, `1`; `4:3` also works). Unset: the image's own ratio. */
  declare ratio: string | undefined;
  /** How the image fills a box with `ratio`: `cover` (default, crops) or `contain` (shows all). */
  declare fit: "cover" | "contain";
  /** `lazy` (default) or `eager`. */
  declare loading: "lazy" | "eager";
  /** Makes the picture a link. */
  declare href: string | undefined;
  /** Link target. The picture sets it on the link when `href` is set. */
  declare target: string | undefined;
  /** Link relation. Default `noopener noreferrer` with `target="_blank"`. */
  declare rel: string | undefined;
  /** File name for a download. The picture sets it on the link when `href` is set. */
  declare download: string | undefined;
  /** The message of an image that cannot load (default: i18n `imageError`). */
  declare errorLabel: string;
  /** The text of the retry button (default: i18n `pictureRetry`). */
  declare retryLabel: string;
  private declare loaded: boolean;
  private declare failed: boolean;
  /** The last image that loaded: it stays in view until the image of a new `src` has loaded. */
  private declare previous: string;
  /** Counts the retries: a new count makes a new `<img>`, which loads the image again. */
  private declare attempt: number;
  /** The picture is narrower than `--bk-picture-error-min-width`: a failed image shows only the icon. */
  private declare compact: boolean;

  private slots = new SlotController(this);
  private i18n = new LocalizeController(this);
  /** Watches the frame and the probe while the image has failed, to compare their widths. */
  private sizer = resizeObserver(() => this.measure());

  private links = new LinkController(this);

  constructor() {
    super();
    this.src = "";
    this.alt = "";
    this.fit = "cover";
    this.loading = "lazy";
    this.loaded = false;
    this.failed = false;
    this.previous = "";
    this.attempt = 0;
    this.compact = false;
    this.errorLabel = "";
    this.retryLabel = "";
  }

  static styles = [base, interactive, css`
    :host { display: block; min-inline-size: 0; inline-size: var(--bk-picture-width, auto); }
    figure { margin: 0; display: grid; gap: var(--bk-picture-caption-gap, var(--bk-space-lines)); }
    .frame {
      position: relative; overflow: hidden; aspect-ratio: var(--_bk-picture-ratio, var(--bk-picture-ratio, auto));
      border-radius: var(--bk-picture-radius, var(--bk-radius-container, var(--bk-radius-lg)));
      background: var(--bk-picture-bg, var(--bk-layer-sunken-bg));
    }
    .frame.loaded { background: var(--bk-picture-loaded-bg, none); }
    /* An empty frame and a small failed picture have no image to give the ratio. */
    .frame:is(.empty, .compact) { aspect-ratio: var(--_bk-picture-ratio, var(--bk-picture-ratio, 4/3)); }
    .frame.compact .image { display: none; }
    .placeholder, .error.compact {
      position: absolute; inset: 0; display: grid; place-items: center; min-block-size: 0; padding: 0;
      color: var(--bk-picture-placeholder-color, var(--bk-text-faint));
      /* The size inherits into an icon in the empty slot too. */
      --bk-icon-size: var(--bk-picture-placeholder-icon-size, var(--bk-icon-lg));
    }
    .error.compact { grid-auto-flow: column; place-content: center; gap: var(--bk-space-1); }
    .error-probe { position: absolute; inline-size: var(--bk-picture-error-min-width, calc(5 * var(--bk-control-md))); block-size: 0; visibility: hidden; pointer-events: none; }
    img, ::slotted(:is(img, video, svg)) {
      display: block; inline-size: 100%; block-size: auto; max-inline-size: 100%;
    }
    /* The image covers the box when a ratio (the attribute or the token) fixes its height. Without one the
       height of the frame is auto, the 100% is auto too, and the image keeps its own ratio. */
    img, ::slotted(:is(img, video, svg)) { block-size: 100%; object-fit: cover; }
    :host([fit="contain"]) :is(img, ::slotted(:is(img, video))) { object-fit: contain; }
    /* The link of a picture with href covers the frame; the retry button lies above it. */
    .link {
      position: absolute; inset: 0; z-index: 1; border-radius: inherit;
      --_bk-interactive-hover: var(--bk-picture-hover-bg, var(--bk-hover));
      --_bk-interactive-pressed: var(--bk-picture-pressed-bg, var(--bk-pressed));
      --_bk-interactive-focus-offset: var(--bk-focus-offset-inset);
    }
    .error bk-button { position: relative; z-index: 2; }
    /* The image fades in once it has loaded. */
    .image { opacity: 0; transition: opacity var(--bk-duration) var(--bk-ease); }
    .image.in { opacity: 1; }
    .image.failed { visibility: hidden; }
    /* While the next image loads, the last one keeps the box; the next one lies over it. */
    .frame.swap .image:not(.in) { position: absolute; inset: 0; block-size: 100%; object-fit: cover; }
    :host([fit="contain"]) .frame.swap .image:not(.in) { object-fit: contain; }
    .error {
      display: grid; place-content: center; justify-items: center; gap: var(--bk-space-2);
      min-block-size: calc(4 * var(--bk-control-md)); padding: var(--bk-space-4); text-align: center;
      color: var(--bk-picture-error-fg, var(--bk-text-muted)); font-size: var(--bk-text-sm); line-height: var(--bk-line-height-body);
    }
    :host([ratio]) .error { position: absolute; inset: 0; min-block-size: 0; }
    .error:not(.compact) bk-icon { --bk-icon-size: var(--bk-icon-lg); }
    @media (prefers-reduced-motion: reduce) { .image { transition: none; } }
    .caption { color: var(--bk-picture-caption-fg, var(--bk-text-muted)); font-size: var(--bk-picture-caption-size, var(--bk-text-sm)); line-height: var(--bk-line-height-body); }
    @media (forced-colors: active) { .frame { border: var(--bk-border-width) solid CanvasText; } }
  `];

  protected willUpdate(changed: Map<PropertyKey, unknown>) {
    if (changed.has("src")) {
      const old = changed.get("src") as string | undefined;
      // The last image stays in view while the new one loads. A failed image leaves nothing to keep.
      this.previous = this.loaded && !this.failed && old ? old : this.loaded ? "" : this.previous;
      if (!this.src) this.previous = "";
      this.loaded = false;
      this.failed = false;
    }
    if (!this.failed) this.compact = false;
  }

  protected updated(changed: Map<PropertyKey, unknown>) {
    if (changed.has("failed")) {
      const frame = this.renderRoot.querySelector(".frame"), probe = this.renderRoot.querySelector(".error-probe");
      this.sizer.disconnect();
      // The frame changes with the layout; the probe changes with the token.
      if (this.failed && frame && probe) { this.sizer.observe(frame); this.sizer.observe(probe); }
    }
    // An image from the cache can be complete before its load event: it shows at once.
    const img = this.renderRoot.querySelector<HTMLImageElement>("img.image");
    if (img && !this.loaded && !this.failed && img.complete && img.naturalWidth) this.onLoad();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.sizer.disconnect();
  }

  private measure() {
    const frame = this.renderRoot.querySelector(".frame"), probe = this.renderRoot.querySelector(".error-probe");
    if (!frame || !probe) return;
    const compact = frame.getBoundingClientRect().width < probe.getBoundingClientRect().width;
    if (compact !== this.compact) this.compact = compact;
  }

  private onLoad() {
    // An image from the cache was reported when it was complete: its own load event comes after that.
    if (this.loaded) return;
    this.loaded = true;
    this.previous = "";
    const img = this.renderRoot.querySelector<HTMLImageElement>("img.image");
    emitDetail<PictureLoadDetail>(this, "load", { src: this.src, naturalWidth: img?.naturalWidth ?? 0, naturalHeight: img?.naturalHeight ?? 0 });
  }

  private onError() {
    this.failed = true;
    this.previous = "";
    emitDetail<PictureErrorDetail>(this, "error", { src: this.src });
  }

  private retry(event: Event) {
    // The click does not reach a clickable parent (a tile).
    event.stopPropagation();
    this.failed = false;
    this.attempt++;
  }

  /** The link that covers the frame of a picture with `href`. */
  private cover() {
    if (!this.href) return nothing;
    return html`<a class="link interactive" part="link" href=${this.links.href(this.href)} @click=${this.links.click} target=${ifDefined(this.target)}
      rel=${ifDefined(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : undefined))}
      download=${ifDefined(this.download)} aria-label=${this.alt || nothing}></a>`;
  }

  private frame() {
    const swap = !!this.previous && !this.loaded;
    const own = !this.src && this.slots.has("");
    const empty = !this.src && !own;
    const compact = this.failed && this.compact;
    const message = this.errorLabel || this.i18n.t("imageError");
    return html`<div class="frame ${this.loaded || own ? "loaded" : ""} ${empty ? "empty" : ""} ${compact ? "compact" : ""} ${swap ? "swap" : ""}" part="frame" style=${styleMap({ "--_bk-picture-ratio": this.ratio?.replace(":", "/") || undefined })}>
      ${swap ? html`<img class="previous" src=${this.previous} alt="" aria-hidden="true" decoding="async" />` : nothing}
      ${this.src
        ? keyed(`${this.src}|${this.attempt}`, html`<img class="image ${this.loaded ? "in" : ""} ${this.failed ? "failed" : ""}" part="image"
            src=${this.src} alt=${this.href ? "" : this.alt} srcset=${this.srcset || nothing} sizes=${this.sizes || nothing}
            loading=${this.loading} decoding="async" @load=${this.onLoad} @error=${this.onError} />`)
        : html`<slot></slot>`}
      ${empty ? html`<div class="placeholder" part="placeholder"><slot name="empty"><bk-icon name="image"></bk-icon></slot></div>` : nothing}
      ${!this.failed ? nothing : compact ? html`<div class="error compact" part="error">
        <bk-icon name="error" label=${message} title=${message}></bk-icon>
        <bk-button size="sm" variant="ghost" icon="refresh" label=${this.retryLabel || this.i18n.t("pictureRetry")} @click=${this.retry}></bk-button>
      </div>` : html`<div class="error" part="error">
        <bk-icon name="error"></bk-icon>
        <span>${message}</span>
        <bk-button size="sm" variant="outline" icon="refresh" @click=${this.retry}>${this.retryLabel || this.i18n.t("pictureRetry")}</bk-button>
      </div>`}
      ${this.cover()}
      ${this.failed ? html`<span class="error-probe" aria-hidden="true"></span>` : nothing}
    </div>`;
  }

  render() {
    const caption = this.slots.has("caption");
    // The caption slot is always there, so a caption that comes later shows.
    const slot = html`<figcaption class="caption" part="caption" ?hidden=${!caption}><slot name="caption"></slot></figcaption>`;
    return caption ? html`<figure>${this.frame()}${slot}</figure>` : html`${this.frame()}<div hidden>${slot}</div>`;
  }
}

define("bk-picture", BkPicture);

declare global {
  interface HTMLElementTagNameMap { "bk-picture": BkPicture; }
}
