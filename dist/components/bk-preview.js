import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { define } from "../internal/define.js";
import { currentLength } from "../internal/resolve-length.js";
import { setHostVars } from "../internal/host-vars.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import "./bk-icon.js";
import { resizeObserver } from "../internal/server.js";
import "../icons/set/play-arrow-fill.js";
import "#bk/i18n/parts/en/components/bk-preview.js";
import "#bk/i18n/parts/de/components/bk-preview.js";
class BkPreview extends BkElement {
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
    activated: { state: true }
  };
  i18n = new LocalizeController(this);
  internals = this.attachInternals();
  sizer = resizeObserver(([entry]) => this.fit(entry.contentRect.width, entry.contentRect.height));
  box = { width: 0, height: 0 };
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
  willUpdate(changed) {
    if (changed.has("src") || changed.has("srcdoc"))
      this.loaded = false;
    if (changed.has("facade") || changed.has("src") || changed.has("srcdoc"))
      this.activated = false;
    if (changed.has("viewport") || changed.has("interactive") || changed.has("facade"))
      this.fit(this.box.width, this.box.height)?.();
    const picture = !this.interactive && !!this.label && !this.facade;
    this.internals.role = picture ? "img" : null;
    this.internals.ariaLabel = picture ? this.label : null;
  }
  /** Scales the page to the box: a picture fills the box, a stage is never larger than the viewport.
      It reads a style and returns what to write: the previews of a page read first, and then they write. */
  fit(width, height) {
    this.box = { width, height };
    if (width <= 0 || height <= 0)
      return void 0;
    const screen = this.viewport === "phone" || this.viewport === "tablet" ? this.viewport : "desktop";
    const fallback = { phone: 390, tablet: 768, desktop: 1280 }[screen];
    const viewport = Math.round(currentLength(this, `var(--bk-preview-viewport-${screen}, ${fallback}px)`, fallback)) || fallback;
    const fill = width / viewport;
    const scale = this.interactive || this.facade ? Math.min(1, fill) : fill;
    return () => setHostVars(this, {
      "--_bk-preview-s": String(scale),
      "--_bk-preview-w": `${Math.round(viewport * scale)}px`,
      "--_bk-preview-vw": `${viewport}px`,
      "--_bk-preview-vh": `${Math.ceil(height / scale)}px`
    });
  }
  activate() {
    this.activated = true;
  }
  updated(changed) {
    if (changed.has("activated") && this.activated)
      this.renderRoot.querySelector("iframe")?.focus();
  }
  onLoad() {
    this.loaded = true;
    this.dispatchEvent(new Event("load"));
  }
  render() {
    const page = this.src !== void 0 || this.srcdoc !== void 0;
    const stage = this.interactive || this.facade && this.activated;
    const still = !stage;
    if (this.facade && !this.activated) {
      const name = this.label ? this.i18n.t("playMedia", { label: this.label }) : this.i18n.t("play");
      return html`<button class="facade" part="facade" type="button" aria-label=${name} @click=${this.activate}>
        ${this.poster ? html`<img class="poster" part="poster" src=${this.poster} alt="" />` : nothing}
        <span class="play" part="play"><bk-icon name="play-arrow-fill"></bk-icon></span>
      </button>`;
    }
    return html`<div class="view">
      ${page ? html`<iframe part="frame" src=${ifDefined(this.srcdoc === void 0 ? this.src : void 0)} srcdoc=${ifDefined(this.srcdoc)}
        title=${stage ? this.label : ""} loading=${still ? "lazy" : "eager"} scrolling=${still ? "no" : nothing}
        tabindex=${still ? "-1" : nothing} aria-hidden=${still ? "true" : nothing} ?inert=${still}
        sandbox=${ifDefined(this.sandbox)} referrerpolicy=${ifDefined(this.referrerpolicy)} @load=${this.onLoad}></iframe>` : nothing}
    </div>
    ${this.poster && !(page && this.loaded) ? html`<img class="poster" part="poster" src=${this.poster} alt="" />` : nothing}`;
  }
}
define("bk-preview", BkPreview);
export {
  BkPreview
};
//# sourceMappingURL=bk-preview.js.map
