import { o as e, p as t, s as n, t as r, u as i } from "./chunks/define-D5nfJz_H.js";
import { t as a } from "./chunks/style-map-DzClbCDo.js";
import { t as o } from "./chunks/slots-CS9tU4ID.js";
import { t as s } from "./chunks/styles-D8KtnTo9.js";
// dist/components/bk-picture.js
var c = class extends e {
	static properties = {
		src: {},
		alt: {},
		srcset: {},
		sizes: {},
		ratio: { reflect: !0 },
		fit: { reflect: !0 },
		loading: {},
		loaded: { state: !0 }
	};
	slots = new o(this);
	constructor() {
		super(), this.src = "", this.alt = "", this.fit = "cover", this.loading = "lazy", this.loaded = !1;
	}
	static styles = [s, t`
    :host { display: block; min-inline-size: 0; }
    figure { margin: 0; display: grid; gap: var(--bk-picture-caption-gap, var(--bk-space-lines)); }
    .frame {
      position: relative; overflow: hidden; aspect-ratio: var(--_bk-picture-ratio, var(--bk-picture-ratio, auto));
      border-radius: var(--bk-picture-radius, var(--bk-radius-container, var(--bk-radius-lg)));
      background: var(--bk-picture-bg, var(--bk-layer-sunken-bg));
    }
    .frame.loaded { background: none; }
    img, ::slotted(:is(img, video)) {
      display: block; inline-size: 100%; block-size: auto; max-inline-size: 100%;
    }
    :host([ratio]) :is(img, ::slotted(:is(img, video))) { block-size: 100%; object-fit: cover; }
    :host([ratio][fit="contain"]) :is(img, ::slotted(:is(img, video))) { object-fit: contain; }
    .caption { color: var(--bk-picture-caption-fg, var(--bk-text-muted)); font-size: var(--bk-picture-caption-size, var(--bk-text-sm)); line-height: var(--bk-leading-body); }
    @media (forced-colors: active) { .frame { border: var(--bk-border-width) solid CanvasText; } }
  `];
	willUpdate(e) {
		e.has("src") && (this.loaded = !1);
	}
	frame() {
		return i`<div class=${this.loaded || !this.src ? "frame loaded" : "frame"} part="frame" style=${a({ "--_bk-picture-ratio": this.ratio || void 0 })}>
      ${this.src ? i`<img part="image" src=${this.src} alt=${this.alt} srcset=${this.srcset || n} sizes=${this.sizes || n}
            loading=${this.loading} decoding="async" @load=${() => {
			this.loaded = !0;
		}} />` : i`<slot></slot>`}
    </div>`;
	}
	render() {
		let e = this.slots.has("caption"), t = i`<figcaption class="caption" part="caption" ?hidden=${!e}><slot name="caption"></slot></figcaption>`;
		return e ? i`<figure>${this.frame()}${t}</figure>` : i`${this.frame()}<div hidden>${t}</div>`;
	}
};
r("bk-picture", c);
export { c as BkPicture };
