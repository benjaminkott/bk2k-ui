import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import { X as e, _ as r, at as n, c, et as i, lt as a, nt as o, q as s, t } from "./chunks/base-BHYrK8c5.js";
import { $ as l, st as u } from "./chunks/common-DByvcmBg.js";
import { v as d } from "./chunks/parts-wdcVs4U-.js";
import "./chunks/icons-shared-D12Y9uf9.js";
// dist/i18n/parts/en/components/bk-preview.js
c("en", "components/bk-preview", {
	play: "Play",
	playMedia: "Play: {label}"
});
// dist/components/bk-preview.js
var f = class extends e {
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
	i18n = new t(this);
	internals = this.attachInternals();
	sizer = i(([e]) => this.fit(e.contentRect.width, e.contentRect.height));
	box = {
		width: 0,
		height: 0
	};
	constructor() {
		super(), this.viewport = "desktop", this.interactive = !1, this.label = "", this.loaded = !1, this.activated = !1, this.facade = !1;
	}
	static styles = [r, a`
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
	willUpdate(e) {
		(e.has("src") || e.has("srcdoc")) && (this.loaded = !1), (e.has("facade") || e.has("src") || e.has("srcdoc")) && (this.activated = !1), (e.has("viewport") || e.has("interactive") || e.has("facade")) && this.fit(this.box.width, this.box.height)?.();
		let r = !this.interactive && !!this.label && !this.facade;
		this.internals.role = r ? "img" : null, this.internals.ariaLabel = r ? this.label : null;
	}
	fit(e, r) {
		if (this.box = {
			width: e,
			height: r
		}, e <= 0 || r <= 0) return;
		let n = this.viewport === "phone" || this.viewport === "tablet" ? this.viewport : "desktop", c = {
			phone: 390,
			tablet: 768,
			desktop: 1280
		}[n], i = Math.round(l(this, `var(--bk-preview-viewport-${n}, ${c}px)`, c)) || c, a = e / i, o = this.interactive || this.facade ? Math.min(1, a) : a;
		return () => d(this, {
			"--_bk-preview-s": String(o),
			"--_bk-preview-w": `${Math.round(i * o)}px`,
			"--_bk-preview-vw": `${i}px`,
			"--_bk-preview-vh": `${Math.ceil(r / o)}px`
		});
	}
	activate() {
		this.activated = !0;
	}
	updated(e) {
		e.has("activated") && this.activated && this.renderRoot.querySelector("iframe")?.focus();
	}
	onLoad() {
		this.loaded = !0, this.dispatchEvent(new Event("load"));
	}
	render() {
		let e = this.src !== void 0 || this.srcdoc !== void 0, r = this.interactive || this.facade && this.activated, c = !r;
		if (this.facade && !this.activated) {
			let e = this.label ? this.i18n.t("playMedia", { label: this.label }) : this.i18n.t("play");
			return n`<button class="facade" part="facade" type="button" aria-label=${e} @click=${this.activate}>
        ${this.poster ? n`<img class="poster" part="poster" src=${this.poster} alt="" />` : o}
        <span class="play" part="play"><bk-icon name="play-arrow-fill"></bk-icon></span>
      </button>`;
		}
		return n`<div class="view">
      ${e ? n`<iframe part="frame" src=${u(this.srcdoc === void 0 ? this.src : void 0)} srcdoc=${u(this.srcdoc)}
        title=${r ? this.label : ""} loading=${c ? "lazy" : "eager"} scrolling=${c ? "no" : o}
        tabindex=${c ? "-1" : o} aria-hidden=${c ? "true" : o} ?inert=${c}
        sandbox=${u(this.sandbox)} referrerpolicy=${u(this.referrerpolicy)} @load=${this.onLoad}></iframe>` : o}
    </div>
    ${this.poster && !(e && this.loaded) ? n`<img class="poster" part="poster" src=${this.poster} alt="" />` : o}`;
	}
};
s("bk-preview", f);
export { f as BkPreview };
