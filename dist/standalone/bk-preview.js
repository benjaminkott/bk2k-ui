import "./chunks/tokens-B-dk20vn.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a, n, u } from "./chunks/lit-CE6ENMV5.js";
import { c, i, t } from "./chunks/define-DGRS8iyw.js";
import { t as o } from "./chunks/if-defined-Jy3ojgpy.js";
import { n as s } from "./chunks/resolve-length-CwcuUiH_.js";
import { t as r } from "./chunks/host-vars-DdccxEVF.js";
import { c as l, t as e } from "./chunks/i18n-B_REup1t.js";
import { t as d } from "./chunks/styles-BzahBZEO.js";
import "./chunks/bk-icon-CJ2S_vwM.js";
import "./chunks/play-arrow-fill-2mYN1wc2.js";
// dist/i18n/parts/en/components/bk-preview.js
l("en", "components/bk-preview", {
	play: "Play",
	playMedia: "Play: {label}"
});
// dist/components/bk-preview.js
var f = class extends i {
	static properties = {
		src: {},
		srcdoc: {},
		viewport: {},
		interactive: {
			type: Boolean,
			reflect: !0
		},
		label: {},
		poster: {},
		facade: {
			type: Boolean,
			reflect: !0
		},
		sandbox: {},
		referrerpolicy: {},
		loaded: { state: !0 },
		activated: { state: !0 }
	};
	i18n = new e(this);
	internals = this.attachInternals();
	sizer = c(([a]) => this.fit(a.contentRect.width, a.contentRect.height));
	box = {
		width: 0,
		height: 0
	};
	constructor() {
		super(), this.viewport = "desktop", this.interactive = !1, this.label = "", this.loaded = !1, this.activated = !1, this.facade = !1;
	}
	static styles = [d, u`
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
		super.connectedCallback(), this.sizer.observe(this);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.sizer.disconnect();
	}
	willUpdate(a) {
		(a.has("src") || a.has("srcdoc")) && (this.loaded = !1), (a.has("facade") || a.has("src") || a.has("srcdoc")) && (this.activated = !1), (a.has("viewport") || a.has("interactive") || a.has("facade")) && this.fit(this.box.width, this.box.height);
		let n = !this.interactive && !!this.label && !this.facade;
		this.internals.role = n ? "img" : null, this.internals.ariaLabel = n ? this.label : null;
	}
	fit(a, n) {
		if (this.box = {
			width: a,
			height: n
		}, a <= 0 || n <= 0) return;
		let u = this.viewport === "phone" || this.viewport === "tablet" ? this.viewport : "desktop", c = {
			phone: 390,
			tablet: 768,
			desktop: 1280
		}[u], i = Math.round(s(this, `var(--bk-preview-viewport-${u}, ${c}px)`, c)) || c, t = a / i, o = this.interactive || this.facade ? Math.min(1, t) : t;
		r(this, {
			"--_bk-preview-s": String(o),
			"--_bk-preview-w": `${Math.round(i * o)}px`,
			"--_bk-preview-vw": `${i}px`,
			"--_bk-preview-vh": `${Math.ceil(n / o)}px`
		});
	}
	activate() {
		this.activated = !0;
	}
	updated(a) {
		a.has("activated") && this.activated && this.renderRoot.querySelector("iframe")?.focus();
	}
	onLoad() {
		this.loaded = !0, this.dispatchEvent(new Event("load"));
	}
	render() {
		let u = this.src !== void 0 || this.srcdoc !== void 0, c = this.interactive || this.facade && this.activated, i = !c;
		if (this.facade && !this.activated) {
			let u = this.label ? this.i18n.t("playMedia", { label: this.label }) : this.i18n.t("play");
			return a`<button class="facade" part="facade" type="button" aria-label=${u} @click=${this.activate}>
        ${this.poster ? a`<img class="poster" part="poster" src=${this.poster} alt="" />` : n}
        <span class="play" part="play"><bk-icon name="play-arrow-fill"></bk-icon></span>
      </button>`;
		}
		return a`<div class="view">
      ${u ? a`<iframe part="frame" src=${o(this.srcdoc === void 0 ? this.src : void 0)} srcdoc=${o(this.srcdoc)}
        title=${c ? this.label : ""} loading=${i ? "lazy" : "eager"} scrolling=${i ? "no" : n}
        tabindex=${i ? "-1" : n} aria-hidden=${i ? "true" : n} ?inert=${i}
        sandbox=${o(this.sandbox)} referrerpolicy=${o(this.referrerpolicy)} @load=${this.onLoad}></iframe>` : n}
    </div>
    ${this.poster && !(u && this.loaded) ? a`<img class="poster" part="poster" src=${this.poster} alt="" />` : n}`;
	}
};
t("bk-preview", f);
export { f as BkPreview };
