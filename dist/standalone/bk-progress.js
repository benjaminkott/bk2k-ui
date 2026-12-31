import "./chunks/tokens-B-dk20vn.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-BYZZXTL2.js";
import { a as e, n as t, s, u } from "./chunks/lit-CE6ENMV5.js";
import { i, t as a } from "./chunks/define-DhPnT8na.js";
import { t as o } from "./chunks/host-vars-DdccxEVF.js";
import { c, t as r } from "./chunks/i18n-CZhU98gG.js";
import { t as l } from "./chunks/same-data-Cn9XjJGn.js";
import { n, t as d } from "./chunks/bar-Uy8YzmQ7.js";
import { t as f } from "./chunks/styles-BzahBZEO.js";
import { n as p } from "./chunks/slots-C2tjcZWf.js";
import { i as m } from "./chunks/intl-B_XMJ9rF.js";
// dist/i18n/parts/en/components/bk-progress.js
c("en", "components/bk-progress", {
	progress: "Progress",
	progressAmount: "{value} of {max}",
	progressEta: "About {time} left",
	stepPending: "pending"
});
// dist/components/bk-progress.js
var h = 1e4, g = class extends i {
	static properties = {
		value: { type: Number },
		max: { type: Number },
		label: {},
		showValue: {
			type: Boolean,
			attribute: "show-value"
		},
		hideLabel: {
			type: Boolean,
			attribute: "hide-label",
			reflect: !0
		},
		tone: {
			reflect: !0,
			useDefault: !0
		},
		size: {
			reflect: !0,
			useDefault: !0
		},
		variant: {
			reflect: !0,
			useDefault: !0
		},
		unit: {},
		eta: { type: Boolean },
		segments: { type: Number },
		parts: {
			attribute: !1,
			hasChanged: l
		},
		running: {
			type: Boolean,
			reflect: !0
		},
		waiting: {
			type: Boolean,
			reflect: !0
		}
	};
	constructor() {
		super(), this.max = 100, this.label = "", this.showValue = !1, this.hideLabel = !1, this.tone = "accent", this.size = "md", this.variant = "bar", this.eta = !1, this.running = !1, this.waiting = !1;
	}
	static styles = [
		f,
		d("progress"),
		u`
    .indeterminate .bar { width: 40%; transform: none; animation: slide 1.4s var(--bk-ease) infinite; }
    @keyframes slide { from { translate: -100% 0; } to { translate: 250% 0; } }
    @media (prefers-reduced-motion: reduce) { .indeterminate .bar { animation-duration: 3s; } }

    /* A task that runs: an even move to the next value. */
    :host([running]) .bar {
      transition: transform var(--_bk-progress-part-time, var(--_bk-progress-time, var(--bk-duration))) linear var(--_bk-progress-part-wait, 0ms), background-color var(--bk-duration);
    }
    :host([running]) .rfill { transition: stroke-dasharray var(--_bk-progress-time, var(--bk-duration)) linear; }
    /* The band runs over the whole track, so it also shows at 0 %. Only the transform animates. */
    .track.working:not(.parts)::after, .track.working > .current::after {
      content: ""; position: absolute; inset: 0; pointer-events: none;
      background: linear-gradient(90deg, transparent 35%, var(--bk-progress-band, color-mix(in oklab, var(--bk-text) 18%, transparent)) 50%, transparent 65%);
      animation: band calc(var(--bk-progress-band-duration, 2s) * var(--bk-motion, 1)) linear infinite;
    }
    @keyframes band { from { transform: translateX(-100%); } to { transform: translateX(100%); } }
    :host(:dir(rtl)) .track.working::after, :host(:dir(rtl)) .track.working > .current::after { animation-direction: reverse; }
    .ring.working svg { animation: work calc(var(--bk-progress-band-duration, 2s) * var(--bk-motion, 1)) ease-in-out infinite; }
    @keyframes work { 50% { opacity: 0.6; } }
    /* No move: the bar steps to the value, and the track gets lighter and darker slowly. */
    @media (prefers-reduced-motion: reduce) {
      :host([running]) .bar, :host([running]) .rfill { transition: none; }
      .track.working:not(.parts)::after, .track.working > .current::after { background: var(--bk-progress-band, color-mix(in oklab, var(--bk-text) 18%, transparent)); animation: glow 4s ease-in-out infinite; }
      @keyframes glow { 0%, 100% { opacity: 0; } 50% { opacity: 0.6; } }
      .ring.working svg { animation-duration: 4s; }
    }

    /* A part that failed also shows how much of it is missing: with stripes, because the accent of an app can be red too. */
    .part.failed { background: repeating-linear-gradient(-45deg, var(--bk-danger-solid) 0 var(--bk-space-0), var(--bk-danger-soft) 0 var(--bk-space-1)); }

    /* Ring: an SVG circle drawn with pathLength 100, so the fill is a dash of --_bk-bar-p * 100. */
    :host([variant="ring"]) { display: inline-block; --_bk-progress-ring: var(--bk-progress-ring-size, var(--bk-control-md)); }
    :host([variant="ring"][size="sm"]) { --_bk-progress-ring: var(--bk-progress-ring-size, var(--bk-control-sm)); }
    :host([variant="ring"][size="lg"]) { --_bk-progress-ring: var(--bk-progress-ring-size, var(--bk-control-lg)); }
    .ringrow { display: flex; align-items: center; gap: var(--bk-space-2); }
    .ring { position: relative; flex: none; display: grid; place-items: center; inline-size: var(--_bk-progress-ring); block-size: var(--_bk-progress-ring); }
    .ring svg { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; transform: rotate(-90deg); overflow: visible; }
    /* The accent fill of the bar is a gradient. A stroke takes only a colour. */
    .ring.accent { --_bk-bar-fill: var(--bk-progress-accent, var(--bk-accent-solid)); }
    .ring circle { fill: none; stroke-width: var(--bk-progress-ring-width, 3); }
    .rtrack { stroke: var(--bk-progress-ring-track, var(--bk-progress-track, var(--bk-track))); }
    .rfill {
      stroke: var(--bk-progress-fill, var(--_bk-bar-fill)); stroke-linecap: round;
      stroke-dasharray: calc(var(--_bk-bar-p, 0) * 100) 100; transition: stroke-dasharray var(--bk-duration) var(--bk-ease);
    }
    .ring.indeterminate svg { animation: spin 1.2s linear infinite; }
    .ring.indeterminate .rfill { stroke-dasharray: 25 75; transition: none; }
    @keyframes spin { to { transform: rotate(270deg); } }
    @media (prefers-reduced-motion: reduce) { .ring.indeterminate svg { animation-duration: 4s; } }
    /* 12 dashes of a path of 100: a round cap adds the width of the stroke to each one. */
    .ring.waiting .rtrack { stroke-dasharray: 2 6.333; stroke-linecap: round; stroke: var(--bk-progress-waiting, var(--bk-line-strong)); }
    .ring.waiting .rfill { visibility: hidden; }
    .ring.waiting svg { animation: none; }
    .rvalue { position: relative; font-size: var(--bk-progress-ring-value-size, clamp(0.5rem, calc(var(--_bk-progress-ring) * 0.24), var(--bk-text-xs))); color: var(--bk-progress-value-color, var(--bk-text-muted)); font-variant-numeric: tabular-nums; }
    .reta { color: var(--bk-progress-value-color, var(--bk-text-muted)); }
    .rlabel { display: grid; gap: var(--bk-space-0); min-width: 0; font-size: var(--bk-type-small); color: var(--bk-progress-label-color, var(--bk-text)); }
    @media (forced-colors: active) {
      .rtrack { stroke: GrayText; } .rfill { stroke: Highlight; } .ring.waiting .rtrack { stroke: CanvasText; }
      .ring.working svg { animation: none; }
      .part.failed .bar { background: CanvasText; }
    }
  `
	];
	i18n = new r(this);
	slots = new p(this);
	get amounts() {
		if (!this.parts?.length) return {
			value: this.value ?? void 0,
			max: this.max || 100
		};
		let e = 0, t = 0;
		for (let s of this.parts) e += s.value, t += s.size;
		return {
			value: e,
			max: t || 1
		};
	}
	get pct() {
		let { value: e, max: t } = this.amounts;
		if (!(e === void 0 || Number.isNaN(e))) return Math.min(1, Math.max(0, e / t));
	}
	get fills() {
		if (this.parts?.length) return this.parts.map((e) => e.size > 0 ? Math.min(1, Math.max(0, e.value / e.size)) : 0);
		let e = Math.floor(this.segments ?? 0), t = this.pct;
		if (e >= 2 && t !== void 0) return Array.from({ length: e }, (s, u) => Math.min(1, Math.max(0, t * e - u)));
	}
	get working() {
		return this.running && this.pct !== void 0 && this.pct < 1;
	}
	start;
	last;
	gap = 0;
	partVars;
	plan() {
		let e = this.pct, t = this.last, s = performance.now();
		if (e === void 0 || !t || e < t.p) this.gap = 0;
		else if (e > t.p) {
			let e = Math.min(h, s - t.t);
			this.gap = this.gap ? (this.gap + e) / 2 : e;
		}
		let u = e !== void 0 && e < 1 && this.gap ? Math.round(this.gap * 1.1) : 0;
		o(this, { "--_bk-progress-time": u ? `${u}ms` : "" });
		let i = this.parts?.length ? 0 : Math.floor(this.segments ?? 0), a = t?.p ?? 0;
		this.partVars = u && i >= 2 ? Array.from({ length: i }, (t, s) => {
			let o = (e) => Math.min(s + 1, Math.max(s, e * i)), c = u / ((e - a) * i || 1);
			return {
				"--_bk-progress-part-time": `${Math.round((o(e) - o(a)) * c)}ms`,
				"--_bk-progress-part-wait": `${Math.round(Math.max(0, Math.min(s, e * i) - a * i) * c)}ms`
			};
		}) : void 0, this.last = e === void 0 ? void 0 : {
			t: s,
			p: e
		};
	}
	willUpdate(e) {
		if ((e.has("value") || e.has("max") || e.has("segments") || e.has("parts")) && this.plan(), (e.has("value") || e.has("max") || e.has("parts")) && o(this, { "--_bk-bar-p": String(this.pct ?? 0) }), e.has("value") || e.has("parts")) {
			let e = this.pct;
			(e === void 0 || this.start && e < this.start.v) && (this.start = void 0), e !== void 0 && !this.start && (this.start = {
				t: performance.now(),
				v: e
			});
		}
	}
	timeLeft() {
		let e = this.pct, t = this.start;
		if (!this.eta || e === void 0 || !t || e >= 1 || e - t.v < .0099) return;
		let s = performance.now() - t.t;
		if (s < 1e3) return;
		let u = s / (e - t.v) * (1 - e) / 1e3, [i, a, o] = u < 60 ? [
			Math.max(1, Math.round(u)),
			"second",
			0
		] : u < 3600 ? [
			Math.round(u / 60),
			"minute",
			0
		] : [
			u / 3600,
			"hour",
			1
		], c = new Intl.NumberFormat(this.i18n.locale, {
			style: "unit",
			unit: a,
			unitDisplay: "long",
			maximumFractionDigits: o
		}).format(i);
		return this.i18n.t("progressEta", { time: c });
	}
	amount() {
		if (this.unit) try {
			let e = new Intl.NumberFormat(this.i18n.locale, {
				style: "unit",
				unit: this.unit,
				unitDisplay: "short"
			}).format(this.amounts.max);
			return this.i18n.t("progressAmount", {
				value: new Intl.NumberFormat(this.i18n.locale).format(this.amounts.value ?? 0),
				max: e
			});
		} catch {}
	}
	renderRing(u, i, a, o) {
		let c = this.hideLabel ? "" : this.label;
		return e`<div class="ringrow">
      <div class="ring ${this.tone} ${this.waiting ? "waiting" : u === void 0 ? "indeterminate" : this.working ? "working" : ""}" part="track" role="progressbar"
        aria-labelledby=${c ? "label" : t} aria-label=${c ? t : this.hideLabel && this.label || this.i18n.t("progress")}
        aria-valuemin="0" aria-valuemax=${u === void 0 ? t : this.amounts.max} aria-valuenow=${u === void 0 ? t : this.amounts.value ?? t}
        aria-valuetext=${this.waiting ? this.i18n.t("stepPending") : a === void 0 ? t : o ? `${a}, ${o}` : a}>
        ${s`<svg viewBox="0 0 24 24" aria-hidden="true"><circle class="rtrack" cx="12" cy="12" r="10.5" pathLength="100"></circle><circle class="rfill" part="indicator" cx="12" cy="12" r="10.5" pathLength="100"></circle></svg>`}
        ${this.slots.has("center") ? e`<span class="rvalue"><slot name="center"></slot></span>` : this.showValue && i && !this.waiting ? e`<span class="rvalue" aria-hidden="true">${i}</span>` : t}
      </div>
      ${c || o || this.slots.has() ? e`<div class="rlabel"><span id="label" part="label">${c}</span>${o ? e`<span class="reta" aria-hidden="true">${o}</span>` : t}<span class="extra" ?hidden=${!this.slots.has()}><slot></slot></span></div>` : t}
    </div>`;
	}
	render() {
		let e = this.pct, t = e === void 0 ? void 0 : m(this.i18n.locale, e), s = e === void 0 ? void 0 : this.amount() ?? t, u = this.timeLeft();
		if (this.variant === "ring") return this.renderRing(e, t, s, u);
		let i = [this.showValue ? s : void 0, u].filter(Boolean).join(" · ") || void 0, a = this.parts?.length ? this.parts : void 0;
		return n({
			role: "progressbar",
			label: this.hideLabel ? "" : this.label,
			fallbackName: this.hideLabel && this.label || this.i18n.t("progress"),
			shown: i,
			tone: this.tone,
			trackClass: this.waiting ? "" : e === void 0 ? "indeterminate" : this.working ? "working" : "",
			min: 0,
			max: e === void 0 ? void 0 : this.amounts.max,
			now: e === void 0 ? void 0 : this.amounts.value,
			valueText: s && u ? `${s}, ${u}` : s,
			hasExtra: this.slots.has(),
			parts: this.fills,
			partSize: a?.map((e) => e.size),
			partClass: a?.map((e) => e.state === "failed" ? "danger failed" : e.state === "stopped" ? "neutral" : e.state === "running" && this.running ? "current" : ""),
			current: !a && this.working && e !== void 0 ? Math.floor(e * Math.floor(this.segments ?? 0)) : void 0,
			partVars: this.running ? this.partVars : void 0
		});
	}
};
a("bk-progress", g);
export { g as BkProgress };
