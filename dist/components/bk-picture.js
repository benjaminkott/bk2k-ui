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
import "#bk/i18n/parts/en/components/bk-picture.js";
import "#bk/i18n/parts/de/components/bk-picture.js";
import "../icons/set/error.js";
import "../icons/set/image.js";
import "../icons/set/refresh.js";
class BkPicture extends BkElement {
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
    compact: { state: true }
  };
  slots = new SlotController(this);
  i18n = new LocalizeController(this);
  /** Watches the frame and the probe while the image has failed, to compare their widths. */
  sizer = resizeObserver(() => this.measure());
  links = new LinkController(this);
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
    :host([fit="contain"]) img, :host([fit="contain"]) ::slotted(:is(img, video)) { object-fit: contain; }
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
  willUpdate(changed) {
    if (changed.has("src")) {
      const old = changed.get("src");
      this.previous = this.loaded && !this.failed && old ? old : this.loaded ? "" : this.previous;
      if (!this.src)
        this.previous = "";
      this.loaded = false;
      this.failed = false;
    }
    if (!this.failed)
      this.compact = false;
  }
  updated(changed) {
    if (changed.has("failed")) {
      const frame = this.renderRoot.querySelector(".frame"), probe = this.renderRoot.querySelector(".error-probe");
      this.sizer.disconnect();
      if (this.failed && frame && probe) {
        this.sizer.observe(frame);
        this.sizer.observe(probe);
      }
    }
    const img = this.renderRoot.querySelector("img.image");
    if (img && !this.loaded && !this.failed && img.complete && img.naturalWidth)
      this.onLoad();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.sizer.disconnect();
  }
  measure() {
    const frame = this.renderRoot.querySelector(".frame"), probe = this.renderRoot.querySelector(".error-probe");
    if (!frame || !probe)
      return;
    const compact = frame.getBoundingClientRect().width < probe.getBoundingClientRect().width;
    if (compact !== this.compact)
      this.compact = compact;
  }
  onLoad() {
    if (this.loaded)
      return;
    this.loaded = true;
    this.previous = "";
    const img = this.renderRoot.querySelector("img.image");
    emitDetail(this, "load", { src: this.src, naturalWidth: img?.naturalWidth ?? 0, naturalHeight: img?.naturalHeight ?? 0 });
  }
  onError() {
    this.failed = true;
    this.previous = "";
    emitDetail(this, "error", { src: this.src });
  }
  retry(event) {
    event.stopPropagation();
    this.failed = false;
    this.attempt++;
  }
  /** The link that covers the frame of a picture with `href`. */
  cover() {
    if (!this.href)
      return nothing;
    return html`<a class="link interactive" part="link" href=${this.links.href(this.href)} @click=${this.links.click} target=${ifDefined(this.target)}
      rel=${ifDefined(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))}
      download=${ifDefined(this.download)} aria-label=${this.alt || nothing}></a>`;
  }
  frame() {
    const swap = !!this.previous && !this.loaded;
    const own = !this.src && this.slots.has("");
    const empty = !this.src && !own;
    const compact = this.failed && this.compact;
    const message = this.errorLabel || this.i18n.t("imageError");
    return html`<div class="frame ${this.loaded || own ? "loaded" : ""} ${empty ? "empty" : ""} ${compact ? "compact" : ""} ${swap ? "swap" : ""}" part="frame" style=${styleMap({ "--_bk-picture-ratio": this.ratio?.replace(":", "/") || void 0 })}>
      ${swap ? html`<img class="previous" src=${this.previous} alt="" aria-hidden="true" decoding="async" />` : nothing}
      ${this.src ? keyed(`${this.src}|${this.attempt}`, html`<img class="image ${this.loaded ? "in" : ""} ${this.failed ? "failed" : ""}" part="image"
            src=${this.src} alt=${this.href ? "" : this.alt} srcset=${this.srcset || nothing} sizes=${this.sizes || nothing}
            loading=${this.loading} decoding="async" @load=${this.onLoad} @error=${this.onError} />`) : html`<slot></slot>`}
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
    const slot = html`<figcaption class="caption" part="caption" ?hidden=${!caption}><slot name="caption"></slot></figcaption>`;
    return caption ? html`<figure>${this.frame()}${slot}</figure>` : html`${this.frame()}<div hidden>${slot}</div>`;
  }
}
define("bk-picture", BkPicture);
export {
  BkPicture
};
//# sourceMappingURL=bk-picture.js.map
