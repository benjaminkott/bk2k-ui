import { LitElement, css, html, nothing } from "lit";
import { keyed } from "lit/directives/keyed.js";
import { styleMap } from "lit/directives/style-map.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";
import "./bk-button.js";
import "./bk-icon.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/error.js";
import "../icons/set/refresh.js";
// end of icons

/**
 * A picture in a layout: a hero image, a product photo, a portrait, a picture in an article. It
 * fills the width of its column, keeps an aspect ratio, takes the corners of the containers and
 * shows a calm placeholder until the image loads.
 *
 * ```html
 * <bk-picture src="/oak.jpg" alt="A table top of five oak boards" ratio="16/9"></bk-picture>
 * ```
 *
 * - `ratio` fixes the aspect ratio (`16/9`, `1`, `3/2`); the image covers the box (`fit="contain"`
 *   shows all of it). Without `ratio` the image keeps its own ratio. `4:3` is the same as `4/3`.
 * - `--bk-picture-width` gives the picture a fixed width instead of the width of its column: a
 *   thumbnail in a row of pictures or in a table row. Set it in a class of the app.
 * - The image loads lazily; `loading="eager"` for the first picture of a page.
 * - `srcset` and `sizes` pass to the image. For a video or an image with its own attributes, put an
 *   `<img>` or a `<video>` in the default slot instead of `src`.
 * - A `caption` slot makes it a figure: the caption stands below the picture.
 * - `alt=""` marks a decorative picture.
 * - The image fades in when it has loaded. An image from the cache shows at once.
 * - A new `src` keeps the old image in view until the new one has loaded: a gallery or a preview
 *   that changes its picture does not flash the placeholder.
 * - An image that cannot load shows a message and a button that loads it again (`error-label`,
 *   `retry-label` change their texts).
 *
 * Content, not a container: no border, shadow or padding.
 *
 * @slot - Your own `<img>`, `<video>` or inline `<svg>` (an illustration in the colours of the palette), instead of `src`. An `<svg>` covers a fixed `ratio` with `preserveAspectRatio="xMidYMid slice"`.
 * @slot caption - The caption under the picture (the picture becomes a `<figure>`).
 * @csspart frame - The box of the picture.
 * @csspart image - The `<img>` made from `src`.
 * @csspart caption - The caption.
 * @csspart error - The message and the retry button of an image that cannot load.
 * @cssprop --bk-picture-width - Width of the picture (default auto: the width of its column).
 * @cssprop --bk-picture-radius - Corner radius (default --bk-radius-container, else --bk-radius-lg).
 * @cssprop --bk-picture-bg - Placeholder background while the image loads (default --bk-layer-sunken-bg).
 * @cssprop --bk-picture-ratio - Aspect ratio when `ratio` is not set (default auto: the image's own).
 * @cssprop --bk-picture-caption-gap - Space between the picture and its caption (default --bk-space-lines).
 * @cssprop --bk-picture-caption-fg - Colour of the caption (default --bk-text-muted).
 * @cssprop --bk-picture-caption-size - Size of the caption (default --bk-text-sm).
 * @cssprop --bk-picture-error-fg - Colour of the message of an image that cannot load (default --bk-text-muted).
 *
 * @a11y The image takes `alt`; `alt=""` hides it from assistive technology. With a caption the
 *   element renders a `<figure>` with a `<figcaption>`. The message of an image that cannot load is
 *   visible text; the retry button is a native button.
 * @tag bk-picture
 */
export class BkPicture extends LitElement {
  static properties = {
    src: {},
    alt: {},
    srcset: {},
    sizes: {},
    ratio: { reflect: true },
    fit: { reflect: true },
    loading: {},
    errorLabel: { attribute: "error-label" },
    retryLabel: { attribute: "retry-label" },
    loaded: { state: true },
    failed: { state: true },
    previous: { state: true },
    attempt: { state: true },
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

  private slots = new SlotController(this);
  private i18n = new LocalizeController(this);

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
    this.errorLabel = "";
    this.retryLabel = "";
  }

  static styles = [base, css`
    :host { display: block; min-inline-size: 0; inline-size: var(--bk-picture-width, auto); }
    figure { margin: 0; display: grid; gap: var(--bk-picture-caption-gap, var(--bk-space-lines)); }
    .frame {
      position: relative; overflow: hidden; aspect-ratio: var(--_bk-picture-ratio, var(--bk-picture-ratio, auto));
      border-radius: var(--bk-picture-radius, var(--bk-radius-container, var(--bk-radius-lg)));
      background: var(--bk-picture-bg, var(--bk-layer-sunken-bg));
    }
    .frame.loaded { background: none; }
    img, ::slotted(:is(img, video, svg)) {
      display: block; inline-size: 100%; block-size: auto; max-inline-size: 100%;
    }
    :host([ratio]) :is(img, ::slotted(:is(img, video, svg))) { block-size: 100%; object-fit: cover; }
    :host([ratio][fit="contain"]) :is(img, ::slotted(:is(img, video))) { object-fit: contain; }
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
    .error bk-icon { --bk-icon-size: var(--bk-icon-lg); }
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
  }

  protected updated() {
    // An image from the cache can be complete before its load event: it shows at once.
    const img = this.renderRoot.querySelector<HTMLImageElement>("img.image");
    if (img && !this.loaded && !this.failed && img.complete && img.naturalWidth) this.onLoad();
  }

  private onLoad() {
    this.loaded = true;
    this.previous = "";
  }

  private onError() {
    this.failed = true;
    this.previous = "";
  }

  private retry() {
    this.failed = false;
    this.attempt++;
  }

  private frame() {
    const swap = !!this.previous && !this.loaded;
    return html`<div class="frame ${this.loaded || !this.src ? "loaded" : ""} ${swap ? "swap" : ""}" part="frame" style=${styleMap({ "--_bk-picture-ratio": this.ratio?.replace(":", "/") || undefined })}>
      ${swap ? html`<img class="previous" src=${this.previous} alt="" aria-hidden="true" decoding="async" />` : nothing}
      ${this.src
        ? keyed(`${this.src}|${this.attempt}`, html`<img class="image ${this.loaded ? "in" : ""} ${this.failed ? "failed" : ""}" part="image"
            src=${this.src} alt=${this.alt} srcset=${this.srcset || nothing} sizes=${this.sizes || nothing}
            loading=${this.loading} decoding="async" @load=${this.onLoad} @error=${this.onError} />`)
        : html`<slot></slot>`}
      ${this.failed ? html`<div class="error" part="error">
        <bk-icon name="error"></bk-icon>
        <span>${this.errorLabel || this.i18n.t("imageError")}</span>
        <bk-button size="sm" variant="outline" icon="refresh" @click=${this.retry}>${this.retryLabel || this.i18n.t("pictureRetry")}</bk-button>
      </div>` : nothing}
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
