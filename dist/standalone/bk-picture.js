import { a as e, l as t, n, t as r } from "./chunks/lit-CWIsG8Ds.js";
import { t as i } from "./chunks/keyed-C0soZpyN.js";
import { t as a } from "./chunks/style-map-Fcud7uZw.js";
import { t as o } from "./chunks/i18n-CHlNIJFG.js";
import { t as s } from "./chunks/define-Ds9vvTxJ.js";
import { t as c } from "./chunks/slots-CS9tU4ID.js";
import { t as l } from "./chunks/styles-QDmRJ8kG.js";
import "./bk-button.js";
import "./chunks/bk-icon-C-o4ZgUX.js";
import "./chunks/error-BWRRZUg8.js";
import "./chunks/refresh-BeOCgDeL.js";
// dist/components/bk-picture.js
var u = class extends r {
	static properties = {
		src: {},
		alt: {},
		srcset: {},
		sizes: {},
		ratio: { reflect: !0 },
		fit: { reflect: !0 },
		loading: {},
		errorLabel: { attribute: "error-label" },
		retryLabel: { attribute: "retry-label" },
		loaded: { state: !0 },
		failed: { state: !0 },
		previous: { state: !0 },
		attempt: { state: !0 }
	};
	slots = new c(this);
	i18n = new o(this);
	constructor() {
		super(), this.src = "", this.alt = "", this.fit = "cover", this.loading = "lazy", this.loaded = !1, this.failed = !1, this.previous = "", this.attempt = 0, this.errorLabel = "", this.retryLabel = "";
	}
	static styles = [l, t`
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
	willUpdate(e) {
		if (e.has("src")) {
			let t = e.get("src");
			this.previous = this.loaded && !this.failed && t ? t : this.loaded ? "" : this.previous, this.src || (this.previous = ""), this.loaded = !1, this.failed = !1;
		}
	}
	updated() {
		let e = this.renderRoot.querySelector("img.image");
		e && !this.loaded && !this.failed && e.complete && e.naturalWidth && this.onLoad();
	}
	onLoad() {
		this.loaded = !0, this.previous = "";
	}
	onError() {
		this.failed = !0, this.previous = "";
	}
	retry() {
		this.failed = !1, this.attempt++;
	}
	frame() {
		let t = !!this.previous && !this.loaded;
		return e`<div class="frame ${this.loaded || !this.src ? "loaded" : ""} ${t ? "swap" : ""}" part="frame" style=${a({ "--_bk-picture-ratio": this.ratio?.replace(":", "/") || void 0 })}>
      ${t ? e`<img class="previous" src=${this.previous} alt="" aria-hidden="true" decoding="async" />` : n}
      ${this.src ? i(`${this.src}|${this.attempt}`, e`<img class="image ${this.loaded ? "in" : ""} ${this.failed ? "failed" : ""}" part="image"
            src=${this.src} alt=${this.alt} srcset=${this.srcset || n} sizes=${this.sizes || n}
            loading=${this.loading} decoding="async" @load=${this.onLoad} @error=${this.onError} />`) : e`<slot></slot>`}
      ${this.failed ? e`<div class="error" part="error">
        <bk-icon name="error"></bk-icon>
        <span>${this.errorLabel || this.i18n.t("imageError")}</span>
        <bk-button size="sm" variant="outline" icon="refresh" @click=${this.retry}>${this.retryLabel || this.i18n.t("pictureRetry")}</bk-button>
      </div>` : n}
    </div>`;
	}
	render() {
		let t = this.slots.has("caption"), n = e`<figcaption class="caption" part="caption" ?hidden=${!t}><slot name="caption"></slot></figcaption>`;
		return t ? e`<figure>${this.frame()}${n}</figure>` : e`${this.frame()}<div hidden>${n}</div>`;
	}
};
s("bk-picture", u);
export { u as BkPicture };
