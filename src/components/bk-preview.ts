import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { define } from "../internal/define.js";
import { currentLength } from "../internal/resolve-length.js";
import { setHostVars } from "../internal/host-vars.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import "./bk-icon.js";
import { resizeObserver } from "../internal/server.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/play-arrow-fill.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-preview.js";
import "#bk/i18n/parts/de/components/bk-preview.js";
// end of texts

/**
 * A page shown small: an `<iframe>` that lays the page out at a fixed width (`viewport`) and scales
 * to the space of its box. The page looks as on a screen of that width, however small the box is.
 *
 * ```html
 * <bk-card href="/projects/site">
 *   <bk-preview slot="media" src="https://view.example.com/site/" label="Home page of the site"></bk-preview>
 * </bk-card>
 * <bk-preview src="https://view.example.com/site/" viewport="phone" interactive label="The site on a phone"></bk-preview>
 * ```
 *
 * - Without `interactive` it is a picture of the page. It fills its box, ignores the pointer, cannot receive
 *   focus, has no scroll bar, and loads when it is near the screen. With `label` it is an image
 *   with that name. Without `label` it is decorative.
 * - With `interactive` it is a stage: the page can be used and scrolled. It is as wide as
 *   `viewport`. It gets smaller only when the box is narrower. In a wider box it is in the
 *   centre. `label` is the title of the frame.
 * - `src` is the address of the page, `srcdoc` its markup (a page the app made itself). `poster`
 *   is a picture that shows until the page has loaded. Without `src` and `srcdoc` only the picture
 *   shows: a screenshot needs fewer resources than a live page in a long list.
 * - The box needs a height: it has the ratio `--bk-preview-ratio` (16 / 10) by default. For a
 *   stage that fills its space, set a `block-size` on the element and set the ratio to `auto`.
 * - The element sets `sandbox` and `referrerpolicy` on the frame as they are. The element shows a page of
 *   another origin as the browser does. The frame decides what the page may do.
 *
 * - With `facade` the box shows the `poster` and a real play button (named "Play: label") and loads nothing else. The
 *   element creates the page, usually a video player of another origin, only when the user activates the button. The page
 *   then receives focus and is a stage (`interactive`). A heavy player uses no resources before a click. Nothing plays by
 *   itself. Audio does not need this element. Use a native `<audio controls>` with a `<bk-disclosure>` for its transcript
 *   (pattern story "Patterns/Media").
 *
 * i18n keys: `play`, `playMedia` (name of the facade button).
 *
 * It is content and has no surface: it draws no border, no shadow and no device around the page. Put it in the
 * `media` slot of a `<bk-card>` or in a `<bk-surface>`.
 *
 * @csspart frame - The `<iframe>`.
 * @csspart poster - The picture of `poster`.
 * @csspart facade - The play button of a `facade`.
 * @csspart play - The round play mark in it.
 * @cssprop --bk-preview-viewport-phone - Width of the page layout with `viewport="phone"` (default 390px).
 * @cssprop --bk-preview-viewport-tablet - Width of the page layout with `viewport="tablet"` (default 768px).
 * @cssprop --bk-preview-viewport-desktop - Width of the page layout with `viewport="desktop"` (default 1280px).
 * @cssprop --bk-preview-ratio - Width to height of the box (default 16 / 10; `auto`: the element's own `block-size`).
 * @cssprop --bk-preview-bg - Background behind the page and while it loads (default --bk-layer-sunken-bg).
 * @cssprop --bk-preview-poster-radius - Corner radius of the box and its poster (default 0: a card clips it).
 * @cssprop --bk-preview-play-size - Size of the play mark of a `facade` (default --bk-control-lg).
 * @fires {Event} load - The page in the frame has loaded. Does not bubble, like the `load` of an `<iframe>`.
 *
 * @tag bk-preview
 * @a11y A still preview with `label` is an image with that name; without `label` it is decoration. A page that loads on demand shows a native button first and receives focus after the user activates it.
 */
export class BkPreview extends BkElement {
  static properties = {
    src: {},
    srcdoc: {},
    viewport: {},
    interactive: { type: Boolean, reflect: true },
    label: {},
    poster: {},
    facade: { type: Boolean, reflect: true },
    sandbox: {},
    referrerpolicy: {},
    loaded: { state: true },
    activated: { state: true },
  };

  /** Address of the page. */
  declare src: string | undefined;
  /** Markup of the page, instead of `src`. */
  declare srcdoc: string | undefined;
  /** The screen that the page lays out for: `phone`, `tablet` or `desktop` (default). The widths are tokens. */
  declare viewport: "phone" | "tablet" | "desktop";
  /** A stage: the page can be used and scrolled, and is never larger than `viewport`. */
  declare interactive: boolean;
  /** Accessible name: of the picture, or the title of the frame with `interactive`. */
  declare label: string;
  /** Address of a picture that shows until the page has loaded. Without `src` and `srcdoc` only the picture shows. */
  declare poster: string | undefined;
  /** The box shows the `poster` and a play button; the page loads when the user activates the button (a video player that uses no resources before a click). */
  declare facade: boolean;
  /** The `sandbox` of the frame, as on an `<iframe>`. */
  declare sandbox: string | undefined;
  /** The `referrerpolicy` of the frame, as on an `<iframe>`. */
  declare referrerpolicy: string | undefined;
  private declare loaded: boolean;
  private declare activated: boolean;

  private i18n = new LocalizeController(this);
  private internals = this.attachInternals();
  private sizer = resizeObserver(([entry]) => this.fit(entry.contentRect.width, entry.contentRect.height));
  private box = { width: 0, height: 0 };

  constructor() {
    super();
    this.viewport = "desktop";
    this.interactive = false;
    this.label = "";
    this.loaded = false;
    this.activated = false;
    this.facade = false;
  }

  static styles = [base, css`
    :host {
      display: block; position: relative; overflow: hidden; min-inline-size: 0;
      aspect-ratio: var(--bk-preview-ratio, 16 / 10);
      background: var(--bk-preview-bg, var(--bk-layer-sunken-bg)); border-radius: var(--bk-preview-poster-radius, 0);
    }
    /* The view is as large as the scaled page; the frame in it has the size of the viewport and the component scales it from its corner. */
    .view { position: relative; inline-size: var(--_bk-preview-w, 100%); block-size: 100%; margin-inline: auto; overflow: hidden; }
    iframe {
      position: absolute; inset-block-start: 0; inset-inline-start: 0; border: 0;
      inline-size: var(--_bk-preview-vw, 100%); block-size: var(--_bk-preview-vh, 100%);
      transform: scale(var(--_bk-preview-s, 1)); transform-origin: 0 0;
    }
    :host(:dir(rtl)) iframe { transform-origin: 100% 0; }
    :host(:not([interactive]):not([facade])) iframe { pointer-events: none; }
    .poster { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; object-fit: cover; object-position: top; }
    .facade {
      position: absolute; inset: 0; display: grid; place-items: center; inline-size: 100%; block-size: 100%; padding: 0; border: 0; cursor: pointer;
      background: none; color: inherit; font: inherit;
    }
    /* The ring lies on a layer of its own: the poster and the mark are positioned and would paint over the outline of the button. */
    .facade:focus { outline: none; }
    .facade:focus-visible::after { content: ""; position: absolute; inset: 0; outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .play {
      position: relative; display: grid; place-items: center; inline-size: var(--bk-preview-play-size, var(--bk-control-lg)); block-size: var(--bk-preview-play-size, var(--bk-control-lg));
      border-radius: var(--bk-radius-full); background: var(--bk-accent-solid); color: var(--bk-on-accent); box-shadow: var(--bk-layer-overlay-shadow);
      transition: scale var(--bk-duration-fast) var(--bk-ease);
    }
    /* The triangle fills about half the mark: a play symbol reads at a glance. */
    .play bk-icon { --bk-icon-size: calc(var(--bk-preview-play-size, var(--bk-control-lg)) * 0.55); }
    @media (hover: hover) { .facade:hover .play { scale: 1.08; } }
    @media (prefers-reduced-motion: reduce) { .play { transition: none; } .facade:hover .play { scale: none; } }
    @media (forced-colors: active) { .play { background: ButtonText; color: ButtonFace; } :host { border: var(--bk-border-width) solid CanvasText; } }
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
    if (changed.has("facade") || changed.has("src") || changed.has("srcdoc")) this.activated = false;
    if (changed.has("viewport") || changed.has("interactive") || changed.has("facade")) this.fit(this.box.width, this.box.height)?.();
    // A picture of the page: an image with the label as its name. A stage names its frame itself.
    const picture = !this.interactive && !!this.label && !this.facade;
    this.internals.role = picture ? "img" : null;
    this.internals.ariaLabel = picture ? this.label : null;
  }

  /** Scales the page to the box: a picture fills the box, a stage is never larger than the viewport.
      It reads a style and returns what to write: the previews of a page read first, and then they write. */
  private fit(width: number, height: number): (() => void) | undefined {
    this.box = { width, height };
    // Before the first size there is nothing to scale.
    if (width <= 0 || height <= 0) return undefined;
    const screen = this.viewport === "phone" || this.viewport === "tablet" ? this.viewport : "desktop";
    const fallback = { phone: 390, tablet: 768, desktop: 1280 }[screen];
    const viewport = Math.round(currentLength(this, `var(--bk-preview-viewport-${screen}, ${fallback}px)`, fallback)) || fallback;
    const fill = width / viewport;
    const scale = this.interactive || this.facade ? Math.min(1, fill) : fill;
    return () => setHostVars(this, {
      "--_bk-preview-s": String(scale),
      "--_bk-preview-w": `${Math.round(viewport * scale)}px`,
      "--_bk-preview-vw": `${viewport}px`,
      "--_bk-preview-vh": `${Math.ceil(height / scale)}px`,
    });
  }

  private activate() {
    this.activated = true;
  }

  protected updated(changed: PropertyValues<this>) {
    // The facade button is gone: focus goes to the page, so a keyboard user lands in the player.
    if ((changed as Map<string, unknown>).has("activated") && this.activated) this.renderRoot.querySelector<HTMLIFrameElement>("iframe")?.focus();
  }

  private onLoad() {
    this.loaded = true;
    this.dispatchEvent(new Event("load"));
  }

  render() {
    const page = this.src !== undefined || this.srcdoc !== undefined;
    // A facade is a stage once the user activates it; before that no page exists.
    const stage = this.interactive || (this.facade && this.activated);
    const still = !stage;
    if (this.facade && !this.activated) {
      const name = this.label ? this.i18n.t("playMedia", { label: this.label }) : this.i18n.t("play");
      return html`<button class="facade" part="facade" type="button" aria-label=${name} @click=${this.activate}>
        ${this.poster ? html`<img class="poster" part="poster" src=${this.poster} alt="" />` : nothing}
        <span class="play" part="play"><bk-icon name="play-arrow-fill"></bk-icon></span>
      </button>`;
    }
    return html`<div class="view">
      ${page ? html`<iframe part="frame" src=${ifDefined(this.srcdoc === undefined ? this.src : undefined)} srcdoc=${ifDefined(this.srcdoc)}
        title=${stage ? this.label : ""} loading=${still ? "lazy" : "eager"} scrolling=${still ? "no" : nothing}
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
