import { o as e, p as t, s as n, t as r, u as i } from "./chunks/define-D5nfJz_H.js";
import { t as a } from "./chunks/if-defined-BC5fIZRc.js";
import { t as o } from "./chunks/i18n-CzvfUhTl.js";
import { t as s } from "./chunks/styles-DK6FAWjz.js";
import "./chunks/bk-icon-DOI0g00X.js";
// dist/components/bk-preview.js
var c = class extends e {
	static properties = {
		src: {},
		srcdoc: {},
		viewport: { type: Number },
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
	i18n = new o(this);
	internals = this.attachInternals();
	sizer = new ResizeObserver(([e]) => this.fit(e.contentRect.width, e.contentRect.height));
	box = {
		width: 0,
		height: 0
	};
	constructor() {
		super(), this.viewport = 1280, this.interactive = !1, this.label = "", this.loaded = !1, this.activated = !1, this.facade = !1;
	}
	static styles = [s, t`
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
		(e.has("src") || e.has("srcdoc")) && (this.loaded = !1), (e.has("facade") || e.has("src") || e.has("srcdoc")) && (this.activated = !1), (e.has("viewport") || e.has("interactive") || e.has("facade")) && this.fit(this.box.width, this.box.height);
		let t = !this.interactive && !!this.label && !this.facade;
		this.internals.role = t ? "img" : null, this.internals.ariaLabel = t ? this.label : null;
	}
	fit(e, t) {
		this.box = {
			width: e,
			height: t
		};
		let n = this.viewport > 0 ? this.viewport : 1280;
		if (e <= 0 || t <= 0) return;
		let r = e / n, i = this.interactive || this.facade ? Math.min(1, r) : r, a = (e, t) => this.style.setProperty(`--_bk-preview-${e}`, t);
		a("s", String(i)), a("w", `${Math.round(n * i)}px`), a("vw", `${n}px`), a("vh", `${Math.ceil(t / i)}px`);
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
		let e = this.src !== void 0 || this.srcdoc !== void 0, t = this.interactive || this.facade && this.activated, r = !t;
		if (this.facade && !this.activated) {
			let e = this.label ? this.i18n.t("playMedia", { label: this.label }) : this.i18n.t("play");
			return i`<button class="facade" part="facade" type="button" aria-label=${e} @click=${this.activate}>
        ${this.poster ? i`<img class="poster" part="poster" src=${this.poster} alt="" />` : n}
        <span class="play" part="play"><bk-icon name="play-arrow-fill"></bk-icon></span>
      </button>`;
		}
		return i`<div class="view">
      ${e ? i`<iframe part="frame" src=${a(this.srcdoc === void 0 ? this.src : void 0)} srcdoc=${a(this.srcdoc)}
        title=${t ? this.label : ""} loading=${r ? "lazy" : "eager"} scrolling=${r ? "no" : n}
        tabindex=${r ? "-1" : n} aria-hidden=${r ? "true" : n} ?inert=${r}
        sandbox=${a(this.sandbox)} referrerpolicy=${a(this.referrerpolicy)} @load=${this.onLoad}></iframe>` : n}
    </div>
    ${this.poster && !(e && this.loaded) ? i`<img class="poster" part="poster" src=${this.poster} alt="" />` : n}`;
	}
};
r("bk-preview", c);
export { c as BkPreview };
