import "./tokens-B-dk20vn.js";
import "./intl-B_XMJ9rF.js";
import "./if-defined-Jy3ojgpy.js";
import "./directive-CwRgozUW.js";
import "./directive-helpers-D1DWc3JQ.js";
import "./live-ISisUpQe.js";
import "./submit-BFiXnMTZ.js";
import "./registry-BWY8tU_Q.js";
import "./rolldown-runtime-BMBA7GOT.js";
import { a as e, n as t, u as n } from "./lit-CE6ENMV5.js";
import { c as r, i, t as a } from "./define-DhPnT8na.js";
import { t as o } from "./same-data-Cn9XjJGn.js";
import { n as s } from "./events-CslF_ewR.js";
import { t as h } from "./host-vars-DdccxEVF.js";
import { r as l } from "./sequence-time-C3cLVHgs.js";
import { t as u } from "./slider-gjDdT8px.js";
import { o as d } from "./resolve-length-CwcuUiH_.js";
import { n as f } from "./slots-C2tjcZWf.js";
import { t as p } from "./style-map-BYZZXTL2.js";
import { t as m } from "./styles-BzahBZEO.js";
import { c, t as g } from "./i18n-CZhU98gG.js";
import "./bk-icon-B8wE5OBX.js";
import "./swap-horiz-CYRBdo-I.js";
// dist/internal/sequence-fades.js
var _ = (e, t, n) => Math.min(n, Math.max(t, e));
function v(e, t = 0) {
	return _(e, 0, 1) ** 4 ** -_(t || 0, -1, 1);
}
function y(e, t) {
	let n = Math.max(0, e.fadeIn || 0), r = Math.max(0, e.fadeOut || 0), i = n + r, a = i > t ? Math.max(0, t) / i : 1;
	return {
		...e,
		fadeIn: n * a,
		fadeOut: r * a
	};
}
function b(e, t, n) {
	let { fadeIn: r, fadeOut: i } = y(e, t.end - t.start), a = _(t.start + r, n.start, n.end), o = _(t.end - i, a, n.end);
	return {
		...e,
		fadeIn: a - n.start,
		fadeOut: n.end - o
	};
}
var x = (e) => String(Number(e.toFixed(3))), S = 24;
function C({ fadeIn: e, fadeOut: t, fadeInBend: n, fadeOutBend: r }, i, a) {
	let o = (e) => i > 0 ? 100 * e / i : 0, s = o(e), h = 100 - o(t), l = (e, t, n, r) => {
		let i = n ? S : 1;
		return Array.from({ length: i + 1 }, (a, o) => `${x(e + t * o / i)} ${x(100 * (1 - v(r ? o / i : 1 - o / i, n)))}`);
	}, u = l(0, s, n, !a), d = l(h, 100 - h, r, a), f = `M${u.join("L")}H${d.join("L")}`.replace(/H([\d.]+) [\d.]+/, "H$1"), p = (e) => `M${e.join("L")}`;
	return {
		line: f,
		quiet: a ? `${f}Z` : `${e > 0 ? `${p(u)}L0 0Z` : ""}${t > 0 ? `${p(d)}L100 0Z` : ""}`
	};
}
// dist/internal/picture-row.js
function w(e, t, n = 0, r = 1) {
	let i = [];
	if (e < 1 || !(t > 0)) return i;
	if (e === 1) return [{
		index: 0,
		times: Math.ceil(t)
	}];
	for (let a = 0; a < t; a++) {
		let o = (a + Math.min(a + 1, t)) / 2 / t, s = Math.min(e - 1, Math.max(0, Math.floor((n + (r - n) * o) * e))), h = i.at(-1);
		h?.index === s ? h.times++ : i.push({
			index: s,
			times: 1
		});
	}
	return i;
}
// dist/i18n/parts/en/components/bk-sequence-clip.js
c("en", "components/bk-sequence-clip", {
	content: "Content",
	sequenceBend: "{fade}, curve",
	sequenceBendValue: "{percent} loud in the middle",
	sequenceFadeDown: "Fade to silence",
	sequenceFadeIn: "Fade in",
	sequenceFadeOut: "Fade out",
	sequenceFadeUp: "Fade from silence",
	slides: "Slides"
});
// dist/components/bk-sequence-clip.js
var T = (e) => Number.isFinite(e) ? String(Number(e.toFixed(9))) : "0";
for (let e of [
	"from",
	"to",
	"x"
]) try {
	CSS.registerProperty({
		name: `--_bk-sequence-clip-${e}`,
		syntax: "*",
		inherits: !1
	});
} catch {}
var E = class extends i {
	static properties = {
		value: {
			reflect: !0,
			useDefault: !0
		},
		label: {},
		start: { type: Number },
		end: { type: Number },
		kind: {
			reflect: !0,
			useDefault: !0
		},
		tone: {
			reflect: !0,
			useDefault: !0
		},
		fixed: {
			type: Boolean,
			reflect: !0
		},
		roomBefore: {
			type: Number,
			attribute: "room-before"
		},
		roomAfter: {
			type: Number,
			attribute: "room-after"
		},
		earliest: { type: Number },
		latest: { type: Number },
		within: {
			reflect: !0,
			useDefault: !0
		},
		anchor: { type: Number },
		moments: { attribute: !1 },
		pictures: {
			attribute: !1,
			hasChanged: o
		},
		fadeIn: {
			type: Number,
			attribute: "fade-in"
		},
		fadeOut: {
			type: Number,
			attribute: "fade-out"
		},
		fadeInBend: {
			type: Number,
			attribute: "fade-in-bend"
		},
		fadeOutBend: {
			type: Number,
			attribute: "fade-out-bend"
		},
		fadeable: {
			type: Boolean,
			reflect: !0
		},
		replaceable: {
			type: Boolean,
			reflect: !0
		}
	};
	internals = this.attachInternals();
	i18n = new g(this);
	slots = new f(this);
	state = {
		locked: !1,
		muted: !1,
		times: "",
		selected: !1,
		tabbable: !1,
		ripple: !1,
		basis: 1,
		hint: ""
	};
	preview;
	box = {
		width: 0,
		height: 0
	};
	ratio = 0;
	slim = !1;
	ro = r(([e]) => this.measure(e.contentRect));
	constructor() {
		super(), this.value = "", this.label = "", this.start = 0, this.end = 0, this.kind = "", this.tone = "neutral", this.fixed = !1, this.within = "", this.moments = [], this.pictures = [], this.fadeIn = 0, this.fadeOut = 0, this.fadeInBend = 0, this.fadeOutBend = 0, this.fadeable = !1, this.replaceable = !1;
	}
	static styles = [m, n`
    /*
     * The place is a part of the lane. So a zoom changes only the width of the lanes: an inherited variable with the zoom makes the browser compute the
     * styles of all parts of all clips again, on each frame. Both ends are rounded to whole px on their own, so two clips that touch have no gap and no overlap.
     */
    :host {
      --_bk-sequence-clip-x: round(calc(100% * var(--_bk-sequence-clip-from, 0)), 1px);
      display: block; position: absolute; inset-inline-start: var(--_bk-sequence-clip-x);
      inset-block: calc(var(--bk-space-1) + var(--_bk-sequence-clip-down, 0px)) calc(var(--bk-space-1) + var(--_bk-sequence-clip-below, 0px));
      /* One hairline less: the line between two clips that touch. */
      inline-size: max(calc(round(calc(100% * var(--_bk-sequence-clip-to, 0)), 1px) - var(--_bk-sequence-clip-x) - var(--bk-border-width)), var(--bk-space-0));
      --_bk-sequence-clip-soft: var(--bk-neutral-soft); --_bk-sequence-clip-text: var(--bk-neutral-text); --_bk-sequence-clip-solid: var(--bk-neutral-solid);
    }
    :host([tone="accent"]) { --_bk-sequence-clip-soft: var(--bk-accent-soft); --_bk-sequence-clip-text: var(--bk-accent-text); --_bk-sequence-clip-solid: var(--bk-accent-solid); }
    :host([tone="info"]) { --_bk-sequence-clip-soft: var(--bk-info-soft); --_bk-sequence-clip-text: var(--bk-info-text); --_bk-sequence-clip-solid: var(--bk-info-solid); }
    :host([tone="success"]) { --_bk-sequence-clip-soft: var(--bk-success-soft); --_bk-sequence-clip-text: var(--bk-success-text); --_bk-sequence-clip-solid: var(--bk-success-solid); }
    :host([tone="warning"]) { --_bk-sequence-clip-soft: var(--bk-warning-soft); --_bk-sequence-clip-text: var(--bk-warning-text); --_bk-sequence-clip-solid: var(--bk-warning-solid); }
    :host([tone="danger"]) { --_bk-sequence-clip-soft: var(--bk-danger-soft); --_bk-sequence-clip-text: var(--bk-danger-text); --_bk-sequence-clip-solid: var(--bk-danger-solid); }
    :host([tone="attention"]) { --_bk-sequence-clip-soft: var(--bk-attention-soft); --_bk-sequence-clip-text: var(--bk-attention-text); --_bk-sequence-clip-solid: var(--bk-attention-solid); }
    .clip {
      --_bk-sequence-clip-edge: var(--bk-sequence-clip-border, color-mix(in oklch, var(--_bk-sequence-clip-solid) 45%, transparent));
      position: relative; display: flex; flex-direction: column; justify-content: center; block-size: 100%; overflow: clip; border-radius: var(--bk-sequence-clip-radius, var(--bk-radius-sm));
      background: var(--bk-sequence-clip-bg, var(--_bk-sequence-clip-soft)); color: var(--bk-sequence-clip-fg, var(--_bk-sequence-clip-text));
      border: var(--bk-border-width) solid var(--_bk-sequence-clip-edge); font-size: var(--bk-text-xs); line-height: var(--bk-line-height-tight);
    }
    .clip { outline: none; user-select: none; -webkit-tap-highlight-color: transparent; }
    @media (hover: hover) { .clip:hover { border-color: var(--_bk-sequence-clip-solid); } }
    /* The ring of a selected clip has the colour of the text: it differs from every tone. */
    .clip.selected { border-color: var(--bk-sequence-clip-selected, var(--bk-text)); border-style: solid; box-shadow: inset 0 0 0 var(--bk-border-width) var(--bk-sequence-clip-selected, var(--bk-text)); }
    :host(:state(gathered)) { display: none; }
    /* Far from the view, the browser leaves out the styles, the layout and the paint of the content. The clip stays in the accessibility tree, and it can take the focus. Near the view, nothing cuts the edges, the focus ring and the shadow. */
    :host(:not(:state(near))) { content-visibility: auto; }
    /* The surface of the track below the soft colour: the lines of the marks do not run through the name. */
    :host { background: var(--_bk-sequence-track-surface); z-index: var(--_bk-sequence-clip-z, auto); border-radius: var(--bk-sequence-clip-radius, var(--bk-radius-sm)); box-shadow: var(--_bk-sequence-clip-shadow, none); }
    :host(:focus-within) { z-index: var(--_bk-sequence-clip-z, 1); }
    /* A pause is no box: it is a fade inside the border of the outer clip. */
    :host(:state(nested)) {
      inset-block: calc(var(--bk-space-1) + var(--bk-border-width) + var(--_bk-sequence-clip-down, 0px)) calc(var(--bk-space-1) + var(--bk-border-width) + var(--_bk-sequence-clip-below, 0px));
      background: none; border-radius: 0; box-shadow: none;
    }
    .clip.nested { overflow: visible; background: none; border: 0; border-radius: 0; box-shadow: none; }
    .nested .bar { display: none; }
    /* Above the line there is no sound. The waveform shows through weakly: the user sees what the pause leaves out. */
    .silence { fill: color-mix(in oklch, var(--_bk-sequence-track-surface) 78%, transparent); stroke: none; }
    .shade, .curve { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; overflow: visible; fill: none; stroke: var(--_bk-sequence-clip-solid); stroke-width: var(--bk-space-0); stroke-linejoin: round; pointer-events: none; }
    :host(:dir(rtl)) :is(.shade, .curve) { scale: -1 1; }
    .selected .curve { stroke: var(--bk-sequence-clip-selected, var(--bk-text)); }
    @media (hover: hover) { .nested:not(.selected):hover .curve { stroke: var(--_bk-sequence-clip-text); } }
    /* The grips are the upper ends of the line. */
    .nested ~ .edge::after { inset-block: calc(var(--bk-space-1-5) / -2) auto; block-size: var(--bk-space-1-5); inline-size: var(--bk-space-1-5); color: var(--_bk-sequence-clip-solid); }
    .nested.selected ~ .edge::after { color: var(--bk-sequence-clip-selected, var(--bk-text)); }
    .nested ~ .edge::after { margin-inline: calc(var(--bk-space-2) - var(--bk-space-1-5) / 2); }
    .nested.muted :is(.shade, .curve) { opacity: var(--bk-disabled-opacity); }
    /* The moments are beside .clip: their places count from its outer edge, as the place of the clip does. The clip is one hairline shorter than its time. */
    .moments { position: absolute; inset: 0; pointer-events: none; }
    .moment { position: absolute; inset-block-end: 0; inset-inline-start: round(calc((100% + var(--bk-border-width)) * var(--_bk-sequence-clip-at)), 1px); inline-size: var(--bk-space-1-5); margin-inline-start: calc(var(--bk-space-1-5) / -2); block-size: 100%; pointer-events: auto; cursor: inherit; }
    .movable ~ .moments .moment { cursor: grab; }
    .moment::after { content: ""; position: absolute; inset-block-end: 0; inset-inline-start: calc((100% - var(--bk-space-0)) / 2); inline-size: var(--bk-space-0); block-size: round(25%, 1px); background: var(--bk-sequence-clip-moment, var(--bk-sequence-clip-fg, var(--_bk-sequence-clip-text))); }
    /* Short lines: they end below the name of a clip without content. */
    .moment.weak::after { block-size: round(12%, 1px); }
    .moment.hit::after { block-size: 100%; }
    .pictured ~ .moments .moment::after { background: var(--bk-sequence-clip-moment, var(--bk-sequence-clip-plate-fg, var(--bk-on-media))); box-shadow: 0 0 0 var(--bk-border-width) var(--bk-sequence-clip-plate-bg, var(--bk-media-control-bg)); }
    .muted ~ .moments { opacity: var(--bk-disabled-opacity); }
    .movable { cursor: grab; }
    /* The old place of a clip that moves, below the clip. */
    .origin {
      position: absolute; z-index: -1; inset-block: calc(-1 * var(--_bk-sequence-clip-down, 0px)) calc(-1 * var(--_bk-sequence-clip-below, 0px)); inset-inline-start: var(--_bk-sequence-clip-old-x, 0px); pointer-events: none;
      inline-size: max(calc(var(--_bk-sequence-clip-old-w, 0px) - var(--bk-border-width)), var(--bk-space-0));
      border: var(--bk-border-width) dashed var(--_bk-sequence-clip-solid); border-radius: var(--bk-sequence-clip-radius, var(--bk-radius-sm));
    }
    .clip:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    /* The edges to trim. They are outside .clip, so a selected clip can have a larger hit area than its own box. */
    .edge { --_bk-sequence-clip-hit: min(var(--bk-space-2), 25%); position: absolute; z-index: 1; inset-block: 0; inline-size: var(--_bk-sequence-clip-hit); cursor: ew-resize; user-select: none; -webkit-tap-highlight-color: transparent; }
    .edge.start { inset-inline-start: 0; }
    .edge.end { inset-inline-end: 0; }
    /*
     * A selected clip has edges of the full target size. Outside, an edge takes only the free time: a neighbour that touches the clip, or that is near, keeps
     * its own edge. The clip gives the missing part from its inside, up to a third of its length. The hairline between two clips belongs to the selected one.
     * In a gap with a button of the app, the two edges leave the place of the button free.
     */
    .edge.selected {
      --_bk-sequence-clip-in: max(var(--_bk-sequence-clip-hit), min(var(--bk-target-min) - var(--_bk-sequence-clip-out), 100% / 3));
      touch-action: none; inline-size: calc(var(--_bk-sequence-clip-in) + var(--_bk-sequence-clip-out));
    }
    .edge.selected.start {
      --_bk-sequence-clip-out: max(0px, min(var(--bk-target-min) - var(--_bk-sequence-clip-hit), var(--bk-border-width) + 100% * var(--_bk-sequence-clip-gap-before, 1000) + var(--_bk-sequence-clip-over, 0px) - var(--_bk-sequence-clip-button-before, 0px)));
      inset-inline-start: calc(-1 * var(--_bk-sequence-clip-out)); padding-inline-end: calc(var(--_bk-sequence-clip-in) - var(--_bk-sequence-clip-hit));
    }
    .edge.selected.end {
      --_bk-sequence-clip-out: max(0px, min(var(--bk-target-min) - var(--_bk-sequence-clip-hit), var(--bk-border-width) + 100% * var(--_bk-sequence-clip-gap-after, 1000) + var(--_bk-sequence-clip-over, 0px) - var(--_bk-sequence-clip-button-after, 0px)));
      inset-inline-end: calc(-1 * var(--_bk-sequence-clip-out)); padding-inline-start: calc(var(--_bk-sequence-clip-in) - var(--_bk-sequence-clip-hit));
    }
    /* A finger finds no edge on a neighbour that is not selected. So the edge can reach over it, and leaves it its own target size, or a shorter one whole. */
    @media (pointer: coarse) {
      .edge.selected.start { --_bk-sequence-clip-over: max(0px, 100% * var(--_bk-sequence-clip-keep-before, 0) - var(--bk-target-min)); }
      .edge.selected.end { --_bk-sequence-clip-over: max(0px, 100% * var(--_bk-sequence-clip-keep-after, 0) - var(--bk-target-min)); }
    }
    /* The grip: a short line inside the edge. It has its static position in the row, so the inner part of a large edge does not move it. */
    .edge { display: flex; }
    .edge.start { justify-content: flex-end; }
    .edge::after { content: ""; position: absolute; inset-block: 25%; margin-inline: var(--bk-space-1); inline-size: var(--bk-space-0); border-radius: var(--bk-radius-xs); background: currentColor; color: var(--bk-sequence-clip-fg, var(--_bk-sequence-clip-text)); opacity: 0; }
    .edge.selected::after { opacity: 1; }
    @media (hover: hover) { .clip:hover ~ .edge::after, .edge:hover::after { opacity: 1; } }
    /* A finger first selects a clip. Its edges then have the full size. */
    @media (pointer: coarse) { .edge:not(.selected) { display: none; } }
    /* A muted track: the clips lose their colour. The text keeps its contrast. */
    .muted { background: none; color: var(--bk-text-muted); border-color: var(--bk-line-strong); border-style: dashed; }
    .muted .content { opacity: var(--bk-disabled-opacity); }
    /* A locked track: a weak hatch over the clips. */
    .locked { background-image: repeating-linear-gradient(135deg, transparent 0 var(--bk-space-1-5), color-mix(in oklch, var(--_bk-sequence-clip-solid) 10%, transparent) var(--bk-space-1-5) var(--bk-space-3)); }
    .filled .bar { padding-block-start: var(--bk-space-1-5); }
    .bar { position: relative; z-index: 1; align-self: flex-start; max-inline-size: 100%; display: flex; align-items: center; gap: var(--bk-space-1); padding-inline: var(--bk-space-2); --bk-icon-size: var(--bk-text-xs); }
    /*
     * The name slides along a long clip and stays beside the heads of the tracks. Only a clip at the start of the view gets this: the browser makes a layer
     * for each sticky box and for all that is above it, and paints each one again at a zoom.
     */
    :host(:state(slides)) .bar { position: sticky; inset-inline-start: calc(var(--_bk-sequence-head, 0px) + var(--_bk-sequence-clip-bar, var(--bk-space-0))); }
    .label { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: var(--bk-weight-medium); }
    .content { flex: 1; min-block-size: 0; overflow: clip; display: flex; flex-direction: column; justify-content: center; }
    /* The sound fills the clip behind the name. */
    /* While an edge moves, the sound keeps its old length and its old time. The clip is three hairlines wider than the box of its content: two borders, and the line to the next clip. */
    ::slotted([slot="media"]) {
      --_bk-sequence-clip-frame: calc(3 * var(--bk-border-width));
      position: absolute; inset-block: 0; inset-inline: calc((100% + var(--_bk-sequence-clip-frame)) * var(--_bk-sequence-clip-media-at, 0)) auto; min-inline-size: 0;
      inline-size: calc((100% + var(--_bk-sequence-clip-frame)) * var(--_bk-sequence-clip-media-span, 1) - var(--_bk-sequence-clip-frame));
      --bk-audio-waveform-height: 100%; --bk-audio-waveform-fg: var(--_bk-sequence-clip-solid); pointer-events: none;
    }
    .sounding { justify-content: flex-start; }
    .sounding .bar { margin: var(--bk-space-0); padding: var(--bk-space-0) var(--bk-space-1); max-inline-size: calc(100% - 2 * var(--bk-space-0));
      /* The plate has the colour of the clip. The sound shows through weakly: the name of a short sound can cover its loudest place. With less than 80%, the text has too little contrast on the wave. */
      border-radius: var(--bk-radius-xs); background: linear-gradient(color-mix(in srgb, var(--_bk-sequence-clip-soft) 80%, transparent) 0 0), color-mix(in srgb, var(--_bk-sequence-track-surface) 80%, transparent);
    }
    .muted ::slotted([slot="media"]) { opacity: var(--bk-disabled-opacity); }
    .pictures { position: absolute; inset: 0; display: flex; overflow: clip; }
    /* The ring of a selected clip stays free. */
    .selected .pictures { inset: var(--bk-border-width); }
    /* The row sets the picture and the px on each run, without a variable: the browser would resolve the address again on each frame of a zoom. */
    .run { flex: none; background-repeat: repeat-x; }
    /* A clip narrower than its picture shows the middle of it. */
    .run.cut { background-position-x: 50%; }
    :host(:dir(rtl)) .run:not(.cut) { background-position-x: 100%; }
    .muted .pictures { opacity: var(--bk-disabled-opacity); }
    .locked .pictures::after { content: ""; position: absolute; inset: 0; background: repeating-linear-gradient(135deg, transparent 0 var(--bk-space-1-5), color-mix(in oklch, var(--bk-media-control-bg) 60%, transparent) var(--bk-space-1-5) var(--bk-space-3)); }
    /* The name on a plate: it is readable on every picture. */
    .pictured .bar {
      --_bk-sequence-clip-bar: var(--bk-space-1); max-inline-size: calc(100% - 2 * var(--bk-space-1)); margin: var(--bk-space-1); padding: var(--bk-space-0) var(--bk-space-1-5); border-radius: var(--bk-radius-xs);
      background: var(--bk-sequence-clip-plate-bg, var(--bk-media-control-bg)); color: var(--bk-sequence-clip-plate-fg, var(--bk-on-media));
    }
    .pictured:not(.filled) { justify-content: flex-start; }
    .slim .bar { display: none; }
    /* A group looks like a pile: a second line inside its edge. */
    .group::after { content: ""; position: absolute; inset: var(--bk-space-0); border: var(--bk-border-width) solid var(--_bk-sequence-clip-edge); border-radius: inherit; pointer-events: none; }
    .group.pictured::after { border-color: var(--bk-sequence-clip-plate-fg, var(--bk-on-media)); }
    .count { display: none; }
    .slim .count { position: relative; align-self: center; display: block; padding-inline: var(--bk-space-1); border-radius: var(--bk-radius-xs); font-weight: var(--bk-weight-semibold); font-variant-numeric: tabular-nums; }
    .pictured .count { background: var(--bk-sequence-clip-plate-bg, var(--bk-media-control-bg)); color: var(--bk-sequence-clip-plate-fg, var(--bk-on-media)); }
    .slim.group { justify-content: center; }
    .partly { border-color: var(--bk-sequence-clip-selected, var(--bk-text)); }
    .pictured ~ .edge::after { color: var(--bk-sequence-clip-plate-fg, var(--bk-on-media)); box-shadow: 0 0 0 var(--bk-border-width) var(--bk-sequence-clip-plate-bg, var(--bk-media-control-bg)); }
    .ramp { fill: color-mix(in oklch, var(--_bk-sequence-clip-solid) 30%, transparent); stroke: none; }
    /* The grips of the fades. A grip stays inside the clip, and has at most half of its height: the edge above or below it stays free. */
    .grips { position: absolute; inset: 0; z-index: 2; pointer-events: none; }
    .grip {
      --_bk-sequence-clip-dot: var(--bk-space-2); --_bk-sequence-clip-reach: max(var(--bk-target-min), var(--bk-space-6));
      position: absolute; inline-size: var(--_bk-sequence-clip-reach); block-size: min(var(--_bk-sequence-clip-reach), 50%); pointer-events: auto; cursor: ew-resize; touch-action: none; user-select: none; outline: none;
      inset-block-start: 0; inset-inline-start: calc(var(--_bk-sequence-clip-grip-x) - var(--_bk-sequence-clip-reach) / 2);
    }
    .nested .grip.length { inset-block: auto 0; }
    /* Two grips that meet stay side by side: each one reaches further to its own side. */
    .grip.in { inset-inline-start: calc(var(--_bk-sequence-clip-grip-x) - var(--_bk-sequence-clip-reach) + var(--bk-space-1)); }
    .grip.out { inset-inline-start: calc(var(--_bk-sequence-clip-grip-x) - var(--bk-space-1)); }
    .grip.bend { z-index: 1; cursor: ns-resize; inset-block-start: clamp(0px, calc(var(--_bk-sequence-clip-grip-y) - min(var(--_bk-sequence-clip-reach), 50%) / 2), 50%); }
    .grip::after {
      content: ""; position: absolute; box-sizing: border-box; inline-size: var(--_bk-sequence-clip-dot); block-size: var(--_bk-sequence-clip-dot); inset-block-start: 0; inset-inline-start: calc((100% - var(--_bk-sequence-clip-dot)) / 2);
      border-radius: var(--bk-radius-full); background: var(--bk-sequence-clip-selected, var(--bk-text)); box-shadow: 0 0 0 var(--bk-border-width) var(--_bk-sequence-track-surface);
    }
    .nested .grip.length::after { inset-block: auto calc(var(--_bk-sequence-clip-dot) / -2); }
    .grip.in::after { inset-inline-start: calc(100% - var(--bk-space-1) - var(--_bk-sequence-clip-dot) / 2); }
    .grip.out::after { inset-inline-start: calc(var(--bk-space-1) - var(--_bk-sequence-clip-dot) / 2); }
    /* The grip of a bend is a ring: it differs from the ends of the line. */
    .grip.bend::after { inset-block-start: calc((100% - var(--_bk-sequence-clip-dot)) / 2); background: var(--_bk-sequence-track-surface); border: var(--bk-space-0) solid var(--bk-sequence-clip-selected, var(--bk-text)); box-shadow: none; }
    @media (hover: hover) { .grip:hover::after { box-shadow: 0 0 0 var(--bk-space-1) color-mix(in oklch, var(--_bk-sequence-clip-solid) 40%, transparent); } }
    .grip:focus-visible::after { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    /* A line without the room for its own grip has only its ends. */
    .slope { position: absolute; inset-block: 0; inset-inline-start: var(--_bk-sequence-clip-grip-x); inline-size: var(--_bk-sequence-clip-grip-w); container-type: inline-size; }
    /* On a short line the ring leaves the ends their own room. */
    .slope .grip.bend { inline-size: min(var(--_bk-sequence-clip-reach), 60%); inset-inline-start: calc(50% - min(var(--_bk-sequence-clip-reach), 60%) / 2); }
    @container (inline-size < 1.25rem) { .slope .grip { display: none; } }
    /* A new item replaces the clip: a veil above its content, and the name of the item instead of its own. */
    .replace {
      position: absolute; inset: 0; z-index: 3; display: grid; place-items: center; overflow: clip; pointer-events: none; container-type: inline-size; border-radius: var(--bk-sequence-clip-radius, var(--bk-radius-sm));
      border: var(--bk-space-0) solid var(--bk-sequence-clip-replace-border, var(--bk-accent-solid)); background: color-mix(in oklch, var(--_bk-sequence-track-surface) 45%, transparent);
    }
    .replace.held { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .replacing .bar, .replacing .count { visibility: hidden; }
    .with {
      display: flex; align-items: center; gap: var(--bk-space-1); min-inline-size: 0; max-inline-size: 100%; padding: var(--bk-space-0) var(--bk-space-1-5); border-radius: var(--bk-radius-xs); --bk-icon-size: var(--bk-text-sm);
      background: var(--bk-sequence-clip-replace-bg, var(--bk-accent-solid)); color: var(--bk-sequence-clip-replace-fg, var(--bk-on-accent)); font-size: var(--bk-text-xs); line-height: var(--bk-line-height-tight); font-weight: var(--bk-weight-medium);
    }
    .with span { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    @container (inline-size < 4rem) { .with { padding-inline: var(--bk-space-0); } .with span { display: none; } }
    @media (forced-colors: active) { .replace { border-color: Highlight; } .clip { border-color: CanvasText; } .origin { border-color: CanvasText; } .edge::after, .moment::after { background: CanvasText !important; } .curve { stroke: CanvasText; } .nested.selected .curve { stroke: Highlight; } .clip.selected { border-color: Highlight; box-shadow: inset 0 0 0 var(--bk-border-width) Highlight; } .ramp { fill: GrayText; } .grip::after { background: CanvasText; } }
  `];
	get selected() {
		return this.state.selected;
	}
	get outer() {
		if (this.within) return this.siblings().find((e) => e !== this && e.value === this.within && !e.within);
	}
	get parts() {
		return this.value && !this.within ? this.siblings().filter((e) => e.within === this.value && e.outer === this) : [];
	}
	get filled() {
		let { parts: e } = this;
		return e.length ? {
			start: Math.min(...e.map((e) => e.start)),
			end: Math.max(...e.map((e) => e.end))
		} : void 0;
	}
	siblings() {
		return [...this.parentElement?.children ?? []].filter((e) => e.localName === "bk-sequence-clip");
	}
	focus(e) {
		this.renderRoot?.querySelector(".clip")?.focus(e);
	}
	setSequenceState(e) {
		[
			...Object.keys(e),
			"group",
			"gathered",
			"nested"
		].every((t) => e[t] === this.state[t]) || (this.state = e, e.gathered ? this.internals.states.add("gathered") : this.internals.states.delete("gathered"), e.nested ? this.internals.states.add("nested") : this.internals.states.delete("nested"), this.requestUpdate());
	}
	setSequencePreview(e) {
		[
			"start",
			"end",
			"down",
			"below",
			"inRow",
			"unit",
			"slip"
		].every((t) => e?.[t] === this.preview?.[t]) || (this.preview = e, this.requestUpdate());
	}
	get previewSpan() {
		let { preview: e } = this;
		return e && (e.inRow && !this.state.group ? e : {
			start: -1e400,
			end: 1e400
		});
	}
	near = !1;
	setSequenceNear(e) {
		e !== this.near && (this.near = e, e ? this.internals.states.add("near") : this.internals.states.delete("near"));
	}
	slides = !1;
	setSequenceSlides(e) {
		e !== this.slides && (this.slides = e, e ? this.internals.states.add("slides") : this.internals.states.delete("slides"));
	}
	hit;
	setSequenceSnap(e) {
		let t = e === void 0 ? void 0 : this.moments.find(({ at: t }) => Math.abs(this.start + t - e) < 1e-6)?.at;
		t !== this.hit && (this.hit = t, this.requestUpdate());
	}
	incoming;
	setSequenceTarget(e) {
		(e?.label !== this.incoming?.label || e?.held !== this.incoming?.held) && (this.incoming = e, this.requestUpdate());
	}
	connectedCallback() {
		super.connectedCallback(), this.hasUpdated && this.watch();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.ro.disconnect(), this.watched = null;
	}
	watched = null;
	watch() {
		let e = this.isConnected ? this.renderRoot.querySelector(".pictures") ?? (this.state.group || this.slots.has("media") ? this.renderRoot.querySelector(".clip") : null) : null;
		e !== this.watched && (this.ro.disconnect(), this.watched = e, e ? this.ro.observe(e) : this.slim && (this.slim = !1, this.requestUpdate()));
	}
	get shownPictures() {
		return this.state.group?.pictures ?? this.pictures;
	}
	get origin() {
		return this.start + (this.preview?.slip ?? 0);
	}
	get span() {
		let { group: e } = this.state, { preview: t } = this;
		if (!e) return t ?? this;
		let n = t ? t.start - this.start : 0;
		return {
			start: e.start + n,
			end: e.end + n
		};
	}
	measure({ width: e, height: t }) {
		let n = this.shape(), r = this.slim;
		this.box = {
			width: e,
			height: t
		}, this.slim = e < d(this, "--bk-space-12", 48), (r !== this.slim || !this.loadsRatio && n !== this.shape()) && this.requestUpdate();
	}
	get tile() {
		return Math.max(1, Math.round(this.box.height * (this.ratio || 16 / 9)));
	}
	runs() {
		if (this.state.group) return w(this.shownPictures.length, this.box.width / this.tile);
		let { start: e, end: t } = this.preview ?? this, n = this.end - this.start, r = (e) => n > 0 ? (e - this.origin) / n : 0;
		return w(this.pictures.length, this.box.width / this.tile, r(e), n > 0 ? r(t) : 1);
	}
	shape() {
		return `${this.tile} ${this.runs().map(({ index: e, times: t }) => `${e}x${t}`).join()}`;
	}
	first;
	loadsRatio = !1;
	async readRatio() {
		let [e] = this.shownPictures, t = new Image();
		t.src = e, this.loadsRatio = !0;
		let n = await t.decode().then(() => t.naturalHeight > 0, () => !1);
		this.shownPictures[0] === e && (this.loadsRatio = !1, n && (this.ratio = t.naturalWidth / t.naturalHeight), this.box.width && this.requestUpdate());
	}
	updated(e) {
		this.watch();
		let [t] = this.shownPictures;
		t !== this.first && (this.first = t, this.loadsRatio = !1, t && this.readRatio());
		let { start: n, end: r } = this.span, { group: i, basis: a } = this.state, o = i ?? this, s = this.preview?.unit ?? 0, l = r - n || 1, u = (e) => Math.round(e * s), d = this.preview && !this.preview.inRow;
		h(this, {
			"--_bk-sequence-clip-from": T(n / a),
			"--_bk-sequence-clip-to": T(r / a),
			"--_bk-sequence-clip-old-x": s ? `${u(o.start) - u(n)}px` : "",
			"--_bk-sequence-clip-old-w": s ? `${u(o.end) - u(o.start)}px` : "",
			"--_bk-sequence-clip-down": this.preview?.down ? `${this.preview.down}px` : "",
			"--_bk-sequence-clip-below": this.preview?.below ? `${this.preview.below}px` : "",
			...Object.fromEntries([
				"gap-before",
				"gap-after",
				"keep-before",
				"keep-after"
			].map((e) => {
				let t = this.state[e.replace(/-./, (e) => e[1].toUpperCase())];
				return [`--_bk-sequence-clip-${e}`, t === void 0 ? "" : T(t / l)];
			})),
			"--_bk-sequence-clip-button-before": this.state.buttonBefore ? "calc(var(--bk-control-sm) / 2 + var(--bk-border-width))" : "",
			"--_bk-sequence-clip-button-after": this.state.buttonAfter ? "calc(var(--bk-control-sm) / 2 + var(--bk-border-width))" : "",
			"--_bk-sequence-clip-z": this.state.nested ? d ? "4" : "3" : d ? "3" : this.state.selected ? "2" : "",
			"--_bk-sequence-clip-shadow": d && !this.state.nested ? "var(--bk-layer-overlay-shadow)" : "",
			...Object.fromEntries([
				"soft",
				"text",
				"solid"
			].map((e) => [`--_bk-sequence-clip-${e}`, this.state.nested ? `var(--bk-${this.state.nested}-${e})` : ""]))
		}), e.size && this.closest("bk-sequence")?.itemChanged?.(this.parentElement);
	}
	mediaBox() {
		let { preview: e } = this, t = this.end - this.start, n = e ? e.end - e.start : 0;
		return !e || !(n > 0) || Math.abs(n - t) < 1e-9 ? {} : {
			"--_bk-sequence-clip-media-at": T((this.origin - e.start) / n),
			"--_bk-sequence-clip-media-span": T(t / n)
		};
	}
	row() {
		let n = this.shownPictures;
		if (!n.length) return t;
		let r = this.box.width < this.tile;
		return e`<div class="pictures" part="pictures" aria-hidden="true">${this.runs().map(({ index: t, times: i }) => e`<span class="run ${r ? "cut" : ""}" style=${p({
			inlineSize: r ? "100%" : `${i * this.tile}px`,
			backgroundImage: ((e) => `url("${e.replace(/["\\\n\r\f]/g, (e) => `\\${e.charCodeAt(0).toString(16)} `)}")`)(n[t]),
			backgroundSize: `${this.tile}px 100%`
		})}></span>`)}</div>`;
	}
	draft;
	get fades() {
		let { preview: e } = this, { fadeIn: t, fadeOut: n, fadeInBend: r, fadeOutBend: i } = this.draft ?? this, a = {
			fadeIn: t,
			fadeOut: n,
			fadeInBend: r,
			fadeOutBend: i
		};
		return e && this.state.nested && Math.abs(e.end - e.start - (this.end - this.start)) > 1e-9 ? b(a, this, e) : y(a, this.span.end - this.span.start);
	}
	trimmedFades(e) {
		let { fadeIn: t, fadeOut: n } = b({
			fadeIn: this.fadeIn,
			fadeOut: this.fadeOut,
			fadeInBend: 0,
			fadeOutBend: 0
		}, this, e), r = (e) => Number(e.toFixed(6));
		return {
			fadeIn: r(t),
			fadeOut: r(n)
		};
	}
	slopes() {
		let { nested: n } = this.state, r = this.fades, i = !!n || this.fadeable;
		if (this.state.group || !i && !r.fadeIn && !r.fadeOut) return t;
		let { line: a, quiet: o } = C(r, this.span.end - this.span.start, !!n);
		return e`<svg class="shade" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class=${n ? "silence" : "ramp"} d=${o}></path></svg>
      ${i && (n || r.fadeIn || r.fadeOut) ? e`<svg class="curve" part="curve" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d=${a}></path></svg>` : t}`;
	}
	get sequence() {
		return this.closest("bk-sequence");
	}
	limit(e) {
		if (e.endsWith("Bend")) return 1;
		let { fadeIn: t, fadeOut: n } = this.fades;
		return this.end - this.start - (e === "fadeIn" ? n : t);
	}
	setFade(e, t) {
		let n = this.limit(e), r = e.endsWith("Bend") ? -1 : 0;
		this.draft = {
			...this.fades,
			[e]: Math.min(n, Math.max(r, t))
		}, this.requestUpdate();
	}
	commitFade() {
		let { draft: e } = this;
		if (!e) return;
		let t = Object.fromEntries(Object.entries(e).map(([e, t]) => [e, Number(t.toFixed(6))])), n = y({
			fadeIn: this.fadeIn,
			fadeOut: this.fadeOut,
			fadeInBend: this.fadeInBend,
			fadeOutBend: this.fadeOutBend
		}, this.end - this.start);
		if (Object.keys(t).some((e) => Math.abs(t[e] - n[e]) > 1e-6) && s(this, "fade", {
			clip: this,
			...t
		}, !0)) {
			if (this.sequence?.uncontrolled) Object.assign(this, t);
			else {
				requestAnimationFrame(() => {
					this.draft === e && (this.draft = void 0, this.requestUpdate());
				});
				return;
			}
		}
		this.draft = void 0, this.requestUpdate();
	}
	onGripPointerdown(e) {
		if (e.stopPropagation(), e.button !== 0) return;
		e.preventDefault();
		let t = e.currentTarget, n = t.dataset.fade, r = n.endsWith("Bend"), i = this.matches(":dir(rtl)");
		t.focus({
			preventScroll: !0,
			focusVisible: !1
		});
		let a = this.fades, o = this.sequence?.smallestStep ?? 0;
		u(e, t, (t, s) => {
			let h = this.renderRoot.querySelector(".clip").getBoundingClientRect();
			if (r) {
				if (Math.abs(s - e.clientY) < 2 && !this.draft) return;
				this.setFade(n, function(e) {
					let t = _(e, .001, .999), n = _(-Math.log(Math.log(t) / Math.log(.5)) / Math.log(4), -1, 1);
					return Math.abs(n) < .075 ? 0 : Math.round(n * 20) / 20;
				}(1 - (s - h.top) / h.height));
				return;
			}
			let u = (t - e.clientX) * (i ? -1 : 1) * (this.end - this.start) / h.width;
			this.setFade(n, ((e) => o ? l(e, o) : e)(a[n] + (n === "fadeIn" ? u : -u)));
		}, (e) => {
			e ? (this.draft = void 0, this.requestUpdate()) : this.commitFade();
		});
	}
	onGripKeydown(e) {
		let t = e.currentTarget.dataset.fade, n = t.endsWith("Bend"), { key: r } = e;
		if (e.ctrlKey || e.metaKey || e.altKey || !/^(Arrow|Page|Home|End)/.test(r)) return;
		e.preventDefault(), e.stopPropagation();
		let i = this.matches(":dir(rtl)"), a = i ? "ArrowLeft" : "ArrowRight", o = i ? "ArrowRight" : "ArrowLeft", s = n ? .1 : this.sequence?.smallestStep ?? 1, h = this.fades[t], l = t === "fadeOut" ? -1 : 1, u = {
			[a]: l,
			[o]: -l,
			ArrowUp: 1,
			ArrowDown: -1,
			PageUp: 10,
			PageDown: -10
		}[r], d = r === "Home" ? n ? -1 : 0 : r === "End" ? 1e400 : Math.round((h + u * s) * 1e6) / 1e6;
		this.setFade(t, d), this.commitFade();
	}
	grip(n, r) {
		let i = n.endsWith("Bend"), a = !!this.state.nested, o = n.startsWith("fadeIn"), s = this.fades[n], h = this.i18n.t(a ? o ? "sequenceFadeDown" : "sequenceFadeUp" : o ? "sequenceFadeIn" : "sequenceFadeOut"), l = v(.5, s);
		return e`<span class="grip ${i ? "bend" : "length"} ${i ? "" : o ? "in" : "out"}" part="fade" role="slider" tabindex="0" data-fade=${n}
      aria-label=${i ? this.i18n.t("sequenceBend", { fade: h }) : h} aria-valuemin=${i ? -1 : 0} aria-valuemax=${T(this.limit(n))} aria-valuenow=${T(s)}
      aria-valuetext=${i ? this.i18n.t("sequenceBendValue", { percent: new Intl.NumberFormat(this.i18n.locale, { style: "percent" }).format(l) }) : this.sequence?.timeInWords(s) ?? t}
      aria-orientation=${i ? "vertical" : "horizontal"} style=${p(i ? { "--_bk-sequence-clip-grip-y": `${T(100 * (1 - l))}%` } : { "--_bk-sequence-clip-grip-x": `${T(100 * r)}%` })}
      @pointerdown=${this.onGripPointerdown} @keydown=${this.onGripKeydown} @click=${(e) => e.stopPropagation()} @dblclick=${(e) => e.stopPropagation()}></span>`;
	}
	grips() {
		let { selected: n, locked: r, group: i, nested: a } = this.state, o = this.end - this.start;
		if (!n || r || this.fixed || i || !(a || this.fadeable) || !(o > 0)) return t;
		let { start: s, end: h } = this.span, { fadeIn: l, fadeOut: u } = this.fades, d = l / (h - s || 1), f = u / (h - s || 1), m = (n, r, i) => i > 0 ? e`<span class="slope" style=${p({
			"--_bk-sequence-clip-grip-x": `${T(100 * r)}%`,
			"--_bk-sequence-clip-grip-w": `${T(100 * i)}%`
		})}>${this.grip(n, r)}</span>` : t;
		return e`<span class="grips">${m("fadeInBend", 0, d)}${this.grip("fadeIn", d)}${this.grip("fadeOut", 1 - f)}${m("fadeOutBend", 1 - f, f)}</span>`;
	}
	lines() {
		let { preview: n } = this, r = this.end - this.start;
		if (!this.moments.length || this.state.group || !(r > 0)) return t;
		let i = n && Math.abs(n.end - n.start - r) > 1e-9 ? n : this, a = i === this ? this.start : this.origin, o = this.moments.map((e) => ({
			...e,
			place: (a + e.at - i.start) / (i.end - i.start)
		})).filter(({ place: e }) => e >= 0 && e <= 1);
		return e`<span class="moments" aria-hidden="true">${o.map(({ at: n, label: r, weak: i, place: a }) => e`<span class="moment ${i ? "weak" : ""} ${n === this.hit ? "hit" : ""}" part="moment" title=${r || t} style=${p({ "--_bk-sequence-clip-at": T(a) })}></span>`)}</span>`;
	}
	render() {
		let { locked: n, muted: r, times: i, selected: a, tabbable: o, ripple: s, hint: h, group: l, partly: u, nested: d } = this.state, f = l ? this.state.groupLabel ?? "" : this.label;
		return e`<div class="clip ${r ? "muted" : ""} ${n ? "locked" : ""} ${n || s || this.fixed ? "" : "movable"} ${a ? "selected" : ""} ${this.slots.has("") && !l ? "filled" : ""} ${this.shownPictures.length ? "pictured" : ""} ${this.slots.has("media") && !l ? "sounding" : ""} ${this.slim ? "slim" : ""} ${l ? "group" : ""} ${u ? "partly" : ""} ${d ? "nested" : ""} ${this.incoming ? "replacing" : ""}" part="base" role="gridcell" tabindex=${o ? "0" : "-1"} aria-selected=${a ? "true" : "false"} data-bk-leaves-space title=${f || t}
        aria-label=${[f, i].filter(Boolean).join(", ") || t} aria-description=${h || t} aria-readonly=${n || this.fixed ? "true" : t}>
      ${this.row()}<slot name="media" ?hidden=${!!l} style=${p(this.mediaBox())}></slot>${l ? e`<span class="count" part="count" aria-hidden="true">${l.clips.length}</span>` : t}${this.slopes()}
      <span class="bar"><slot name="start"></slot><span class="label" part="label">${f}</span><slot name="end"></slot></span>
      <div class="content" part="content" aria-hidden="true" ?hidden=${!this.slots.has("") || !!l}><slot></slot></div>
      ${this.grips()}
    </div>${this.lines()}${this.preview && !this.preview.inRow && !d ? e`<span class="origin" part="origin"></span>` : t}${n || this.fixed || l ? t : (s ? ["end"] : ["start", "end"]).map((t) => e`<span class="edge ${t} ${a ? "selected" : ""}" part="edge" data-edge=${t} aria-hidden="true"></span>`)}${this.incoming ? e`<span class="replace ${this.incoming.held ? "held" : ""}" part="replace" aria-hidden="true"><span class="with"><bk-icon name="swap-horiz"></bk-icon>${this.incoming.label ? e`<span>${this.incoming.label}</span>` : t}</span></span>` : t}`;
	}
};
a("bk-sequence-clip", E);
export { v as n, E as t };
