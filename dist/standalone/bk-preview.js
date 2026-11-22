import { a as e, f as t, l as n, o as r, t as i } from "./chunks/define-DuHOzgPA.js";
import { t as a } from "./chunks/if-defined-V0NKH5eD.js";
import { t as o } from "./chunks/styles-DGcyDZbc.js";
// dist/components/bk-preview.js
var s = class extends e {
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
		sandbox: {},
		referrerpolicy: {},
		loaded: { state: !0 }
	};
	internals = this.attachInternals();
	sizer = new ResizeObserver(([e]) => this.fit(e.contentRect.width, e.contentRect.height));
	box = {
		width: 0,
		height: 0
	};
	constructor() {
		super(), this.viewport = 1280, this.interactive = !1, this.label = "", this.loaded = !1;
	}
	static styles = [o, t`
    :host {
      display: block; position: relative; overflow: hidden; min-inline-size: 0;
      aspect-ratio: var(--bk-preview-ratio, 16 / 10);
      background: var(--bk-preview-bg, var(--bk-layer-sunken-bg));
    }
    /* The view is as large as the scaled page; the frame in it has the size of the viewport and is scaled from its corner. */
    .view { position: relative; inline-size: var(--_bk-preview-w, 100%); block-size: 100%; margin-inline: auto; overflow: hidden; }
    iframe {
      position: absolute; inset-block-start: 0; inset-inline-start: 0; border: 0;
      inline-size: var(--_bk-preview-vw, 100%); block-size: var(--_bk-preview-vh, 100%);
      transform: scale(var(--_bk-preview-s, 1)); transform-origin: 0 0;
    }
    :host(:dir(rtl)) iframe { transform-origin: 100% 0; }
    :host(:not([interactive])) iframe { pointer-events: none; }
    .poster { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; object-fit: cover; object-position: top; }
    @media (forced-colors: active) { :host { border: var(--bk-border-width) solid CanvasText; } }
  `];
	connectedCallback() {
		super.connectedCallback(), this.sizer.observe(this);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.sizer.disconnect();
	}
	willUpdate(e) {
		(e.has("src") || e.has("srcdoc")) && (this.loaded = !1), (e.has("viewport") || e.has("interactive")) && this.fit(this.box.width, this.box.height);
		let t = !this.interactive && !!this.label;
		this.internals.role = t ? "img" : null, this.internals.ariaLabel = t ? this.label : null;
	}
	fit(e, t) {
		this.box = {
			width: e,
			height: t
		};
		let n = this.viewport > 0 ? this.viewport : 1280;
		if (e <= 0 || t <= 0) return;
		let r = e / n, i = this.interactive ? Math.min(1, r) : r, a = (e, t) => this.style.setProperty(`--_bk-preview-${e}`, t);
		a("s", String(i)), a("w", `${Math.round(n * i)}px`), a("vw", `${n}px`), a("vh", `${Math.ceil(t / i)}px`);
	}
	onLoad() {
		this.loaded = !0, this.dispatchEvent(new Event("load"));
	}
	render() {
		let e = this.src !== void 0 || this.srcdoc !== void 0, t = !this.interactive;
		return n`<div class="view">
      ${e ? n`<iframe part="frame" src=${a(this.srcdoc === void 0 ? this.src : void 0)} srcdoc=${a(this.srcdoc)}
        title=${this.interactive ? this.label : ""} loading=${t ? "lazy" : "eager"} scrolling=${t ? "no" : r}
        tabindex=${t ? "-1" : r} aria-hidden=${t ? "true" : r} ?inert=${t}
        sandbox=${a(this.sandbox)} referrerpolicy=${a(this.referrerpolicy)} @load=${this.onLoad}></iframe>` : r}
    </div>
    ${this.poster && !(e && this.loaded) ? n`<img class="poster" part="poster" src=${this.poster} alt="" />` : r}`;
	}
};
i("bk-preview", s);
export { s as BkPreview };
