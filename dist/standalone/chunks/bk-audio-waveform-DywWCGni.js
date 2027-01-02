import "./look-DOEVNJBy.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./parts-wdcVs4U-.js";
import { X as e, _ as t, at as n, c as r, et as i, lt as l, nt as o, q as s, t as c } from "./base-BHYrK8c5.js";
import { a, ot as u, t as d } from "./common-DByvcmBg.js";
import { g } from "./state-C5jUTwtS.js";
import { i as p, n as m } from "./slider-CmPx-Wue.js";
// dist/internal/audio.js
function h(e) {
	let t = typeof e == "number" ? Math.abs(e) : Math.max(Math.abs(e[0]), Math.abs(e[1]));
	return t > 0 ? Math.min(1, t) : 0;
}
function f(e, t, n = e.length) {
	let r = [];
	if (!(t > 0) || !(n > 0)) return r;
	for (let i = 0; i < t; i++) {
		let l = Math.floor(i * n / t), o = Math.max(l + 1, Math.floor((i + 1) * n / t));
		if (l >= e.length) break;
		let s = 0;
		for (let t = l; t < o && t < e.length; t++) e[t] > s && (s = e[t]);
		r.push(s);
	}
	return r;
}
var _ = /* @__PURE__ */ new Map();
function v(e, t, n) {
	let r = `${e}|${n}`, i = _.get(r);
	return i || (i = new Intl.NumberFormat(e, {
		minimumFractionDigits: n === "long" ? 0 : 1,
		maximumFractionDigits: 1,
		...n && {
			style: "unit",
			unit: "second",
			unitDisplay: n
		}
	}), _.set(r, i)), i.format(t);
}
function y(e, t, n) {
	return n < 60 ? `${v(e, t)} / ${v(e, n, "narrow")}` : `${x(t)} / ${x(n)}`;
}
function b(e, t) {
	return t < 60 ? v(e, t, "narrow") : x(t);
}
var x = (e) => {
	let t = Math.floor(e), n = Math.floor(t / 3600), r = Math.floor(t / 60) % 60, i = String(t % 60).padStart(2, "0");
	return n ? `${n}:${String(r).padStart(2, "0")}:${i}` : `${r}:${i}`;
};
// dist/i18n/parts/en/components/bk-audio-waveform.js
r("en", "components/bk-audio-waveform", {
	audioEmpty: "No sound",
	audioMark: "{label}: {from} to {to}",
	audioMarkAt: "{label}: at {from}",
	audioWaveform: "Waveform",
	loading: "Loading…",
	videoTime: "{current} of {duration}"
});
// dist/components/bk-audio-waveform.js
var S = 12, C = .25, w = class extends e {
	static properties = {
		peaks: {
			attribute: !1,
			hasChanged: a
		},
		duration: { type: Number },
		currentTime: {
			type: Number,
			attribute: "current-time",
			noAccessor: !0
		},
		marks: {
			attribute: !1,
			hasChanged: a
		},
		live: {
			type: Boolean,
			reflect: !0
		},
		rate: { type: Number },
		seekable: {
			type: Boolean,
			reflect: !0
		},
		loading: {
			type: Boolean,
			reflect: !0
		},
		label: {},
		size: {
			reflect: !0,
			useDefault: !0
		},
		variant: {
			reflect: !0,
			useDefault: !0
		}
	};
	i18n = new c(this);
	loader = new u(this);
	values = [];
	time = 0;
	spoken = 0;
	frame = 0;
	redraw = !1;
	width = 0;
	height = 0;
	drawn;
	dragging = !1;
	ro = i(([e]) => {
		let { width: t, height: n } = e.contentRect;
		if (t === this.width && n === this.height) return;
		this.width = t, this.height = n;
		let r = this.readBars(), i = this.readLabels();
		return () => {
			r(), i();
		};
	});
	constructor() {
		super(), this.duration = 0, this.marks = [], this.live = !1, this.rate = 30, this.seekable = !1, this.loading = !1, this.label = "", this.size = "md", this.variant = "bars";
	}
	static styles = [t, l`
    :host { display: block; contain: inline-size; --_bk-audio-waveform-b: var(--bk-audio-waveform-bar, round(calc(var(--bk-space-1) * 0.75), 1px)); min-inline-size: var(--bk-space-16); --_bk-audio-waveform-h: var(--bk-audio-waveform-height, var(--bk-control-md)); }
    :host([size="sm"]) { --_bk-audio-waveform-b: var(--bk-audio-waveform-bar, var(--bk-space-0)); --_bk-audio-waveform-h: var(--bk-audio-waveform-height, var(--bk-control-sm)); }
    :host([size="lg"]) { --_bk-audio-waveform-h: var(--bk-audio-waveform-height, var(--bk-space-16)); }
    .plot { position: relative; block-size: var(--_bk-audio-waveform-h); border-radius: var(--bk-radius-xs); }
    .seek { cursor: pointer; touch-action: pan-y; }
    .seek:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    svg { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; overflow: visible; pointer-events: none; }
    :host(:dir(rtl)) svg { scale: -1 1; }
    path { fill: none; stroke-linecap: round; stroke-width: var(--_bk-audio-waveform-b); }
    .dots { stroke: var(--bk-audio-waveform-empty, var(--bk-line-mid)); }
    .bars { stroke: var(--bk-audio-waveform-fg, var(--bk-text-muted)); }
    :host([seekable]) .bars { stroke: var(--bk-audio-waveform-fg, var(--bk-line-strong)); }
    /* The wave: its paths have the columns as x and the loudness as y. The browser scales them to the box. */
    :host([variant="wave"]) .wave path { stroke: none; }
    :host([variant="wave"][seekable]) .wave { --_bk-audio-waveform-c: var(--bk-line-strong); }
    .wave .peak { fill: var(--bk-audio-waveform-peak, color-mix(in oklch, var(--bk-audio-waveform-fg, var(--_bk-audio-waveform-c, var(--bk-text-muted))) 45%, transparent)); }
    .wave .bars { fill: var(--bk-audio-waveform-fg, var(--_bk-audio-waveform-c, var(--bk-text-muted))); }
    .wave .played path { fill: var(--bk-audio-waveform-played, var(--bk-accent-solid)); }
    .wave .played .peak { fill: color-mix(in oklch, var(--bk-audio-waveform-played, var(--bk-accent-solid)) 45%, transparent); }
    /* The old end of a live picture fades out. */
    .moves svg { mask: linear-gradient(to right, transparent, currentColor 15%); }
    .played { clip-path: inset(0 calc(100% - var(--_bk-audio-waveform-p, 0%)) 0 0); }
    .played path { stroke: var(--bk-audio-waveform-played, var(--bk-accent-solid)); }
    .position {
      position: absolute; inset-block: 0; inset-inline-start: var(--_bk-audio-waveform-p, 0%); inline-size: var(--bk-space-0);
      margin-inline-start: calc(var(--bk-space-0) / -2); border-radius: var(--bk-radius-full); background: var(--bk-audio-waveform-played, var(--bk-accent-solid)); pointer-events: none;
    }
    /* The probe has the two lengths of the bars, resolved to px. */
    .probe { position: absolute; visibility: hidden; pointer-events: none; margin-inline-start: var(--_bk-audio-waveform-b); padding-inline-start: var(--bk-audio-waveform-gap, var(--_bk-audio-waveform-b)); }
    .busy .dots { animation: pulse 1.2s var(--bk-ease) infinite alternate; }
    @keyframes pulse { to { opacity: 0.35; } }
    @media (prefers-reduced-motion: reduce) { .busy .dots { animation: none; } }
    .mark {
      position: absolute; inset-block: 0; inset-inline-start: var(--_bk-audio-waveform-from); inline-size: var(--_bk-audio-waveform-span);
      border-radius: var(--bk-radius-sm); background: var(--_bk-audio-waveform-soft); pointer-events: none;
    }
    .moment { inline-size: 0; border-radius: 0; background: none; border-inline-start: calc(2 * var(--bk-border-width)) dashed var(--_bk-audio-waveform-line); }
    .labels { position: relative; margin-block-start: var(--bk-space-1); block-size: calc(var(--_bk-audio-waveform-lines, 1) * 1lh); font-size: var(--bk-audio-waveform-mark-size, var(--bk-text-xs)); line-height: var(--bk-line-height-body); }
    .mark-label {
      position: absolute; inset-block-start: calc(var(--_bk-audio-waveform-line-no, 0) * 1lh); inset-inline-start: var(--_bk-audio-waveform-x, var(--_bk-audio-waveform-from));
      max-inline-size: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--_bk-audio-waveform-text);
    }
    .neutral { --_bk-audio-waveform-soft: var(--bk-neutral-soft); --_bk-audio-waveform-line: var(--bk-neutral-solid); --_bk-audio-waveform-text: var(--bk-neutral-text); }
    .accent { --_bk-audio-waveform-soft: var(--bk-accent-soft); --_bk-audio-waveform-line: var(--bk-accent-solid); --_bk-audio-waveform-text: var(--bk-accent-text); }
    .info { --_bk-audio-waveform-soft: var(--bk-info-soft); --_bk-audio-waveform-line: var(--bk-info-solid); --_bk-audio-waveform-text: var(--bk-info-text); }
    .success { --_bk-audio-waveform-soft: var(--bk-success-soft); --_bk-audio-waveform-line: var(--bk-success-solid); --_bk-audio-waveform-text: var(--bk-success-text); }
    .warning { --_bk-audio-waveform-soft: var(--bk-warning-soft); --_bk-audio-waveform-line: var(--bk-warning-solid); --_bk-audio-waveform-text: var(--bk-warning-text); }
    .danger { --_bk-audio-waveform-soft: var(--bk-danger-soft); --_bk-audio-waveform-line: var(--bk-danger-solid); --_bk-audio-waveform-text: var(--bk-danger-text); }
    .attention { --_bk-audio-waveform-soft: var(--bk-attention-soft); --_bk-audio-waveform-line: var(--bk-attention-solid); --_bk-audio-waveform-text: var(--bk-attention-text); }
    @media (forced-colors: active) {
      .bars { stroke: CanvasText; } .wave .bars { fill: CanvasText; } .wave .played path { fill: Highlight; } .dots { stroke: GrayText; } .played path { stroke: Highlight; } .position { background: Highlight; } .mark { border: var(--bk-border-width) solid CanvasText; }
    }
  `];
	get currentTime() {
		return this.time;
	}
	set currentTime(e) {
		let t = Number.isFinite(e) ? Math.max(0, this.duration > 0 ? Math.min(e, this.duration) : e) : 0;
		if (t === this.time) return;
		let n = t > 0 != this.time > 0;
		this.time = t, n && this.requestUpdate(), this.schedule();
	}
	get seeking() {
		return this.dragging;
	}
	get samples() {
		return this.values;
	}
	push(...e) {
		for (let t of e) this.values.push(h(t));
		this.redraw = !0, this.schedule();
	}
	clear() {
		this.peaks = void 0, this.values = [], this.currentTime = 0, this.requestUpdate();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.ro.disconnect(), this.frame && cancelAnimationFrame(this.frame), this.frame = 0;
	}
	connectedCallback() {
		super.connectedCallback(), this.hasUpdated && this.observe();
	}
	get plot() {
		return this.renderRoot?.querySelector(".plot") ?? null;
	}
	observe() {
		this.plot && this.ro.observe(this.plot);
	}
	willUpdate(e) {
		e.has("peaks") && this.peaks ? this.values = Array.from(this.peaks, h) : e.has("peaks") && e.get("peaks") && (this.values = []), this.loader.set(this.loading), e.has("duration") && this.duration > 0 && this.time > this.duration && (this.time = this.duration);
	}
	firstUpdated() {
		this.observe();
	}
	updated(e) {
		(e.has("variant") || e.has("live") || e.has("seekable")) && (this.drawn = void 0), this.draw(), this.move(!0), (e.has("marks") || e.has("duration")) && this.readLabels()();
	}
	schedule() {
		!this.frame && this.isConnected && (this.frame = requestAnimationFrame(() => {
			this.frame = 0, this.redraw && this.draw(), this.move();
		}));
	}
	move(e = !1) {
		let t = this.plot;
		t && (t.style.setProperty("--_bk-audio-waveform-p", `${this.duration > 0 ? this.time / this.duration * 100 : 0}%`), !this.seekable || !e && Math.abs(this.time - this.spoken) < C || (this.spoken = this.time, t.setAttribute("aria-valuenow", String(Math.round(this.time * 100) / 100)), t.setAttribute("aria-valuetext", this.timeText())));
	}
	draw() {
		this.readBars()();
	}
	readBars() {
		this.redraw = !1;
		let e = this.plot;
		if (!e || !(this.width > 0)) return () => {};
		if (this.waves) return () => this.drawWave(e);
		this.drawn = void 0;
		let t = getComputedStyle(e.querySelector(".probe")), n = Math.max(1, parseFloat(t.marginInlineStart) || 2), r = n + Math.max(0, parseFloat(t.paddingInlineStart) || 0), i = Math.max(1, Math.floor((this.width + r - n) / r)), l = this.live && this.duration > 0, o = this.live && !l, s = Math.max(1, Math.round(this.rate / S)), c = this.values.length, a, u = 0;
		if (o) {
			let e = Math.ceil(c / s);
			a = [];
			for (let t = Math.max(0, e - i - 1); t < e; t++) a.push(Math.max(...this.values.slice(t * s, (t + 1) * s)));
			u = c ? 1 - (c - (e - 1) * s) / s : 0;
		} else a = f(this.values, i, l ? Math.max(1, Math.round(this.duration * this.rate)) : c);
		let d = Math.floor((this.width - (i * r - (r - n))) / 2) + n / 2, g = o ? i - a.length : 0, p = this.height / 2, m = this.height - n, h = (e, t) => `M${Math.round((d + (e + u) * r) * 100) / 100} ${p - t / 2}v${t}`, _ = "", v = "";
		for (let e = Math.min(0, g); e < i; e++) {
			let t = a[e - g];
			t === void 0 ? e >= 0 && (v += h(e, 0)) : _ += h(e, Math.round(t ** .8 * m / 2) * 2);
		}
		return () => {
			e.querySelector(".dots").setAttribute("d", v);
			for (let t of e.querySelectorAll(".bars, .played path")) t.setAttribute("d", _);
		};
	}
	get waves() {
		return this.variant === "wave" && !this.live && this.values.length > 0;
	}
	drawWave(e) {
		let { values: t } = this, n = Math.max(1, Math.min(t.length, 2 ** Math.ceil(Math.log2(Math.max(1, this.width))))), r = (t, n) => {
			for (let r of e.querySelectorAll(t)) r.setAttribute("d", n);
		};
		if (this.drawn?.values === t && this.drawn.count === n) return;
		this.drawn = {
			values: t,
			count: n
		};
		for (let t of e.querySelectorAll("svg")) t.setAttribute("viewBox", `0 -1 ${n} 2`);
		let i = (e) => {
			let t = e.map((e) => Math.round(Math.max(.01, e ** .8) * 1e3) / 1e3), r = t.map((e, t) => `L${t + .5} ${-e}`).join(""), i = t.map((e, t) => `L${t + .5} ${e}`).reverse().join("");
			return `M0 ${-t[0]}${r}L${n} ${-t[n - 1]}V${t[n - 1]}${i}L0 ${t[0]}Z`;
		};
		r(".peak", i(f(t, n))), r(".bars, .played .body", i(function(e, t) {
			return Array.from({ length: e.length ? t : 0 }, (n, r) => {
				let i = Math.floor(r * e.length / t), l = Math.max(i + 1, Math.floor((r + 1) * e.length / t)), o = Math.max(0, Math.ceil((6 - (l - i)) / 2)), s = 0, c = 0;
				for (let t = Math.max(0, i - o); t < Math.min(e.length, l + o); t++, c++) s += e[t];
				return Math.min(s / c, Math.max(...Array.from({ length: l - i }, (t, n) => e[i + n])));
			});
		}(t, n)));
	}
	readLabels() {
		let e = this.renderRoot?.querySelector(".labels");
		if (!e || !(this.width > 0)) return () => {};
		let t = [...e.querySelectorAll(".mark-label")], n = parseFloat(getComputedStyle(e).fontSize) / 2, r = t.map((e) => e.offsetWidth), i = [], l = this.shown.map((e, t) => {
			let l = Math.max(0, Math.min(this.share(e.from) * this.width, this.width - r[t])), o = i.findIndex((e) => e + n <= l);
			return o < 0 && (o = i.length), i[o] = l + r[t], {
				x: l,
				line: o
			};
		});
		return () => {
			l.forEach(({ x: e, line: n }, r) => {
				t[r].style.setProperty("--_bk-audio-waveform-x", `${e}px`), t[r].style.setProperty("--_bk-audio-waveform-line-no", String(n));
			}), e.style.setProperty("--_bk-audio-waveform-lines", String(Math.max(1, i.length)));
		};
	}
	share(e) {
		return Math.min(1, Math.max(0, e / this.duration));
	}
	get shown() {
		return this.duration > 0 ? [...this.marks ?? []].filter((e) => e.from <= this.duration && (e.to ?? e.from) >= 0).sort((e, t) => e.from - t.from) : [];
	}
	say(e) {
		return ((e, t) => v(e, Math.round(t * 10) / 10, "long"))(this.i18n.locale, e);
	}
	timeText() {
		return this.i18n.t("videoTime", {
			current: this.say(this.time),
			duration: this.say(this.duration)
		});
	}
	seekTo(e, t) {
		let n = this.time;
		this.currentTime = e, this.time !== n && (this.move(!0), g(this, "input")), t && g(this, "change");
	}
	onKeydown(e) {
		if (!(this.duration > 0) || e.altKey || e.ctrlKey || e.metaKey) return;
		let t = p(e.key, this.time, {
			min: 0,
			max: this.duration,
			lo: 0,
			hi: this.duration,
			step: this.duration / 20,
			rtl: this.matches(":dir(rtl)")
		});
		t !== void 0 && (e.preventDefault(), this.seekTo(t, !0));
	}
	onPointerdown(e) {
		if (e.button !== 0 || !(this.duration > 0)) return;
		let t = e.currentTarget;
		e.preventDefault(), t.focus({ preventScroll: !0 });
		let n = t.getBoundingClientRect(), r = this.matches(":dir(rtl)"), i = (e) => Math.min(1, Math.max(0, (r ? n.right - e : e - n.left) / n.width)) * this.duration, l = this.time;
		this.dragging = !0, this.seekTo(i(e.clientX), !1), m(e, t, (e) => this.seekTo(i(e), !1), (e) => {
			this.dragging = !1, e ? this.seekTo(l, !1) : g(this, "change");
		});
	}
	render() {
		let e = (e, t) => this.i18n.t(e, t), t = this.shown, r = this.label || e("audioWaveform"), i = t.map((t) => t.to === void 0 ? e("audioMarkAt", {
			label: t.label,
			from: this.say(t.from)
		}) : e("audioMark", {
			label: t.label,
			from: this.say(t.from),
			to: this.say(t.to)
		})).join(". "), l = !this.live && !this.values.length, s = [
			r,
			this.loading ? e("loading") : l ? e("audioEmpty") : this.duration > 0 ? this.say(this.duration) : "",
			i
		].filter(Boolean).join(". "), c = n`
      ${t.map((e) => n`<span class="mark ${e.to === void 0 ? "moment" : ""} ${e.tone ?? "accent"}" part="mark" style=${d(this.place(e))}></span>`)}
      <span class="probe"></span>
      ${this.waves ? n`<svg preserveAspectRatio="none" aria-hidden="true"><path class="peak"></path><path class="bars"></path></svg><svg class="played" preserveAspectRatio="none" aria-hidden="true"><path class="peak"></path><path class="body"></path></svg>` : n`<svg aria-hidden="true"><path class="dots"></path><path class="bars"></path></svg><svg class="played" aria-hidden="true"><path></path></svg>`}
      ${this.time > 0 ? n`<span class="position" part="position"></span>` : o}`, a = this.waves ? "wave" : "", u = this.loader.visible ? "busy" : this.live && !(this.duration > 0) ? "moves" : "";
		return n`${this.seekable ? n`<div class="plot seek ${a} ${u}" part="plot" role="slider" tabindex="0" aria-label=${r} aria-description=${i || o} aria-busy=${this.loading ? "true" : o}
          aria-valuemin="0" aria-valuemax=${this.duration} aria-valuenow=${Math.round(this.time * 100) / 100} aria-valuetext=${this.timeText()}
          @keydown=${this.onKeydown} @pointerdown=${this.onPointerdown}>${c}</div>` : n`<div class="plot ${a} ${u}" part="plot" role="img" aria-label=${s} aria-busy=${this.loading ? "true" : o}>${c}</div>`}
      ${t.length ? n`<div class="labels" aria-hidden="true">${t.map((e) => n`<span class="mark-label ${e.tone ?? "accent"}" part="mark-label" style=${d(this.place(e))}>${e.label}</span>`)}</div>` : o}`;
	}
	place(e) {
		let t = this.share(e.from);
		return {
			"--_bk-audio-waveform-from": `${t * 100}%`,
			"--_bk-audio-waveform-span": `${(this.share(e.to ?? e.from) - t) * 100}%`
		};
	}
};
s("bk-audio-waveform", w);
export { y as n, b as r, w as t };
