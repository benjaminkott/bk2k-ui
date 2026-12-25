import "./chunks/tokens-ddP0ebZQ.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { t as i } from "./chunks/if-defined-Jy3ojgpy.js";
import { o, t as e } from "./chunks/define-WfZfIn-y.js";
import { a as s } from "./chunks/resolve-length-HQYLQhYW.js";
import { t as r } from "./chunks/host-vars-DdccxEVF.js";
import { c, l, t as d } from "./chunks/i18n-PfFKELlG.js";
import { t as f } from "./chunks/styles-BFPFCrrC.js";
import "./chunks/bk-icon-CV9Kr1gS.js";
import "./chunks/play-arrow-fill-2mYN1wc2.js";
// dist/i18n/parts/load/components/bk-preview.js
l("en", "components/bk-preview", {
	play: "Play",
	playMedia: "Play: {label}"
}), c("components/bk-preview", { de: () => import("./chunks/bk-preview-vMFUZaaE.js") });
// dist/components/bk-preview.js
var p = class extends t {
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
	sizer = o(([a]) => this.fit(a.contentRect.width, a.contentRect.height));
	box = {
		width: 0,
		height: 0
	};
	constructor() {
		super(), this.viewport = "desktop", this.interactive = !1, this.label = "", this.loaded = !1, this.activated = !1, this.facade = !1;
	}
	static styles = [f, u`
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
		this.box = {
			width: a,
			height: n
		};
		let t = this.viewport === "phone" || this.viewport === "tablet" ? this.viewport : "desktop", u = {
			phone: 390,
			tablet: 768,
			desktop: 1280
		}[t], i = Math.round(s(this, `var(--bk-preview-viewport-${t}, ${u}px)`, u)) || u;
		if (a <= 0 || n <= 0) return;
		let o = a / i, e = this.interactive || this.facade ? Math.min(1, o) : o;
		r(this, {
			"--_bk-preview-s": String(e),
			"--_bk-preview-w": `${Math.round(i * e)}px`,
			"--_bk-preview-vw": `${i}px`,
			"--_bk-preview-vh": `${Math.ceil(n / e)}px`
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
		let t = this.src !== void 0 || this.srcdoc !== void 0, u = this.interactive || this.facade && this.activated, o = !u;
		if (this.facade && !this.activated) {
			let t = this.label ? this.i18n.t("playMedia", { label: this.label }) : this.i18n.t("play");
			return a`<button class="facade" part="facade" type="button" aria-label=${t} @click=${this.activate}>
        ${this.poster ? a`<img class="poster" part="poster" src=${this.poster} alt="" />` : n}
        <span class="play" part="play"><bk-icon name="play-arrow-fill"></bk-icon></span>
      </button>`;
		}
		return a`<div class="view">
      ${t ? a`<iframe part="frame" src=${i(this.srcdoc === void 0 ? this.src : void 0)} srcdoc=${i(this.srcdoc)}
        title=${u ? this.label : ""} loading=${o ? "lazy" : "eager"} scrolling=${o ? "no" : n}
        tabindex=${o ? "-1" : n} aria-hidden=${o ? "true" : n} ?inert=${o}
        sandbox=${i(this.sandbox)} referrerpolicy=${i(this.referrerpolicy)} @load=${this.onLoad}></iframe>` : n}
    </div>
    ${this.poster && !(t && this.loaded) ? a`<img class="poster" part="poster" src=${this.poster} alt="" />` : n}`;
	}
};
e("bk-preview", p);
export { p as BkPreview };
