import "./chunks/tokens-DG-CTQUZ.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/if-defined-z_20pBRr.js";
import { o as a, t as o } from "./chunks/define-CWjK4kmD.js";
import { i as s } from "./chunks/resolve-length-CoBb_GtV.js";
import { t as c } from "./chunks/host-vars-DTKbhBPu.js";
import { c as l, l as u, t as d } from "./chunks/i18n-C25ICsGB.js";
import { t as f } from "./chunks/styles-R5Ao6OjN.js";
import "./chunks/bk-icon-DJmsIw8J.js";
import "./chunks/play-arrow-fill-BOqJdpPj.js";
// dist/i18n/parts/load/components/bk-preview.js
u("en", "components/bk-preview", {
	play: "Play",
	playMedia: "Play: {label}"
}), l("components/bk-preview", { de: () => import("./chunks/bk-preview-CZ5Xa4F1.js") });
// dist/components/bk-preview.js
var p = class extends n {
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
	i18n = new d(this);
	internals = this.attachInternals();
	sizer = a(([e]) => this.fit(e.contentRect.width, e.contentRect.height));
	box = {
		width: 0,
		height: 0
	};
	constructor() {
		super(), this.viewport = "desktop", this.interactive = !1, this.label = "", this.loaded = !1, this.activated = !1, this.facade = !1;
	}
	static styles = [f, r`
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
		let n = this.viewport === "phone" || this.viewport === "tablet" ? this.viewport : "desktop", r = {
			phone: 390,
			tablet: 768,
			desktop: 1280
		}[n], i = Math.round(s(this, `var(--bk-preview-viewport-${n}, ${r}px)`, r)) || r;
		if (e <= 0 || t <= 0) return;
		let a = e / i, o = this.interactive || this.facade ? Math.min(1, a) : a;
		c(this, {
			"--_bk-preview-s": String(o),
			"--_bk-preview-w": `${Math.round(i * o)}px`,
			"--_bk-preview-vw": `${i}px`,
			"--_bk-preview-vh": `${Math.ceil(t / o)}px`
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
		let n = this.src !== void 0 || this.srcdoc !== void 0, r = this.interactive || this.facade && this.activated, a = !r;
		if (this.facade && !this.activated) {
			let n = this.label ? this.i18n.t("playMedia", { label: this.label }) : this.i18n.t("play");
			return e`<button class="facade" part="facade" type="button" aria-label=${n} @click=${this.activate}>
        ${this.poster ? e`<img class="poster" part="poster" src=${this.poster} alt="" />` : t}
        <span class="play" part="play"><bk-icon name="play-arrow-fill"></bk-icon></span>
      </button>`;
		}
		return e`<div class="view">
      ${n ? e`<iframe part="frame" src=${i(this.srcdoc === void 0 ? this.src : void 0)} srcdoc=${i(this.srcdoc)}
        title=${r ? this.label : ""} loading=${a ? "lazy" : "eager"} scrolling=${a ? "no" : t}
        tabindex=${a ? "-1" : t} aria-hidden=${a ? "true" : t} ?inert=${a}
        sandbox=${i(this.sandbox)} referrerpolicy=${i(this.referrerpolicy)} @load=${this.onLoad}></iframe>` : t}
    </div>
    ${this.poster && !(n && this.loaded) ? e`<img class="poster" part="poster" src=${this.poster} alt="" />` : t}`;
	}
};
o("bk-preview", p);
export { p as BkPreview };
