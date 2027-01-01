import "./chunks/look-DOEVNJBy.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { K as e, W as t, Y as n, _ as r, c, ct as f, it as o, ot as s, t as i, tt as l } from "./chunks/base-DaKMC_vQ.js";
import { S as u, v as d } from "./chunks/parts-QQiPdDw7.js";
import { a } from "./chunks/common-YuB8hGS8.js";
import { n as p, t as m } from "./chunks/bar-DGfYPIuG.js";
// dist/i18n/parts/en/components/bk-progress.js
c("en", "components/bk-progress", {
	progress: "Progress",
	progressAmount: "{value} of {max}",
	progressEta: "About {time} left",
	stepPending: "pending"
});
// dist/components/bk-progress.js
var h = 1e4, g = class extends n {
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
			hasChanged: a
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
		r,
		m("progress"),
		f`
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
	i18n = new i(this);
	slots = new t(this);
	get amounts() {
		if (!this.parts?.length) return {
			value: this.value ?? void 0,
			max: this.max || 100
		};
		let e = 0, t = 0;
		for (let n of this.parts) e += n.value, t += n.size;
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
		if (e >= 2 && t !== void 0) return Array.from({ length: e }, (n, r) => Math.min(1, Math.max(0, t * e - r)));
	}
	get working() {
		return this.running && this.pct !== void 0 && this.pct < 1;
	}
	start;
	last;
	gap = 0;
	partVars;
	plan() {
		let e = this.pct, t = this.last, n = performance.now();
		if (e === void 0 || !t || e < t.p) this.gap = 0;
		else if (e > t.p) {
			let e = Math.min(h, n - t.t);
			this.gap = this.gap ? (this.gap + e) / 2 : e;
		}
		let r = e !== void 0 && e < 1 && this.gap ? Math.round(this.gap * 1.1) : 0;
		d(this, { "--_bk-progress-time": r ? `${r}ms` : "" });
		let c = this.parts?.length ? 0 : Math.floor(this.segments ?? 0), f = t?.p ?? 0;
		this.partVars = r && c >= 2 ? Array.from({ length: c }, (t, n) => {
			let o = (e) => Math.min(n + 1, Math.max(n, e * c)), s = r / ((e - f) * c || 1);
			return {
				"--_bk-progress-part-time": `${Math.round((o(e) - o(f)) * s)}ms`,
				"--_bk-progress-part-wait": `${Math.round(Math.max(0, Math.min(n, e * c) - f * c) * s)}ms`
			};
		}) : void 0, this.last = e === void 0 ? void 0 : {
			t: n,
			p: e
		};
	}
	willUpdate(e) {
		if ((e.has("value") || e.has("max") || e.has("segments") || e.has("parts")) && this.plan(), (e.has("value") || e.has("max") || e.has("parts")) && d(this, { "--_bk-bar-p": String(this.pct ?? 0) }), e.has("value") || e.has("parts")) {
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
		let n = performance.now() - t.t;
		if (n < 1e3) return;
		let r = n / (e - t.v) * (1 - e) / 1e3, [c, f, o] = r < 60 ? [
			Math.max(1, Math.round(r)),
			"second",
			0
		] : r < 3600 ? [
			Math.round(r / 60),
			"minute",
			0
		] : [
			r / 3600,
			"hour",
			1
		], s = new Intl.NumberFormat(this.i18n.locale, {
			style: "unit",
			unit: f,
			unitDisplay: "long",
			maximumFractionDigits: o
		}).format(c);
		return this.i18n.t("progressEta", { time: s });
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
	renderRing(e, t, n, r) {
		let c = this.hideLabel ? "" : this.label;
		return o`<div class="ringrow">
      <div class="ring ${this.tone} ${this.waiting ? "waiting" : e === void 0 ? "indeterminate" : this.working ? "working" : ""}" part="track" role="progressbar"
        aria-labelledby=${c ? "label" : l} aria-label=${c ? l : this.hideLabel && this.label || this.i18n.t("progress")}
        aria-valuemin="0" aria-valuemax=${e === void 0 ? l : this.amounts.max} aria-valuenow=${e === void 0 ? l : this.amounts.value ?? l}
        aria-valuetext=${this.waiting ? this.i18n.t("stepPending") : n === void 0 ? l : r ? `${n}, ${r}` : n}>
        ${s`<svg viewBox="0 0 24 24" aria-hidden="true"><circle class="rtrack" cx="12" cy="12" r="10.5" pathLength="100"></circle><circle class="rfill" part="indicator" cx="12" cy="12" r="10.5" pathLength="100"></circle></svg>`}
        ${this.slots.has("center") ? o`<span class="rvalue"><slot name="center"></slot></span>` : this.showValue && t && !this.waiting ? o`<span class="rvalue" aria-hidden="true">${t}</span>` : l}
      </div>
      ${c || r || this.slots.has() ? o`<div class="rlabel"><span id="label" part="label">${c}</span>${r ? o`<span class="reta" aria-hidden="true">${r}</span>` : l}<span class="extra" ?hidden=${!this.slots.has()}><slot></slot></span></div>` : l}
    </div>`;
	}
	render() {
		let e = this.pct, t = e === void 0 ? void 0 : u(this.i18n.locale, e), n = e === void 0 ? void 0 : this.amount() ?? t, r = this.timeLeft();
		if (this.variant === "ring") return this.renderRing(e, t, n, r);
		let c = [this.showValue ? n : void 0, r].filter(Boolean).join(" · ") || void 0, f = this.parts?.length ? this.parts : void 0;
		return p({
			role: "progressbar",
			label: this.hideLabel ? "" : this.label,
			fallbackName: this.hideLabel && this.label || this.i18n.t("progress"),
			shown: c,
			tone: this.tone,
			trackClass: this.waiting ? "" : e === void 0 ? "indeterminate" : this.working ? "working" : "",
			min: 0,
			max: e === void 0 ? void 0 : this.amounts.max,
			now: e === void 0 ? void 0 : this.amounts.value,
			valueText: n && r ? `${n}, ${r}` : n,
			hasExtra: this.slots.has(),
			parts: this.fills,
			partSize: f?.map((e) => e.size),
			partClass: f?.map((e) => e.state === "failed" ? "danger failed" : e.state === "stopped" ? "neutral" : e.state === "running" && this.running ? "current" : ""),
			current: !f && this.working && e !== void 0 ? Math.floor(e * Math.floor(this.segments ?? 0)) : void 0,
			partVars: this.running ? this.partVars : void 0
		});
	}
};
e("bk-progress", g);
export { g as BkProgress };
