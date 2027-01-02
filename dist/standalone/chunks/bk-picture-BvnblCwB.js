import "./look-DOEVNJBy.js";
import "./rolldown-runtime-BMBA7GOT.js";
import { G as e, I as t, X as d, _, at as i, c, et as o, lt as f, nt as a, q as l, t as u } from "./base-BHYrK8c5.js";
import { n, r, st as p, t as m } from "./common-DByvcmBg.js";
import { h } from "./parts-wdcVs4U-.js";
import { _ as g, s } from "./state-C5jUTwtS.js";
import "./icons-shared-D12Y9uf9.js";
// node_modules/lit-html/directives/keyed.js
var v = n(class extends r {
	constructor() {
		super(...arguments), this.key = a;
	}
	render(e, t) {
		return this.key = e, t;
	}
	update(e, [t, d]) {
		return t !== this.key && (h(e), this.key = t), d;
	}
});
// dist/i18n/parts/en/components/bk-picture.js
c("en", "components/bk-picture", {
	imageError: "Cannot load the image.",
	pictureRetry: "Try again"
});
// dist/components/bk-picture.js
var y = class extends d {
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
	slots = new e(this);
	i18n = new u(this);
	sizer = o(() => this.measure());
	links = new s(this);
	constructor() {
		super(), this.src = "", this.alt = "", this.fit = "cover", this.loading = "lazy", this.loaded = !1, this.failed = !1, this.previous = "", this.attempt = 0, this.compact = !1, this.errorLabel = "", this.retryLabel = "";
	}
	static styles = [
		_,
		t,
		f`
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
		let d = e.getBoundingClientRect().width < t.getBoundingClientRect().width;
		d !== this.compact && (this.compact = d);
	}
	onLoad() {
		if (this.loaded) return;
		this.loaded = !0, this.previous = "";
		let e = this.renderRoot.querySelector("img.image");
		g(this, "load", {
			src: this.src,
			naturalWidth: e?.naturalWidth ?? 0,
			naturalHeight: e?.naturalHeight ?? 0
		});
	}
	onError() {
		this.failed = !0, this.previous = "", g(this, "error", { src: this.src });
	}
	retry(e) {
		e.stopPropagation(), this.failed = !1, this.attempt++;
	}
	cover() {
		return this.href ? i`<a class="link interactive" part="link" href=${this.links.href(this.href)} @click=${this.links.click} target=${p(this.target)}
      rel=${p(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))}
      download=${p(this.download)} aria-label=${this.alt || a}></a>` : a;
	}
	frame() {
		let e = !!this.previous && !this.loaded, t = !this.src && this.slots.has(""), d = !this.src && !t, _ = this.failed && this.compact, c = this.errorLabel || this.i18n.t("imageError");
		return i`<div class="frame ${this.loaded || t ? "loaded" : ""} ${d ? "empty" : ""} ${_ ? "compact" : ""} ${e ? "swap" : ""}" part="frame" style=${m({ "--_bk-picture-ratio": this.ratio?.replace(":", "/") || void 0 })}>
      ${e ? i`<img class="previous" src=${this.previous} alt="" aria-hidden="true" decoding="async" />` : a}
      ${this.src ? v(`${this.src}|${this.attempt}`, i`<img class="image ${this.loaded ? "in" : ""} ${this.failed ? "failed" : ""}" part="image"
            src=${this.src} alt=${this.href ? "" : this.alt} srcset=${this.srcset || a} sizes=${this.sizes || a}
            loading=${this.loading} decoding="async" @load=${this.onLoad} @error=${this.onError} />`) : i`<slot></slot>`}
      ${d ? i`<div class="placeholder" part="placeholder"><slot name="empty"><bk-icon name="image"></bk-icon></slot></div>` : a}
      ${this.failed ? _ ? i`<div class="error compact" part="error">
        <bk-icon name="error" label=${c} title=${c}></bk-icon>
        <bk-button size="sm" variant="ghost" icon="refresh" label=${this.retryLabel || this.i18n.t("pictureRetry")} @click=${this.retry}></bk-button>
      </div>` : i`<div class="error" part="error">
        <bk-icon name="error"></bk-icon>
        <span>${c}</span>
        <bk-button size="sm" variant="outline" icon="refresh" @click=${this.retry}>${this.retryLabel || this.i18n.t("pictureRetry")}</bk-button>
      </div>` : a}
      ${this.cover()}
      ${this.failed ? i`<span class="error-probe" aria-hidden="true"></span>` : a}
    </div>`;
	}
	render() {
		let e = this.slots.has("caption"), t = i`<figcaption class="caption" part="caption" ?hidden=${!e}><slot name="caption"></slot></figcaption>`;
		return e ? i`<figure>${this.frame()}${t}</figure>` : i`${this.frame()}<div hidden>${t}</div>`;
	}
};
l("bk-picture", y);
export { y as t };
