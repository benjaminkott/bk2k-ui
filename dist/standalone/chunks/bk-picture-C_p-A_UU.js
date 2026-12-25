import "./tokens-Chigt90c.js";
import "./loading-Dq5VQUWD.js";
import "./anchor-C2IuVVOp.js";
import "./registry-BWY8tU_Q.js";
import "./../bk-spinner.js";
import "./resolve-length-HQYLQhYW.js";
import "./shortcuts-CE-5UvY5.js";
import "./../bk-kbd.js";
import "./../bk-tooltip.js";
import "./submit-BjBGB8OW.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./label-DmUQDmlB.js";
import { a as e, n as t, t as a, u } from "./lit-CE6ENMV5.js";
import { t as i } from "./if-defined-Jy3ojgpy.js";
import { n, t as f } from "./directive-CwRgozUW.js";
import { r } from "./directive-helpers-D1DWc3JQ.js";
import { t as s } from "./style-map-BYZZXTL2.js";
import { c, l, t as d } from "./i18n-D3y5_9G0.js";
import { o, t as p } from "./define-BakTEp2d.js";
import { n as m } from "./events-CslF_ewR.js";
import { t as h } from "./link--LWXu_Hm.js";
import { t as g } from "./slots-BZFhndBA.js";
import { t as _, y } from "./styles-X0gPQvC3.js";
import "../bk-button.js";
import "./bk-icon-oxJRSr-w.js";
import "./error-CTe8j4Kh.js";
import "./image-zgX7Vxhn.js";
import "./refresh-CyjxOvYe.js";
// node_modules/lit-html/directives/keyed.js
var v = f(class extends n {
	constructor() {
		super(...arguments), this.key = t;
	}
	render(e, t) {
		return this.key = e, t;
	}
	update(e, [t, a]) {
		return t !== this.key && (r(e), this.key = t), a;
	}
});
// dist/i18n/parts/load/components/bk-picture.js
l("en", "components/bk-picture", {
	imageError: "Cannot load the image.",
	pictureRetry: "Try again"
}), c("components/bk-picture", { de: () => import("./bk-picture-xnvj7YhY.js") });
// dist/components/bk-picture.js
var b = class extends a {
	static properties = {
		src: {},
		alt: {},
		srcset: {},
		sizes: {},
		ratio: { reflect: !0 },
		fit: {
			reflect: !0,
			useDefault: !0
		},
		loading: {},
		href: {},
		target: {},
		rel: {},
		download: {},
		errorLabel: { attribute: "error-label" },
		retryLabel: { attribute: "retry-label" },
		loaded: { state: !0 },
		failed: { state: !0 },
		previous: { state: !0 },
		attempt: { state: !0 },
		compact: { state: !0 }
	};
	slots = new g(this);
	i18n = new d(this);
	sizer = o(() => this.measure());
	links = new h(this);
	constructor() {
		super(), this.src = "", this.alt = "", this.fit = "cover", this.loading = "lazy", this.loaded = !1, this.failed = !1, this.previous = "", this.attempt = 0, this.compact = !1, this.errorLabel = "", this.retryLabel = "";
	}
	static styles = [
		_,
		y,
		u`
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
  `
	];
	willUpdate(e) {
		if (e.has("src")) {
			let t = e.get("src");
			this.previous = this.loaded && !this.failed && t ? t : this.loaded ? "" : this.previous, this.src || (this.previous = ""), this.loaded = !1, this.failed = !1;
		}
		this.failed || (this.compact = !1);
	}
	updated(e) {
		if (e.has("failed")) {
			let e = this.renderRoot.querySelector(".frame"), t = this.renderRoot.querySelector(".error-probe");
			this.sizer.disconnect(), this.failed && e && t && (this.sizer.observe(e), this.sizer.observe(t));
		}
		let t = this.renderRoot.querySelector("img.image");
		t && !this.loaded && !this.failed && t.complete && t.naturalWidth && this.onLoad();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.sizer.disconnect();
	}
	measure() {
		let e = this.renderRoot.querySelector(".frame"), t = this.renderRoot.querySelector(".error-probe");
		if (!e || !t) return;
		let a = e.getBoundingClientRect().width < t.getBoundingClientRect().width;
		a !== this.compact && (this.compact = a);
	}
	onLoad() {
		if (this.loaded) return;
		this.loaded = !0, this.previous = "";
		let e = this.renderRoot.querySelector("img.image");
		m(this, "load", {
			src: this.src,
			naturalWidth: e?.naturalWidth ?? 0,
			naturalHeight: e?.naturalHeight ?? 0
		});
	}
	onError() {
		this.failed = !0, this.previous = "", m(this, "error", { src: this.src });
	}
	retry(e) {
		e.stopPropagation(), this.failed = !1, this.attempt++;
	}
	cover() {
		return this.href ? e`<a class="link interactive" part="link" href=${this.links.href(this.href)} @click=${this.links.click} target=${i(this.target)}
      rel=${i(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))}
      download=${i(this.download)} aria-label=${this.alt || t}></a>` : t;
	}
	frame() {
		let a = !!this.previous && !this.loaded, u = !this.src && this.slots.has(""), i = !this.src && !u, n = this.failed && this.compact, f = this.errorLabel || this.i18n.t("imageError");
		return e`<div class="frame ${this.loaded || u ? "loaded" : ""} ${i ? "empty" : ""} ${n ? "compact" : ""} ${a ? "swap" : ""}" part="frame" style=${s({ "--_bk-picture-ratio": this.ratio?.replace(":", "/") || void 0 })}>
      ${a ? e`<img class="previous" src=${this.previous} alt="" aria-hidden="true" decoding="async" />` : t}
      ${this.src ? v(`${this.src}|${this.attempt}`, e`<img class="image ${this.loaded ? "in" : ""} ${this.failed ? "failed" : ""}" part="image"
            src=${this.src} alt=${this.href ? "" : this.alt} srcset=${this.srcset || t} sizes=${this.sizes || t}
            loading=${this.loading} decoding="async" @load=${this.onLoad} @error=${this.onError} />`) : e`<slot></slot>`}
      ${i ? e`<div class="placeholder" part="placeholder"><slot name="empty"><bk-icon name="image"></bk-icon></slot></div>` : t}
      ${this.failed ? n ? e`<div class="error compact" part="error">
        <bk-icon name="error" label=${f} title=${f}></bk-icon>
        <bk-button size="sm" variant="ghost" icon="refresh" label=${this.retryLabel || this.i18n.t("pictureRetry")} @click=${this.retry}></bk-button>
      </div>` : e`<div class="error" part="error">
        <bk-icon name="error"></bk-icon>
        <span>${f}</span>
        <bk-button size="sm" variant="outline" icon="refresh" @click=${this.retry}>${this.retryLabel || this.i18n.t("pictureRetry")}</bk-button>
      </div>` : t}
      ${this.cover()}
      ${this.failed ? e`<span class="error-probe" aria-hidden="true"></span>` : t}
    </div>`;
	}
	render() {
		let t = this.slots.has("caption"), a = e`<figcaption class="caption" part="caption" ?hidden=${!t}><slot name="caption"></slot></figcaption>`;
		return t ? e`<figure>${this.frame()}${a}</figure>` : e`${this.frame()}<div hidden>${a}</div>`;
	}
};
p("bk-picture", b);
export { b as t };
