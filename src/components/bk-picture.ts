import { LitElement, css, html, nothing } from "lit";
import { styleMap } from "lit/directives/style-map.js";
import { define } from "../internal/define.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";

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
 *   shows all of it). Without `ratio` the image keeps its own ratio.
 * - The image loads lazily; `loading="eager"` for the first picture of a page.
 * - `srcset` and `sizes` pass to the image. For a video or an image with its own attributes, put an
 *   `<img>` or a `<video>` in the default slot instead of `src`.
 * - A `caption` slot makes it a figure: the caption stands below the picture.
 * - `alt=""` marks a decorative picture.
 *
 * Content, not a container: no border, shadow or padding.
 *
 * @slot - Your own `<img>`, `<video>` or inline `<svg>` (an illustration in the colours of the palette), instead of `src`. An `<svg>` covers a fixed `ratio` with `preserveAspectRatio="xMidYMid slice"`.
 * @slot caption - The caption under the picture (the picture becomes a `<figure>`).
 * @csspart frame - The box of the picture.
 * @csspart image - The `<img>` made from `src`.
 * @csspart caption - The caption.
 * @cssprop --bk-picture-radius - Corner radius (default --bk-radius-container, else --bk-radius-lg).
 * @cssprop --bk-picture-bg - Placeholder background while the image loads (default --bk-layer-sunken-bg).
 * @cssprop --bk-picture-ratio - Aspect ratio when `ratio` is not set (default auto: the image's own).
 * @cssprop --bk-picture-caption-gap - Space between the picture and its caption (default --bk-space-lines).
 * @cssprop --bk-picture-caption-fg - Colour of the caption (default --bk-text-muted).
 * @cssprop --bk-picture-caption-size - Size of the caption (default --bk-text-sm).
 *
 * @a11y The image takes `alt`; `alt=""` hides it from assistive technology. With a caption the
 *   element renders a `<figure>` with a `<figcaption>`.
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
    loaded: { state: true },
  };

  /** Address of the image. */
  declare src: string;
  /** Text of the image; `""` for a decorative picture. */
  declare alt: string;
  /** Candidate images for the browser (passed to the `<img>`). */
  declare srcset: string | undefined;
  /** Layout widths for `srcset`. */
  declare sizes: string | undefined;
  /** Aspect ratio of the box, as in CSS (`16/9`, `1`). Unset: the image's own ratio. */
  declare ratio: string | undefined;
  /** How the image fills a box with `ratio`: `cover` (default, crops) or `contain` (shows all). */
  declare fit: "cover" | "contain";
  /** `lazy` (default) or `eager`. */
  declare loading: "lazy" | "eager";
  private declare loaded: boolean;

  private slots = new SlotController(this);

  constructor() {
    super();
    this.src = "";
    this.alt = "";
    this.fit = "cover";
    this.loading = "lazy";
    this.loaded = false;
  }

  static styles = [base, css`
    :host { display: block; min-inline-size: 0; }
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
    .caption { color: var(--bk-picture-caption-fg, var(--bk-text-muted)); font-size: var(--bk-picture-caption-size, var(--bk-text-sm)); line-height: var(--bk-line-height-body); }
    @media (forced-colors: active) { .frame { border: var(--bk-border-width) solid CanvasText; } }
  `];

  protected willUpdate(changed: Map<PropertyKey, unknown>) {
    if (changed.has("src")) this.loaded = false;
  }

  private frame() {
    return html`<div class=${this.loaded || !this.src ? "frame loaded" : "frame"} part="frame" style=${styleMap({ "--_bk-picture-ratio": this.ratio || undefined })}>
      ${this.src
        ? html`<img part="image" src=${this.src} alt=${this.alt} srcset=${this.srcset || nothing} sizes=${this.sizes || nothing}
            loading=${this.loading} decoding="async" @load=${() => { this.loaded = true; }} />`
        : html`<slot></slot>`}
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
