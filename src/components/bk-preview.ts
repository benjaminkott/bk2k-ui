import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";

/**
 * A page shown small: an `<iframe>` that lays the page out at a fixed width (`viewport`) and is
 * scaled to the room it has. The page looks as on a screen of that width, however small the box is.
 *
 * ```html
 * <bk-card href="/projects/site">
 *   <bk-preview slot="media" src="https://view.example.com/site/" label="Home page of the site"></bk-preview>
 * </bk-card>
 * <bk-preview src="https://view.example.com/site/" viewport="390" interactive label="The site on a phone"></bk-preview>
 * ```
 *
 * - Without `interactive` it is a picture of the page: it fills its box, takes no pointer and no
 *   focus, has no scroll bar, and loads when it comes near the screen. With `label` it is an image
 *   with that name, without one it is decorative.
 * - With `interactive` it is a stage: the page can be used and scrolled. It is as wide as
 *   `viewport` and gets smaller only when the box is narrower; in a wider box it stands in the
 *   middle. `label` is the title of the frame.
 * - `src` is the address of the page, `srcdoc` its markup (a page the app made itself). `poster`
 *   is a picture that shows until the page is there. Without `src` and `srcdoc` only the picture
 *   shows: a screenshot costs less than a live page in a long list.
 * - The box needs a height: it has the ratio `--bk-preview-ratio` (16 / 10) by default. For a
 *   stage that fills its place, give the element a `block-size` and set the ratio to `auto`.
 * - `sandbox` and `referrerpolicy` go to the frame as they are. The element shows a page of
 *   another origin as the browser does: what the page may do is the frame's business.
 *
 * Content, no surface: it draws no border, no shadow and no device around the page. Put it in the
 * `media` slot of a `<bk-card>` or in a `<bk-surface>`.
 *
 * @csspart frame - The `<iframe>`.
 * @csspart poster - The picture of `poster`.
 * @cssprop --bk-preview-ratio - Width to height of the box (default 16 / 10; `auto`: the element's own `block-size`).
 * @cssprop --bk-preview-bg - Background behind the page and while it loads (default --bk-layer-sunken-bg).
 * @fires load - The page in the frame is there. Does not bubble, like the `load` of an `<iframe>`.
 *
 * @tag bk-preview
 */
export class BkPreview extends LitElement {
  static properties = {
    src: {},
    srcdoc: {},
    viewport: { type: Number },
    interactive: { type: Boolean, reflect: true },
    label: {},
    poster: {},
    sandbox: {},
    referrerpolicy: {},
    loaded: { state: true },
  };

  /** Address of the page. */
  declare src: string | undefined;
  /** Markup of the page, instead of `src`. */
  declare srcdoc: string | undefined;
  /** The width in px that the page is laid out at (default 1280). */
  declare viewport: number;
  /** A stage: the page can be used and scrolled, and is never larger than `viewport`. */
  declare interactive: boolean;
  /** Accessible name: of the picture, or the title of the frame with `interactive`. */
  declare label: string;
  /** Address of a picture that shows until the page is there. Without `src` and `srcdoc` only the picture shows. */
  declare poster: string | undefined;
  /** The `sandbox` of the frame, as on an `<iframe>`. */
  declare sandbox: string | undefined;
  /** The `referrerpolicy` of the frame, as on an `<iframe>`. */
  declare referrerpolicy: string | undefined;
  private declare loaded: boolean;

  private internals = this.attachInternals();
  private sizer = new ResizeObserver(([entry]) => this.fit(entry.contentRect.width, entry.contentRect.height));
  private box = { width: 0, height: 0 };

  constructor() {
    super();
    this.viewport = 1280;
    this.interactive = false;
    this.label = "";
    this.loaded = false;
  }

  static styles = [base, css`
    :host {
      display: block; position: relative; overflow: hidden; min-inline-size: 0;
      aspect-ratio: var(--bk-preview-ratio, 16 / 10);
      background: var(--bk-preview-bg, var(--bk-layer-sunken-bg));
    }
    /* The view is as large as the scaled page; the frame in it has the size of the viewport and is scaled from its corner. */
    .view { position: relative; inline-size: var(--_bk-preview-w, 100%); block-size: 100%; margin-inline: auto; overflow: hidden; }
    iframe {
      position: absolute; inset-block-start: 0; inset-inline-start: 0; border: 0;
      inline-size: var(--_bk-preview-vw, 100%); block-size: var(--_bk-preview-vh, 100%);
      transform: scale(var(--_bk-preview-s, 1)); transform-origin: 0 0;
    }
    :host(:dir(rtl)) iframe { transform-origin: 100% 0; }
    :host(:not([interactive])) iframe { pointer-events: none; }
    .poster { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; object-fit: cover; object-position: top; }
    @media (forced-colors: active) { :host { border: var(--bk-border-width) solid CanvasText; } }
  `];

  connectedCallback() {
    super.connectedCallback();
    this.sizer.observe(this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.sizer.disconnect();
  }

  protected willUpdate(changed: PropertyValues<this>) {
    if (changed.has("src") || changed.has("srcdoc")) this.loaded = false;
    if (changed.has("viewport") || changed.has("interactive")) this.fit(this.box.width, this.box.height);
    // A picture of the page: an image with the label as its name. A stage names its frame itself.
    const picture = !this.interactive && !!this.label;
    this.internals.role = picture ? "img" : null;
    this.internals.ariaLabel = picture ? this.label : null;
  }

  /** Scales the page to the box: a picture fills the box, a stage is never larger than the viewport. */
  private fit(width: number, height: number) {
    this.box = { width, height };
    const viewport = this.viewport > 0 ? this.viewport : 1280;
    if (width <= 0 || height <= 0) return;
    const fill = width / viewport;
    const scale = this.interactive ? Math.min(1, fill) : fill;
    const set = (name: string, value: string) => this.style.setProperty(`--_bk-preview-${name}`, value);
    set("s", String(scale));
    set("w", `${Math.round(viewport * scale)}px`);
    set("vw", `${viewport}px`);
    set("vh", `${Math.ceil(height / scale)}px`);
  }

  private onLoad() {
    this.loaded = true;
    this.dispatchEvent(new Event("load"));
  }

  render() {
    const page = this.src !== undefined || this.srcdoc !== undefined;
    const still = !this.interactive;
    return html`<div class="view">
      ${page ? html`<iframe part="frame" src=${ifDefined(this.srcdoc === undefined ? this.src : undefined)} srcdoc=${ifDefined(this.srcdoc)}
        title=${this.interactive ? this.label : ""} loading=${still ? "lazy" : "eager"} scrolling=${still ? "no" : nothing}
        tabindex=${still ? "-1" : nothing} aria-hidden=${still ? "true" : nothing} ?inert=${still}
        sandbox=${ifDefined(this.sandbox)} referrerpolicy=${ifDefined(this.referrerpolicy)} @load=${this.onLoad}></iframe>` : nothing}
    </div>
    ${this.poster && !(page && this.loaded) ? html`<img class="poster" part="poster" src=${this.poster} alt="" />` : nothing}`;
  }
}

define("bk-preview", BkPreview);

declare global {
  interface HTMLElementTagNameMap { "bk-preview": BkPreview; }
}
