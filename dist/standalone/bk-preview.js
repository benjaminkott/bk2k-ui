import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import { $ as e, K as s, Y as n, _ as r, c, ct as a, it as o, t, tt as i } from "./chunks/base-DaKMC_vQ.js";
import { $ as l, st as u } from "./chunks/common-B4VP6NqQ.js";
import { v as d } from "./chunks/parts-BT-EPJbj.js";
import "./chunks/icons-shared-BTLH2kHh.js";
// dist/i18n/parts/en/components/bk-preview.js
c("en", "components/bk-preview", {
	play: "Play",
	playMedia: "Play: {label}"
});
// dist/components/bk-preview.js
var f = class extends n {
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
	sizer = e(([e]) => this.fit(e.contentRect.width, e.contentRect.height));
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
		let s = !this.interactive && !!this.label && !this.facade;
		this.internals.role = s ? "img" : null, this.internals.ariaLabel = s ? this.label : null;
	}
	fit(e, s) {
		if (this.box = {
			width: e,
			height: s
		}, e <= 0 || s <= 0) return;
		let n = this.viewport === "phone" || this.viewport === "tablet" ? this.viewport : "desktop", r = {
			phone: 390,
			tablet: 768,
			desktop: 1280
		}[n], c = Math.round(l(this, `var(--bk-preview-viewport-${n}, ${r}px)`, r)) || r, a = e / c, o = this.interactive || this.facade ? Math.min(1, a) : a;
		return () => d(this, {
			"--_bk-preview-s": String(o),
			"--_bk-preview-w": `${Math.round(c * o)}px`,
			"--_bk-preview-vw": `${c}px`,
			"--_bk-preview-vh": `${Math.ceil(s / o)}px`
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
		let e = this.src !== void 0 || this.srcdoc !== void 0, s = this.interactive || this.facade && this.activated, n = !s;
		if (this.facade && !this.activated) {
			let e = this.label ? this.i18n.t("playMedia", { label: this.label }) : this.i18n.t("play");
			return o`<button class="facade" part="facade" type="button" aria-label=${e} @click=${this.activate}>
        ${this.poster ? o`<img class="poster" part="poster" src=${this.poster} alt="" />` : i}
        <span class="play" part="play"><bk-icon name="play-arrow-fill"></bk-icon></span>
      </button>`;
		}
		return o`<div class="view">
      ${e ? o`<iframe part="frame" src=${u(this.srcdoc === void 0 ? this.src : void 0)} srcdoc=${u(this.srcdoc)}
        title=${s ? this.label : ""} loading=${n ? "lazy" : "eager"} scrolling=${n ? "no" : i}
        tabindex=${n ? "-1" : i} aria-hidden=${n ? "true" : i} ?inert=${n}
        sandbox=${u(this.sandbox)} referrerpolicy=${u(this.referrerpolicy)} @load=${this.onLoad}></iframe>` : i}
    </div>
    ${this.poster && !(e && this.loaded) ? o`<img class="poster" part="poster" src=${this.poster} alt="" />` : i}`;
	}
};
s("bk-preview", f);
export { f as BkPreview };
