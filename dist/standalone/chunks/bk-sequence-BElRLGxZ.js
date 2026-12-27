import "./tokens-DZe6--6p.js";
import "./intl-B_XMJ9rF.js";
import "./late-C5Ipl6jy.js";
import "./if-defined-Jy3ojgpy.js";
import "./directive-CwRgozUW.js";
import "./directive-helpers-D1DWc3JQ.js";
import "./live-ISisUpQe.js";
import "./submit-BjBGB8OW.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./registry-BWY8tU_Q.js";
import { a as e, n as t, t as n, u as r } from "./lit-CE6ENMV5.js";
import { i, o as a, t as o } from "./define-Dq2bu-mJ.js";
import { c as s } from "./format-CSYS1wNE.js";
import { c, l, t as u } from "./i18n-CCJgAyDO.js";
import { l as d } from "./shortcuts-DTtDkZce.js";
import { n as f } from "./events-CslF_ewR.js";
import { t as p } from "./announcer-ChnNRclB.js";
import { a as m, n as h } from "./drag-DfZO4OpH.js";
import { n as g, t as _ } from "./event-move-B4TZeKHs.js";
import { i as v, n as y, t as b } from "./handle-menu-BszMJCHB.js";
import { t as x } from "./host-vars-DdccxEVF.js";
import { a as S, i as C, n as w, r as T, t as E } from "./sequence-time-C3cLVHgs.js";
import { i as D } from "./resolve-length-HQYLQhYW.js";
import { t as O } from "./slider-C7Pvp_U2.js";
import { t as k } from "./style-map-BYZZXTL2.js";
import { t as A } from "./styles-BzahBZEO.js";
import "./chevron-left-C4-IZ6bC.js";
import "./chevron-right-C5EFg70Y.js";
import "./horizontal-align-center-BYsMLCES.js";
import "./keyboard-double-arrow-left-DMMgjFWn.js";
import "./keyboard-double-arrow-right-CTI-AVk2.js";
// dist/internal/sequence-edit.js
var j = (e) => Number(e.toPrecision(12)) || 0, M = 1e-9;
function N(e, t) {
	let n, r;
	for (let i of t) i !== e && (i.end <= e.start + M && !(n && n.end >= i.end) ? n = i : i.start >= e.end - M && !(r && r.start <= i.start) && (r = i));
	return {
		before: n,
		after: r
	};
}
function P(e, t) {
	let n = {
		min: -1e400,
		max: 1e400
	};
	for (let r of e) {
		let { min: e, max: i, before: a, after: o, spentBefore: s, spentAfter: c } = t(r);
		e > n.min && Object.assign(n, {
			min: e,
			before: a,
			spentBefore: s
		}), i < n.max && Object.assign(n, {
			max: i,
			after: o,
			spentAfter: c
		});
	}
	return {
		...n,
		min: Math.min(0, j(n.min)),
		max: Math.max(0, j(n.max))
	};
}
function* F(e, t, n) {
	for (let { time: r, label: i } of e) {
		let e = T(r, n);
		for (let n of t) yield {
			by: j(e - n),
			time: e,
			label: i
		};
	}
}
function I(e, t, n, r, i) {
	let a;
	for (let o of F(e, t, i)) (o.by - n) * r > M && (!a || (a.by - o.by) * r > 0) && (a = o);
	return a;
}
// dist/i18n/parts/load/components/bk-sequence.js
l("en", "components/bk-sequence", {
	content: "Content",
	sequence: "Sequence",
	sequenceAt: "At {item}.",
	sequenceCancelled: {
		one: "Cancelled. {item} stays at {from} to {to}.",
		other: "Cancelled. {count} clips keep their times."
	},
	sequenceClip: "Clip",
	sequenceClipHint: "Press Enter to move or trim.",
	sequenceClipTimes: "{from} to {to}, length {length}",
	sequenceEdgeEnd: "End of {item}",
	sequenceEdgeStart: "Start of {item}",
	sequenceFinishFirst: "Press Enter to finish this change first.",
	sequenceFrames: {
		one: "{count} frame",
		other: "{count} frames"
	},
	sequenceInterrupted: {
		one: "Cancelled. {item} has changed.",
		other: "Cancelled. The clips have changed."
	},
	sequenceMoved: {
		one: "{item} moved to {from}.",
		other: "{count} clips moved. {item} starts at {from}."
	},
	sequencePickedUp: {
		one: "{item} picked up. Move it with the arrow keys. Trim the end with Shift or the start with Alt and the arrow keys. Press Enter to finish.",
		other: "{count} clips picked up. Move them with the arrow keys. Trim the end with Shift or the start with Alt and the arrow keys. Press Enter to finish."
	},
	sequencePosition: "Position",
	sequenceSecondEarlier: "One second earlier",
	sequenceSecondLater: "One second later",
	sequenceStays: {
		one: "{item} stays at {from} to {to}.",
		other: "{count} clips keep their times."
	},
	sequenceStepEarlier: "One step earlier",
	sequenceStepLater: "One step later",
	sequenceStopsAt: "Stops at {item}.",
	sequenceStopsEnd: "Stops at the end.",
	sequenceStopsMaterial: "No more material.",
	sequenceStopsShortest: "Shortest length.",
	sequenceStopsStart: "Stops at the start.",
	sequenceTarget: "{from} to {to}.",
	sequenceToPosition: "To the position",
	sequenceTracks: "Tracks",
	sequenceTrimmed: {
		one: "{item} trimmed. It is from {from} to {to}.",
		other: "{count} clips trimmed. {item} is from {from} to {to}."
	}
}), c("components/bk-sequence", { de: () => import("./bk-sequence-DC6_B1Zm.js") });
// dist/components/bk-sequence.js
var L = 1.25, R = .1, z = 1, B = [
	"keydown",
	"keyup",
	"pointermove"
], V = 6, H = (e, t, n) => Math.min(n, Math.max(t, e)), U = class extends n {
	static properties = {
		duration: { type: Number },
		rate: { type: Number },
		step: { type: Number },
		currentTime: {
			type: Number,
			attribute: "current-time",
			noAccessor: !0
		},
		zoom: { type: Number },
		minZoom: {
			type: Number,
			attribute: "min-zoom"
		},
		maxZoom: {
			type: Number,
			attribute: "max-zoom"
		},
		playing: {
			type: Boolean,
			reflect: !0
		},
		follow: {
			type: Boolean,
			reflect: !0
		},
		format: { attribute: !1 },
		selection: { attribute: !1 },
		selecting: {
			type: Boolean,
			reflect: !0
		},
		marks: { attribute: !1 },
		snap: {},
		uncontrolled: {
			type: Boolean,
			reflect: !0
		},
		label: {}
	};
	i18n = new u(this);
	time = 0;
	spoken = 0;
	frame = 0;
	viewFrame = 0;
	dragging = !1;
	second = 48;
	digit = 7;
	inset = 0;
	head = 0;
	heads = {
		wide: 0,
		narrow: 0
	};
	reach = 8;
	view = 0;
	left = 0;
	unit = 0;
	room = 0;
	drawn = {
		from: 0,
		to: 0
	};
	anchor;
	fitLater = !1;
	ro = a(() => this.measure());
	constructor() {
		super(), this.duration = 0, this.rate = 1, this.zoom = 1, this.minZoom = .01, this.maxZoom = 20, this.playing = !1, this.follow = !1, this.selection = [], this.selecting = !1, this.marks = [], this.snap = "on", this.uncontrolled = !1, this.label = "";
	}
	static styles = [
		A,
		y,
		r`
    :host { display: flex; flex-direction: column; contain: inline-size; --_bk-sequence-ruler: calc(max(var(--bk-sequence-ruler-height, var(--bk-control-md)), var(--bk-target-min)) + var(--_bk-sequence-marks, 0px)); }
    /* The grid stretches the content to the height of a host with a fixed height. */
    .scroller { position: relative; display: grid; flex: 1 1 auto; min-block-size: 0; overflow: auto; overscroll-behavior-inline: contain;
      /* The focus scrolls a clip out from below the ruler, the pinned tracks and the heads. */
      scroll-padding-inline: var(--_bk-sequence-start, 0px) var(--bk-space-3); scroll-padding-block-start: calc(var(--_bk-sequence-ruler) + var(--_bk-sequence-pinned, 0px)); }
    .content { position: relative; isolation: isolate; inline-size: max(100%, var(--_bk-sequence-width, 0px)); }
    .ruler {
      position: sticky; inset-block-start: 0; z-index: 4; block-size: var(--_bk-sequence-ruler); cursor: pointer; touch-action: none; user-select: none;
      background: var(--bk-sequence-ruler-bg, var(--bk-layer-sticky-bg)); color: var(--bk-sequence-ruler-fg, var(--bk-text-muted));
      border-block-end: var(--bk-border-width) solid var(--bk-line);
      font-size: var(--bk-text-xs); line-height: var(--bk-line-height-tight); font-variant-numeric: tabular-nums;
    }
    .ticks { position: absolute; inset: var(--_bk-sequence-marks, 0px) 0 0; }
    .marks { position: absolute; inset: 0 0 auto; block-size: var(--_bk-sequence-marks, 0px); }
    .mark {
      position: absolute; inset-block: var(--bk-space-0) 0; inset-inline-start: var(--_bk-sequence-at); max-inline-size: var(--_bk-sequence-span); display: flex; align-items: center; padding-inline: var(--bk-space-1);
      border-inline-start: var(--bk-border-width) solid var(--_bk-sequence-mark-solid); color: var(--_bk-sequence-mark-text); font-weight: var(--bk-weight-medium);
    }
    .mark span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .mark.part { inline-size: var(--_bk-sequence-span); background: var(--_bk-sequence-mark-soft); }
    /* Behind the clips: the lanes have no background. */
    .lines { position: absolute; inset: var(--_bk-sequence-ruler) 0 0; pointer-events: none; }
    .line { position: absolute; inset-block: 0; inset-inline-start: var(--_bk-sequence-at); inline-size: var(--bk-border-width); background: color-mix(in oklch, var(--_bk-sequence-mark-solid) 50%, transparent); }
    .line.unnamed { background: color-mix(in oklch, var(--_bk-sequence-mark-solid) 20%, transparent); }
    .neutral { --_bk-sequence-mark-soft: var(--bk-neutral-soft); --_bk-sequence-mark-text: var(--bk-neutral-text); --_bk-sequence-mark-solid: var(--bk-neutral-solid); }
    .accent { --_bk-sequence-mark-soft: var(--bk-accent-soft); --_bk-sequence-mark-text: var(--bk-accent-text); --_bk-sequence-mark-solid: var(--bk-accent-solid); }
    .info { --_bk-sequence-mark-soft: var(--bk-info-soft); --_bk-sequence-mark-text: var(--bk-info-text); --_bk-sequence-mark-solid: var(--bk-info-solid); }
    .success { --_bk-sequence-mark-soft: var(--bk-success-soft); --_bk-sequence-mark-text: var(--bk-success-text); --_bk-sequence-mark-solid: var(--bk-success-solid); }
    .warning { --_bk-sequence-mark-soft: var(--bk-warning-soft); --_bk-sequence-mark-text: var(--bk-warning-text); --_bk-sequence-mark-solid: var(--bk-warning-solid); }
    .danger { --_bk-sequence-mark-soft: var(--bk-danger-soft); --_bk-sequence-mark-text: var(--bk-danger-text); --_bk-sequence-mark-solid: var(--bk-danger-solid); }
    .attention { --_bk-sequence-mark-soft: var(--bk-attention-soft); --_bk-sequence-mark-text: var(--bk-attention-text); --_bk-sequence-mark-solid: var(--bk-attention-solid); }
    .label { position: absolute; inset-block-start: var(--bk-space-0); inset-inline-start: var(--_bk-sequence-at); white-space: nowrap; unicode-bidi: plaintext; }
    svg { position: absolute; inset-block-end: 0; inset-inline-start: var(--_bk-sequence-at); inline-size: var(--_bk-sequence-span); block-size: var(--bk-space-2-5); overflow: visible; pointer-events: none; }
    :host(:dir(rtl)) svg { scale: -1 1; }
    path { fill: none; stroke: var(--bk-sequence-ruler-line, var(--bk-line-strong)); stroke-width: var(--bk-border-width); }
    /* Above the heads of the tracks: the ruler scrolls below it. */
    .corner { position: sticky; inset-inline-start: 0; z-index: 1; inline-size: var(--_bk-sequence-head, 0px); block-size: 100%; background: inherit; cursor: default; }
    ::slotted(:not(bk-sequence-track)) { margin-inline-start: var(--_bk-sequence-start, 0px); inline-size: var(--_bk-sequence-length, 0px); }
    /* The proposed times of a clip that moves. */
    .times {
      position: absolute; inset-block: calc(var(--_bk-sequence-marks, 0px) + var(--bk-space-0)) auto; inset-inline-start: var(--_bk-sequence-at, 0px); padding-inline: var(--bk-space-1-5); border-radius: var(--bk-radius-xs); white-space: nowrap; pointer-events: none;
      background: var(--bk-sequence-times-bg, var(--bk-text)); color: var(--bk-sequence-times-fg, var(--bk-surface)); font-weight: var(--bk-weight-medium); unicode-bidi: plaintext;
    }
    .times:empty { display: none; }
    .moving { cursor: grabbing; --_bk-sequence-cursor: grabbing; }
    .trimming { cursor: ew-resize; --_bk-sequence-cursor: ew-resize; }
    .handle, .position { position: absolute; inset-inline-start: 0; translate: var(--_bk-sequence-x, 0px); }
    :host(:dir(rtl)) :is(.handle, .position) { translate: calc(-1 * var(--_bk-sequence-x, 0px)); }
    .position {
      inset-block: var(--_bk-sequence-ruler) 0; z-index: 3; inline-size: var(--bk-space-0); margin-inline-start: calc(var(--bk-space-0) / -2);
      background: var(--bk-sequence-position, var(--bk-accent-solid)); pointer-events: none;
    }
    /* The target where a clip snaps: above the position, so it shows there too. */
    .snap { position: absolute; z-index: 3; inset-block: var(--_bk-sequence-ruler) 0; inset-inline-start: var(--_bk-sequence-at, 0px); inline-size: var(--bk-space-0); margin-inline-start: calc(var(--bk-space-0) / -2); background: var(--bk-sequence-snap-line, var(--bk-text)); pointer-events: none; }
    .covered { visibility: hidden; }
    /* The hit area is at least the minimum target; the knob and the line below it are the visible part. */
    .handle {
      --_bk-sequence-hit: max(var(--bk-space-3), var(--bk-target-min));
      inset-block: 0; inline-size: var(--_bk-sequence-hit); margin-inline-start: calc(var(--_bk-sequence-hit) / -2); display: flex; align-items: end; justify-content: center; outline: none; cursor: grab;
    }
    .dragging, .dragging .handle { cursor: grabbing; }
    .knob {
      inline-size: var(--bk-space-3); block-size: var(--bk-space-3); margin-block-end: var(--bk-space-1); border-radius: var(--bk-radius-xs);
      background: var(--bk-sequence-position, var(--bk-accent-solid)); transition: box-shadow var(--bk-duration-fast);
    }
    /* The line goes on through the ruler, below the knob. */
    .handle::after { content: ""; position: absolute; inset-block-end: 0; inline-size: var(--bk-space-0); block-size: var(--bk-space-1); background: var(--bk-sequence-position, var(--bk-accent-solid)); }
    @media (hover: hover) { .handle:hover .knob { box-shadow: 0 0 0 var(--bk-space-1) var(--bk-accent-soft); } }
    .dragging .knob { box-shadow: 0 0 0 var(--bk-space-1) var(--bk-accent-soft); }
    .handle:focus-visible .knob { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    /* Lengths of tokens in px: a second, a digit of the ruler, the space before the time 0, the heads of the tracks. */
    .probe { position: absolute; visibility: hidden; pointer-events: none; font-size: var(--bk-text-xs); inline-size: var(--bk-sequence-second, var(--bk-space-12)); block-size: 1ch; margin-inline-start: var(--bk-space-3); }
    .probe.wide { inline-size: var(--bk-sequence-head-width, var(--bk-width-sm)); }
    .probe.narrow { inline-size: var(--bk-sequence-head-narrow, var(--bk-space-12)); }
    .probe.reach { inline-size: var(--bk-sequence-snap, var(--bk-space-2)); }
    .probes { position: absolute; inline-size: 0; block-size: 0; overflow: hidden; }
    @media (forced-colors: active) { .position, .knob, .handle::after { background: Highlight; } .snap, .line { background: CanvasText; } path { stroke: CanvasText; } }
  `
	];
	get currentTime() {
		return this.time;
	}
	set currentTime(e) {
		let t = this.inside(e);
		t !== this.time && (this.time = t, !this.frame && this.isConnected && (this.frame = requestAnimationFrame(() => {
			this.frame = 0, this.move();
		})));
	}
	get seeking() {
		return this.dragging;
	}
	fit() {
		this.view > 0 ? (this.fitLater = !1, this.zoomSpan(0, this.duration, this.view - this.start - this.room - 1)) : this.fitLater = !0;
	}
	zoomTo(e, t) {
		this.zoomSpan(e, t, this.view - this.start - this.inset);
	}
	scrollToTime(e) {
		this.scrollView(this.x(e) - (this.head + this.view) / 2);
	}
	reveal(e) {
		let t = this.allClips().find((t) => t.value === e);
		t && this.show(t);
	}
	show(e, { start: t, end: n } = e) {
		let r = this.$(".scroller"), i = this.x(t) - this.inset - this.head, a = this.x(n) + this.inset - this.view;
		i < this.left || a - i > 0 ? this.scrollView(i) : a > this.left && this.scrollView(a);
		let o = e.getBoundingClientRect(), s = r.getBoundingClientRect(), c = this.$(".ruler").getBoundingClientRect().bottom + this.pinnedHeight;
		e.closest("bk-sequence-track")?.pinned || (o.top < c ? r.scrollTop -= c - o.top : o.bottom > s.top + r.clientHeight && (r.scrollTop += o.bottom - s.top - r.clientHeight));
	}
	cancel() {
		this.drag.busy ? this.drag.cancel() : this.finish(!1);
	}
	moveSelection(e) {
		return this.change("clip", e);
	}
	trimSelection(e, t) {
		return this.change(e, t);
	}
	change(e, { by: t = 0, to: n }, r) {
		this.cancel();
		let i = r ? [r] : this.allClips().filter((e) => this.selection.includes(e.value) && this.canMove(e));
		if (!i.length) return !1;
		let a = i.reduce((e, t) => t.start < e.start ? t : e), o = n === void 0 ? T(t, this.smallest) : T(n, this.smallest) - (e === "end" ? a.end : a.start);
		return Number.isFinite(o) ? (this.begin(a, "app", e), this.propose(o), this.finish(!0)) : !1;
	}
	timeAt(e) {
		return this.inside(this.timeOf(this.viewX(e)));
	}
	connectedCallback() {
		super.connectedCallback(), this.hasUpdated && this.observe();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.cancel(), this.endPreview(), this.ro.disconnect(), cancelAnimationFrame(this.frame), cancelAnimationFrame(this.viewFrame), this.frame = this.viewFrame = 0;
	}
	narrow = !1;
	tracks = [];
	pinnedHeight = 0;
	active;
	origin;
	aim;
	allClips() {
		return this.tracks.flatMap((e) => e.clips ?? []);
	}
	findTracks() {
		return [...i(this)?.children ?? []].filter((e) => e.localName === "bk-sequence-track");
	}
	itemChanged() {
		this.requestUpdate();
	}
	$(e) {
		return this.renderRoot?.querySelector(e) ?? null;
	}
	get rtl() {
		return this.matches(":dir(rtl)");
	}
	get perSecond() {
		return this.rate > 0 ? this.rate : 1;
	}
	get smallest() {
		return this.step && this.step > 0 ? this.step : this.perSecond > 1 ? 1 : .01;
	}
	get length() {
		return Math.max(0, Math.round(this.duration * this.unit)) || 0;
	}
	get width() {
		return this.start + this.length + this.room;
	}
	get start() {
		return this.head + this.inset;
	}
	inside(e) {
		return Number.isFinite(e) ? Math.max(0, this.duration > 0 ? Math.min(e, this.duration) : e) : 0;
	}
	x(e) {
		return Math.round(this.start + e * this.unit);
	}
	timeOf(e) {
		return this.unit > 0 ? (this.left + e - this.start) / this.unit : 0;
	}
	viewX(e) {
		let t = this.$(".scroller")?.getBoundingClientRect();
		return t ? this.rtl ? t.right - e : e - t.left : 0;
	}
	observe() {
		for (let e of this.renderRoot.querySelectorAll(".scroller, .probe")) this.ro.observe(e);
	}
	measure() {
		let e = this.$(".probe"), t = this.$(".scroller");
		if (!e || !t || !this.isConnected) return;
		let n = getComputedStyle(e), r = (e, t) => parseFloat(e) || t, i = r(n.width, this.second), a = r(n.height, this.digit), o = r(n.marginInlineStart, this.inset), s = t.clientWidth, c = (e) => r(getComputedStyle(this.$(`.probe.${e}`)).width, 0), l = c("wide"), u = c("narrow");
		this.reach = c("reach"), (l !== this.heads.wide || u !== this.heads.narrow) && (this.heads = {
			wide: l,
			narrow: u
		}, this.requestUpdate()), (i !== this.second || a !== this.digit || o !== this.inset || s !== this.view) && (Object.assign(this, {
			second: i,
			digit: a,
			inset: o,
			view: s
		}), this.requestUpdate(), this.fitLater && s > 0 && this.updateComplete.then(() => this.fit()));
	}
	willUpdate(e) {
		e.has("duration") && (this.time = this.inside(this.time)), this.zoom = H(this.zoom > 0 ? this.zoom : 1, this.minZoom, Math.max(this.minZoom, this.maxZoom));
		let t = this.unit;
		t > 0 && !this.anchor && (this.anchor = this.still()), this.tracks = this.findTracks(), this.narrow = this.view > 0 && this.view < D(this, "--bk-breakpoint-sm", 480), this.head = this.tracks.length ? this.narrow ? this.heads.narrow : this.heads.wide : 0, this.unit = this.zoom * this.second / this.perSecond, this.room = (this.write(this.duration, this.smallest).length + 2) * this.digit, t > 0 && t !== this.unit && (this.left = this.x(this.anchor.time) - this.head - this.anchor.x), this.anchor = void 0, this.left = this.view > 0 ? H(this.left, 0, Math.max(0, this.width - this.view)) : 0;
	}
	still() {
		let e = this.x(this.time) - this.left, t = e >= this.head && e <= this.view ? e : (this.head + this.view) / 2;
		return {
			time: this.timeOf(t),
			x: t - this.head
		};
	}
	firstUpdated() {
		this.measure(), this.observe();
	}
	updated(e) {
		x(this, {
			"--_bk-sequence-width": `${this.width}px`,
			"--_bk-sequence-length": `${this.length}px`,
			"--_bk-sequence-start": `${this.start}px`,
			"--_bk-sequence-head": `${this.head}px`,
			"--_bk-sequence-unit": `${this.unit}px`,
			"--_bk-sequence-marks": this.marks.some((e) => e.label) ? "var(--bk-sequence-marks-height, var(--bk-space-5))" : ""
		}), this.syncItems(), this.checkGesture(), this.applyScroll(), e.has("playing") && this.playing && this.follow && this.keepInView(), this.move(!0);
	}
	syncItems() {
		let e = 0, t = this.allClips(), n = new Set(this.selection);
		this.active && t.includes(this.active) || (this.active = t.find((e) => n.has(e.value)) ?? t[0]);
		for (let t of this.tracks) if (t.setSequenceState) {
			t.setSequenceState({
				narrow: this.narrow,
				top: t.pinned ? e : void 0
			}), t.pinned && (e += t.offsetHeight);
			for (let e of t.clips) e.setSequenceState?.({
				locked: t.locked,
				muted: t.muted,
				selected: n.has(e.value),
				tabbable: e === this.active,
				hint: this.canMove(e) ? this.i18n.t("sequenceClipHint") : "",
				times: this.i18n.t("sequenceClipTimes", {
					from: this.inWords(e.start),
					to: this.inWords(e.end),
					length: this.inWords(e.end - e.start)
				})
			});
		}
		this.pinnedHeight = e, x(this, { "--_bk-sequence-pinned": `${e}px` });
	}
	applyScroll() {
		let e = this.$(".scroller");
		!e || Math.abs(Math.abs(e.scrollLeft) - this.left) < 1 || (e.scrollLeft = this.rtl ? -this.left : this.left, this.left = Math.abs(e.scrollLeft));
	}
	scrollView(e) {
		this.left = H(e, 0, Math.max(0, this.width - this.view)), this.isUpdatePending || (this.applyScroll(), this.cover(), this.redraw());
	}
	redraw() {
		(this.left < this.drawn.from && this.drawn.from > 0 || this.left + this.view > this.drawn.to && this.drawn.to < this.width) && this.requestUpdate();
	}
	keepInView() {
		let e = this.x(this.time), t = this.inset;
		e - t < this.left + this.head ? this.scrollView(e - t - this.head) : e + t > this.left + this.view && this.scrollView(e + t - this.view);
	}
	zoomSpan(e, t, n) {
		t > e && n > 0 && (this.anchor = {
			time: e,
			x: this.inset
		}, this.zoom = H(n * this.perSecond / ((t - e) * this.second), this.minZoom, this.maxZoom), this.scrollView(e * this.unit), this.isUpdatePending || (this.anchor = void 0));
	}
	zoomBy(e, t) {
		let n = H(this.zoom * e, this.minZoom, this.maxZoom);
		n !== this.zoom && this.view > 0 && (this.isUpdatePending && this.performUpdate(), this.anchor = t === void 0 ? this.still() : {
			time: this.timeOf(t),
			x: t - this.head
		}, this.zoom = n, this.viewChanged());
	}
	viewChanged() {
		this.viewFrame ||= requestAnimationFrame(() => {
			this.viewFrame = 0, f(this, "viewchange", {
				zoom: this.zoom,
				from: this.inside(this.timeOf(this.head)),
				to: this.inside(this.timeOf(this.view))
			});
		});
	}
	shownX = 0;
	move(e = !1) {
		let t = this.x(this.time), n = this.shownX;
		this.shownX = t;
		let r = this.$(".handle");
		if (r) {
			for (let e of [r, this.$(".position")]) e.style.setProperty("--_bk-sequence-x", `${t}px`);
			if (this.cover(), this.playing && this.follow && !this.dragging && this.view > 0) {
				let e = (e) => e >= this.left + this.head && e <= this.left + this.view;
				!e(t) && e(n) && this.scrollView(t - this.head - (this.view - this.head) * R);
			}
			this.playing && !this.dragging && (this.shadowRoot?.activeElement === r || !e && Math.abs(this.time - this.spoken) < z * this.perSecond) || this.say(r);
		}
	}
	cover() {
		this.$(".position")?.classList.toggle("covered", this.shownX < this.left + this.head);
	}
	say(e) {
		this.spoken = this.time, e.setAttribute("aria-valuenow", String(this.time)), e.setAttribute("aria-valuetext", this.positionText());
	}
	positionText() {
		return [this.inWords(), this.marks.find((e) => e.label && Math.abs(e.from - this.time) < 1e-9)?.label].filter(Boolean).join(", ");
	}
	inWords(e = this.time) {
		if (this.format) return this.format(e);
		let t = this.i18n.locale, n = this.perSecond;
		if (n <= 1) return S(t, e / n, w(this.smallest / n));
		let r = E(n), i = Math.floor(e + 1e-6), a = i % r, o = Math.floor(i / r);
		return [o || !a ? S(t, o, 0) : "", a ? this.i18n.t("sequenceFrames", { count: a }) : ""].filter(Boolean).join(", ");
	}
	write(e, t) {
		if (this.format) return this.format(e);
		let n = E(this.perSecond), r = this.i18n.locale;
		return t >= n ? s(e, {
			rate: n,
			locale: r,
			style: "clock",
			digits: 0
		}) : s(e, {
			rate: n,
			locale: r,
			...n <= 1 && { digits: w(t / n) }
		});
	}
	seek(e) {
		let t = this.time;
		return this.currentTime = this.inside(T(e, this.smallest)), this.time !== t && (this.move(!0), this.dispatchEvent(new Event("seeking")), !0);
	}
	onKeydown(e) {
		let t = e.ctrlKey || e.metaKey, n = t ? g(e, this.rtl)?.x : 0;
		if (e.altKey || t && !n || !(this.duration > 0)) return;
		let r = this.rtl ? -1 : 1, i = this.smallest, a = {
			ArrowUp: i,
			ArrowDown: -i,
			ArrowRight: i * r,
			ArrowLeft: -i * r,
			PageUp: this.perSecond,
			PageDown: -this.perSecond,
			Home: -1e400,
			End: 1e400
		};
		if (e.key in a) {
			e.preventDefault();
			let t = H(n ? I(this.targets(), [this.time], 0, n, i)?.time ?? this.time : this.time + a[e.key], 0, this.duration);
			if (!this.seek(t)) return;
			let r = this.left;
			this.keepInView(), this.left !== r && this.viewChanged(), this.playing && this.say(e.currentTarget), this.dispatchEvent(new Event("seeked"));
		} else this.zoomKey(e);
	}
	zoomKey(e) {
		e.key === "+" || e.key === "=" || e.key === "-" ? (e.preventDefault(), this.zoomBy(e.key === "-" ? 1 / L : L)) : e.key === "0" && (e.preventDefault(), this.fit(), this.viewChanged());
	}
	clipOf(e) {
		return e.target.closest("bk-sequence-clip") ?? void 0;
	}
	choose(e, t) {
		let n = e.map((e) => e.value);
		n.length === this.selection.length && n.every((e) => this.selection.includes(e)) || f(this, "select", {
			values: n,
			clip: t
		}, !0) && (this.selection = n);
	}
	toggle(e) {
		this.origin = e, this.choose(this.allClips().filter((t) => t === e !== this.selection.includes(t.value)), e);
	}
	extend(e) {
		let t = this.origin && this.allClips().includes(this.origin) ? this.origin : e;
		this.origin = t;
		let n = (e) => this.tracks.indexOf(e.parentElement), r = Math.min(n(t), n(e)), i = Math.max(n(t), n(e)), a = Math.min(t.start, e.start), o = Math.max(t.end, e.end);
		this.choose(this.tracks.slice(r, i + 1).flatMap((n) => n.clips.filter((n) => n === e || n === t || n.start < o && n.end > a)), e);
	}
	edgeOf(e) {
		return e.composedPath().find((e) => e instanceof HTMLElement && !!e.dataset.edge && e.matches(".edge"));
	}
	onClick(e) {
		let t = this.clipOf(e), n = this.edgeOf(e);
		this.aim = void 0, t && n && !this.selecting && !e.shiftKey && !e.ctrlKey && !e.metaKey ? (this.take(t), this.menuFor = {
			clip: t,
			edge: n.dataset.edge
		}, this.requestUpdate(), v(this, n)) : t ? e.shiftKey ? this.extend(t) : e.ctrlKey || e.metaKey || this.selecting ? this.toggle(t) : (this.origin = t, this.choose([t], t)) : !e.composedPath()[0].classList?.contains("lane") || this.selecting || e.shiftKey || e.ctrlKey || e.metaKey || this.choose([]);
	}
	canMove(e) {
		return this.duration > 0 && !e.fixed && !e.parentElement.locked;
	}
	onTracksPointerdown(e) {
		let t = this.clipOf(e);
		if (this.cancel(), !t || e.ctrlKey || e.metaKey || e.shiftKey || !this.canMove(t) || e.target.closest("a[href], button, summary, label, input, textarea, select, [contenteditable]:not([contenteditable='false']), [role=button], [role=link], [role=menuitem], [role=checkbox], [role=switch], [role=tab], [role=slider], [role=textbox]")) return;
		let n = this.edgeOf(e);
		n && (e.preventDefault(), t.focus({
			preventScroll: !0,
			focusVisible: !1
		})), this.pressed = {
			clip: t,
			part: n?.dataset.edge ?? "clip",
			grab: 0,
			at: 0,
			box: this.$(".scroller").getBoundingClientRect()
		}, this.free = e.altKey, this.drag.press(e);
	}
	dragAt(e) {
		let { box: t } = this.pressed;
		return this.rtl ? t.right - e : e - t.left;
	}
	take(e) {
		this.selection.includes(e.value) || (this.origin = e, this.selecting ? this.toggle(e) : this.choose([e], e));
	}
	startDrag(e) {
		let { clip: t, part: n } = this.pressed;
		if (this.allClips().includes(t) && this.canMove(t)) {
			this.take(t), this.pressed.at = this.dragAt(e), this.pressed.grab = this.timeOf(this.pressed.at) - (n === "end" ? t.end : t.start), this.begin(t, "pointer", n), this.$(".scroller").classList.add(n === "clip" ? "moving" : "trimming"), window.addEventListener("pointerdown", this.stopDrag, !0), window.addEventListener("blur", this.stopDrag);
			for (let e of B) window.addEventListener(e, this.onFree, !0);
		}
	}
	moveDrag(e) {
		let t = this.gesture;
		if (!t) return;
		let { at: n, grab: r } = this.pressed, i = H(this.dragAt(e), this.head, this.view), a = i > n && t.delta < t.room.max ? h(this.view - i) : i < n && t.delta > t.room.min ? -h(i - this.head) : 0, o = this.left;
		a && this.scrollView(o + a), this.left !== o && this.viewChanged();
		let s = t.part === "end" ? t.lead.end : t.lead.start, c = this.timeOf(i) - r - s, l = this.snap === "off" || this.free ? void 0 : function(e, t, n, r, i, a) {
			let o, s = r + M;
			for (let r of F(e, t, a)) {
				let e = Math.abs(r.by - n);
				e < s && r.by >= i.min && r.by <= i.max && ([o, s] = [r, e]);
			}
			return o;
		}(this.targetsOf(t), this.edgesOf(t), c, this.reach / this.unit, t.room, this.smallest);
		this.propose(l?.by ?? (T(c, this.smallest) ? T(s + c, this.smallest) - s : 0)), this.showSnap(l?.time);
	}
	free = !1;
	onFree = (e) => {
		this.free = e.altKey, e.key === "Alt" && e.preventDefault();
	};
	stopDrag = () => this.drag.cancel();
	endDrag(e) {
		window.removeEventListener("pointerdown", this.stopDrag, !0), window.removeEventListener("blur", this.stopDrag);
		for (let e of B) window.removeEventListener(e, this.onFree, !0);
		if (this.$(".scroller")?.classList.remove("moving", "trimming"), !e) {
			let e = new AbortController(), { signal: t } = e;
			window.addEventListener("pointerup", () => {
				e.abort(), m();
			}, {
				capture: !0,
				signal: t
			}), window.addEventListener("pointerdown", () => e.abort(), {
				capture: !0,
				signal: t
			});
		}
		this.finish(e);
	}
	drag = new _({
		dragStart: (e) => this.startDrag(e),
		dragMove: (e) => this.moveDrag(e),
		dragEnd: (e) => this.endDrag(e)
	}, () => []);
	pressed;
	gesture;
	shown;
	shownFrame = 0;
	previewFrame = 0;
	withClip(e) {
		let t = this.allClips().filter((t) => t === e || this.selection.includes(t.value) && this.canMove(t));
		return this.selection.includes(e.value) ? t : [e];
	}
	targets(e = []) {
		let t = this.marks.flatMap(({ from: e, to: t, label: n }) => t === void 0 ? [{
			time: e,
			label: n
		}] : [{
			time: e,
			label: n
		}, { time: t }]), n = new Set(e);
		for (let e of this.allClips()) n.has(e) || t.push({
			time: e.start,
			label: this.nameOf(e)
		}, {
			time: e.end,
			label: this.nameOf(e)
		});
		return t.push({ time: 0 }, { time: this.duration }), t.filter((e) => e.time >= 0 && e.time <= this.duration);
	}
	targetsOf(e) {
		return this.playing ? e.targets : [{
			time: this.time,
			label: this.i18n.t("sequencePosition")
		}, ...e.targets];
	}
	edgesOf({ part: e, lead: t }) {
		return e === "clip" ? [t.start, t.end] : [t[e]];
	}
	showSnap(e) {
		let t = this.$(".snap");
		if (!t) return;
		let n = e === void 0 ? -1 : this.x(e);
		t.classList.toggle("covered", n < this.left + this.head), n >= 0 && t.style.setProperty("--_bk-sequence-at", `${n}px`);
	}
	roomOf(e, t) {
		let n = new Map(this.tracks.map((e) => [e, e.clips])), r = (e) => n.get(e.parentElement) ?? [];
		return t === "clip" ? function(e, t, n) {
			let r = new Set(e);
			return P(e, (e) => {
				let { before: i, after: a } = N(e, t(e).filter((e) => !r.has(e)));
				return {
					min: Math.max(0, i?.end ?? 0) - e.start,
					max: Math.min(n, a?.start ?? n) - e.end,
					before: i,
					after: a
				};
			});
		}(e, r, this.duration) : function(e, t, n, r, i) {
			return P(t, (t) => {
				let { before: a, after: o } = N(t, n(t)), s = t.end - t.start - i;
				if (e === "start") {
					let e = Math.max(0, a?.end ?? 0) - t.start, n = -Math.max(0, t.roomBefore ?? 1e400);
					return n > e ? {
						min: n,
						max: s,
						spentBefore: !0
					} : {
						min: e,
						max: s,
						before: a
					};
				}
				let c = Math.min(r, o?.start ?? r) - t.end, l = Math.max(0, t.roomAfter ?? 1e400);
				return l < c ? {
					min: -s,
					max: l,
					spentAfter: !0
				} : {
					min: -s,
					max: c,
					after: o
				};
			});
		}(t, e, r, this.duration, this.smallest);
	}
	begin(e, t, n = "clip") {
		this.endPreview();
		let r = this.withClip(e);
		this.gesture = {
			by: t,
			part: n,
			lead: e,
			room: this.roomOf(r, n),
			targets: t === "app" ? [] : this.targets(r),
			delta: 0,
			told: !1,
			clips: r.map((e) => ({
				clip: e,
				track: e.parentElement,
				start: e.start,
				end: e.end
			}))
		};
	}
	propose(e) {
		let t = this.gesture, n = j(H(e, t.room.min, t.room.max));
		n !== t.delta && (t.delta = n, this.paint(t), this.previewFrame ||= requestAnimationFrame(() => {
			this.previewFrame = 0, t.told = !0, f(this, "preview", {
				type: t.part === "clip" ? "move" : "trim",
				clips: this.changes(t)
			});
		}));
	}
	changes(e) {
		return e.clips.map(({ clip: t, track: n, start: r, end: i }) => ({
			clip: t,
			start: e.part === "end" ? r : j(r + e.delta),
			end: e.part === "start" ? i : j(i + e.delta),
			track: n,
			oldStart: r,
			oldEnd: i,
			oldTrack: n
		}));
	}
	leadOf(e, t) {
		return t.find((t) => t.clip === e.lead);
	}
	paint(e) {
		this.shown = e;
		let t = this.changes(e);
		for (let { clip: e, start: n, end: r } of t) e.setSequencePreview({
			start: n,
			end: r
		});
		let { start: n, end: r } = this.leadOf(e, t);
		this.writeTimes(e, `${this.write(n, this.smallest)} – ${this.write(r, this.smallest)}`);
	}
	writeTimes(e, t) {
		let { start: n, end: r } = this.leadOf(e, this.changes(e)), i = this.$(".times");
		i.textContent = t;
		let a = this.left + this.view - (t.length + 2) * this.digit;
		i.style.setProperty("--_bk-sequence-at", `${Math.max(this.left + this.head, Math.min(this.x(e.part === "end" ? r : n), a))}px`);
	}
	checkGesture() {
		let e = this.gesture;
		if (!e) return;
		let t = new Set(this.allClips());
		if (e.clips.some(({ clip: e, track: n, start: r, end: i }) => !t.has(e) || e.parentElement !== n || e.start !== r || e.end !== i || !this.canMove(e))) {
			e.broken = !0, this.cancel();
			return;
		}
		let n = e.clips.map((e) => e.clip);
		e.room = this.roomOf(n, e.part), e.by !== "app" && (e.targets = this.targets(n)), this.propose(e.delta), this.shown === e && this.paint(e);
	}
	nameOf(e) {
		return e.label || this.i18n.t("sequenceClip");
	}
	tell(e, t, n) {
		let { start: r, end: i } = n ? this.leadOf(e, n) : e.clips.find((t) => t.clip === e.lead);
		p(this.i18n.t(t, {
			count: e.clips.length,
			item: this.nameOf(e.lead),
			from: this.inWords(r),
			to: this.inWords(i)
		}), { source: this });
	}
	stopText(e, t) {
		if (e.part === (t < 0 ? "end" : "start")) return this.i18n.t("sequenceStopsShortest");
		if (t < 0 ? e.room.spentBefore : e.room.spentAfter) return this.i18n.t("sequenceStopsMaterial");
		let n = t < 0 ? e.room.before : e.room.after;
		return n ? this.i18n.t("sequenceStopsAt", { item: this.nameOf(n) }) : this.i18n.t(t < 0 ? "sequenceStopsStart" : "sequenceStopsEnd");
	}
	pickUp(e) {
		this.begin(e, "keys"), this.paint(this.gesture), this.tell(this.gesture, "sequencePickedUp");
	}
	onGestureKey(e, t) {
		if (e.key === "Tab") return this.cancel();
		let n = g(e, this.rtl), r = n ? n.x * this.smallest : e.key === "PageUp" ? this.perSecond : e.key === "PageDown" ? -this.perSecond : 0;
		if (!n && !r && ![
			"Enter",
			"Escape",
			"Home",
			"End"
		].includes(e.key)) {
			e.ctrlKey || e.metaKey || e.altKey || this.zoomKey(e);
			return;
		}
		if (e.preventDefault(), e.stopPropagation(), e.key === "Escape" || e.key === "Enter" && !e.repeat) {
			this.finish(e.key === "Enter");
			return;
		}
		let i = e.ctrlKey || e.metaKey;
		if (!r || i && !n) return;
		let a = e.shiftKey ? "end" : e.altKey ? "start" : "clip";
		if (a !== t.part) {
			if (t.delta) {
				let e = this.i18n.t("sequenceFinishFirst");
				p(e, { source: this }), this.writeTimes(t, e);
				return;
			}
			t.part = a, t.room = this.roomOf(t.clips.map((e) => e.clip), a);
		}
		let o = t.delta, s = i ? I(this.targetsOf(t), this.edgesOf(t), o, r < 0 ? -1 : 1, this.smallest) : void 0, c = i ? s?.by ?? r * 1e400 : j(o + r), l = s && s.by <= t.room.max && s.by >= t.room.min;
		this.propose(c);
		let { start: u, end: d } = this.leadOf(t, this.changes(t)), f = this.left;
		this.show(t.lead, a === "clip" ? {
			start: u,
			end: d
		} : a === "end" ? {
			start: d,
			end: d
		} : {
			start: u,
			end: u
		}), this.left !== f && (this.paint(t), this.viewChanged()), this.showSnap(l ? s.time : void 0);
		let m = t.delta === o ? "" : this.i18n.t("sequenceTarget", {
			from: this.inWords(u),
			to: this.inWords(d)
		});
		p([
			m,
			l && s.label ? this.i18n.t("sequenceAt", { item: s.label }) : "",
			t.delta === c ? "" : this.stopText(t, r)
		].filter(Boolean).join(" "), { source: this });
	}
	onFocusout() {
		this.gesture?.by === "keys" && this.cancel();
	}
	finish(e) {
		let t = this.gesture;
		if (this.gesture = void 0, this.showSnap(), cancelAnimationFrame(this.previewFrame), this.previewFrame = 0, !t) return !1;
		let n = this.changes(t), r = e && t.delta !== 0 && (t.part === "clip" ? f(this, "move", { clips: n }, !0) : f(this, "trim", {
			edge: t.part,
			clips: n
		}, !0));
		if (t.broken ? this.tell(t, "sequenceInterrupted") : r ? this.tell(t, t.part === "clip" ? "sequenceMoved" : "sequenceTrimmed", n) : (e ? t.by !== "pointer" || t.delta !== 0 : t.by === "keys") && this.tell(t, e ? "sequenceStays" : "sequenceCancelled"), !r) return this.endPreview(), !1;
		if (this.uncontrolled) for (let { clip: e, start: t, end: r } of n) Object.assign(e, {
			start: t,
			end: r
		});
		return this.shownFrame = requestAnimationFrame(() => this.endPreview()), !0;
	}
	endPreview() {
		let e = this.shown;
		if (cancelAnimationFrame(this.shownFrame), this.shown = void 0, e) {
			for (let { clip: t } of e.clips) t.setSequencePreview(void 0);
			this.$(".times").textContent = "", e.told && f(this, "preview", null);
		}
	}
	menuFor;
	edgeMenu() {
		if (!this.menuFor) return t;
		let { clip: e, edge: n } = this.menuFor, r = (e) => this.i18n.t(e);
		if (!e.isConnected || !this.canMove(e)) return t;
		let { min: i, max: a } = this.roomOf(this.withClip(e), n), o = this.smallest, s = this.perSecond, c = T(this.time, o), l = c - e[n], [u, d, f, p] = this.rtl ? [
			"chevron-right",
			"chevron-left",
			"keyboard-double-arrow-right",
			"keyboard-double-arrow-left"
		] : [
			"chevron-left",
			"chevron-right",
			"keyboard-double-arrow-left",
			"keyboard-double-arrow-right"
		], m = (t, r, o, s) => ({
			key: t,
			icon: r,
			label: o,
			disabled: s < 0 ? i >= 0 : a <= 0,
			run: () => this.change(n, { by: s }, e)
		});
		return b(this.i18n.t(n === "start" ? "sequenceEdgeStart" : "sequenceEdgeEnd", { item: this.nameOf(e) }), [
			m("step-earlier", u, r("sequenceStepEarlier"), -o),
			m("step-later", d, r("sequenceStepLater"), o),
			m("second-earlier", f, r("sequenceSecondEarlier"), -s),
			m("second-later", p, r("sequenceSecondLater"), s),
			{
				key: "position",
				icon: "horizontal-align-center",
				label: r("sequenceToPosition"),
				divider: !0,
				disabled: !l || l < i || l > a,
				run: () => this.change(n, { to: c }, e)
			}
		]);
	}
	onFocusin(e) {
		let t = this.clipOf(e);
		this.aim = void 0, t && t !== this.active && (this.active = t, this.requestUpdate());
	}
	controls(e) {
		return [...e.querySelectorAll(":scope > :is([slot=heading], [slot=actions])")].filter((e) => !e.matches(":disabled, [disabled], [hidden]") && e.checkVisibility());
	}
	onTracksKeydown(e) {
		if (e.defaultPrevented) return;
		if (this.gesture) {
			this.gesture.by === "keys" && this.onGestureKey(e, this.gesture);
			return;
		}
		let t = this.clipOf(e), n = e.key === (this.rtl ? "ArrowLeft" : "ArrowRight"), r = e.key === (this.rtl ? "ArrowRight" : "ArrowLeft");
		if (!t) {
			if (!n && !r || d(e)) return;
			let t = e.target.closest("bk-sequence-track"), i = t ? this.controls(t) : [], a = i.findIndex((t) => t.contains(e.target)), o = a < 0 ? void 0 : n ? i[a + 1] ?? t.clips[0] : i[a - 1];
			a >= 0 && e.preventDefault(), o?.focus();
			return;
		}
		let i = e.ctrlKey || e.metaKey;
		if (e.altKey || e.target !== t) return;
		if (e.key === "Enter" && !i && !e.shiftKey && this.canMove(t)) {
			e.preventDefault(), e.repeat || this.pickUp(t);
			return;
		}
		if (i && e.key.toLowerCase() === "a") {
			e.preventDefault(), this.choose(this.allClips());
			return;
		}
		if (e.key === " " && e.shiftKey && !i) {
			e.preventDefault(), this.toggle(t);
			return;
		}
		let a = t.parentElement, o = a.clips, s = this.allClips(), c = o.indexOf(t), l, u;
		if (n) l = o[c + 1];
		else if (r) {
			if (!c && !e.shiftKey && !i) {
				e.preventDefault(), this.controls(a).at(-1)?.focus();
				return;
			}
			l = o[c - 1];
		} else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
			let n = e.key === "ArrowDown", r = this.tracks.indexOf(a), i = n ? this.tracks.slice(r + 1) : this.tracks.slice(0, r).reverse(), o = u = this.aim ?? (t.start + t.end) / 2, s = (e) => o < e.start ? e.start - o : o >= e.end ? o - e.end + 1e-9 : 0;
			l = i.find((e) => e.clips.length)?.clips.reduce((e, t) => s(t) < s(e) ? t : e);
		} else if (e.key === "Home") l = i ? s[0] : o[0];
		else if (e.key === "End") l = (i ? s : o).at(-1);
		else {
			(!i && !e.shiftKey || e.key === "+") && this.zoomKey(e);
			return;
		}
		if (e.preventDefault(), !l) return;
		l.focus({ preventScroll: !0 }), this.aim = u;
		let f = this.left;
		this.show(l), this.left !== f && this.viewChanged(), e.shiftKey ? (this.origin ??= t, this.extend(l)) : i && e.key !== "Home" && e.key !== "End" || (this.origin = l, this.choose([l], l));
	}
	onPointerdown(e) {
		if (e.button !== 0 || !(this.duration > 0) || this.dragging || e.target.classList.contains("corner")) return;
		e.preventDefault();
		let t = this.$(".handle"), n = e.currentTarget;
		t.focus({ preventScroll: !0 });
		let r = this.time, i = this.$(".scroller").getBoundingClientRect(), a = this.rtl, o = (e) => a ? i.right - e : e - i.left, s = e.composedPath().includes(t) ? o(e.clientX) - (this.x(r) - this.left) : 0, c = o(e.clientX) - s, l = 0, u = !1;
		this.dragging = !0, n.classList.add("dragging");
		let d = () => {
			this.seek(this.timeOf(H(c, this.head, this.view))) && (u = !0);
		}, f = () => {
			l = 0;
			let e = c < this.head ? c - this.head : c > this.view ? c - this.view : 0;
			if (!e) return;
			let t = this.left;
			this.scrollView(t + H(e / 4, -this.view / 8, this.view / 8)), this.left !== t && (this.viewChanged(), d(), l = requestAnimationFrame(f));
		};
		e.composedPath().includes(t) || d(), O(e, n, (e) => {
			c = o(e) - s, d(), l ||= requestAnimationFrame(f);
		}, (e) => {
			cancelAnimationFrame(l), this.dragging = !1, n.classList.remove("dragging"), e && this.time !== r && (this.currentTime = r, this.move(!0), this.dispatchEvent(new Event("seeking"))), u && this.dispatchEvent(new Event("seeked"));
		});
	}
	onScroll() {
		let e = Math.abs(this.$(".scroller").scrollLeft);
		Math.abs(e - this.left) < 1 || (this.left = e, this.cover(), this.redraw(), this.viewChanged());
	}
	onWheel(e) {
		if (!e.ctrlKey && !e.metaKey) return;
		e.preventDefault();
		let t = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
		this.zoomBy(Math.exp(-H(t, -200, 200) * .002), this.viewX(e.clientX));
	}
	ruler() {
		let { unit: n, view: r } = this;
		if (!(n > 0) || !(r > 0) || !(this.duration > 0)) return t;
		let i = Math.max(0, this.left - r), a = Math.min(this.width, this.left + 2 * r);
		this.drawn = {
			from: i,
			to: a
		};
		let o = (e) => (e.length + 2) * this.digit / n, s = (e) => C(this.perSecond, this.smallest, e, V / n), c = s(o(this.write(this.duration, 1e400)));
		c.major < E(this.perSecond) && (c = s(o(this.write(this.duration, c.major))));
		let { major: l, minor: u } = c, d = Math.round(l / u), f = Math.round(i), p = [], m = "";
		for (let t = Math.max(0, Math.floor((i - this.start) / n / u));; t++) {
			let n = T(t * u, u), r = this.x(n);
			if (n > this.duration + 1e-9 || r > a) break;
			let i = t % d === 0;
			m += `M${r - f + .5} ${i ? 0 : 5}V10`, i && p.push(e`<span class="label" part="tick-label" style=${k({ "--_bk-sequence-at": `${r}px` })}>${this.write(n, l)}</span>`);
		}
		return e`${p}<svg viewBox="0 0 ${Math.max(1, Math.round(a - i))} 10" preserveAspectRatio="none" style=${k({
			"--_bk-sequence-at": `${f}px`,
			"--_bk-sequence-span": `${Math.max(1, Math.round(a - i))}px`
		})}><path d=${m}></path></svg>`;
	}
	drawnMarks() {
		let { unit: n, view: r, drawn: i } = this;
		if (!this.marks.length || !(n > 0) || !(r > 0)) return {
			labels: t,
			lines: t
		};
		let a = this.marks.filter((e) => e.from >= 0 && e.from <= this.duration).sort((e, t) => e.from - t.from), o = a.filter((e) => e.label), s = (e, t) => t >= i.from && e <= i.to, c = o.map((n, r) => {
			let i = this.x(n.from), a = this.x(Math.min(n.to ?? o[r + 1]?.from ?? this.duration, this.duration));
			return s(i, a) ? e`<span class="mark ${n.tone ?? "neutral"} ${n.to === void 0 ? "" : "part"}" part="mark" style=${k({
				"--_bk-sequence-at": `${i}px`,
				"--_bk-sequence-span": `${Math.max(1, a - i)}px`
			})}><span>${n.label}</span></span>` : t;
		}), l = -1e400;
		return {
			labels: c,
			lines: a.map((n) => {
				let r = this.x(n.from);
				return !s(r, r) || !n.label && r - l < V ? t : (l = r, e`<span class="line ${n.tone ?? "neutral"} ${n.label ? "" : "unnamed"}" part="mark-line" style=${k({ "--_bk-sequence-at": `${r}px` })}></span>`);
			})
		};
	}
	render() {
		let n = this.ruler(), r = this.drawnMarks();
		return e`<div class="scroller" part="scroller" role="group" aria-label=${this.label || this.i18n.t("sequence")} @scroll=${this.onScroll} @wheel=${this.onWheel}>
      <span class="probes" aria-hidden="true"><span class="probe"></span><span class="probe wide"></span><span class="probe narrow"></span><span class="probe reach"></span></span>
      <div class="content">
        <div class="ruler" part="ruler" @pointerdown=${this.onPointerdown}>
          <div class="ticks" aria-hidden="true">${n}</div>
          <div class="marks" aria-hidden="true">${r.labels}</div>
          <div class="times" part="times" aria-hidden="true"></div>
          <div class="corner"></div>
          <div class="handle" part="handle" role="slider" tabindex="0" data-bk-leaves-space aria-label=${this.i18n.t("sequencePosition")}
            aria-valuemin="0" aria-valuemax=${this.duration} aria-valuenow=${this.time} aria-valuetext=${this.positionText()} @keydown=${this.onKeydown}><span class="knob"></span></div>
        </div>
        <div class="lines" aria-hidden="true">${r.lines}</div>
        <div class="tracks" role=${this.tracks.length ? "grid" : t} aria-label=${this.tracks.length ? this.i18n.t("sequenceTracks") : t} aria-multiselectable=${this.tracks.length ? "true" : t}
        @pointerdown=${this.onTracksPointerdown} @click=${this.onClick} @focusin=${this.onFocusin} @focusout=${this.onFocusout} @keydown=${this.onTracksKeydown}><slot @slotchange=${() => this.requestUpdate()}></slot></div>
        <span class="position" part="position"></span>
        <span class="snap covered" part="snap-line"></span>
      </div>
    </div>${this.edgeMenu()}`;
	}
};
o("bk-sequence", U);
export { U as t };
