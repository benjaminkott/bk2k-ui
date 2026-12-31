import "./tokens-B-dk20vn.js";
import "./intl-B_XMJ9rF.js";
import "./late-BS7koCCb.js";
import "./if-defined-Jy3ojgpy.js";
import "./directive-CwRgozUW.js";
import "./directive-helpers-D1DWc3JQ.js";
import "./live-ISisUpQe.js";
import "./submit-BFiXnMTZ.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./registry-BWY8tU_Q.js";
import { a as o, n as c, u as ie } from "./lit-CE6ENMV5.js";
import { c as r, i, o as a, t as e } from "./define-DhPnT8na.js";
import { c as s } from "./format-CSYS1wNE.js";
import { c as t, t as l } from "./i18n-CZhU98gG.js";
import { l as u } from "./shortcuts-ZyR_YE_q.js";
import { n as d } from "./events-CslF_ewR.js";
import { t as f } from "./announcer-ChnNRclB.js";
import { a as p, n as m } from "./drag-DfZO4OpH.js";
import { n as h, t as g } from "./event-move-BOVlLnXM.js";
import { i as _, n as v, t as y } from "./handle-menu-G36-oTdb.js";
import { t as b } from "./host-vars-DdccxEVF.js";
import { a as x, i as S, n as C, r as w, t as T } from "./sequence-time-C3cLVHgs.js";
import { o as ee } from "./resolve-length-CwcuUiH_.js";
import { t as E } from "./slider-gjDdT8px.js";
import { t as D } from "./style-map-BYZZXTL2.js";
import { t as te } from "./styles-BzahBZEO.js";
import "./chevron-left-C4-IZ6bC.js";
import "./chevron-right-C5EFg70Y.js";
import "./horizontal-align-center-BYsMLCES.js";
import "./keyboard-double-arrow-left-DMMgjFWn.js";
import "./keyboard-double-arrow-right-CTI-AVk2.js";
// dist/internal/sequence-edit.js
var O = (e) => Number(e.toPrecision(12)) || 0, k = 1e-9;
function A(e, t, n) {
	let { before: r, after: i } = function(e, t) {
		let n, r;
		for (let i of t) i !== e && (i.end <= e.start + k && !(n && n.end >= i.end) ? n = i : i.start >= e.end - k && !(r && r.start <= i.start) && (r = i));
		return {
			before: n,
			after: r
		};
	}(e, t), a = Math.max(0, e.earliest ?? 0, e.outer?.start ?? 0), o = Math.min(n, e.latest ?? n, e.outer?.end ?? n);
	return {
		from: Math.max(a, r?.end ?? 0),
		to: Math.min(o, i?.start ?? n),
		before: r && r.end >= a ? r : void 0,
		after: i && i.start <= o ? i : void 0
	};
}
function j(e, t) {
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
		min: Math.min(0, O(n.min)),
		max: Math.max(0, O(n.max))
	};
}
function M(e, t, n, r, i, a = () => !1) {
	return j(t, (t) => {
		if (e === "start" && a(t)) {
			let { latest: e, filled: n } = t, r = Math.max(0, t.roomBefore ?? 1e400), a = (e ?? 1e400) - t.end;
			return {
				min: -Math.min(r, a),
				max: Math.min(t.end - t.start - i, n ? n.start - t.start : 1e400),
				spentBefore: r < a
			};
		}
		let { from: o, to: s, before: c, after: l } = A(t, a(t) ? [] : n(t), a(t) ? 1e400 : r), { filled: u } = t, d = Math.min(t.end - t.start - i, u ? e === "start" ? u.start - t.start : t.end - u.end : 1e400);
		if (e === "start") {
			let e = o - t.start, n = -Math.max(0, t.roomBefore ?? 1e400);
			return n > e ? {
				min: n,
				max: d,
				spentBefore: !0
			} : {
				min: e,
				max: d,
				before: c
			};
		}
		let f = s - t.end, p = Math.max(0, t.roomAfter ?? 1e400);
		return p < f ? {
			min: -d,
			max: p,
			spentAfter: !0
		} : {
			min: -d,
			max: f,
			after: l
		};
	});
}
function N(e, t, n, r, i) {
	let a = new Set(e), o = [], s = -1e400, c = 1e400;
	for (let n of e) {
		let { from: e, to: i } = A(n, [], r);
		s = Math.max(s, e - n.start), c = Math.min(c, i - n.end);
		for (let e of t(n)) a.has(e) || o.push([e.start - n.end, e.end - n.start]);
	}
	[s, c] = [Math.min(0, s), Math.max(0, c)];
	let l = Math.min(c, Math.max(s, n)), u = -1e400, d = -1e400;
	for (let [e, t] of o.sort((e, t) => e[0] - t[0])) if (e < d - k) d = Math.max(d, t);
	else {
		if (d > l + k) break;
		[u, d] = [e, t];
	}
	let f = (l <= u + k || l >= d - k ? [l] : [u, d]).filter((e) => e >= s - k && e <= c + k && Math.abs(e - l) <= i);
	return f.length ? O(f.reduce((e, t) => Math.abs(t - l) < Math.abs(e - l) ? t : e)) : void 0;
}
function* P(e, t, n) {
	for (let { time: r, label: i } of e) {
		let e = w(r, n);
		for (let n of t) yield {
			by: O(e - n),
			time: e,
			label: i
		};
	}
}
function F(e, t, n, r, i, a) {
	let o, s = r + k;
	for (let r of P(e, t, a)) {
		let e = Math.abs(r.by - n);
		e < s && r.by >= i.min && r.by <= i.max && ([o, s] = [r, e]);
	}
	return o;
}
function I(e, t, n, r, i) {
	let a;
	for (let o of P(e, t, i)) (o.by - n) * r > k && (!a || (a.by - o.by) * r > 0) && (a = o);
	return a;
}
// dist/internal/sequence-groups.js
function L(e, t, n) {
	let r = [], i;
	for (let a of e) a.end - a.start >= t - 1e-9 ? i = void 0 : i && a.start - i.end <= n + 1e-9 ? (i.clips.push(a), i.end = Math.max(i.end, a.end)) : r.push(i = {
		clips: [a],
		start: a.start,
		end: a.end,
		pictures: []
	});
	let a = r.filter((e) => e.clips.length > 1);
	for (let e of a) e.pictures = e.clips.flatMap((e) => e.pictures?.[0] ?? []);
	return a;
}
var R = (e, t) => e.length === t.length && e.every((e, n) => e === t[n]), ne = (e, t) => e.start === t.start && e.end === t.end && R(e.clips, t.clips) && R(e.pictures, t.pictures), 
// dist/internal/sequence-insert.js
z = 5, B = (e, t) => Math.abs(e - t) < 1e-9, V = class {
	host;
	items = [];
	by;
	place;
	time = 0;
	stop = 0;
	constructor(e) {
		this.host = e;
	}
	start(e, t) {
		this.items = e, this.by = t, this.place = void 0;
	}
	end() {
		this.items = [], this.by = this.place = void 0, this.host.show(void 0, [], !1);
	}
	point(e, t, n = !1, r = !1) {
		this.stop = e, this.time = Math.max(0, w(t, this.host.step())), this.place = (r ? this.under(e, t) : void 0) ?? this.arrange(this.items, e, t, !n), this.paint();
	}
	fits(e, t) {
		let n = this.items.length === 1 ? this.items[0].kind : "";
		return !!n && e.replaceable && !t.locked && this.host.single(e) && (e.kind ? e.kind === n : t.accept.split(/\s+/).includes(n));
	}
	fitting(e) {
		return e ? e.clips.filter((t) => this.fits(t, e)) : [];
	}
	get replaces() {
		return this.host.tracks().some((e) => this.fitting(e).length > 0);
	}
	instead(e, t) {
		let { start: n, end: r } = e;
		return {
			places: [{
				item: this.items[0],
				start: n,
				end: r,
				track: t
			}],
			start: n,
			end: r,
			gap: void 0,
			clip: e
		};
	}
	under(e, t) {
		let n = this.host.tracks()[e], r = this.host.border(), i = this.fitting(n).filter(({ start: e, end: n }) => {
			let i = Math.min(r, (n - e) / 4);
			return t >= e + i && t <= n - i;
		});
		return i.length ? this.instead(i.reduce((e, t) => t.end - t.start < e.end - e.start ? t : e), n) : void 0;
	}
	toClip(e) {
		let t = this.host.tracks()[this.stop], n = this.fitting(t), { clip: r, start: i } = this.place, a = r ? n.indexOf(r) : -1, o = a >= 0 ? n[a + e] : e > 0 ? n.find((e) => e.start >= i) : n.findLast((e) => e.start < i);
		return o ? (this.time = o.start, this.place = this.instead(o, t), this.paint(), !0) : !1;
	}
	refresh() {
		if (!this.by) return;
		let e = this.host.tracks().length - .5;
		this.stop = Math.min(this.stop, e);
		let t = this.place?.clip, n = this.host.tracks().find((e) => !!t && e.clips.includes(t));
		this.place = t && n && this.fits(t, n) ? this.instead(t, n) : this.arrange(this.items, this.stop, this.place?.start ?? this.time), this.paint();
	}
	paint() {
		this.host.show(this.place, this.items, this.by === "keys");
	}
	lengthOf(e) {
		return e.length && e.length > 0 ? e.length : z * this.host.second();
	}
	takes(e, t) {
		return !e.locked && !e.ripple && !!t && e.accept.split(/\s+/).includes(t);
	}
	trackFor(e, t) {
		let n = this.host.tracks().map((e, n) => ({
			track: e,
			away: Math.abs(n - t)
		})).filter(({ track: t }) => this.takes(t, e));
		return n.length ? n.reduce((e, t) => t.away < e.away ? t : e).track : void 0;
	}
	arrange(e, t, n, r = !1) {
		if (!e.length) return;
		let i = this.host.newTracks(), a = i && t % 1 != 0, o = e.map((n) => a && n.kind === e[0].kind ? void 0 : this.trackFor(n.kind, t));
		if (!i && o.includes(void 0)) return;
		let s = /* @__PURE__ */ new Map();
		for (let [t, n] of e.entries()) {
			let e = o[t] ?? n.kind, r = s.get(e) ?? {
				track: o[t],
				items: [],
				block: {
					start: 0,
					end: 0
				}
			};
			r.items.push(n), r.block.end = O(r.block.end + this.lengthOf(n)), s.set(e, r);
		}
		let c = [...s.values()], l = c.map((e) => e.block), u = new Map(c.map(({ block: e, track: t }) => [e, !t || t.overlapping ? [] : t.clips])), d = (e) => N(l, (e) => u.get(e), e, 1e400, 1e400), f = this.host.step(), p = r ? this.host.reach() : 0, m = p ? F(this.host.targets(), this.edges(0, c[0].block.end), n, p, {
			min: 0,
			max: 1e400
		}, f) : void 0, h = !!m && B(d(m.by), m.by), g = h ? m.by : d(Math.max(0, w(n, f))), _ = c.flatMap(({ track: e, items: t }) => {
			let n = g;
			return t.map((t) => {
				let r = n;
				return n = O(n + this.lengthOf(t)), {
					item: t,
					start: r,
					end: t.length && t.length > 0 ? n : void 0,
					track: e
				};
			});
		});
		return {
			places: e.map((e) => _.find((t) => t.item === e)),
			start: g,
			end: O(g + Math.max(...l.map((e) => e.end))),
			gap: o.includes(void 0) ? a ? t : t + .5 : void 0,
			target: h ? m.time : void 0
		};
	}
	next(e, t) {
		let n = this.place, r = n.start, i = (e) => this.arrange(this.items, this.stop, e), a = i(r + e * t)?.start;
		if (a !== void 0 && (a - r) * e > 1e-9) return a;
		let o = [...new Set(n.places.map((e) => e.track))].filter((e) => !!e), s = (e) => n.places.filter((t) => t.track === e).reduce((e, t) => e + this.lengthOf(t.item), 0);
		return o.flatMap((t) => t.clips.map((n) => O(e > 0 ? n.end : n.start - s(t)))).filter((t) => t >= 0 && (t - r) * e > 1e-9).sort((t, n) => (t - n) * e).find((e) => B(i(e)?.start ?? NaN, e));
	}
	key(e) {
		if (e.key === "Escape" || e.key === "Tab") return "cancel";
		if (e.key === "Enter") return e.repeat ? "stuck" : "insert";
		let t = h(e, this.host.rtl()), n = e.ctrlKey || e.metaKey;
		if (t?.y) return this.row(t.y) ? "row" : "stuck";
		if (t?.x && e.shiftKey && !n && this.place) return this.toClip(t.x) ? "clip" : "none";
		let r = t ? t.x * this.host.step() : e.key === "PageUp" ? this.host.second() : e.key === "PageDown" ? -this.host.second() : 0;
		if (!r || !this.place) return;
		let i = r < 0 ? -1 : 1, { start: a, clip: o } = this.place, s = o ? O(a + this.lengthOf(this.items[0])) : this.place.end, c;
		if (n) for (let e = 0, t = 0; t < 1e3; t++) {
			let t = I(this.host.targets(), this.edges(a, s), e, i, this.host.step());
			if (!t) break;
			if (e = t.by, a + e >= 0 && B(this.arrange(this.items, this.stop, a + e)?.start ?? NaN, a + e)) {
				c = a + e;
				break;
			}
		}
		else c = this.next(i, Math.abs(r));
		return c === void 0 ? "stuck" : (this.point(this.stop, c, !0), "moved");
	}
	row(e) {
		let t = this.host.tracks().length, n = this.host.newTracks();
		for (let r = this.stop + e * (n ? .5 : 1); r >= (n ? -.5 : 0) && r <= t - (n ? .5 : 1); r += e * (n ? .5 : 1)) {
			let e = this.host.tracks()[r];
			if (!e || this.takes(e, this.items[0].kind)) return this.point(r, this.time, !0), !0;
		}
		return !1;
	}
	edges(e, t) {
		let { anchor: n } = this.items[0] ?? {};
		return n !== void 0 && Number.isFinite(n) ? [O(e + w(n, this.host.step()))] : [e, t];
	}
	firstStop() {
		let e = this.trackFor(this.items[0]?.kind ?? "", 0), t = this.host.tracks();
		return e ? t.indexOf(e) : t.length - .5;
	}
};
// dist/i18n/parts/en/components/bk-sequence.js
t("en", "components/bk-sequence", {
	cancel: "Cancel",
	content: "Content",
	copy: "Copy",
	sequence: "Sequence",
	sequenceAt: "At {item}.",
	sequenceCancelled: {
		one: "Cancelled. {item} stays at {from} to {to}.",
		other: "Cancelled. {count} clips keep their times."
	},
	sequenceClip: "Clip",
	sequenceClipHint: "Press Enter to move or trim.",
	sequenceClipHintEnd: "Press Enter to trim the end.",
	sequenceClipTimes: "{from} to {to}, length {length}",
	sequenceEdgeEnd: "End of {item}",
	sequenceEdgeStart: "Start of {item}",
	sequenceFinishFirst: "Press Enter to finish this change first.",
	sequenceFrames: {
		one: "{count} frame",
		other: "{count} frames"
	},
	sequenceGroup: {
		one: "{count} clip",
		other: "{count} clips"
	},
	sequenceGroupHint: "Press Enter to zoom in.",
	sequenceInsert: {
		one: "Place for {item}",
		other: "Place for {count} clips"
	},
	sequenceInsertCancelled: {
		one: "Cancelled. {item} is not inserted.",
		other: "Cancelled. The {count} clips are not inserted."
	},
	sequenceInsertHere: "Add here",
	sequenceInsertPickedUp: {
		one: "{item} picked up. Choose the place with the arrow keys. Press Enter to insert.",
		other: "{count} clips picked up. Choose the place with the arrow keys. Press Enter to insert."
	},
	sequenceInserted: {
		one: "{item} inserted at {from} on the track {track}.",
		other: "{count} clips inserted. {item} starts at {from} on the track {track}."
	},
	sequenceInsertedNew: {
		one: "{item} inserted at {from} on a new track.",
		other: "{count} clips inserted. {item} starts at {from} on a new track."
	},
	sequenceInterrupted: {
		one: "Cancelled. {item} has changed.",
		other: "Cancelled. The clips have changed."
	},
	sequenceMoments: "Moments: {items}.",
	sequenceMoved: {
		one: "{item} moved to {from}.",
		other: "{count} clips moved. {item} starts at {from}."
	},
	sequenceMovedNew: {
		one: "{item} moved to {from} on a new track.",
		other: "{count} clips moved. {item} starts at {from} on a new track."
	},
	sequenceMovedTrack: {
		one: "{item} moved to {from} on the track {track}.",
		other: "{count} clips moved. {item} starts at {from} on the track {track}."
	},
	sequenceNewTrack: "New track.",
	sequenceNewTrackAbove: "New track above {track}.",
	sequenceNewTrackBelow: "New track below {track}.",
	sequenceNoPlace: "No place in this direction.",
	sequenceNoTarget: "No target in this direction.",
	sequenceNoTrack: "No other track in this direction takes the clips.",
	sequenceOnTrack: "Track {track}. {from} to {to}.",
	sequenceOnlyEnd: "Only the end changes on this track. Use Shift and the arrow keys.",
	sequencePickedUp: {
		one: "{item} picked up. Move it with the arrow keys. Trim the end with Shift or the start with Alt and the arrow keys. Press Enter to finish.",
		other: "{count} clips picked up. Move them with the arrow keys. Trim the end with Shift or the start with Alt and the arrow keys. Press Enter to finish."
	},
	sequencePickedUpEnd: "{item} picked up. Trim the end with Shift and the arrow keys. The clips after it follow. Press Enter to finish.",
	sequencePosition: "Position",
	sequenceReplaceHere: "Press Enter to replace {item}, {from} to {to}.",
	sequenceReplaceHint: "Choose a clip to replace with Shift and the arrow keys.",
	sequenceReplaceNone: "No clip to replace in this direction.",
	sequenceReplaced: "{by} replaces {item}.",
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
	sequenceStopsLimit: "Stops at the limit of the clip.",
	sequenceStopsMaterial: "No more material.",
	sequenceStopsShortest: "Shortest length.",
	sequenceStopsStart: "Stops at the start.",
	sequenceTarget: "{from} to {to}.",
	sequenceToPosition: "To the position",
	sequenceTracks: "Tracks",
	sequenceTrimmed: {
		one: "{item} trimmed. It is from {from} to {to}.",
		other: "{count} clips trimmed. {item} is from {from} to {to}."
	},
	sequenceWithin: "in {item}"
});
// dist/components/bk-sequence.js
var H = /^(zoom|marks|playing|follow)$/, U = 2.75, W = [
	"format",
	"rate",
	"step"
], G = 1e3, K = () => {
	let e = document.activeElement;
	for (; e?.shadowRoot?.activeElement;) e = e.shadowRoot.activeElement;
	return e ?? void 0;
}, q = {
	gathered: !0,
	locked: !1,
	muted: !1,
	times: "",
	tabbable: !1,
	ripple: !1,
	hint: ""
}, J = 1.25, Y = .1, X = 1, Z = [
	"keydown",
	"keyup",
	"pointermove"
], re = {
	min: -1e400,
	max: 1e400
}, Q = 6, $ = (e, t, n) => Math.min(n, Math.max(t, e)), n = class extends i {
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
		gather: {
			type: Boolean,
			reflect: !0
		},
		incoming: { attribute: !1 },
		newTracks: {
			type: Boolean,
			reflect: !0,
			attribute: "new-tracks"
		},
		uncontrolled: {
			type: Boolean,
			reflect: !0
		},
		label: {}
	};
	i18n = new l(this);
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
	least = 24;
	view = 0;
	left = 0;
	unit = 0;
	room = 0;
	drawn = {
		from: 0,
		to: 0
	};
	anchor;
	zoomLater;
	ro = r(() => this.measure());
	heights = /* @__PURE__ */ new Map();
	heightRo = r((e) => {
		let t = !1;
		for (let n of e.map((e) => e.target)) {
			if (!this.heights.has(n)) {
				this.heightRo.unobserve(n);
				continue;
			}
			let e = n.offsetHeight;
			t ||= e !== this.heights.get(n), this.heights.set(n, e);
		}
		t && this.renderView();
	});
	constructor() {
		super(), this.duration = 0, this.rate = 1, this.zoom = 1, this.minZoom = .01, this.maxZoom = 20, this.playing = !1, this.follow = !1, this.selection = [], this.selecting = !1, this.marks = [], this.snap = "on", this.gather = !1, this.newTracks = !1, this.uncontrolled = !1, this.label = "";
	}
	static styles = [
		te,
		v,
		ie`
    :host { display: flex; flex-direction: column; contain: inline-size; --_bk-sequence-ruler: calc(max(var(--bk-sequence-ruler-height, var(--bk-control-md)), var(--bk-target-min)) + var(--_bk-sequence-marks, 0px)); }
    /* The grid stretches the content to the height of a host with a fixed height. */
    .scroller { position: relative; display: grid; flex: 1 1 auto; min-block-size: 0; overflow: auto; overscroll-behavior-inline: contain; touch-action: pan-x pan-y;
      /* The focus scrolls a clip out from below the ruler, the pinned tracks and the heads. */
      scroll-padding-inline: var(--_bk-sequence-start, 0px) var(--bk-space-3); scroll-padding-block-start: calc(var(--_bk-sequence-ruler) + var(--_bk-sequence-pinned, 0px)); }
    .content { position: relative; isolation: isolate; min-inline-size: 100%; }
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
    /* The cursor of a drag. It is on an own layer above all clips: a cursor that the clips inherit makes the browser compute all their styles again. */
    .cursor { position: absolute; inset: 0; z-index: 5; display: none; }
    :is(.moving, .trimming) .cursor { display: block; }
    .moving .cursor { cursor: grabbing; }
    .trimming .cursor { cursor: ew-resize; }
    .refused .cursor { cursor: not-allowed; }
    .handle, .position { position: absolute; inset-inline-start: 0; translate: var(--_bk-sequence-x, 0px); }
    :host(:dir(rtl)) :is(.handle, .position) { translate: calc(-1 * var(--_bk-sequence-x, 0px)); }
    .position {
      inset-block: var(--_bk-sequence-ruler) 0; z-index: 3; inline-size: var(--bk-space-0); margin-inline-start: calc(var(--bk-space-0) / -2);
      background: var(--bk-sequence-position, var(--bk-accent-solid)); pointer-events: none;
    }
    /* The target where a clip snaps: above the position, so it shows there too. */
    .snap { position: absolute; z-index: 3; inset-block: var(--_bk-sequence-ruler) 0; inset-inline-start: var(--_bk-sequence-at, 0px); inline-size: var(--bk-space-0); margin-inline-start: calc(var(--bk-space-0) / -2); background: var(--bk-sequence-snap-line, var(--bk-text)); pointer-events: none; }
    /* The gap for a new track: a line over the whole width, thick where the clips go. */
    .new-track { position: absolute; z-index: 3; inset-inline: var(--_bk-sequence-head, 0px) 0; inset-block-start: calc(var(--_bk-sequence-top, 0px) - var(--bk-space-0) / 2); block-size: var(--bk-space-0); background: var(--bk-sequence-new-track, var(--bk-accent-solid)); pointer-events: none; }
    .new-track::after { content: ""; position: absolute; inset-block: calc(-1 * var(--bk-space-0)); inset-inline-start: calc(var(--_bk-sequence-at, 0px) - var(--_bk-sequence-head, 0px)); inline-size: var(--_bk-sequence-span, 0px); border-radius: var(--bk-radius-xs); background: inherit; }
    .new-track:not(.shown) { display: none; }
    /* It takes the keys while new items are picked up. Its focus shows at their place. */
    .holder { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; outline: none; }
    .frame {
      position: absolute; z-index: 3; inset-inline-start: var(--_bk-sequence-at, 0px); inset-block-start: var(--_bk-sequence-top, 0px); inline-size: var(--_bk-sequence-span, 0px); block-size: var(--_bk-sequence-high, 0px); pointer-events: none;
      border: var(--bk-border-width) solid var(--bk-sequence-frame, var(--bk-accent-solid)); background: color-mix(in oklch, var(--bk-sequence-frame, var(--bk-accent-solid)) 12%, transparent);
    }
    .frame:not(.shown) { display: none; }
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
    .probe.gather { inline-size: var(--bk-sequence-gather, var(--bk-target-min)); }
    .probes { position: absolute; inline-size: 0; block-size: 0; overflow: hidden; }
    @media (forced-colors: active) { .position, .knob, .handle::after { background: Highlight; } .snap, .line, .new-track { background: CanvasText; } path { stroke: CanvasText; } }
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
		this.readyToZoom(() => this.fit()) && this.zoomSpan(0, this.duration, this.view - this.start - this.room - 1);
	}
	zoomTo(e, t) {
		this.readyToZoom(() => this.zoomTo(e, t)) && this.zoomSpan(e, t, this.view - this.start - this.inset);
	}
	scrollToTime(e) {
		this.scrollView(this.x(e) - (this.head + this.view) / 2);
	}
	reveal(e) {
		let t = this.allClips().find((t) => t.value === e);
		t && this.show(t);
	}
	show(e, { start: t, end: n } = this.groupOf(e) ?? e, r = e.parentElement) {
		let i = this.$(".scroller"), a = this.x(t) - this.inset - this.head, o = this.x(n) + this.inset - this.view;
		a < this.left || o - a > 0 ? this.scrollView(a) : o > this.left && this.scrollView(o);
		let s = (r === e.parentElement && !this.groupOf(e) ? e : r).getBoundingClientRect(), c = i.getBoundingClientRect(), l = this.$(".ruler").getBoundingClientRect().bottom + this.pinnedHeight;
		r?.pinned || (s.top < l ? i.scrollTop -= l - s.top : s.bottom > c.top + i.clientHeight && (i.scrollTop += s.bottom - c.top - i.clientHeight));
	}
	cancel() {
		this.inserting.by && this.stopInsert(!0), this.framing.busy && this.framing.cancel(), this.drag.busy ? this.drag.cancel() : this.finish(!1);
	}
	moveSelection(e) {
		return this.change("clip", e);
	}
	trimSelection(e, t) {
		return this.change(e, t);
	}
	insertItems(e, { to: t = this.time, track: n, before: r } = {}) {
		this.cancel(), this.syncTracks(), this.inserting.start(e, "keys");
		let i = n ?? r, a = i === void 0 ? this.inserting.firstStop() : i === null ? this.tracks.length : this.tracks.findIndex((e) => e.value === i), o = a === -1 ? void 0 : this.inserting.arrange(e, n === void 0 && r !== void 0 ? a - .5 : a, t);
		return this.inserting.end(), !!o && this.insert(o, t);
	}
	pickUpItems(e) {
		this.cancel(), this.syncTracks();
		let { inserting: t } = this;
		return t.start(e, "keys"), t.point(t.firstStop(), this.time, !0), t.place ? (this.opener = K(), this.requestUpdate(), this.performUpdate(), this.$(".holder")?.focus({ preventScroll: !0 }), this.showPlace(), f([
			this.i18n.t("sequenceInsertPickedUp", this.itemsText(e)),
			t.replaces ? this.i18n.t("sequenceReplaceHint") : "",
			this.placeText(t.place)
		].filter(Boolean).join(" "), { source: this }), !0) : (t.end(), f(this.i18n.t("sequenceNoPlace"), { source: this }), !1);
	}
	change(e, { by: t = 0, to: n, track: r }, i) {
		this.cancel();
		let a = i ? [i] : this.allClips().filter((t) => this.selection.includes(t.value) && this.canChange(t, e));
		if (!a.length) return !1;
		let o = a.reduce((e, t) => t.start < e.start ? t : e), s = n === void 0 ? w(t, this.smallest) : w(n, this.smallest) - (e === "end" ? o.end : o.start), c = r === void 0 ? void 0 : this.tracks.findIndex((e) => e.value === r);
		return !Number.isFinite(s) || c === -1 ? !1 : (this.begin(o, "app", e), this.propose(s, c === void 0 ? 0 : c - this.rowOf(o)) || Object.assign(this.gesture, {
			delta: 0,
			rows: 0
		}), this.finish(!0));
	}
	timeAt(e) {
		return this.inside(this.timeOf(this.viewX(e)));
	}
	connectedCallback() {
		super.connectedCallback(), this.hasUpdated && this.observe();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.cancel(), this.endPreview(), this.ro.disconnect(), this.heightRo.disconnect(), this.heights.clear(), this.scrolled = NaN, cancelAnimationFrame(this.frame), cancelAnimationFrame(this.viewFrame), this.frame = this.viewFrame = 0;
	}
	narrow = !1;
	tracks = [];
	pinnedHeight = 0;
	active;
	origin;
	aim;
	groups = /* @__PURE__ */ new Map();
	groupOf(e) {
		return this.groups.get(e);
	}
	shownFor(e) {
		return this.groupOf(e)?.clips[0] ?? e;
	}
	membersOf(e) {
		return this.groupOf(e)?.clips ?? [e];
	}
	spanOf(e) {
		return this.groupOf(e) ?? e;
	}
	shownClips(e) {
		return e.clips.filter((e) => this.shownFor(e) === e);
	}
	findGroups() {
		let e = this.groups;
		if (this.groups = /* @__PURE__ */ new Map(), this.gather && this.unit > 0) for (let t of this.tracks) {
			let n = t.clips ?? [], r = n.some((e) => e.within);
			for (let t of L(r ? n.filter((e) => !e.outer) : n, this.least / this.unit, this.least / 4 / this.unit)) {
				let n = e.get(t.clips[0]), i = n && ne(n, t) ? n : t;
				for (let e of i.clips) for (let t of [e, ...r ? e.parts ?? [] : []]) this.groups.set(t, i);
			}
		}
		for (let t of /* @__PURE__ */ new Set([...e.keys(), ...this.groups.keys()])) e.get(t) !== this.groups.get(t) && this.staleRows.add(t.parentElement);
	}
	open(e) {
		let t = Math.min(...e.clips.map((e) => e.end - e.start).filter((e) => e > 0)), n = this.view - this.start - this.inset, r = Math.max(n * this.perSecond / ((e.end - e.start) * this.second), (this.least + 1) * this.perSecond / (t * this.second));
		Number.isFinite(r) && n > 0 && (this.zoomTo(e.start, e.start + n * this.perSecond / (r * this.second)), this.viewChanged());
	}
	allClips() {
		return this.tracks.flatMap((e) => e.clips ?? []);
	}
	findTracks() {
		return [...a(this)?.children ?? []].filter((e) => e.localName === "bk-sequence-track");
	}
	staleAll = !0;
	staleRows = /* @__PURE__ */ new Set();
	words = /* @__PURE__ */ new WeakMap();
	requestUpdate(...e) {
		e[0] === void 0 && (this.staleAll = !0), super.requestUpdate(...e);
	}
	renderView() {
		super.requestUpdate();
	}
	itemChanged(e, t = !1) {
		this.staleRows.add(e), t && this.heights.delete(e), super.requestUpdate();
	}
	syncTracks() {
		this.isUpdatePending && this.performUpdate(), this.tracks = this.findTracks();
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
		return Math.max(0, Math.round(Math.max(this.duration, this.stretched) * this.unit)) || 0;
	}
	stretched = 0;
	get basis() {
		return this.duration > 0 ? this.duration : 1e3;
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
		this.reach = c("reach");
		let d = c("gather");
		d !== this.least && (this.least = d, this.requestUpdate()), (l !== this.heads.wide || u !== this.heads.narrow) && (this.heads = {
			wide: l,
			narrow: u
		}, this.requestUpdate()), (i !== this.second || a !== this.digit || o !== this.inset || s !== this.view) && (Object.assign(this, {
			second: i,
			digit: a,
			inset: o,
			view: s
		}), this.requestUpdate(), this.zoomLater && s > 0 && this.updateComplete.then(() => this.zoomLater?.()));
	}
	willUpdate(e) {
		e.has("duration") && (this.time = this.inside(this.time)), this.zoom = $(this.zoom > 0 ? this.zoom : 1, this.minZoom, Math.max(this.minZoom, this.maxZoom));
		let t = this.unit;
		t > 0 && !this.anchor && (this.anchor = this.still()), this.tracks = this.findTracks(), this.narrow = this.view > 0 && this.view < ee(this, "--bk-breakpoint-sm", 480), this.head = this.tracks.length ? this.narrow ? this.heads.narrow : this.heads.wide : 0, this.unit = this.zoom * this.second / this.perSecond, this.room = (this.write(this.duration, this.smallest).length + 2) * this.digit, t > 0 && t !== this.unit && (this.left = this.x(this.anchor.time) - this.head - this.anchor.x), this.anchor = void 0, this.left = this.view > 0 ? $(this.left, 0, Math.max(0, this.width - this.view)) : 0;
	}
	still() {
		let e = this.x(this.time) - this.left, t = e >= this.head && e <= this.view ? e : (this.head + this.view) / 2;
		return {
			time: this.timeOf(t),
			x: t - this.head
		};
	}
	firstUpdated() {
		this.observe();
	}
	updated(e) {
		this.readHeights(), this.$(".content").style.inlineSize = `${this.width}px`;
		let t = [...a(this)?.children ?? []].some((e) => e.localName !== "bk-sequence-track" && !e.slot);
		b(this, {
			"--_bk-sequence-length": t ? `${this.length}px` : "",
			"--_bk-sequence-start": `${this.start}px`,
			"--_bk-sequence-head": `${this.head}px`,
			"--_bk-sequence-marks": this.marks.some((e) => e.label) ? "var(--bk-sequence-marks-height, calc(var(--bk-space-5) + 15 * (var(--bk-text-px) - 1px)))" : ""
		});
		let n = this.staleAll;
		(n || W.some((t) => e.has(t))) && (this.words = /* @__PURE__ */ new WeakMap()), this.staleAll ||= [...e.keys()].some((e) => !H.test(String(e))), this.syncItems(), this.checkGesture(), this.inserting.refresh(), this.syncNear(), this.placePosition(), (!(Math.abs(this.scrolled - this.left) < 1) || this.left > 0 && (n || e.has("duration"))) && this.applyScroll(), e.has("playing") && this.playing && this.follow && this.keepInView(), this.move(!0);
	}
	syncItems() {
		this.findGroups();
		let e = new Set(this.framed ?? this.selection), t = this.active;
		if (!this.active || !this.tracks.includes(this.active.parentElement)) {
			let t = this.allClips();
			this.active = t.find((t) => e.has(t.value)) ?? t[0];
		}
		if (this.active && this.groupOf(this.active)) {
			let e = this.shownFor(this.active);
			e !== this.active && this.active.matches(":focus-within") && e.focus({ preventScroll: !0 }), this.active = e;
		}
		if (this.active !== t) for (let e of [t, this.active]) e && this.staleRows.add(e.parentElement);
		let n = this.staleAll, r = this.staleRows;
		this.staleAll = !1, this.staleRows = /* @__PURE__ */ new Set();
		let i = this.tracks.filter((e) => e.setSequenceState), a = {
			move: this.i18n.t("sequenceClipHint"),
			end: this.i18n.t("sequenceClipHintEnd")
		}, o = 0;
		for (let t of i) t.setSequenceLane(this.basis * this.unit), t.setSequenceState({
			narrow: this.narrow,
			top: t.pinned ? o : void 0
		}), t.pinned && (o += this.heights.get(t)), (n || r.has(t)) && this.syncRow(t, e, a);
		this.pinnedHeight = o, b(this, { "--_bk-sequence-pinned": `${o}px` });
	}
	scrolls = !1;
	syncNear() {
		let { unit: e, view: t, left: n, start: r } = this, i = !(this.duration > 0) || !(e > 0);
		if (!(t > 0)) return;
		let a = t * (this.scrolls ? U : 1), o = (n - a - r) / e, s = (n + t + a - r) / e;
		this.scrolls = !1;
		for (let e of this.tracks) for (let t of e.children) {
			if (!t.setSequenceNear) continue;
			let e = t.localName === "bk-sequence-clip" ? t : void 0, n = e ? e.previewSpan ?? this.spanOf(e) : t;
			t.setSequenceNear(i || n.end >= o && n.start <= s);
		}
		this.syncSlides();
	}
	slidAt = 0;
	syncSlides() {
		let { unit: e, view: t, left: n, inset: r } = this, i = t / 4, a = (n - r - i) / e, o = (n - r + i) / e;
		if (e > 0 && t > 0) {
			this.slidAt = n;
			for (let e of this.tracks) for (let t of e.children) {
				if (t.localName !== "bk-sequence-clip" || !t.setSequenceSlides) continue;
				let e = t.previewSpan ?? this.spanOf(t);
				t.setSequenceSlides(e.start <= o && e.end >= a);
			}
		}
	}
	readHeights() {
		let e = this.tracks.filter((e) => typeof e.setSequenceState == "function" && e.pinned);
		for (let t of this.heights.keys()) e.includes(t) || (this.heights.delete(t), this.heightRo.unobserve(t));
		for (let t of e) this.heights.has(t) || (this.heights.set(t, t.offsetHeight), this.heightRo.observe(t));
	}
	syncRow(e, t, n) {
		let { clips: r, gaps: i, locked: a, ripple: o } = e, { basis: s } = this, c = e.muted || e.invisible;
		for (let e of i) e.setSequenceState?.({ basis: s });
		let l = /* @__PURE__ */ new Map();
		if (r.some((e) => e.within)) for (let t of e.children) t.localName === "bk-sequence-clip" && !t.within && !l.has(t.value) && l.set(t.value, t);
		let u = (e) => e.within ? l.get(e.within) : void 0, d = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Map();
		for (let e of r) {
			let t = u(e), n = p.get(t);
			n && (d.set(e, n), f.set(n, e)), p.set(t, e);
		}
		for (let e of r) {
			if (!e.setSequenceState) continue;
			let r = this.groupOf(e);
			if (r && r.clips[0] !== e) {
				e.setSequenceState({
					...q,
					basis: s,
					selected: t.has(e.value)
				});
				continue;
			}
			if (r) {
				let n = r.clips.length, i = r.clips.filter((e) => t.has(e.value)).length;
				e.setSequenceState({
					group: r,
					groupLabel: this.i18n.t("sequenceGroup", { count: n }),
					locked: a,
					muted: c,
					selected: i === n,
					partly: i > 0 && i < n,
					tabbable: e === this.active,
					ripple: o,
					basis: s,
					hint: this.i18n.t("sequenceGroupHint"),
					times: this.timesText(r)
				});
				continue;
			}
			let l = u(e), p = o && !l;
			e.setSequenceState({
				...t.has(e.value) && this.besides(e, d.get(e), f.get(e), t, l ? [] : i),
				locked: a,
				muted: c,
				selected: t.has(e.value),
				tabbable: e === this.active,
				ripple: p,
				nested: l?.tone,
				basis: s,
				hint: [this.canMove(e) ? p ? n.end : n.move : "", this.momentsText(e)].filter(Boolean).join(" "),
				times: [l ? this.i18n.t("sequenceWithin", { item: this.nameOf(l) }) : "", this.timesOf(e)].filter(Boolean).join(", ")
			});
		}
	}
	timesOf(e) {
		let { start: t, end: n } = e, r = this.words.get(e);
		if (r && r.start === t && r.end === n) return r.text;
		let i = this.timesText(e);
		return this.words.set(e, {
			start: t,
			end: n,
			text: i
		}), i;
	}
	timesText({ start: e, end: t }) {
		return this.i18n.t("sequenceClipTimes", {
			from: this.inWords(e),
			to: this.inWords(t),
			length: this.inWords(t - e)
		});
	}
	momentsText(e) {
		let t = (e.moments ?? []).filter((t) => t.label && t.at >= 0 && e.start + t.at <= e.end).map((t) => `${t.label} (${this.inWords(e.start + t.at)})`);
		return t.length ? this.i18n.t("sequenceMoments", { items: new Intl.ListFormat(this.i18n.locale, { type: "unit" }).format(t) }) : "";
	}
	besides(e, t, n, r, i) {
		let a = (e, t, n) => {
			let a = Math.max(0, t - e), o = i.some((n) => n.end > e && n.start < t);
			return {
				gap: o || r.has(n.value) ? a / 2 : a,
				keep: o || r.has(n.value) ? 0 : n.end - n.start,
				button: o
			};
		}, o = t && a(t.end, e.start, t), s = n && a(e.end, n.start, n);
		return {
			gapBefore: o?.gap,
			keepBefore: o?.keep,
			buttonBefore: o?.button,
			gapAfter: s?.gap,
			keepAfter: s?.keep,
			buttonAfter: s?.button
		};
	}
	scrolled = 0;
	applyScroll() {
		let e = this.$(".scroller");
		e && (this.scrolled = Math.abs(e.scrollLeft), Math.abs(this.scrolled - this.left) < 1 || (e.scrollLeft = this.rtl ? -this.left : this.left, this.left = this.scrolled = Math.abs(e.scrollLeft)));
	}
	scrollView(e) {
		this.left = $(e, 0, Math.max(0, this.width - this.view)), this.isUpdatePending || (this.applyScroll(), this.cover(), this.redraw());
	}
	redraw() {
		(this.left < this.drawn.from && this.drawn.from > 0 || this.left + this.view > this.drawn.to && this.drawn.to < this.width) && (this.scrolls = !0, this.renderView());
	}
	keepInView() {
		let e = this.x(this.time), t = this.inset;
		e - t < this.left + this.head ? this.scrollView(e - t - this.head) : e + t > this.left + this.view && this.scrollView(e + t - this.view);
	}
	readyToZoom(e) {
		return this.zoomLater = this.view > 0 ? void 0 : e, !this.zoomLater && (this.isUpdatePending && this.performUpdate(), !0);
	}
	zoomSpan(e, t, n) {
		t > e && n > 0 && (this.anchor = {
			time: e,
			x: this.inset
		}, this.zoom = $(n * this.perSecond / ((t - e) * this.second), this.minZoom, this.maxZoom), this.scrollView(e * this.unit), this.isUpdatePending || (this.anchor = void 0));
	}
	zoomBy(e, t) {
		let n = $(this.zoom * e, this.minZoom, this.maxZoom);
		n !== this.zoom && this.view > 0 && (this.isUpdatePending && this.performUpdate(), this.anchor = t === void 0 ? this.still() : {
			time: this.timeOf(t),
			x: t - this.head
		}, this.zoom = n, this.viewChanged());
	}
	viewChanged() {
		this.viewFrame ||= requestAnimationFrame(() => {
			this.viewFrame = 0, d(this, "viewchange", {
				zoom: this.zoom,
				from: this.inside(this.timeOf(this.head)),
				to: this.inside(this.timeOf(this.view))
			});
		});
	}
	shownX = 0;
	placedX;
	placePosition() {
		let e = this.x(this.time);
		if (e !== this.placedX) {
			this.placedX = e;
			for (let t of [this.$(".handle"), this.$(".position")]) t.style.setProperty("--_bk-sequence-x", `${e}px`);
		}
	}
	move(e = !1) {
		let t = this.shownX, n = this.$(".handle");
		if (this.shownX = this.x(this.time), !n) return;
		let r = this.shownX;
		if (this.placePosition(), this.cover(), this.playing && this.follow && !this.dragging && this.view > 0) {
			let e = (e) => e >= this.left + this.head && e <= this.left + this.view;
			!e(r) && e(t) && this.scrollView(r - this.head - (this.view - this.head) * Y);
		}
		this.playing && !this.dragging && (this.shadowRoot?.activeElement === n || !e && Math.abs(this.time - this.spoken) < X * this.perSecond) || this.say(n);
	}
	cover() {
		Math.abs(this.left - this.slidAt) > this.view / 8 && this.syncSlides(), this.$(".position")?.classList.toggle("covered", this.shownX < this.left + this.head);
	}
	say(e) {
		this.spoken = this.time, e.setAttribute("aria-valuenow", String(this.time)), e.setAttribute("aria-valuetext", this.positionText());
	}
	positionText() {
		return [this.inWords(), this.marks.find((e) => e.label && Math.abs(e.from - this.time) < 1e-9)?.label].filter(Boolean).join(", ");
	}
	timeInWords(e) {
		return this.inWords(e);
	}
	get smallestStep() {
		return this.smallest;
	}
	inWords(e = this.time) {
		if (this.format) return this.format(e);
		let t = this.i18n.locale, n = this.perSecond;
		if (n <= 1) return x(t, e / n, C(this.smallest / n));
		let r = T(n), i = Math.floor(e + 1e-6), a = i % r, o = Math.floor(i / r);
		return [o || !a ? x(t, o, 0) : "", a ? this.i18n.t("sequenceFrames", { count: a }) : ""].filter(Boolean).join(", ");
	}
	write(e, t) {
		if (this.format) return this.format(e);
		let n = T(this.perSecond), r = this.i18n.locale;
		return t >= n ? s(e, {
			rate: n,
			locale: r,
			style: "clock",
			digits: 0
		}) : s(e, {
			rate: n,
			locale: r,
			...n <= 1 && { digits: C(t / n) }
		});
	}
	seek(e) {
		let t = this.time;
		return this.currentTime = this.inside(w(e, this.smallest)), this.time !== t && (this.move(!0), this.dispatchEvent(new Event("seeking")), !0);
	}
	onKeydown(e) {
		let t = e.ctrlKey || e.metaKey, n = t ? h(e, this.rtl)?.x : 0;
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
			let t = $(n ? I(this.targets(), [this.time], 0, n, i)?.time ?? this.time : this.time + a[e.key], 0, this.duration);
			if (!this.seek(t)) return;
			let r = this.left;
			this.keepInView(), this.left !== r && this.viewChanged(), this.playing && this.say(e.currentTarget), this.dispatchEvent(new Event("seeked"));
		} else this.zoomKey(e);
	}
	zoomKey(e) {
		e.key === "+" || e.key === "=" || e.key === "-" ? (e.preventDefault(), this.zoomBy(e.key === "-" ? 1 / J : J)) : e.key === "0" && (e.preventDefault(), this.fit(), this.viewChanged());
	}
	clipOf(e) {
		return e.target.closest("bk-sequence-clip") ?? void 0;
	}
	choose(e, t) {
		let n = [...new Set(e.flatMap((e) => this.membersOf(e)))].map((e) => e.value);
		n.length === this.selection.length && n.every((e) => this.selection.includes(e)) || d(this, "select", {
			values: n,
			clip: t
		}, !0) && (this.selection = n);
	}
	toggle(e) {
		this.origin = e;
		let t = new Set(this.membersOf(e)), n = [...t].every((e) => this.selection.includes(e.value)), r = this.allClips().filter((e) => t.has(e) ? !n : this.selection.includes(e.value)).map((e) => e.value);
		d(this, "select", {
			values: r,
			clip: e
		}, !0) && (this.selection = r);
	}
	extend(e) {
		let t = this.origin && this.allClips().includes(this.origin) ? this.origin : e;
		this.origin = t;
		let n = (e) => this.tracks.indexOf(e.parentElement), r = Math.min(n(t), n(e)), i = Math.max(n(t), n(e)), a = this.spanOf(t), o = this.spanOf(e), s = Math.min(a.start, o.start), c = Math.max(a.end, o.end);
		this.choose(this.tracks.slice(r, i + 1).flatMap((n) => n.clips.filter((n) => n === e || n === t || n.start < c && n.end > s)), e);
	}
	isEmpty(e) {
		let t = e.composedPath()[0];
		return t.localName === "bk-sequence-gap" || !!t.classList?.contains("lane");
	}
	hideGaps(e) {
		for (let t of this.tracks) for (let n of t.gaps ?? []) n.setSequenceState?.({ busy: e });
	}
	edgeOf(e) {
		return e.composedPath().find((e) => e instanceof HTMLElement && !!e.dataset.edge && e.matches(".edge"));
	}
	onClick(e) {
		let t = this.clipOf(e), n = this.edgeOf(e);
		this.aim = void 0, this.inserting.by === "keys" ? (this.inserting.point(this.rowAt(e.clientY, {
			box: this.$(".scroller").getBoundingClientRect(),
			y: e.clientY
		}, this.newTracks), this.timeOf(this.viewX(e.clientX)), !1, !0), this.commitInsert()) : t && n && !this.selecting && !e.shiftKey && !e.ctrlKey && !e.metaKey ? (this.take(t), this.menuFor = {
			clip: t,
			edge: n.dataset.edge
		}, this.renderView(), _(this, n)) : t ? e.shiftKey ? this.extend(t) : e.ctrlKey || e.metaKey || this.selecting ? this.toggle(t) : (this.origin = t, this.choose([t], t)) : !this.isEmpty(e) || this.selecting || e.shiftKey || e.ctrlKey || e.metaKey || this.choose([]);
	}
	onDblclick(e) {
		let t = this.clipOf(e), n = t && this.groupOf(t);
		!n || this.selecting || e.shiftKey || e.ctrlKey || e.metaKey || this.open(n);
	}
	canMove(e) {
		return this.duration > 0 && !e.fixed && !e.parentElement.locked;
	}
	canChange(e, t) {
		return this.canMove(e) && (t === "end" || !this.ripples(e));
	}
	ripples(e) {
		return !!e.parentElement?.ripple && !e.outer;
	}
	pushes(e, t) {
		return t !== "clip" && !e.outer && (this.ripples(e) || !!e.parentElement?.shifting);
	}
	onTracksPointerdown(e) {
		let t = this.clipOf(e);
		if (this.inserting.by === "keys") {
			e.preventDefault();
			return;
		}
		if (this.cancel(), !t && e.pointerType !== "touch" && this.isEmpty(e)) {
			let t = e.shiftKey || e.ctrlKey || e.metaKey || this.selecting;
			this.frameFrom = {
				time: 0,
				at: 0,
				y: e.clientY,
				top: 0,
				box: this.$(".scroller").getBoundingClientRect(),
				keep: t ? this.selection : []
			}, this.framing.press(e);
			return;
		}
		if (!t || e.ctrlKey || e.metaKey || e.shiftKey || !this.canMove(t) || e.target.closest("a[href], button, summary, label, input, textarea, select, [contenteditable]:not([contenteditable='false']), [role=button], [role=link], [role=menuitem], [role=checkbox], [role=switch], [role=tab], [role=slider], [role=textbox]")) return;
		let n = this.edgeOf(e);
		(n || !this.ripples(t)) && (n && (e.preventDefault(), t.focus({
			preventScroll: !0,
			focusVisible: !1
		})), this.pressed = {
			clip: t,
			part: n?.dataset.edge ?? "clip",
			grab: 0,
			at: 0,
			pulled: 0,
			y: e.clientY,
			box: this.$(".scroller").getBoundingClientRect()
		}, this.free = e.altKey, this.drag.press(e, t.selected && !!n));
	}
	dragAt(e) {
		let { box: t } = this.pressed;
		return this.rtl ? t.right - e : e - t.left;
	}
	take(e) {
		this.membersOf(e).every((e) => this.selection.includes(e.value)) || (this.origin = e, this.selecting ? this.toggle(e) : this.choose([e], e));
	}
	startDrag(e) {
		let { clip: t, part: n } = this.pressed;
		if (this.allClips().includes(t) && this.canChange(t, n)) {
			this.take(t), this.pressed.at = this.dragAt(e), this.pressed.grab = this.timeOf(this.pressed.at) - (n === "end" ? t.end : t.start), this.begin(t, "pointer", n), this.$(".scroller").classList.add(n === "clip" ? "moving" : "trimming"), window.addEventListener("pointerdown", this.stopDrag, !0), window.addEventListener("blur", this.stopDrag);
			for (let e of Z) window.addEventListener(e, this.onFree, !0);
		}
	}
	moveDrag(e, t) {
		let n = this.gesture;
		if (!n) return;
		let { at: r, grab: i } = this.pressed, a = this.dragAt(e), o = $(a, this.head, this.view), s = n.part === "start" && a < r && this.pushes(n.lead, n.part);
		s && n.delta > n.room.min && (this.pressed.pulled += m(2 * (this.rtl ? window.innerWidth - e : e)));
		let c = o > r && n.delta < n.room.max ? m(this.view - o) : o < r && !s && n.delta > n.room.min ? -m(o - this.head) : 0, l = this.left;
		c && this.scrollView(l + c), this.left !== l && (this.paint(n), this.viewChanged());
		let u = this.pressed, d = this.canOpen(n) && Math.abs(t - u.y) > this.reach, f = n.part === "clip" ? this.rowAt(t, u, d) - this.rowOf(n.lead) : 0, p = n.part === "end" ? n.lead.end : n.lead.start, h = this.timeOf(s ? a : o) - this.pressed.pulled / this.unit - i - p, g = w(h, this.smallest) ? w(p + h, this.smallest) - p : 0, _ = this.placed(n, g, f) !== void 0, v = _ ? f : n.rows;
		this.$(".scroller").classList.toggle("refused", !_);
		let y = this.snap === "off" || this.free ? void 0 : F(this.targetsOf(n), this.edgesOf(n), h, this.reach / this.unit, v ? re : n.room, this.smallest), b = y && this.placed(n, y.by, v) === y.by;
		this.propose(b ? y.by : g, v), this.showSnap(b && n.delta === y.by ? y.time : this.limitAt(n, h));
	}
	rowOf(e) {
		return this.tracks.indexOf(e.parentElement);
	}
	scrollRows(e, { box: t, y: n }) {
		let r = this.$(".scroller"), i = t.top + this.$(".ruler").offsetHeight + this.pinnedHeight, a = t.top + r.clientHeight, o = e > n ? m(a - e) : e < n ? -m(e - i) : 0;
		o && (r.scrollTop += o);
	}
	rowAt(e, t, n = !1) {
		this.scrollRows(e, t);
		let r = this.tracks.map((e) => e.getBoundingClientRect()), i = (t) => e >= r[t].top && e < r[t].bottom, a = [...r.keys()], o = a.find((e) => this.tracks[e].pinned && i(e)) ?? a.find(i);
		if (o === void 0) return !r.length || e < r[0].top ? n ? -.5 : 0 : a.length - (n ? .5 : 1);
		if (!n) return o;
		let { top: s, bottom: c } = r[o], l = Math.min(this.reach, (c - s) / 4);
		return e - s < l ? o - .5 : c - e <= l ? o + .5 : o;
	}
	free = !1;
	onFree = (e) => {
		this.free = e.altKey, e.key === "Alt" && e.preventDefault();
	};
	stopDrag = () => this.drag.cancel();
	endDrag(e) {
		window.removeEventListener("pointerdown", this.stopDrag, !0), window.removeEventListener("blur", this.stopDrag);
		for (let e of Z) window.removeEventListener(e, this.onFree, !0);
		this.$(".scroller")?.classList.remove("moving", "trimming", "refused"), e || this.dropClick(), this.finish(e);
	}
	dropClick() {
		let e = new AbortController(), { signal: t } = e;
		window.addEventListener("pointerup", () => {
			e.abort(), p();
		}, {
			capture: !0,
			signal: t
		}), window.addEventListener("pointerdown", () => e.abort(), {
			capture: !0,
			signal: t
		});
	}
	frameFrom;
	framed;
	framing = new g({
		dragStart: (e, t) => this.startFrame(e, t),
		dragMove: (e, t) => this.moveFrame(e, t),
		dragEnd: (e) => this.endFrame(e)
	}, () => []);
	startFrame(e, t) {
		let n = this.frameFrom;
		n.at = this.rtl ? n.box.right - e : e - n.box.left, n.time = this.timeOf(n.at), n.top = t - this.$(".content").getBoundingClientRect().top;
	}
	moveFrame(e, t) {
		let n = this.frameFrom, { box: r } = n, i = $(this.rtl ? r.right - e : e - r.left, this.head, this.view), a = this.left, o = i > n.at ? m(this.view - i) : i < n.at ? -m(i - this.head) : 0;
		o && this.scrollView(a + o), this.left !== a && this.viewChanged(), this.scrollRows(t, n);
		let s = this.$(".content").getBoundingClientRect(), c = $(t, r.top + this.$(".ruler").offsetHeight, r.bottom) - s.top, l = this.timeOf(i), [u, d] = [Math.min(l, n.time), Math.max(l, n.time)], [f, p] = [Math.min(c, n.top), Math.max(c, n.top)], h = this.$(".frame"), g = this.x(u);
		h.classList.add("shown");
		for (let [e, t] of Object.entries({
			at: g,
			span: this.x(d) - g,
			top: f,
			high: p - f
		})) h.style.setProperty(`--_bk-sequence-${e}`, `${t}px`);
		let _ = this.tracks.flatMap((e) => {
			let t = e.getBoundingClientRect();
			return t.top - s.top < p && t.bottom - s.top > f ? e.clips.filter((e) => e.start < d && e.end > u) : [];
		}), v = /* @__PURE__ */ new Set([...n.keep, ..._.flatMap((e) => this.membersOf(e)).map((e) => e.value)]);
		this.framed?.length === v.size && this.framed.every((e) => v.has(e)) || (this.framed = [...v], this.requestUpdate());
	}
	endFrame(e) {
		let t = new Set(this.framed);
		this.framed = void 0, this.$(".frame")?.classList.remove("shown"), this.requestUpdate(), e ? this.choose(this.allClips().filter((e) => t.has(e.value))) : this.dropClick();
	}
	pinch;
	fingers(e) {
		let [t, n] = e.touches;
		return {
			apart: Math.hypot(t.clientX - n.clientX, t.clientY - n.clientY) || 1,
			x: this.viewX((t.clientX + n.clientX) / 2)
		};
	}
	onTouchstart(e) {
		if (this.pinch = void 0, e.touches.length !== 2 || this.dragging) return;
		this.cancel();
		let { apart: t, x: n } = this.fingers(e);
		this.pinch = {
			apart: t,
			zoom: this.zoom,
			time: this.timeOf(n)
		};
	}
	onTouchmove(e) {
		if (!this.pinch || e.touches.length !== 2) return;
		e.cancelable && e.preventDefault(), this.isUpdatePending && this.performUpdate();
		let { apart: t, x: n } = this.fingers(e), r = $(this.pinch.zoom * t / this.pinch.apart, this.minZoom, this.maxZoom);
		r === this.zoom ? this.scrollView(this.x(this.pinch.time) - n) : (this.anchor = {
			time: this.pinch.time,
			x: n - this.head
		}, this.zoom = r), this.viewChanged();
	}
	onTouchend(e) {
		e.touches.length < 2 && (this.pinch = void 0);
	}
	drag = new g({
		dragStart: (e) => this.startDrag(e),
		dragMove: (e, t) => this.moveDrag(e, t),
		dragEnd: (e) => this.endDrag(e)
	}, () => []);
	pressed;
	gesture;
	shown;
	shownFrame = 0;
	previewFrame = 0;
	withClip(e, t) {
		let n = this.ripples(e) || !this.selection.includes(e.value), r = new Set(n ? [e] : this.allClips().filter((t) => t === e || this.selection.includes(t.value) && this.canMove(t) && !this.ripples(t)));
		if (t === "clip") for (let e of [...r]) for (let t of e.parts) r.add(t);
		if (t !== "clip" && e.outer && r.delete(e.outer), t === "clip") return [...r];
		let i = [...r].filter((t) => t === e || !t.outer || !r.has(t.outer));
		return i.filter((n) => {
			let r = ((t) => e.parentElement === t ? e : i.find((e) => e.parentElement === t))(n.parentElement);
			return n === r || !this.pushes(r, t) && !this.pushes(n, t);
		});
	}
	leaders(e) {
		return e.filter((t) => !t.outer || !e.includes(t.outer));
	}
	stoppers(e, t) {
		return e.overlapping && !t ? [] : e.clips.filter((e) => e.outer === t);
	}
	followers(e, t) {
		let n = e.filter((e) => this.pushes(e, t));
		if (n.length) return n.flatMap((e) => {
			let n = e.parentElement.clips;
			return n.filter((r) => r !== e && (r.outer === e ? t === "start" : this.ripples(e) ? n.indexOf(r) > n.indexOf(e) : (r.outer ?? r).start >= e.end - 1e-9)).map((e) => this.hold(e));
		});
	}
	growth(e) {
		return e.part === "start" ? -e.delta : e.delta;
	}
	hold(e) {
		return {
			clip: e,
			track: e.parentElement,
			start: e.start,
			end: e.end
		};
	}
	targetsFor(e, t) {
		return this.targets([...e, ...(t ?? []).map((e) => e.clip)], !t);
	}
	targets(e = [], t = !0) {
		let n = this.marks.flatMap(({ from: e, to: t, label: n }) => t === void 0 ? [{
			time: e,
			label: n
		}] : [{
			time: e,
			label: n
		}, { time: t }]), r = new Set(e);
		for (let e of this.allClips()) r.has(e) || n.push(...(e.moments ?? []).map(({ at: t, label: n }) => ({
			time: e.start + t,
			label: n || this.nameOf(e)
		})).filter(({ time: t }) => t >= e.start && t <= e.end), {
			time: e.start,
			label: this.nameOf(e)
		}, {
			time: e.end,
			label: this.nameOf(e)
		});
		return n.push({ time: 0 }), t && n.push({ time: this.duration }), n.filter((e) => e.time >= 0 && e.time <= this.duration);
	}
	targetsOf(e) {
		return this.playing ? e.targets : [{
			time: this.time,
			label: this.i18n.t("sequencePosition")
		}, ...e.targets];
	}
	edgesOf({ part: e, lead: t }) {
		return e === "clip" && t.anchor !== void 0 && Number.isFinite(t.anchor) ? [t.start + w(t.anchor, this.smallest)] : e === "clip" ? [t.start, t.end] : [t[e]];
	}
	showSnap(e) {
		let t = this.$(".snap");
		if (!t) return;
		for (let t of this.allClips()) t.setSequenceSnap?.(e);
		let n = e === void 0 ? -1 : this.x(e);
		t.classList.toggle("covered", n < this.left + this.head), n >= 0 && t.style.setProperty("--_bk-sequence-at", `${n}px`);
	}
	roomOf(e, t) {
		let n = this.leaders(e);
		if (this.ripples(n[0])) return M("end", n, () => [], 1e400, this.smallest);
		let r = (e) => this.pushes(e, t), i = new Map(n.map((e) => [e, this.stoppers(e.parentElement, e.outer)])), a = (e) => i.get(e) ?? [];
		return t === "clip" ? function(e, t, n) {
			let r = new Set(e);
			return j(e, (e) => {
				let { from: i, to: a, before: o, after: s } = A(e, t(e).filter((e) => !r.has(e)), n);
				return {
					min: i - e.start,
					max: a - e.end,
					before: o,
					after: s
				};
			});
		}(n, a, this.duration) : M(t, n, a, this.duration, this.smallest, r);
	}
	begin(e, t, n = "clip") {
		this.endPreview();
		let r = this.withClip(e, n), i = this.followers(r, n);
		this.gesture = {
			by: t,
			part: n,
			lead: e,
			room: this.roomOf(r, n),
			targets: t === "app" ? [] : this.targetsFor(r, i),
			delta: 0,
			rows: 0,
			told: !1,
			clips: r.map((e) => this.hold(e)),
			pushed: i
		};
	}
	takes(e, t) {
		return !!e && (t.parentElement === e || !e.locked && !e.ripple && !!t.kind && e.accept.split(/\s+/).includes(t.kind));
	}
	canOpen(e) {
		return this.newTracks && !this.uncontrolled && e.part === "clip" && !this.leaders(e.clips.map((e) => e.clip)).some((e) => e.outer) && e.clips.every((t) => t.track === e.clips[0].track);
	}
	placed(e, t, n) {
		if (!n) return O($(t, e.room.min, e.room.max));
		let r = this.leaders(e.clips.map((e) => e.clip));
		if (r.some((e) => e.outer)) return;
		if (n % 1) return this.canOpen(e) ? N(r, () => [], t, this.duration, 1e400) : void 0;
		let i = new Map(r.map((e) => [e, this.tracks[this.rowOf(e) + n]]));
		if ([...i].some(([e, t]) => !this.takes(t, e))) return;
		let a = new Map([...new Set(i.values())].map((e) => [e, this.stoppers(e)]));
		return N(r, (e) => a.get(i.get(e)), t, this.duration, e.by === "pointer" ? e.lead.end - e.lead.start : 1e400);
	}
	propose(e, t = this.gesture.rows) {
		let n = this.gesture, r = this.placed(n, e, t);
		return r !== void 0 && (r === n.delta && t === n.rows || (n.delta = r, n.rows = t, this.paint(n), this.previewFrame ||= requestAnimationFrame(() => {
			this.previewFrame = 0, n.told = !0, d(this, "preview", {
				...n.part === "clip" ? { type: "move" } : {
					type: "trim",
					edge: n.part
				},
				clips: this.changes(n),
				...this.shifted(n)
			});
		})), !0);
	}
	changes(e) {
		return e.clips.map(({ clip: t, track: n, start: r, end: i }) => {
			let a = this.pushes(t, e.part) ? {
				start: r,
				end: O(i + this.growth(e))
			} : {
				start: e.part === "end" ? r : O(r + e.delta),
				end: e.part === "start" ? i : O(i + e.delta)
			};
			return {
				clip: t,
				...a,
				track: this.tracks[this.tracks.indexOf(n) + e.rows] ?? n,
				oldStart: r,
				oldEnd: i,
				oldTrack: n,
				...e.part !== "clip" && t.outer && t.trimmedFades(a)
			};
		});
	}
	shifted(e) {
		return e.pushed ? { shifted: e.pushed.map(({ clip: t, track: n, start: r, end: i }) => ({
			clip: t,
			start: O(r + this.growth(e)),
			end: O(i + this.growth(e)),
			track: n,
			oldStart: r,
			oldEnd: i,
			oldTrack: n
		})) } : {};
	}
	stretch(e) {
		if (!e.pushed || !(this.unit > 0)) return;
		let t = this.duration + Math.max(0, this.growth(e)), n = this.view / this.unit;
		this.stretched >= t + n / 2 || (this.stretched = t + n, this.renderView());
	}
	leadOf(e, t) {
		return t.find((t) => t.clip === e.lead);
	}
	paint(e) {
		this.shown = e, this.hideGaps(!0), this.stretch(e);
		let t = this.changes(e), n = e.rows && e.rows % 1 == 0, r = new Map(n ? this.tracks.map((e) => [e, e.getBoundingClientRect()]) : []), i = new Set(n ? t.map((e) => e.track) : []), a = new Map(n ? t.map((e) => [e.oldTrack, e.track]) : []);
		for (let { clip: n, start: i, end: a, track: o, oldTrack: s } of t) {
			let t = r.get(s), c = r.get(o);
			n.setSequencePreview({
				start: i,
				end: a,
				unit: this.unit,
				inRow: this.pushes(n, e.part),
				...e.part === "start" && this.pushes(n, e.part) && { slip: this.growth(e) },
				...t && c && {
					down: c.top - t.top,
					below: t.bottom - c.bottom
				}
			});
		}
		for (let { clip: t, start: n, end: r } of this.shifted(e).shifted ?? []) t.setSequencePreview({
			start: n,
			end: r,
			inRow: !0
		});
		this.syncNear(), n && b(this, { "--_bk-sequence-cut": `${this.left - this.inset}px` });
		for (let e of this.tracks) e.setSequenceDrag({
			target: i.has(e),
			away: a.get(e)?.pinned ? "over" : a.has(e) ? "beside" : void 0
		});
		let { start: o, end: s } = this.leadOf(e, t);
		this.showGap(e.rows % 1 ? this.rowOf(e.lead) + e.rows : void 0, Math.min(...t.map((e) => e.start)), Math.max(...t.map((e) => e.end))), this.writeTimes(e, `${this.write(o, this.smallest)} – ${this.write(s, this.smallest)}`);
	}
	writeTimes(e, t) {
		let { start: n, end: r } = this.leadOf(e, this.changes(e));
		this.writeTimesAt(t, e.part === "end" ? r : n);
	}
	writeTimesAt(e, t) {
		let n = this.$(".times");
		n.textContent = e;
		let r = this.left + this.view - (e.length + 2) * this.digit;
		n.style.setProperty("--_bk-sequence-at", `${Math.max(this.left + this.head, Math.min(this.x(t), r))}px`);
	}
	checkGesture() {
		let e = this.gesture;
		if (!e) return;
		let t = new Set(this.allClips()), n = new Set(this.leaders(e.clips.map((e) => e.clip)));
		if (e.clips.some(({ clip: r, track: i, start: a, end: o }) => !t.has(r) || r.parentElement !== i || r.start !== a || r.end !== o || n.has(r) && !this.canChange(r, e.part))) {
			e.broken = !0, this.cancel();
			return;
		}
		let r = e.clips.map((e) => e.clip);
		e.room = this.roomOf(r, e.part);
		let i = this.followers(r, e.part), a = new Set(i?.map((e) => e.clip));
		for (let { clip: t } of e.pushed ?? []) a.has(t) || t.setSequencePreview?.(void 0);
		e.pushed = i, e.by !== "app" && (e.targets = this.targetsFor(r, i)), this.propose(e.delta) || this.propose(e.delta, 0), this.shown === e && this.paint(e);
	}
	nameOf(e) {
		return e.label || this.i18n.t("sequenceClip");
	}
	tell(e, t, n) {
		let { start: r, end: i, track: a } = n ? this.leadOf(e, n) : e.clips.find((t) => t.clip === e.lead);
		f(this.i18n.t(t, {
			count: this.leaders(e.clips.map((e) => e.clip)).length,
			item: this.nameOf(e.lead),
			from: this.inWords(r),
			to: this.inWords(i),
			track: a.label
		}), { source: this });
	}
	limitAt(e, t) {
		if (!t || e.part === (t < 0 ? "end" : "start")) return;
		let n = (t) => this.pushes(t, e.part), r = this.leaders(e.clips.map((e) => e.clip));
		return this.changes(e).filter((e) => r.includes(e.clip)).flatMap(({ clip: e, start: r, end: i }) => n(e) ? [[e.latest, i]] : t < 0 ? [[e.earliest, r], [e.outer?.start, r]] : [[e.latest, i], [e.outer?.end, i]]).find(([t, n]) => t !== void 0 && t > 0 && (e.pushed || t < this.duration) && Math.abs(t - n) < 1e-9)?.[0];
	}
	stopText(e, t) {
		if (e.part === (t < 0 ? "end" : "start")) return this.i18n.t("sequenceStopsShortest");
		if (t < 0 ? e.room.spentBefore : e.room.spentAfter) return this.i18n.t("sequenceStopsMaterial");
		let n = t < 0 ? e.room.before : e.room.after;
		if (e.rows % 1) n = void 0;
		else if (e.rows) {
			let r = new Set(e.clips.map((e) => e.clip));
			n = this.changes(e).flatMap(({ track: e, start: n, end: i }) => e.clips.filter((e) => !r.has(e) && Math.abs(t < 0 ? e.end - n : e.start - i) < 1e-9))[0];
		}
		if (!n && this.limitAt(e, t) !== void 0) {
			let n = this.changes(e).find(({ clip: e, start: n, end: r }) => e.outer && Math.abs(t < 0 ? e.outer.start - n : e.outer.end - r) < 1e-9)?.clip.outer;
			return n && !e.clips.some((e) => e.clip === n) ? this.i18n.t("sequenceStopsAt", { item: this.nameOf(n) }) : this.i18n.t("sequenceStopsLimit");
		}
		return n ? this.i18n.t("sequenceStopsAt", { item: this.nameOf(n) }) : this.i18n.t(t < 0 ? "sequenceStopsStart" : "sequenceStopsEnd");
	}
	pickUp(e) {
		let t = this.ripples(e);
		this.begin(e, "keys", t ? "end" : "clip"), this.paint(this.gesture), this.tell(this.gesture, t ? "sequencePickedUpEnd" : "sequencePickedUp");
	}
	onGestureKey(e, t) {
		if (e.key === "Tab") return this.cancel();
		let n = h(e, this.rtl), r = n ? n.x * this.smallest : e.key === "PageUp" ? this.perSecond : e.key === "PageDown" ? -this.perSecond : 0;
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
		if (!r && !n?.y || i && !r) return;
		let a = n?.y ? "clip" : e.shiftKey ? "end" : e.altKey ? "start" : "clip", o = (e) => {
			f(e, { source: this }), this.writeTimes(t, e);
		};
		if (!this.canChange(t.lead, a)) {
			o(this.i18n.t("sequenceOnlyEnd"));
			return;
		}
		if (a !== t.part) {
			if (t.delta) {
				o(this.i18n.t("sequenceFinishFirst"));
				return;
			}
			t.part = a;
			for (let { clip: e } of [...t.clips, ...t.pushed ?? []]) e.setSequencePreview(void 0);
			t.clips = this.withClip(t.lead, a).map((e) => this.hold(e)), t.pushed = this.followers(t.clips.map((e) => e.clip), a), t.targets = this.targetsFor(t.clips.map((e) => e.clip), t.pushed), t.room = this.roomOf(t.clips.map((e) => e.clip), a);
		}
		if (n?.y) {
			this.changeRow(t, n.y);
			return;
		}
		let s = t.delta, c = i ? I(this.targetsOf(t), this.edgesOf(t), s, r < 0 ? -1 : 1, this.smallest) : void 0;
		if (i && !c && !Number.isFinite(r < 0 ? t.room.min : t.room.max)) {
			f(this.i18n.t("sequenceNoTarget"), { source: this });
			return;
		}
		let l = i ? c?.by ?? r * 1e400 : O(s + r), u = this.propose(l) && t.delta === c?.by, { start: d, end: p } = this.leadOf(t, this.changes(t)), m = this.left;
		this.show(t.lead, a === "clip" ? {
			start: d,
			end: p
		} : a === "end" ? {
			start: p,
			end: p
		} : {
			start: d,
			end: d
		}), this.left !== m && (this.paint(t), this.viewChanged()), this.showSnap(u ? c.time : this.limitAt(t, r));
		let g = t.delta === s ? "" : this.i18n.t("sequenceTarget", {
			from: this.inWords(d),
			to: this.inWords(p)
		});
		f([
			g,
			u && c.label ? this.i18n.t("sequenceAt", { item: c.label }) : "",
			t.delta === l ? "" : this.stopText(t, r)
		].filter(Boolean).join(" "), { source: this });
	}
	changeRow(e, t) {
		let n = this.rowOf(e.lead), r = this.canOpen(e), i = r ? t / 2 : t, a = r ? .5 : 0, o = (e) => e >= -a && e <= this.tracks.length - 1 + a, s = e.rows + i;
		for (; o(n + s) && this.placed(e, e.delta, s) === void 0;) s += i;
		if (!o(n + s)) {
			f(this.i18n.t("sequenceNoTrack"), { source: this });
			return;
		}
		this.propose(e.delta, s), this.showSnap();
		let { start: c, end: l, track: u } = this.leadOf(e, this.changes(e));
		this.show(e.lead, {
			start: c,
			end: l
		}, u), this.paint(e), f(s % 1 ? `${this.gapText(n + s)} ${this.i18n.t("sequenceTarget", {
			from: this.inWords(c),
			to: this.inWords(l)
		})}` : this.i18n.t("sequenceOnTrack", {
			track: u.label,
			from: this.inWords(c),
			to: this.inWords(l)
		}), { source: this });
	}
	newTrackAt(e) {
		return { before: this.tracks[e + .5] ?? null };
	}
	gapText(e) {
		let { before: t } = this.newTrackAt(e), n = this.tracks.at(-1);
		return t ? this.i18n.t("sequenceNewTrackAbove", { track: t.label }) : n ? this.i18n.t("sequenceNewTrackBelow", { track: n.label }) : this.i18n.t("sequenceNewTrack");
	}
	showGap(e, t = 0, n = 0) {
		let r = this.$(".new-track");
		if (r.classList.toggle("shown", e !== void 0), e === void 0) return;
		let i = this.tracks[e - .5], a = this.tracks[e + .5], o = i ? i.getBoundingClientRect().bottom : a ? a.getBoundingClientRect().top : this.$(".ruler").getBoundingClientRect().bottom, s = this.x(t);
		for (let [e, t] of Object.entries({
			top: o - this.$(".content").getBoundingClientRect().top,
			at: s,
			span: this.x(n) - s
		})) r.style.setProperty(`--_bk-sequence-${e}`, `${t}px`);
	}
	inserting = new V({
		tracks: () => this.tracks,
		newTracks: () => this.newTracks,
		step: () => this.smallest,
		second: () => this.perSecond,
		rtl: () => this.rtl,
		reach: () => this.snap === "off" || !(this.unit > 0) ? 0 : this.reach / this.unit,
		targets: () => [...this.playing ? [] : [{ time: this.time }], ...this.targets()],
		border: () => this.unit > 0 ? 3 * this.reach / this.unit : 0,
		single: (e) => !this.groupOf(e),
		show: (e, t, n) => this.paintInsert(e, t, n)
	});
	replaced;
	opener;
	over;
	paintInsert(e, t, n) {
		if (!this.hasUpdated) return;
		this.hideGaps(!!t.length);
		let r = (e) => e.label || this.i18n.t("sequenceInsertHere");
		this.replaced !== e?.clip && this.replaced?.setSequenceTarget?.(void 0), this.replaced = e?.clip, this.replaced?.setSequenceTarget?.({
			label: t[0].label ?? "",
			held: n
		});
		for (let t of this.tracks) {
			let i = (e && !e.clip ? e.places : []).filter((e) => e.track === t).map(({ item: e, start: t, end: i }) => ({
				label: r(e),
				start: t / this.basis,
				end: (i ?? t + 5 * this.perSecond) / this.basis,
				held: n
			}));
			t.setSequenceDrag?.({
				places: i,
				target: !!i.length
			});
		}
		if (this.$(".scroller").classList.toggle("refused", !e && !!t.length), this.showGap(e?.gap, e?.start, e?.end), this.showSnap(e?.target), !e) {
			this.$(".times").textContent = "", this.stretched && (this.stretched = 0, this.renderView());
			return;
		}
		let i = e.places.every((e) => e.end !== void 0);
		this.writeTimesAt(i ? `${this.write(e.start, this.smallest)} – ${this.write(e.end, this.smallest)}` : this.write(e.start, this.smallest), e.start), e.end > Math.max(this.duration, this.stretched) && this.unit > 0 && (this.stretched = e.end + this.view / this.unit / 2, this.renderView());
	}
	itemsText(e) {
		return {
			count: e.length,
			item: e[0]?.label || this.i18n.t("sequenceClip")
		};
	}
	placeText({ places: [{ track: e, start: t, end: n }], gap: r }) {
		let i = {
			from: this.inWords(t),
			to: this.inWords(n ?? t)
		};
		return e ? this.i18n.t("sequenceOnTrack", {
			track: e.label,
			...i
		}) : `${this.gapText(r)} ${this.i18n.t("sequenceTarget", i)}`;
	}
	insert(e, t, n) {
		let r = e.places, { track: i, start: a } = r[0];
		return d(this, "insert", {
			items: r,
			time: t,
			...e.gap !== void 0 && { newTrack: this.newTrackAt(e.gap) },
			...n && { transfer: n }
		}, !0) ? (f(this.i18n.t(i ? "sequenceInserted" : "sequenceInsertedNew", {
			...this.itemsText(r.map((e) => e.item)),
			from: this.inWords(a),
			track: i?.label ?? ""
		}), { source: this }), !0) : !1;
	}
	replace(e, t, n) {
		let r = {
			item: t.label || this.i18n.t("sequenceClip"),
			by: this.itemsText([e]).item
		};
		d(this, "replace", {
			item: e,
			clip: t,
			...n && { transfer: n }
		}, !0) && f(this.i18n.t("sequenceReplaced", r), { source: this });
	}
	commitInsert(e) {
		let { place: t, time: n, by: r } = this.inserting;
		t?.clip ? this.replace(t.places[0].item, t.clip, e) : t && this.insert(t, r === "keys" ? t.start : n, e), this.stopInsert(!t);
	}
	stopInsert(e) {
		let { by: t, items: n } = this.inserting, { opener: r } = this;
		if (!t) return;
		this.over && cancelAnimationFrame(this.over.raf), this.over = this.opener = void 0;
		let i = !!this.$(".holder:focus");
		this.inserting.end(), this.requestUpdate(), t === "keys" && (e && f(this.i18n.t("sequenceInsertCancelled", this.itemsText(n)), { source: this }), i && r?.isConnected && r.focus({ preventScroll: !0 }));
	}
	onHolderKeydown(e) {
		let { inserting: t } = this, n = t.key(e);
		if (!n) e.ctrlKey || e.metaKey || e.altKey || this.zoomKey(e);
		else if (e.key !== "Tab" && e.preventDefault(), e.stopPropagation(), n === "insert") this.commitInsert();
		else if (n === "cancel") this.stopInsert(!0);
		else if (n === "none") f(this.i18n.t("sequenceReplaceNone"), { source: this });
		else if (n === "stuck") f(this.i18n.t(e.key.startsWith("Page") || !["ArrowUp", "ArrowDown"].includes(e.key) ? "sequenceNoPlace" : "sequenceNoTrack"), { source: this });
		else {
			this.showPlace();
			let { start: e, end: r, clip: i } = t.place;
			f(i ? this.i18n.t("sequenceReplaceHere", {
				item: i.label || this.i18n.t("sequenceClip"),
				from: this.inWords(e),
				to: this.inWords(r)
			}) : n === "row" ? this.placeText(t.place) : this.i18n.t("sequenceTarget", {
				from: this.inWords(e),
				to: this.inWords(r)
			}), { source: this });
		}
	}
	showPlace() {
		let { place: e } = this.inserting;
		if (!e) return;
		this.isUpdatePending && this.performUpdate();
		let t = this.x(e.start) - this.inset - this.head, n = this.x(e.end) + this.inset - this.view, r = this.left;
		t < this.left || n - t > 0 ? this.scrollView(t) : n > this.left && this.scrollView(n), e.places[0].track?.scrollIntoView({
			block: "nearest",
			inline: "nearest"
		}), this.left !== r && this.viewChanged();
	}
	bring(e) {
		return this.incoming && e.dataTransfer && this.duration >= 0 && this.unit > 0 && this.incoming(e.dataTransfer) || [];
	}
	onDragover(e) {
		if (!this.over) {
			let t = this.bring(e);
			if (!t.length) return;
			this.cancel();
			let n = this.$(".scroller").getBoundingClientRect();
			this.inserting.start(t, "drag"), this.over = {
				box: n,
				at: 0,
				x: e.clientX,
				y: e.clientY,
				clientY: e.clientY,
				free: !1,
				raf: 0,
				seen: 0
			}, this.over.at = this.overAt(), window.addEventListener("dragend", this.leave, {
				once: !0,
				capture: !0
			});
			let r = () => {
				this.over && (performance.now() - this.over.seen > G ? this.stopInsert(!0) : (this.moveOver(), this.over.raf = requestAnimationFrame(r)));
			};
			this.over.raf = requestAnimationFrame(r);
		}
		Object.assign(this.over, {
			x: e.clientX,
			clientY: e.clientY,
			free: e.altKey,
			seen: performance.now()
		}), e.type === "dragenter" && this.moveOver(), e.preventDefault();
		let t = e.dataTransfer.effectAllowed;
		e.dataTransfer.dropEffect = this.inserting.place ? /copy|all|uninitialized/i.test(t) ? "copy" : /move/i.test(t) ? "move" : "link" : "none";
	}
	overAt() {
		let { box: e, x: t } = this.over;
		return this.rtl ? e.right - t : t - e.left;
	}
	moveOver() {
		let e = this.over, t = this.overAt(), n = this.left, r = t > e.at ? m(this.view - t) : t < e.at ? -m(t - this.head) : 0;
		r && this.scrollView(n + r), this.left !== n && this.viewChanged(), this.inserting.point(this.rowAt(e.clientY, e, this.newTracks), this.timeOf(Math.max(t, this.head)), e.free, !0);
	}
	onDragleave(e) {
		if (!this.over) return;
		let { left: t, right: n, top: r, bottom: i } = this.over.box;
		(e.clientX <= t || e.clientX >= n || e.clientY <= r || e.clientY >= i) && this.stopInsert(!0);
	}
	leave = () => {
		this.over && this.stopInsert(!0);
	};
	onDrop(e) {
		if (!this.over) return;
		e.preventDefault(), Object.assign(this.over, {
			x: e.clientX,
			clientY: e.clientY
		});
		let t = this.bring(e);
		t.length && (this.inserting.items = t), this.moveOver(), this.commitInsert(e.dataTransfer);
	}
	onFocusout() {
		this.gesture?.by === "keys" && this.cancel();
	}
	finish(e) {
		let t = this.gesture;
		if (this.gesture = void 0, this.showSnap(), cancelAnimationFrame(this.previewFrame), this.previewFrame = 0, !t) return !1;
		let n = this.changes(t), r = t.delta !== 0 || t.rows !== 0, i = this.contains(document.activeElement), a = t.rows % 1 ? this.newTrackAt(this.rowOf(t.lead) + t.rows) : void 0, o = e && r && (t.part === "clip" ? d(this, "move", {
			clips: n,
			...a && { newTrack: a }
		}, !0) : d(this, "trim", {
			edge: t.part,
			clips: n,
			...this.shifted(t)
		}, !0));
		if (t.broken ? this.tell(t, "sequenceInterrupted") : o ? this.tell(t, a ? "sequenceMovedNew" : t.rows ? "sequenceMovedTrack" : t.part === "clip" ? "sequenceMoved" : "sequenceTrimmed", n) : (e ? t.by !== "pointer" || r : t.by === "keys") && this.tell(t, e ? "sequenceStays" : "sequenceCancelled"), !o) return this.endPreview(), !1;
		if (this.uncontrolled) for (let { clip: e, start: t, end: r, track: i, oldTrack: a, fadeIn: o = e.fadeIn, fadeOut: s = e.fadeOut } of n) Object.assign(e, {
			start: t,
			end: r,
			fadeIn: o,
			fadeOut: s
		}), i !== a && i.append(e);
		if (this.uncontrolled) for (let { clip: e, start: n, end: r } of this.shifted(t).shifted ?? []) Object.assign(e, {
			start: n,
			end: r
		});
		return this.uncontrolled && t.pushed && (this.duration = Math.max(this.duration, ...[...t.clips, ...t.pushed].map((e) => e.clip.end))), this.shownFrame = requestAnimationFrame(() => {
			this.endPreview(), t.rows && i && !this.contains(document.activeElement) && this.allClips().find((e) => e === t.lead || e.value && e.value === t.lead.value)?.focus({
				preventScroll: !0,
				focusVisible: t.by === "keys"
			});
		}), !0;
	}
	endPreview() {
		let e = this.shown;
		if (cancelAnimationFrame(this.shownFrame), this.shown = void 0, e) {
			for (let { clip: t } of [...e.clips, ...e.pushed ?? []]) t.setSequencePreview?.(void 0);
			this.syncNear(), this.stretched && (this.stretched = 0, this.renderView()), this.hideGaps(!1);
			for (let e of this.tracks) e.setSequenceDrag({});
			this.showGap(), this.$(".times").textContent = "", e.told && d(this, "preview", null);
		}
	}
	menuFor;
	edgeMenu() {
		if (!this.menuFor) return c;
		let { clip: e, edge: t } = this.menuFor, n = (e) => this.i18n.t(e);
		if (!e.isConnected || !this.canChange(e, t)) return c;
		let { min: r, max: i } = this.roomOf(this.withClip(e, t), t), a = this.smallest, o = this.perSecond, s = w(this.time, a), l = s - e[t], [u, d, f, p] = this.rtl ? [
			"chevron-right",
			"chevron-left",
			"keyboard-double-arrow-right",
			"keyboard-double-arrow-left"
		] : [
			"chevron-left",
			"chevron-right",
			"keyboard-double-arrow-left",
			"keyboard-double-arrow-right"
		], m = (n, a, o, s) => ({
			key: n,
			icon: a,
			label: o,
			disabled: s < 0 ? r >= 0 : i <= 0,
			run: () => this.change(t, { by: s }, e)
		});
		return y(this.i18n.t(t === "start" ? "sequenceEdgeStart" : "sequenceEdgeEnd", { item: this.nameOf(e) }), [
			m("step-earlier", u, n("sequenceStepEarlier"), -a),
			m("step-later", d, n("sequenceStepLater"), a),
			m("second-earlier", f, n("sequenceSecondEarlier"), -o),
			m("second-later", p, n("sequenceSecondLater"), o),
			{
				key: "position",
				icon: "horizontal-align-center",
				label: n("sequenceToPosition"),
				divider: !0,
				disabled: !l || l < r || l > i,
				run: () => this.change(t, { to: s }, e)
			}
		]);
	}
	onFocusin(e) {
		let t = this.clipOf(e);
		if (this.aim = void 0, t && t !== this.active) {
			for (let e of [this.active, t]) e && this.staleRows.add(e.parentElement);
			this.active = t, this.renderView();
		}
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
			if (!n && !r || u(e)) return;
			let t = e.target.closest("bk-sequence-track"), i = t ? this.controls(t) : [], a = i.findIndex((t) => t.contains(e.target)), o = a < 0 ? void 0 : n ? i[a + 1] ?? t.clips[0] : i[a - 1];
			a >= 0 && e.preventDefault(), o?.focus();
			return;
		}
		let i = e.ctrlKey || e.metaKey;
		if (e.altKey || e.target !== t) return;
		let a = this.groupOf(t);
		if (e.key === "Enter" && !i && !e.shiftKey && a) {
			e.preventDefault(), e.repeat || this.open(a);
			return;
		}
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
		let o = t.parentElement, s = this.shownClips(o), c = this.tracks.flatMap((e) => this.shownClips(e)), l = s.indexOf(t), d, f;
		if (n) d = s[l + 1];
		else if (r) {
			if (!l && !e.shiftKey && !i) {
				e.preventDefault(), this.controls(o).at(-1)?.focus();
				return;
			}
			d = s[l - 1];
		} else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
			let n = e.key === "ArrowDown", r = this.tracks.indexOf(o), i = n ? this.tracks.slice(r + 1) : this.tracks.slice(0, r).reverse(), a = f = this.aim ?? (this.spanOf(t).start + this.spanOf(t).end) / 2, s = (e) => {
				let { start: t, end: n } = this.spanOf(e);
				return a < t ? t - a : a >= n ? a - n + 1e-9 : 0;
			}, c = i.find((e) => e.clips.length);
			d = c && this.shownClips(c).reduce((e, t) => s(t) < s(e) ? t : e);
		} else if (e.key === "Home") d = i ? c[0] : s[0];
		else if (e.key === "End") d = (i ? c : s).at(-1);
		else {
			(!i && !e.shiftKey || e.key === "+") && this.zoomKey(e);
			return;
		}
		if (e.preventDefault(), !d) return;
		d.focus({ preventScroll: !0 }), this.aim = f;
		let p = this.left;
		this.show(d), this.left !== p && this.viewChanged(), e.shiftKey ? (this.origin ??= t, this.extend(d)) : i && e.key !== "Home" && e.key !== "End" || (this.origin = d, this.choose([d], d));
	}
	onPointerdown(e) {
		if (e.button !== 0 || !(this.duration > 0) || this.dragging || e.target.classList.contains("corner")) return;
		e.preventDefault();
		let t = this.$(".handle"), n = e.currentTarget;
		t.focus({ preventScroll: !0 });
		let r = this.time, i = this.$(".scroller").getBoundingClientRect(), a = this.rtl, o = (e) => a ? i.right - e : e - i.left, s = e.composedPath().includes(t) ? o(e.clientX) - (this.x(r) - this.left) : 0, c = o(e.clientX) - s, l = 0, u = !1;
		this.dragging = !0, n.classList.add("dragging");
		let d = () => {
			this.seek(this.timeOf($(c, this.head, this.view))) && (u = !0);
		}, f = () => {
			l = 0;
			let e = c < this.head ? c - this.head : c > this.view ? c - this.view : 0;
			if (!e) return;
			let t = this.left;
			this.scrollView(t + $(e / 4, -this.view / 8, this.view / 8)), this.left !== t && (this.viewChanged(), d(), l = requestAnimationFrame(f));
		};
		e.composedPath().includes(t) || d(), E(e, n, (e) => {
			c = o(e) - s, d(), l ||= requestAnimationFrame(f);
		}, (e) => {
			cancelAnimationFrame(l), this.dragging = !1, n.classList.remove("dragging"), e && this.time !== r && (this.currentTime = r, this.move(!0), this.dispatchEvent(new Event("seeking"))), u && this.dispatchEvent(new Event("seeked"));
		});
	}
	onScroll() {
		let e = this.scrolled = Math.abs(this.$(".scroller").scrollLeft);
		Math.abs(e - this.left) < 1 || (this.left = e, this.cover(), this.redraw(), this.gesture && this.paint(this.gesture), this.viewChanged());
	}
	onWheel(e) {
		if (!e.ctrlKey && !e.metaKey) return;
		e.preventDefault();
		let t = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
		this.zoomBy(Math.exp(-$(t, -200, 200) * .002), this.viewX(e.clientX));
	}
	ruler() {
		let { unit: e, view: t } = this;
		if (!(e > 0) || !(t > 0) || !(this.duration > 0)) return c;
		let n = Math.max(0, this.left - t), r = Math.min(this.width, this.left + 2 * t);
		this.drawn = {
			from: n,
			to: r
		};
		let i = (t) => (t.length + 2) * this.digit / e, a = (t) => S(this.perSecond, this.smallest, t, Q / e), s = a(i(this.write(this.duration, 1e400)));
		s.major < T(this.perSecond) && (s = a(i(this.write(this.duration, s.major))));
		let { major: l, minor: u } = s, d = Math.round(l / u), f = Math.round(n), p = [], m = "";
		for (let t = Math.max(0, Math.floor((n - this.start) / e / u));; t++) {
			let e = w(t * u, u), n = this.x(e);
			if (e > Math.max(this.duration, this.stretched) + 1e-9 || n > r) break;
			let i = t % d === 0;
			m += `M${n - f + .5} ${i ? 0 : 5}V10`, i && p.push(o`<span class="label" part="tick-label" style=${D({ "--_bk-sequence-at": `${n}px` })}>${this.write(e, l)}</span>`);
		}
		return o`${p}<svg viewBox="0 0 ${Math.max(1, Math.round(r - n))} 10" preserveAspectRatio="none" style=${D({
			"--_bk-sequence-at": `${f}px`,
			"--_bk-sequence-span": `${Math.max(1, Math.round(r - n))}px`
		})}><path d=${m}></path></svg>`;
	}
	drawnMarks() {
		let { unit: e, view: t, drawn: n } = this;
		if (!this.marks.length || !(e > 0) || !(t > 0)) return {
			labels: c,
			lines: c
		};
		let r = this.marks.filter((e) => e.from >= 0 && e.from <= this.duration).sort((e, t) => e.from - t.from), i = r.filter((e) => e.label), a = (e, t) => t >= n.from && e <= n.to, s = i.map((e, t) => {
			let n = this.x(e.from), r = this.x(Math.min(e.to ?? i[t + 1]?.from ?? this.duration, this.duration));
			return a(n, r) ? o`<span class="mark ${e.tone ?? "neutral"} ${e.to === void 0 ? "" : "part"}" part="mark" style=${D({
				"--_bk-sequence-at": `${n}px`,
				"--_bk-sequence-span": `${Math.max(1, r - n)}px`
			})}><span>${e.label}</span></span>` : c;
		}), l = -1e400;
		return {
			labels: s,
			lines: r.map((e) => {
				let t = this.x(e.from);
				return !a(t, t) || !e.label && t - l < Q ? c : (l = t, o`<span class="line ${e.tone ?? "neutral"} ${e.label ? "" : "unnamed"}" part="mark-line" style=${D({ "--_bk-sequence-at": `${t}px` })}></span>`);
			})
		};
	}
	render() {
		let e = this.ruler(), t = this.drawnMarks(), n = this.inserting.by === "keys" ? this.itemsText(this.inserting.items) : void 0;
		return o`<div class="scroller" part="scroller" role="group" aria-label=${this.label || this.i18n.t("sequence")} @dragenter=${this.onDragover} @dragover=${this.onDragover} @dragleave=${this.onDragleave} @drop=${this.onDrop} @scroll=${this.onScroll} @wheel=${this.onWheel}
      @touchstart=${this.onTouchstart} @touchmove=${this.onTouchmove} @touchend=${this.onTouchend} @touchcancel=${this.onTouchend}>
      <span class="probes" aria-hidden="true"><span class="probe"></span><span class="probe wide"></span><span class="probe narrow"></span><span class="probe reach"></span><span class="probe gather"></span></span>
      <div class="content">
        <div class="ruler" part="ruler" @pointerdown=${this.onPointerdown}>
          <div class="ticks" aria-hidden="true">${e}</div>
          <div class="marks" aria-hidden="true">${t.labels}</div>
          <div class="times" part="times" aria-hidden="true"></div>
          <div class="corner"></div>
          <div class="handle" part="handle" role="slider" tabindex="0" data-bk-leaves-space aria-label=${this.i18n.t("sequencePosition")}
            aria-valuemin="0" aria-valuemax=${this.duration} aria-valuenow=${this.time} aria-valuetext=${this.positionText()} @keydown=${this.onKeydown}><span class="knob"></span></div>
        </div>
        <div class="lines" aria-hidden="true">${t.lines}</div>
        <div class="tracks" role=${this.tracks.length ? "grid" : c} aria-label=${this.tracks.length ? this.i18n.t("sequenceTracks") : c} aria-multiselectable=${this.tracks.length ? "true" : c}
        @pointerdown=${this.onTracksPointerdown} @click=${this.onClick} @dblclick=${this.onDblclick} @focusin=${this.onFocusin} @focusout=${this.onFocusout} @keydown=${this.onTracksKeydown}><slot @slotchange=${() => this.requestUpdate()}></slot></div>
        <span class="position" part="position"></span>
        <span class="snap covered" part="snap-line"></span>
        <span class="new-track" part="new-track"></span>
        <span class="frame" part="frame"></span>
        <span class="cursor"></span>
      </div>
      ${n ? o`<div class="holder" role="application" tabindex="-1" aria-label=${this.i18n.t("sequenceInsert", n)} @keydown=${this.onHolderKeydown} @focusout=${() => this.stopInsert(!0)}></div>` : c}
    </div>${this.edgeMenu()}`;
	}
};
e("bk-sequence", n);
export { n as t };
