import "./chunks/tokens-yUStV4Ic.js";
import "./chunks/directive-CwRgozUW.js";
import { a as e, n as t, t as n, u } from "./chunks/lit-CE6ENMV5.js";
import { t as i } from "./chunks/define-bCbYtSG7.js";
import { c, l, t as s } from "./chunks/i18n-D3y5_9G0.js";
import { t as a } from "./chunks/style-map-BYZZXTL2.js";
import { t as o } from "./chunks/styles-X0gPQvC3.js";
// dist/i18n/parts/load/components/bk-audio-level.js
l("en", "components/bk-audio-level", {
	audioGood: "Good",
	audioLevel: "Level",
	audioLoud: "Too loud",
	audioQuiet: "Too quiet",
	meter: "Meter"
}), c("components/bk-audio-level", { de: () => import("./chunks/bk-audio-level-CaLvXv8G.js") });
// dist/components/bk-audio-level.js
var r = 35, d = 260, f = 500, p = class extends n {
	static properties = {
		level: {
			type: Number,
			noAccessor: !0
		},
		min: { type: Number },
		max: { type: Number },
		low: { type: Number },
		high: { type: Number },
		hold: { type: Number },
		label: {},
		compact: {
			type: Boolean,
			reflect: !0
		},
		size: {
			reflect: !0,
			useDefault: !0
		},
		zone: { state: !0 }
	};
	i18n = new s(this);
	now;
	peak;
	peakAt = 0;
	frame = 0;
	timer = 0;
	painted = 0;
	bar = 0;
	top = 0;
	drawn = !1;
	constructor() {
		super(), this.min = 0, this.max = 1, this.hold = 1500, this.label = "", this.compact = !1, this.size = "md";
	}
	static styles = [o, u`
    :host { display: block; --_bk-audio-level-h: var(--bk-audio-level-height, var(--bk-space-3)); }
    :host([size="sm"]) { --_bk-audio-level-h: var(--bk-audio-level-height, var(--bk-space-2)); }
    :host([size="lg"]) { --_bk-audio-level-h: var(--bk-audio-level-height, var(--bk-space-5)); }
    .head { display: flex; justify-content: space-between; gap: var(--bk-space-inline); margin-block-end: var(--bk-space-1-5); font-size: var(--bk-type-small); line-height: var(--bk-line-height-body); min-block-size: 1lh; }
    .label { color: var(--bk-audio-level-label-color, var(--bk-text)); font-weight: var(--bk-weight-medium); }
    .zone { color: var(--bk-text-muted); }
    .zone.loud { color: var(--bk-danger-text); }
    .track { position: relative; block-size: var(--_bk-audio-level-h); --_bk-audio-level-b: var(--bk-audio-level-bar, round(calc(var(--bk-space-1) * 0.75), 1px)); }
    /* The bar is a row of lines, as the waveform. */
    .lines {
      position: absolute; inset: 0; background: var(--bk-audio-level-track, var(--bk-track));
      mask: repeating-linear-gradient(to right, currentColor 0 var(--_bk-audio-level-b), transparent 0 calc(var(--_bk-audio-level-b) + var(--bk-audio-level-gap, var(--bk-space-0))));
    }
    .fill, .peak { --_bk-audio-level-c: var(--bk-audio-level-quiet, var(--bk-text-muted)); background: var(--_bk-audio-level-c); transition: background-color var(--bk-duration) var(--bk-ease); }
    .good :is(.fill, .peak) { --_bk-audio-level-c: var(--bk-audio-level-good, var(--bk-accent-solid)); }
    .loud :is(.fill, .peak) { --_bk-audio-level-c: var(--bk-audio-level-loud, var(--bk-danger-solid)); }
    /* The bar has its full width and is cut: a new level paints, and no layout runs. */
    .fill { position: absolute; inset: 0; clip-path: inset(0 calc(100% - var(--_bk-audio-level-p, 0%)) 0 0); }
    :host(:dir(rtl)) .fill { clip-path: inset(0 0 0 calc(100% - var(--_bk-audio-level-p, 0%))); }
    .peak { position: absolute; inset-block: 0; inset-inline-start: clamp(0px, calc(var(--_bk-audio-level-top, 0%) - var(--_bk-audio-level-b)), 100%); inline-size: var(--_bk-audio-level-b); border-radius: var(--bk-radius-full); }
    .limit { position: absolute; inset-block: calc(-1 * var(--bk-space-0)); inset-inline-start: var(--_bk-audio-level-at); inline-size: var(--bk-border-width); background: var(--bk-audio-level-limit, var(--bk-line-strong)); }
    @media (forced-colors: active) { .lines { background: GrayText; } .fill, .peak { background: Highlight; } .limit { background: CanvasText; } }
  `];
	get level() {
		return this.now;
	}
	set level(e) {
		let t = typeof e == "number" && Number.isFinite(e) ? e : void 0;
		this.now = t, t === void 0 ? (this.peak = void 0, clearTimeout(this.timer), this.timer = 0) : (this.peak === void 0 || t >= this.peak) && this.keep(t), this.setZone(), this.schedule();
	}
	keep(e) {
		if (this.peak = e, this.peakAt = performance.now(), this.timer) return;
		let t = (e) => {
			this.timer = window.setTimeout(n, e);
		}, n = () => {
			this.timer = 0;
			let e = this.hold - (performance.now() - this.peakAt);
			if (e > 0) {
				t(e);
				return;
			}
			if (this.now === void 0) return;
			let n = this.now !== this.peak;
			this.peak = this.now, this.peakAt = performance.now(), this.setZone(), this.schedule(), n && t(this.hold);
		};
		t(this.hold);
	}
	setZone() {
		let e = this.peak, t = e === void 0 ? void 0 : this.high !== void 0 && e >= this.high ? "loud" : this.low !== void 0 && e < this.low ? "quiet" : "good";
		t !== this.zone && (this.zone = t);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.frame && cancelAnimationFrame(this.frame), clearTimeout(this.timer), this.frame = this.timer = 0;
	}
	willUpdate(e) {
		(e.has("low") || e.has("high")) && this.setZone();
	}
	updated() {
		this.drawn ? this.schedule() : (this.drawn = !0, this.bar = this.share(this.now), this.top = this.share(this.peak), this.paint());
	}
	schedule() {
		!this.frame && this.isConnected && this.drawn && (this.frame = requestAnimationFrame((e) => {
			this.frame = 0;
			let t = e - this.painted, n = this.share(this.now), u = this.share(this.peak);
			if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
				if (t < f) {
					this.schedule();
					return;
				}
				this.bar = this.top = u;
			} else {
				let e = t > 100 ? 16 : t, i = (t, n) => {
					let u = t + (n - t) * (1 - Math.exp(-e / (n > t ? r : d)));
					return Math.abs(u - n) < .2 ? n : u;
				};
				this.bar = i(this.bar, n), this.top = Math.max(this.bar, u > this.top ? u : i(this.top, u)), (this.bar !== n || this.top !== Math.max(n, u)) && this.schedule();
			}
			this.painted = e, this.paint();
		}));
	}
	share(e) {
		return e === void 0 || !(this.max > this.min) ? 0 : Math.min(1, Math.max(0, (e - this.min) / (this.max - this.min))) * 100;
	}
	paint() {
		let e = this.renderRoot?.querySelector(".track");
		e?.style.setProperty("--_bk-audio-level-p", `${this.bar}%`), e?.style.setProperty("--_bk-audio-level-top", `${this.top}%`);
	}
	render() {
		let n = this.zone ? this.i18n.t(this.zone === "quiet" ? "audioQuiet" : this.zone === "loud" ? "audioLoud" : "audioGood") : "", u = this.low !== void 0 || this.high !== void 0;
		return e`${this.compact || !this.label && !u ? t : e`<div class="head" aria-hidden="true">
        <span class="label">${this.label}</span>${u ? e`<span class="zone ${this.zone ?? ""}" part="zone">${n}</span>` : t}
      </div>`}
      <div class="track ${this.zone ?? ""}" part="track" role="meter" aria-label=${this.label || this.i18n.t("audioLevel")}
        aria-valuemin=${this.min} aria-valuemax=${this.max} aria-valuenow=${Math.min(this.max, Math.max(this.min, this.peak ?? this.min))} aria-valuetext=${u && n ? n : t}>
        <div class="lines"><div class="fill" part="fill"></div></div>
        ${[this.low, this.high].map((n) => n === void 0 ? t : e`<span class="limit" style=${a({ "--_bk-audio-level-at": `${this.share(n)}%` })}></span>`)}
        ${this.zone ? e`<span class="peak" part="peak"></span>` : t}
      </div>`;
	}
};
i("bk-audio-level", p);
export { p as BkAudioLevel };
