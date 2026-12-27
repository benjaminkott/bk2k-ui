import "./tokens-DZe6--6p.js";
import "./directive-CwRgozUW.js";
import { a as e, n as t, t as n, u } from "./lit-CE6ENMV5.js";
import { o, t as a } from "./define-YpwY4h7N.js";
import { t as s } from "./host-vars-DdccxEVF.js";
import { i } from "./resolve-length-HQYLQhYW.js";
import { t as c } from "./slots-B2mLhZkm.js";
import { t as l } from "./style-map-BYZZXTL2.js";
import { t as r } from "./styles-BzahBZEO.js";
// dist/internal/picture-row.js
function d(e, t, n = 0, u = 1) {
	let o = [];
	if (e < 1 || !(t > 0)) return o;
	if (e === 1) return [{
		index: 0,
		times: Math.ceil(t)
	}];
	for (let a = 0; a < t; a++) {
		let s = (a + Math.min(a + 1, t)) / 2 / t, i = Math.min(e - 1, Math.max(0, Math.floor((n + (u - n) * s) * e))), c = o.at(-1);
		c?.index === i ? c.times++ : o.push({
			index: i,
			times: 1
		});
	}
	return o;
}
// dist/components/bk-sequence-clip.js
var f = (e) => Number.isFinite(e) ? String(Number(e.toFixed(9))) : "0", p = class extends n {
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
		pictures: { attribute: !1 },
		fadeIn: {
			type: Number,
			attribute: "fade-in"
		},
		fadeOut: {
			type: Number,
			attribute: "fade-out"
		}
	};
	internals = this.attachInternals();
	slots = new c(this);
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
	ro = o(([e]) => this.measure(e.contentRect));
	constructor() {
		super(), this.value = "", this.label = "", this.start = 0, this.end = 0, this.kind = "", this.tone = "neutral", this.fixed = !1, this.pictures = [], this.fadeIn = 0, this.fadeOut = 0;
	}
	static styles = [r, u`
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
    /* The surface of the track below the soft colour: the lines of the marks do not run through the name. */
    :host { background: var(--_bk-sequence-track-surface); z-index: var(--_bk-sequence-clip-z, auto); border-radius: var(--bk-sequence-clip-radius, var(--bk-radius-sm)); box-shadow: var(--_bk-sequence-clip-shadow, none); }
    :host(:focus-within) { z-index: var(--_bk-sequence-clip-z, 1); }
    .movable { cursor: var(--_bk-sequence-cursor, grab); }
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
    /* A selected clip has edges of the full target size. They leave a neighbour its own target size, or a shorter neighbour whole. */
    .edge.selected { touch-action: none; inline-size: calc(var(--_bk-sequence-clip-hit) + var(--_bk-sequence-clip-out)); }
    .edge.selected.start {
      --_bk-sequence-clip-out: min(max(0px, var(--bk-target-min) - var(--_bk-sequence-clip-hit)), 100% * var(--_bk-sequence-clip-gap-before, 1000) + max(0px, 100% * var(--_bk-sequence-clip-keep-before, 0) - var(--bk-target-min)));
      inset-inline-start: calc(-1 * var(--_bk-sequence-clip-out));
    }
    .edge.selected.end {
      --_bk-sequence-clip-out: min(max(0px, var(--bk-target-min) - var(--_bk-sequence-clip-hit)), 100% * var(--_bk-sequence-clip-gap-after, 1000) + max(0px, 100% * var(--_bk-sequence-clip-keep-after, 0) - var(--bk-target-min)));
      inset-inline-end: calc(-1 * var(--_bk-sequence-clip-out));
    }
    /* The grip: a short line inside the edge. */
    .edge::after { content: ""; position: absolute; inset-block: 25%; inline-size: var(--bk-space-0); border-radius: var(--bk-radius-xs); background: currentColor; color: var(--bk-sequence-clip-fg, var(--_bk-sequence-clip-text)); opacity: 0; }
    .edge.start::after { inset-inline-end: var(--bk-space-1); }
    .edge.end::after { inset-inline-start: var(--bk-space-1); }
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
    /* The name slides along a long clip and stays beside the heads of the tracks. */
    .bar { position: sticky; inset-inline-start: calc(var(--_bk-sequence-head, 0px) + var(--bk-space-0)); z-index: 1; align-self: flex-start; max-inline-size: 100%; display: flex; align-items: center; gap: var(--bk-space-1); padding-inline: var(--bk-space-2); --bk-icon-size: var(--bk-text-xs); }
    .label { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: var(--bk-weight-medium); }
    .content { flex: 1; min-block-size: 0; overflow: clip; display: flex; flex-direction: column; justify-content: center; }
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
      inset-inline-start: calc(var(--_bk-sequence-head, 0px) + var(--bk-space-1)); max-inline-size: calc(100% - 2 * var(--bk-space-1)); margin: var(--bk-space-1); padding: var(--bk-space-0) var(--bk-space-1-5); border-radius: var(--bk-radius-xs);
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
    .fade { position: absolute; inset-block: 0; inline-size: round(calc(100% * var(--_bk-sequence-clip-fade)), 1px); background: color-mix(in oklch, var(--_bk-sequence-clip-solid) 30%, transparent); }
    .in { --_bk-sequence-clip-fade: var(--_bk-sequence-clip-fade-in); inset-inline-start: 0; clip-path: polygon(0 0, 100% 0, 0 100%); }
    .out { --_bk-sequence-clip-fade: var(--_bk-sequence-clip-fade-out); inset-inline-end: 0; clip-path: polygon(0 0, 100% 0, 100% 100%); }
    :host(:dir(rtl)) .fade { scale: -1 1; }
    @media (forced-colors: active) { .clip { border-color: CanvasText; } .origin { border-color: CanvasText; } .edge::after { background: CanvasText; } .clip.selected { border-color: Highlight; box-shadow: inset 0 0 0 var(--bk-border-width) Highlight; } .fade { background: GrayText; } }
  `];
	get selected() {
		return this.state.selected;
	}
	focus(e) {
		this.renderRoot?.querySelector(".clip")?.focus(e);
	}
	setSequenceState(e) {
		[
			...Object.keys(e),
			"group",
			"gathered"
		].every((t) => e[t] === this.state[t]) || (this.state = e, e.gathered ? this.internals.states.add("gathered") : this.internals.states.delete("gathered"), this.requestUpdate());
	}
	setSequencePreview(e) {
		[
			"start",
			"end",
			"down",
			"below",
			"inRow",
			"unit"
		].every((t) => e?.[t] === this.preview?.[t]) || (this.preview = e, this.requestUpdate());
	}
	connectedCallback() {
		super.connectedCallback(), this.hasUpdated && this.watch();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.ro.disconnect(), this.watched = null;
	}
	watched = null;
	watch() {
		let e = this.isConnected ? this.renderRoot.querySelector(".pictures") ?? (this.state.group ? this.renderRoot.querySelector(".clip") : null) : null;
		e !== this.watched && (this.ro.disconnect(), this.watched = e, e ? this.ro.observe(e) : this.slim && (this.slim = !1, this.requestUpdate()));
	}
	get shownPictures() {
		return this.state.group?.pictures ?? this.pictures;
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
		let n = this.shape(), u = this.slim;
		this.box = {
			width: e,
			height: t
		}, this.slim = e < i(this, "--bk-space-12", 48), (u !== this.slim || n !== this.shape()) && this.requestUpdate();
	}
	get tile() {
		return Math.max(1, Math.round(this.box.height * (this.ratio || 16 / 9)));
	}
	runs() {
		if (this.state.group) return d(this.shownPictures.length, this.box.width / this.tile);
		let { start: e, end: t } = this.preview ?? this, n = this.end - this.start, u = (e) => n > 0 ? (e - this.start) / n : 0;
		return d(this.pictures.length, this.box.width / this.tile, u(e), n > 0 ? u(t) : 1);
	}
	shape() {
		return `${this.tile} ${this.runs().map(({ index: e, times: t }) => `${e}x${t}`).join()}`;
	}
	first;
	async readRatio() {
		let [e] = this.shownPictures, t = new Image();
		t.src = e;
		try {
			await t.decode();
		} catch {
			return;
		}
		this.shownPictures[0] === e && t.naturalHeight && (this.ratio = t.naturalWidth / t.naturalHeight, this.requestUpdate());
	}
	updated(e) {
		this.watch();
		let [t] = this.shownPictures;
		t !== this.first && (this.first = t, t && this.readRatio());
		let { start: n, end: u } = this.span, { group: o, basis: a } = this.state, i = o ?? this, c = this.preview?.unit ?? 0, l = u - n || 1, r = (e) => Math.round(e * c), d = this.preview && !this.preview.inRow;
		s(this, {
			"--_bk-sequence-clip-from": f(n / a),
			"--_bk-sequence-clip-to": f(u / a),
			"--_bk-sequence-clip-old-x": c ? `${r(i.start) - r(n)}px` : "",
			"--_bk-sequence-clip-old-w": c ? `${r(i.end) - r(i.start)}px` : "",
			"--_bk-sequence-clip-down": this.preview?.down ? `${this.preview.down}px` : "",
			"--_bk-sequence-clip-below": this.preview?.below ? `${this.preview.below}px` : "",
			...Object.fromEntries([
				"gap-before",
				"gap-after",
				"keep-before",
				"keep-after"
			].map((e) => {
				let t = this.state[e.replace(/-./, (e) => e[1].toUpperCase())];
				return [`--_bk-sequence-clip-${e}`, t === void 0 ? "" : f(t / l)];
			})),
			"--_bk-sequence-clip-z": d ? "3" : this.state.selected ? "2" : "",
			"--_bk-sequence-clip-shadow": d ? "var(--bk-layer-overlay-shadow)" : "",
			"--_bk-sequence-clip-fade-in": f(this.fadeIn / l),
			"--_bk-sequence-clip-fade-out": f(this.fadeOut / l)
		}), e.size && this.closest("bk-sequence")?.itemChanged?.();
	}
	row() {
		let n = this.shownPictures;
		if (!n.length) return t;
		let u = this.box.width < this.tile;
		return e`<div class="pictures" part="pictures" aria-hidden="true">${this.runs().map(({ index: t, times: o }) => e`<span class="run ${u ? "cut" : ""}" style=${l({
			inlineSize: u ? "100%" : `${o * this.tile}px`,
			backgroundImage: ((e) => `url("${e.replace(/["\\\n\r\f]/g, (e) => `\\${e.charCodeAt(0).toString(16)} `)}")`)(n[t]),
			backgroundSize: `${this.tile}px 100%`
		})}></span>`)}</div>`;
	}
	render() {
		let { locked: n, muted: u, times: o, selected: a, tabbable: s, ripple: i, hint: c, group: l, partly: r } = this.state, d = l ? this.state.groupLabel ?? "" : this.label;
		return e`<div class="clip ${u ? "muted" : ""} ${n ? "locked" : ""} ${n || i || this.fixed ? "" : "movable"} ${a ? "selected" : ""} ${this.slots.has("") && !l ? "filled" : ""} ${this.shownPictures.length ? "pictured" : ""} ${this.slim ? "slim" : ""} ${l ? "group" : ""} ${r ? "partly" : ""}" part="base" role="gridcell" tabindex=${s ? "0" : "-1"} aria-selected=${a ? "true" : "false"} data-bk-leaves-space title=${d || t}
        aria-label=${[d, o].filter(Boolean).join(", ") || t} aria-description=${c || t} aria-readonly=${n || this.fixed ? "true" : t}>
      ${this.row()}${l ? e`<span class="count" part="count" aria-hidden="true">${l.clips.length}</span>` : t}${this.fadeIn > 0 && !l ? e`<span class="fade in"></span>` : t}${this.fadeOut > 0 && !l ? e`<span class="fade out"></span>` : t}
      <span class="bar"><slot name="start"></slot><span class="label" part="label">${d}</span><slot name="end"></slot></span>
      <div class="content" part="content" aria-hidden="true" ?hidden=${!this.slots.has("") || !!l}><slot></slot></div>
    </div>${this.preview && !this.preview.inRow ? e`<span class="origin" part="origin"></span>` : t}${n || this.fixed || l ? t : (i ? ["end"] : ["start", "end"]).map((t) => e`<span class="edge ${t} ${a ? "selected" : ""}" part="edge" data-edge=${t} aria-hidden="true"></span>`)}`;
	}
};
a("bk-sequence-clip", p);
export { p as t };
