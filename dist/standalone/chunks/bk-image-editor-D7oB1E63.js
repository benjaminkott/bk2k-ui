import "./look-DOEVNJBy.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./clipboard-B5C9ex8o.js";
import "./slider-DWacHFyr.js";
import "./../bk-input-number.js";
import "./first-focus-BWNeTXOY.js";
import "./command-DsBfHD9-.js";
import "./sheet-BF8USMGT.js";
import "./popover-base-NEKgsKZ9.js";
import "./../bk-menu-label.js";
import "./typeahead-CTUSPo-a.js";
import "./../bk-menu-divider.js";
import "./../bk-menu-list.js";
import "./hue-BPCeYutM.js";
import "./../bk-status-dot.js";
import "./../bk-avatar.js";
import "./../bk-skeleton.js";
import "./match-DCJuSjhR.js";
import "./options-DTquWO5D.js";
import "./choice-item-DkA_oEfE.js";
import "./counter-BU-ZT6ie.js";
import "./dictation-c57_xa4c.js";
import "./grid-step-BLtfN_eZ.js";
import "./results-keys-BBXDbyPc.js";
import "./bk-input-text-oApvycrx.js";
import { $ as e, B as t, K as n, Y as r, _ as i, c as a, ct as y, it as s, t as v, tt as S, z } from "./base-DaKMC_vQ.js";
import { o, ot as b, t as E } from "./common-B4VP6NqQ.js";
import { _ } from "./state-C5jUTwtS.js";
import { n as h, t as g } from "./crop-frame-rdEv9wqu.js";
import { a as C, c, d, f, i as x, l, m, n as w, o as T, p, r as D, s as O, t as k, u } from "./image-edits-CND1HMTh.js";
import { t as j } from "./image-levels-DwoaLPbo.js";
import "../bk-chip.js";
import "../bk-chip-group.js";
import { d as M, u as N } from "./parts-BT-EPJbj.js";
import "../bk-input-slider.js";
import "./bk-menu-Csz9cdJ1.js";
import "../bk-menu-item.js";
import "../bk-segmented.js";
import "../bk-segmented-item.js";
import "../bk-zoom.js";
import "./center-focus-jZTcVhcp.js";
import "./icons-shared-BTLH2kHh.js";
import "./crop-BmoY-SdD.js";
import "./crop-rotate-CWzE0hKD.js";
import "./flip-DnSo-r_N.js";
import "./help-Cj4fJ9OM.js";
import "./photo-library-CPE19VDu.js";
import "./redo-C23GcO_O.js";
import "./straighten-DOHxs15M.js";
import "./tune-DUlFmZOA.js";
// dist/internal/late/bk-image-editor.js
var P = {
	"bk-image-compare": () => import("../bk-image-compare.js"),
	"bk-chart-levels": () => import("../bk-chart-levels.js")
};
// dist/i18n/parts/en/components/bk-image-editor.js
a("en", "components/bk-image-editor", {
	cropFrame: "Crop area",
	cropHelpFree: "The arrow keys move the crop. Shift and the arrow keys change its width or height. Plus and minus zoom the picture behind the crop. Zero selects the whole picture.",
	editorAdjust: "Adjust",
	editorAfter: "After",
	editorAuto: "Follows the focus",
	editorBefore: "Before",
	editorBrightness: "Brightness",
	editorColour: "Colour",
	editorCompare: "Compare",
	editorCompareEdited: "Edited",
	editorCompareSide: "Side by side",
	editorCompareSlider: "Divider",
	editorContrast: "Contrast",
	editorCrop: "Crop",
	editorEffects: "Effects",
	editorFilters: "Filters",
	editorFlipX: "Flip horizontally",
	editorFlipY: "Flip vertically",
	editorFocus: "Focus",
	editorFocusHelp: "The arrow keys move the focus. Shift and the arrow keys move it further. A click in the picture sets the focus there.",
	editorFocusHint: "Put the point on the part of the picture that every crop shows.",
	editorFocusX: "From the left",
	editorFocusY: "From the top",
	editorFollowFocus: "Follow the focus",
	editorFormat: "Format",
	editorFormatFree: "Free",
	editorFormatOriginal: "Original",
	editorFormatSquare: "Square",
	editorHighlights: "Highlights",
	editorLight: "Light",
	editorRedo: "Redo",
	editorReset: "Reset",
	editorResetAdjust: "Reset the adjustments",
	editorResetCrop: "Reset the crop",
	editorResetFilters: "Remove the filter",
	editorResetFocus: "Reset the focus",
	editorRotateLeft: "Rotate left",
	editorRotateRight: "Rotate right",
	editorSaturation: "Saturation",
	editorShadows: "Shadows",
	editorSize: "{width} × {height}",
	editorStraighten: "Straighten",
	editorStrength: "Strength",
	editorSwapRatio: "Swap width and height",
	editorTarget: "Crop for",
	editorTargetPicture: "Main",
	editorTool: "Tool",
	editorTurn: "Rotate and flip",
	editorUndo: "Undo",
	editorVignette: "Vignette",
	editorWarmth: "Warmth",
	imageEditor: "Image editor",
	imageError: "Cannot load the image.",
	loading: "Loading…",
	tabs: "Tabs",
	zoom: "Zoom",
	zoomFit: "Fit to view"
});
// dist/components/bk-image-editor.js
var F = {
	brightness: "editorBrightness",
	contrast: "editorContrast",
	highlights: "editorHighlights",
	shadows: "editorShadows",
	saturation: "editorSaturation",
	warmth: "editorWarmth",
	vignette: "editorVignette"
}, I = {
	crop: "editorCrop",
	filters: "editorFilters",
	adjust: "editorAdjust",
	focus: "editorFocus"
}, L = {
	crop: "editorResetCrop",
	filters: "editorResetFilters",
	adjust: "editorResetAdjust",
	focus: "editorResetFocus"
}, R = {
	crop: "crop",
	filters: "photo-library",
	adjust: "tune",
	focus: "center-focus"
}, A = [
	"crop",
	"filters",
	"adjust",
	"focus"
], B = 1280, V = 4, H = 1, U = {
	style: "unit",
	unit: "degree",
	unitDisplay: "narrow",
	maximumFractionDigits: 1
}, W = {
	style: "unit",
	unit: "percent",
	maximumFractionDigits: 0
}, G = (e) => Math.min(1, Math.max(0, e));
function K(e) {
	let [t, n] = e.split("/");
	return n ? `${n}/${t}` : e === "1" || !Number(e) ? e : `1/${e}`;
}
function q(e, t) {
	return t === "crop" ? !!(e.rotate || e.flipX || e.flipY || e.angle || e.ratio || e.crop || Object.values(e.viewports ?? {}).some(Boolean)) : t === "focus" ? !!e.focus : t === "filters" ? !f(k(e)) && !!p(k(e)) : !f(k(e));
}
var J = new N(P, "bk-image-compare"), Y = new N(P, "bk-chart-levels"), X = class extends r {
	static properties = {
		src: {},
		crossorigin: {},
		formats: {},
		viewports: {},
		tools: {},
		label: {},
		edits: { attribute: !1 },
		levels: { type: Boolean },
		tool: {
			reflect: !0,
			useDefault: !0
		},
		target: { state: !0 },
		holding: { state: !0 },
		comparing: { state: !0 },
		compareUrls: { state: !0 },
		compareMode: { state: !0 },
		active: { state: !0 },
		straightening: { state: !0 },
		spin: { state: !0 },
		gliding: { state: !0 },
		thumbs: { state: !0 },
		targetThumbs: { state: !0 },
		history: { state: !0 },
		at: { state: !0 },
		status: { state: !0 },
		compact: { state: !0 }
	};
	loader = new b(this);
	roomForNames = 0;
	headerSize = e(() => this.fitHeader());
	actionsSize = e(() => {
		this.compact = !1, requestAnimationFrame(() => this.fitHeader());
	});
	i18n = new v(this);
	internals = this.attachInternals();
	frame = new g(this, {
		maxZoom: V,
		changed: (e) => {
			e === "change" ? this.commitCrop() : this.queuePaint();
		}
	});
	sizes = e(([e]) => {
		this.frame.box = {
			w: e.contentRect.width,
			h: e.contentRect.height
		}, this.requestUpdate();
	});
	original;
	baseCanvas;
	baseData;
	scale = 1;
	drawn;
	paintFrame = 0;
	wheelTimer = 0;
	glideTimer = 0;
	pointers = /* @__PURE__ */ new Map();
	pinch;
	focusDrag;
	cropView;
	constructor() {
		super(), this.formats = "free original 1 4/3 16/9", this.viewports = "", this.tools = A.join(" "), this.levels = !1, this.edits = { ...x }, this.tool = "crop", this.target = "", this.holding = !1, this.comparing = !1, this.compareMode = "edited", this.active = "brightness", this.straightening = !1, this.spin = 0, this.gliding = !1, this.thumbs = [], this.targetThumbs = {}, this.history = [{ ...x }], this.at = 0, this.status = "ready", this.compact = !1, this.internals.role = "group", this.addEventListener("keydown", this.onKeydown);
	}
	static styles = [
		i,
		z,
		h,
		y`
    :host {
      display: block; min-width: 0; container-type: inline-size; block-size: var(--bk-image-editor-height, calc(14 * var(--bk-control-lg)));
      --_bk-image-editor-pad: var(--bk-image-editor-padding, var(--bk-space-2));
      --_bk-image-editor-panel-pad: var(--bk-image-editor-panel-padding, var(--bk-space-4));
      --_bk-image-editor-gap: var(--bk-image-editor-gap, var(--bk-space-3));
      --_bk-image-editor-bar: var(--bk-image-editor-bar-bg, var(--bk-media-control-bg));
      --_bk-image-editor-line: var(--bk-border-width) solid var(--bk-image-editor-divider, var(--bk-line));
      --_bk-image-editor-fg: var(--bk-image-editor-fg, var(--bk-on-media));
      --_bk-image-editor-muted: var(--bk-image-editor-muted, var(--bk-on-media-muted));
      --_bk-image-editor-accent: var(--bk-image-editor-accent, var(--bk-accent-solid));
      --_bk-image-editor-tile: var(--bk-image-editor-tile-bg, color-mix(in oklch, var(--bk-on-media) 8%, transparent));
      --_bk-crop-frame-mask: var(--bk-image-editor-mask);
    }
    .editor {
      color-scheme: var(--bk-image-editor-color-scheme, dark);
      block-size: 100%; display: grid; grid-template-rows: auto minmax(0, 1fr) auto; grid-template-columns: minmax(0, 1fr); overflow: hidden;
      background: var(--bk-image-editor-bg, var(--bk-media-backdrop)); color: var(--_bk-image-editor-fg);
      border-radius: var(--bk-image-editor-radius, var(--bk-radius-container, var(--bk-radius-lg)));
    }

    /* The top bar: undo and redo at the start, the tools in the middle, reset and the actions at the end. */
    .header {
      /* The sides keep their content: the tools stand in the middle as long as the room allows, and never cover a side. */
      display: grid; grid-template-columns: minmax(max-content, 1fr) max-content minmax(max-content, 1fr); align-items: center; gap: var(--_bk-image-editor-gap);
      padding: var(--_bk-image-editor-pad); background: var(--_bk-image-editor-bar); border-block-end: var(--_bk-image-editor-line);
    }
    .start, .end, .group { display: flex; align-items: center; gap: var(--bk-space-1); }
    .end { justify-content: flex-end; }
    /* A dot after the name of a tool with edits. */
    .dot {
      inline-size: var(--bk-space-1-5); block-size: var(--bk-space-1-5); border-radius: var(--bk-radius-full);
      background: var(--_bk-image-editor-accent);
    }
    /* The bar of the tools at the bottom: only on a narrow surface. */
    .tabbar { display: none; padding: var(--_bk-image-editor-pad); background: var(--_bk-image-editor-bar); border-block-start: var(--_bk-image-editor-line); }

    /* The picture with its bar, and the panel of the tool beside it (under it on a narrow surface). */
    .main { display: grid; grid-template-columns: minmax(0, 1fr) var(--bk-image-editor-panel-width, calc(6 * var(--bk-control-lg))); min-block-size: 0; }
    .viewport { display: grid; grid-template-rows: minmax(0, 1fr); min-block-size: 0; min-inline-size: 0; }
    /* The picture keeps a usable height also where a container squeezes the editor, for example a flex column. */
    .stage { position: relative; overflow: hidden; touch-action: none; user-select: none; -webkit-user-select: none; outline: none; min-block-size: calc(4 * var(--bk-control-lg)); }
    .stage:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .crop .stage { cursor: crosshair; }
    .focus .stage { cursor: pointer; }
    /* A quarter turn animates: the picture and the frame turn into their new place. */
    .turn { position: absolute; inset: 0; transition: rotate var(--bk-duration) var(--bk-ease); }
    .turn.jump { transition: none; }
    /* Side by side the two pictures take the stage: the picture under them does not show through. */
    .turn.covered { visibility: hidden; }
    .turn.spinning .crop-frame, .turn.spinning .crop-grips { opacity: 0; }
    .picture { position: absolute; left: 0; top: 0; max-width: none; transform-origin: 0 0; pointer-events: none; }
    /* In a new tool the picture glides from its old place to the new one. */
    .gliding :is(.picture, .crop-frame, .crop-grips) {
      transition: transform var(--bk-duration) var(--bk-ease), left var(--bk-duration) var(--bk-ease), top var(--bk-duration) var(--bk-ease),
        width var(--bk-duration) var(--bk-ease), height var(--bk-duration) var(--bk-ease);
    }
    /* Outside the crop tool only the crop shows: the mask takes the colour of the surface. */
    .filters, .adjust { --_bk-crop-frame-mask: var(--bk-image-editor-bg, var(--bk-media-backdrop)); }
    :is(.filters, .adjust) .crop-frame { border-color: transparent; pointer-events: none; }

    /* Around the whole picture the surface darkens as around a crop, so the stage keeps one colour in every tool. */
    .backdrop { position: absolute; pointer-events: none; box-shadow: 0 0 0 100vmax var(--bk-image-editor-bg, var(--bk-media-backdrop)); }
    /* The picture loads or cannot load: a spinner or a message in the middle of the stage. */
    .status {
      position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: var(--bk-space-2); margin: 0;
      padding: var(--bk-space-4); color: var(--_bk-image-editor-muted); font-size: var(--bk-type-body); text-align: center; pointer-events: none;
    }
    /* The focus: a ring with a dot in its centre, and the outlines of the viewports around it. */
    .focus-point {
      position: absolute; inline-size: calc(2 * var(--bk-target-min)); block-size: calc(2 * var(--bk-target-min));
      margin: calc(-1 * var(--bk-target-min)) 0 0 calc(-1 * var(--bk-target-min)); border-radius: var(--bk-radius-full); pointer-events: none;
      background: radial-gradient(circle closest-side, var(--bk-on-media) calc(var(--bk-space-1) - 0.5px), transparent var(--bk-space-1),
        transparent calc(100% - 3 * var(--bk-border-width) - 0.5px), var(--bk-on-media) calc(100% - 3 * var(--bk-border-width)), var(--bk-on-media) calc(100% - 0.5px), transparent 100%);
      filter: drop-shadow(0 0 var(--bk-border-width) var(--bk-media-backdrop)) drop-shadow(0 0 var(--bk-space-1) var(--bk-media-backdrop));
    }
    .outline {
      position: absolute; pointer-events: none; border: var(--bk-border-width) dashed var(--bk-on-media);
      box-shadow: 0 0 0 var(--bk-border-width) color-mix(in oklch, var(--bk-media-backdrop) 60%, transparent);
    }
    .outline-name {
      position: absolute; margin: var(--bk-space-1) 0 0 var(--bk-space-1); padding: 0 var(--bk-space-1-5); pointer-events: none;
      border-radius: var(--bk-radius-sm); background: var(--bk-media-backdrop); color: var(--bk-on-media); font-size: var(--bk-type-small);
      line-height: var(--bk-line-height-body);
    }

    /* The size stands beside the picture, in the corner of the stage. It has a ground of its own where a narrow stage leaves no room. */
    .readout {
      position: absolute; inset-block-end: var(--bk-space-1); inset-inline-start: var(--bk-space-1); padding: 0 var(--bk-space-1-5); pointer-events: none;
      border-radius: var(--bk-radius-sm); background: color-mix(in oklch, var(--bk-media-backdrop) 70%, transparent);
      color: var(--_bk-image-editor-muted); font-size: var(--bk-type-small); line-height: var(--bk-line-height-body); font-variant-numeric: tabular-nums; white-space: nowrap;
    }
    .zoom { --bk-zoom-value-color: var(--_bk-image-editor-muted); }
    /* With a divider the comparison lies exactly on the crop; side by side it fills the stage. */
    .compare { position: absolute; --bk-image-compare-radius: 0px; --bk-image-compare-bg: transparent; }
    .compare.side {
      inset: 0; display: grid; place-items: center; padding: var(--_bk-image-editor-pad); background: var(--bk-image-editor-bg, var(--bk-media-backdrop));
      --bk-image-compare-radius: var(--bk-radius-sm);
    }

    /* The panel of the tool. */
    .panel {
      display: flex; flex-direction: column; gap: var(--bk-space-4); min-block-size: 0; overflow-y: auto; scrollbar-width: thin;
      padding: var(--_bk-image-editor-panel-pad); background: var(--_bk-image-editor-bar); border-inline-start: var(--_bk-image-editor-line);
      /* On the dark surface the track of a slider is a light veil, not the soft accent of a page. */
      --bk-input-slider-track: var(--bk-image-editor-track, color-mix(in oklch, var(--bk-on-media) 22%, transparent));
    }
    /* The height of the chart is there before its code: the sliders do not move. */
    .levels { --bk-chart-levels-height: calc(2 * var(--bk-space-12)); flex: none; min-block-size: calc(var(--bk-chart-levels-height) + var(--bk-space-1) + var(--bk-line-height-body)); }
    .panel-head { display: flex; align-items: center; justify-content: space-between; gap: var(--bk-space-2); margin-block: calc(-1 * var(--bk-space-1-5)); }
    .title { margin: 0; font-size: var(--bk-type-body); font-weight: var(--bk-weight-semibold); line-height: var(--bk-line-height-body); }
    .section { display: grid; align-content: start; gap: var(--bk-space-2); min-inline-size: 0; }
    .heading-row { display: flex; align-items: center; justify-content: space-between; gap: var(--bk-space-2); min-block-size: var(--bk-control-sm); margin-block: calc((var(--bk-line-height-body) - var(--bk-control-sm)) / 2); }
    .heading {
      margin: 0; font-size: var(--bk-type-small); font-weight: var(--bk-weight-semibold); color: var(--_bk-image-editor-muted);
      text-transform: uppercase; letter-spacing: var(--bk-tracking-label); line-height: var(--bk-line-height-body);
    }
    .hint { margin: 0; color: var(--_bk-image-editor-muted); font-size: var(--bk-type-small); line-height: var(--bk-line-height-body); }
    /* A slider with a changed value shows it bright; at 0 it stays quiet. */
    .panel bk-input-slider::part(value) { color: var(--_bk-image-editor-muted); }
    .panel bk-input-slider.changed::part(value) { color: var(--_bk-image-editor-fg); }
    /* A comparison is on: its button shows it. */
    .compare-menu.on > bk-button { --bk-button-fg: var(--_bk-image-editor-accent); }
    /* Beside the picture an adjustment is one row: the name, the slider, the value. */
    .adjustment {
      display: grid; grid-template-columns: var(--bk-image-editor-label-width, calc(2 * var(--bk-control-lg))) minmax(0, 1fr); align-items: center; gap: var(--bk-space-2);
      min-block-size: var(--bk-control-sm); font-size: var(--bk-type-small); line-height: var(--bk-line-height-body); color: var(--_bk-image-editor-muted);
    }
    .adjustment > span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .adjustment.changed { color: var(--_bk-image-editor-fg); }
    .adjust-panel .section { gap: var(--bk-space-1); }
    .straighten { --bk-input-slider-value-min-width: 6ch; }

    /* Tiles: the formats, the crops and the filters. A tile shows a picture or a shape and a name under it. */
    .tiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(calc(1.5 * var(--bk-control-lg)), 1fr)); gap: var(--bk-space-2); }
    .tile {
      display: grid; justify-items: center; align-content: start; gap: var(--bk-space-1); min-inline-size: 0; margin: 0;
      padding: var(--bk-space-2) var(--bk-space-1); border: calc(2 * var(--bk-border-width)) solid transparent; border-radius: var(--bk-radius-md);
      background: var(--_bk-image-editor-tile); color: var(--_bk-image-editor-muted); font: inherit; font-size: var(--bk-type-small);
      line-height: var(--bk-line-height-body); cursor: pointer; outline: none; text-align: center;
    }
    .tile > span { max-inline-size: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .tile .sub { font-size: var(--bk-type-caption, var(--bk-type-small)); color: var(--_bk-image-editor-muted); }
    @media (hover: hover) { .tile:hover { color: var(--_bk-image-editor-fg); background: color-mix(in oklch, var(--bk-on-media) 14%, transparent); } }
    .tile:active { background: color-mix(in oklch, var(--bk-on-media) 18%, transparent); }
    .tile[aria-checked="true"] { color: var(--_bk-image-editor-fg); border-color: var(--_bk-image-editor-accent); }
    .tile:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    /* The shape of a format: a box of its ratio in a square of an icon; free is dashed, original is filled. */
    .shape { display: grid; place-items: center; inline-size: var(--bk-icon-md); block-size: var(--bk-icon-md); }
    .shape i { display: block; max-inline-size: 100%; max-block-size: 100%; border: calc(2 * var(--bk-border-width)) solid currentColor; border-radius: var(--bk-radius-xs, 2px); }
    .shape.free i { inline-size: 100%; block-size: 100%; border-style: dashed; }
    .shape.original i { background: currentColor; }
    /* In the menu of a narrow surface the shape stands at the end of each format. */
    .menu-shape { display: flex; color: var(--bk-text-muted); }
    /* The preview of a crop: a box of the height of a control, as wide as its ratio. */
    .preview { display: block; inline-size: 100%; aspect-ratio: 1; object-fit: contain; }
    span.preview { border-radius: var(--bk-radius-sm); background: var(--_bk-image-editor-tile); }
    .sub { display: inline-flex; align-items: center; gap: var(--bk-space-1); }
    /* The crops stand in one row: a small preview of each, its name and its ratio. */
    .target-tiles { grid-template-columns: repeat(auto-fit, minmax(calc(1.125 * var(--bk-control-lg)), 1fr)); gap: var(--bk-space-1-5); }
    .target-tiles .tile { padding: var(--bk-space-1-5) var(--bk-space-1); gap: 0; }
    .target-tiles .preview { margin-block-end: var(--bk-space-1); }
    .filter-tiles { grid-template-columns: repeat(auto-fill, minmax(calc(1.5 * var(--bk-control-lg)), 1fr)); }
    .filter-tiles .tile { padding: var(--bk-space-1); }
    /* Beside the picture the strength stands above the filters, so it stays in view while they scroll. */
    @container (width > 42rem) { .strength-section { order: -1; } .panel-head { order: -2; } .levels { order: -3; } }
    .thumb { display: block; inline-size: 100%; aspect-ratio: 1; border-radius: var(--bk-radius-sm); object-fit: cover; background: var(--_bk-image-editor-bar); }

    /* The controls that only a narrow surface shows: a menu of formats, a choice of the crop, a row of filters, a row of names. */
    .row { display: flex; align-items: center; justify-content: space-between; gap: var(--bk-space-2); min-inline-size: 0; }
    .picker { overflow-x: auto; scrollbar-width: none; margin-inline: calc(-1 * var(--_bk-image-editor-panel-pad)); padding-inline: var(--_bk-image-editor-panel-pad); }
    .picker bk-chip-group::part(base) { flex-wrap: nowrap; }
    .format { --bk-button-padding-md: calc((var(--bk-control-md) - var(--bk-icon-md)) / 2); }
    .filters-row {
      display: flex; gap: var(--bk-space-2); overflow-x: auto; scrollbar-width: none;
      margin: calc(-1 * var(--bk-space-1)) calc(-1 * var(--_bk-image-editor-panel-pad)); padding: var(--bk-space-1) var(--_bk-image-editor-panel-pad);
    }
    .filters-row .tile { flex: none; inline-size: var(--bk-image-editor-filter-size, calc(1.5 * var(--bk-control-lg))); padding: 0; background: none; border: 0; }
    .filters-row .thumb { border: calc(2 * var(--bk-border-width)) solid transparent; }
    .filters-row .tile[aria-checked="true"] .thumb { border-color: var(--_bk-image-editor-accent); }
    .filters-row .tile:focus-visible { outline: none; }
    .filters-row .tile:focus-visible .thumb { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    @media (hover: hover) { .filters-row .tile:hover { background: none; } }
    /* One flip icon for both axes: turned a quarter, it mirrors from top to bottom. */
    .flip-y { rotate: 90deg; }

    /* A narrow surface: the panel under the picture, the tools at the bottom, one compact panel for each tool. */
    @container (max-width: 42rem) {
      .header .tools-choice { display: none; }
      .header { grid-template-columns: max-content minmax(max-content, 1fr); }
      .tabbar { display: block; }
      .main { grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1fr) auto; }
      .panel {
        border-inline-start: 0; border-block-start: var(--_bk-image-editor-line); overflow: visible; gap: var(--bk-space-3);
        padding: var(--bk-space-3) var(--_bk-image-editor-panel-pad);
        /* Every tool takes the same height: the picture keeps its size when the tool changes. */
        min-block-size: calc(var(--bk-image-editor-filter-size, calc(1.5 * var(--bk-control-lg))) + var(--bk-line-height-body) + var(--bk-space-1)
          + var(--bk-control-sm) + 3 * var(--bk-space-3));
        justify-content: center;
      }
      .wide-only, .heading, .panel-head { display: none; }
      .section { gap: var(--bk-space-3); }
      .section:empty { display: none; }
      /* The crop: the format and the turns in one row, the straightening under it. */
      .crop-panel .turns-section, .crop-panel .straighten-section, .crop-panel .format-section { display: contents; }
      .crop-panel { display: grid; grid-template-columns: auto minmax(0, 1fr); align-content: center; }
      .crop-panel .targets-section { grid-column: 1 / -1; }
      .crop-panel .format-row { grid-column: 1; }
      .crop-panel .turns { grid-column: 2; justify-content: flex-end; }
      .crop-panel .straighten { grid-column: 1 / -1; }
      .crop-panel.no-format .turns { grid-column: 1 / -1; justify-content: space-between; }
      /* The focus: the two sliders side by side. */
      .focus-sliders { grid-template-columns: 1fr 1fr; column-gap: var(--bk-space-4); }
    }
    @container (width > 42rem) { .narrow-only { display: none; } }
    /* A top bar without room for the names: the tools show their icons; the names stay for assistive technology and in the tooltip. */
    .header.compact .tool-name { ${t} }
    /* The zoom keeps its two buttons. */
    .header.compact .zoom::part(value), .header.compact .zoom > bk-button { display: none; }
    @media (prefers-reduced-motion: reduce) { .turn, .gliding :is(.picture, .crop-frame, .crop-grips) { transition: none; } }
    @media (forced-colors: active) {
      .editor { border: var(--bk-border-width) solid CanvasText; }
      .tile[aria-checked="true"] { border-color: Highlight; }
      .focus-point { background: none; border: calc(3 * var(--bk-border-width)) solid CanvasText; }
    }
  `
	];
	disconnectedCallback() {
		super.disconnectedCallback(), this.sizes.disconnect(), this.headerSize.disconnect(), this.actionsSize.disconnect(), cancelAnimationFrame(this.paintFrame), clearTimeout(this.wheelTimer), clearTimeout(this.glideTimer), this.revokeCompare();
	}
	settling() {
		return M(this.levels && (this.tool === "filters" || this.tool === "adjust") && Y.start());
	}
	firstUpdated() {
		let e = this.renderRoot.querySelector(".stage");
		e && this.sizes.observe(e);
		let t = this.renderRoot.querySelector(".header");
		t && this.headerSize.observe(t);
	}
	willUpdate(e) {
		this.internals.ariaLabel = this.label || this.i18n.t("imageEditor"), e.has("src") && (this.original = void 0, this.drawn = void 0, this.baseData = void 0, this.frame.setImage(void 0)), (e.has("edits") || e.has("src")) && this.follow(e.has("src")), this.levels && (this.tool === "filters" || this.tool === "adjust") && Y.start(), e.has("status") && this.loader.set(this.status === "loading");
		let t = this.toolList;
		t.includes(this.tool) || (this.tool = t[0] ?? "crop"), this.target && !this.viewportList.some((e) => e.name === this.target) && (this.target = "");
	}
	updated(e) {
		e.has("src") ? this.load() : (e.has("edits") || e.has("tool") || e.has("target") || e.has("viewports")) && this.original && this.show(), (e.has("tool") || e.has("edits")) && this.tool === "filters" && this.makeThumbs(), (e.has("holding") || e.has("levels")) && this.queuePaint();
	}
	fitHeader() {
		let e = this.renderRoot.querySelector(".header");
		e && (this.compact ? e.clientWidth >= this.roomForNames && (this.compact = !1) : e.scrollWidth > e.clientWidth + 1 && (this.roomForNames = e.scrollWidth, this.compact = !0));
	}
	onActions = (e) => {
		this.actionsSize.disconnect();
		for (let t of e.target.assignedElements()) this.actionsSize.observe(t);
	};
	get toolList() {
		let e = this.tools.split(/\s+/).filter((e) => A.includes(e));
		return e.length ? e : A;
	}
	get viewportList() {
		return this.viewports.split(/\s+/).filter(Boolean).map((e) => {
			let t = e.lastIndexOf(":");
			return t > 0 ? {
				name: e.slice(0, t),
				ratio: e.slice(t + 1)
			} : {
				name: e,
				ratio: ""
			};
		});
	}
	get canvas() {
		return this.renderRoot.querySelector("canvas.picture");
	}
	get base() {
		return this.baseCanvas ??= document.createElement("canvas");
	}
	async load() {
		if (!this.src) {
			this.status = "ready";
			return;
		}
		this.status = "loading";
		let e = new Image();
		this.crossorigin && e.setAttribute("crossorigin", this.crossorigin), e.src = this.src;
		try {
			await e.decode();
		} catch {
			if (e.src !== new URL(this.src ?? "", document.baseURI).href) return;
			this.status = "error", this.dispatchEvent(new Event("error"));
			return;
		}
		e.src === new URL(this.src ?? "", document.baseURI).href && (this.status = "ready", this.original = e, this.show(), this.dispatchEvent(new Event("load")));
	}
	get fullSize() {
		let e = this.original;
		return e ? O(e.naturalWidth, e.naturalHeight, this.edits) : void 0;
	}
	formatOf(e = this.edits) {
		if (e.ratio) return e.ratio;
		let t = this.formats.split(/\s+/).filter(Boolean);
		return t.length && !t.includes("free") ? t[0] : "";
	}
	lockFor(e, t = this.edits) {
		let n = this.baseData && {
			w: this.baseData.width,
			h: this.baseData.height
		};
		return C(e ? this.viewportList.find((t) => t.name === e)?.ratio ?? "" : this.formatOf(t), n);
	}
	cropOf(e = "") {
		let t = this.fullSize;
		if (!t) return null;
		let n = this.edits, r = e ? n.viewports?.[e] : n.crop;
		if (r) return { ...r };
		let i = C(e ? this.viewportList.find((t) => t.name === e)?.ratio ?? "" : this.formatOf(n), t), a = w(t.w, t.h, i, e ? n.focus : null);
		return {
			x: Math.round(a.x),
			y: Math.round(a.y),
			width: Math.round(a.w),
			height: Math.round(a.h)
		};
	}
	focusOf(e = "") {
		let t = this.cropOf(e), n = this.fullSize, r = this.edits.focus ?? {
			x: .5,
			y: .5
		};
		return !t || !n ? { ...r } : {
			x: G((r.x * n.w - t.x) / t.width),
			y: G((r.y * n.h - t.y) / t.height)
		};
	}
	previewCrop(e) {
		let t = this.cropOf(e), n = this.scale;
		return t ? {
			x: t.x * n,
			y: t.y * n,
			w: t.width * n,
			h: t.height * n
		} : void 0;
	}
	get frameTarget() {
		return this.tool === "crop" ? this.target : "";
	}
	show() {
		let e = this.original;
		if (!e) return;
		let t = this.edits, n = this.frameTarget;
		if (this.frame.fit = void 0, !this.drawn || !((e, t) => e.rotate === t.rotate && e.flipX === t.flipX && e.flipY === t.flipY && e.angle === t.angle)(this.drawn, t)) {
			let r = O(e.naturalWidth, e.naturalHeight, t);
			this.scale = Math.min(1, B / Math.max(r.w, r.h)), D(this.base, e, e.naturalWidth, e.naturalHeight, t, this.scale), this.baseData = this.base.getContext("2d", { willReadFrequently: !0 }).getImageData(0, 0, this.base.width, this.base.height), this.drawn = { ...t }, this.frame.lock = this.lockFor(n), this.frame.setImage({
				w: this.base.width,
				h: this.base.height
			}), this.cropView = void 0;
		} else this.frame.lock !== this.lockFor(n) && this.frame.setLock(this.lockFor(n));
		if (!this.frame.dragging) {
			let e = this.previewCrop(n);
			!e || this.frame.sel && ((e, t) => Math.abs(e.x - t.x) < .5 && Math.abs(e.y - t.y) < .5 && Math.abs(e.w - t.w) < .5 && Math.abs(e.h - t.h) < .5)(e, this.frame.sel) || (this.tool === "crop" ? this.frame.setRect(e) : this.frame.sel = this.frame.clamp(e));
		}
		this.tool === "filters" || this.tool === "adjust" ? this.frame.fit = this.frame.sel : this.tool === "focus" && (this.frame.fit = {
			x: 0,
			y: 0,
			w: this.base.width,
			h: this.base.height
		}), this.queuePaint(), this.tool === "filters" && this.makeThumbs();
	}
	queuePaint() {
		this.paintFrame ||= requestAnimationFrame(() => {
			this.paintFrame = 0, this.paint();
		});
	}
	paint() {
		let e = this.canvas, t = this.baseData;
		if (!e || !t) return;
		(e.width !== t.width || e.height !== t.height) && (e.width = t.width, e.height = t.height);
		let n = new ImageData(new Uint8ClampedArray(t.data), t.width, t.height), r = this.previewCrop("");
		this.holding || c(n, k(this.edits), r), e.getContext("2d").putImageData(n, 0, 0), this.count(n, r), this.comparing && this.refreshCompare(), this.viewportList.length && (this.tool === "crop" || this.tool === "focus") && this.makeTargetThumbs();
	}
	counted;
	count(e, t) {
		if (!this.levels || this.tool !== "filters" && this.tool !== "adjust") return;
		let { x: n, y: r, w: i, h: a } = t ?? {
			x: 0,
			y: 0,
			w: e.width,
			h: e.height
		}, y = new Uint32Array(e.data.buffer), s = [];
		for (let t = Math.round(r); t < Math.round(r + a); t += 3) for (let r = t * e.width + Math.round(n), a = r + Math.round(i); r < a; r += 3) s.push(y[r]);
		this.counted = j({ data: new Uint8ClampedArray(new Uint32Array(s).buffer) });
		let v = this.renderRoot.querySelector("bk-chart-levels");
		v && (v.levels = this.counted);
	}
	levelsChart() {
		return this.levels ? s`<bk-chart-levels class="levels wide-only" part="levels" .levels=${this.counted}></bk-chart-levels>` : S;
	}
	known;
	follow(e) {
		let t = this.known && o(this.edits, this.known);
		this.known = this.edits, e || !t && this.history.length === 1 ? (this.history = [this.edits], this.at = 0) : t || (this.history = [...this.history.slice(0, this.at + 1), this.edits], this.at = this.history.length - 1);
	}
	put(e) {
		this.known = this.edits = e;
	}
	commit(e) {
		this.history = [...this.history.slice(0, this.at + 1), e], this.at = this.history.length - 1, this.put(e), _(this, "change", { ...e });
	}
	commitCrop() {
		let e = this.frame.rect, t = this.scale;
		if (!e || this.tool !== "crop") return;
		let n = {
			x: Math.round(e.x / t),
			y: Math.round(e.y / t),
			width: Math.round(e.width / t),
			height: Math.round(e.height / t)
		}, r = this.edits;
		this.target ? this.commit({
			...r,
			viewports: {
				...r.viewports,
				[this.target]: n
			}
		}) : this.commit({
			...r,
			crop: n
		});
	}
	get modified() {
		return JSON.stringify(this.edits) !== JSON.stringify(this.history[0]);
	}
	undo() {
		this.at <= 0 || (this.at--, this.put({ ...this.history[this.at] }), _(this, "change", { ...this.edits }));
	}
	redo() {
		this.at >= this.history.length - 1 || (this.at++, this.put({ ...this.history[this.at] }), _(this, "change", { ...this.edits }));
	}
	reset() {
		this.commit({ ...x });
	}
	resetTool(e) {
		let t = this.edits;
		if (e === "crop") {
			let e = t.rotate || t.flipX || t.flipY;
			this.commit({
				...t,
				rotate: 0,
				flipX: !1,
				flipY: !1,
				angle: 0,
				ratio: "",
				crop: null,
				viewports: {},
				focus: e ? null : t.focus
			});
		} else e === "focus" ? this.commit({
			...t,
			focus: null
		}) : this.commit({
			...t,
			...m
		});
	}
	async toBlob(e = {}) {
		let t = this.original;
		if (!t) return null;
		let n = T(t, {
			...this.edits,
			crop: this.cropOf(e.viewport)
		}, { width: e.width });
		return new Promise((t) => n.toBlob(t, e.type ?? "image/png", e.quality));
	}
	setTool(e) {
		e !== this.tool && (this.tool === "crop" ? this.cropView = { ...this.frame.view } : e === "crop" && this.cropView && (this.frame.view = this.cropView), this.tool = e, this.comparing && e !== "filters" && e !== "adjust" && this.setView("edited"), this.glide());
	}
	glide() {
		this.gliding = !0, clearTimeout(this.glideTimer), this.glideTimer = window.setTimeout(() => this.gliding = !1, 400);
	}
	setTarget(e) {
		e !== this.target && (this.target = e, this.glide());
	}
	turn(e) {
		let t = this.edits, n = t.focus;
		this.spin = -e, this.commit({
			...t,
			rotate: ((t.rotate + e) % 360 + 360) % 360,
			crop: null,
			viewports: {},
			focus: n && (e > 0 ? {
				x: 1 - n.y,
				y: n.x
			} : {
				x: n.y,
				y: 1 - n.x
			})
		}), requestAnimationFrame(() => requestAnimationFrame(() => {
			this.spin = 0;
		}));
	}
	flip(e) {
		let t = this.edits, n = t.focus, r = t.rotate % 180 ? e === "x" ? "y" : "x" : e, i = n && (e === "x" ? {
			x: 1 - n.x,
			y: n.y
		} : {
			x: n.x,
			y: 1 - n.y
		});
		this.commit(r === "x" ? {
			...t,
			flipX: !t.flipX,
			crop: null,
			viewports: {},
			focus: i
		} : {
			...t,
			flipY: !t.flipY,
			crop: null,
			viewports: {},
			focus: i
		});
	}
	setFormat(e) {
		this.glide(), this.commit({
			...this.edits,
			ratio: e === "free" ? "" : e,
			crop: null
		});
	}
	onZoom(e) {
		e.stopPropagation(), this.frame.zoomTo(e.target.value), e.type === "change" && this.commitCrop();
	}
	zoomBy(e, t = !0) {
		this.frame.zoomTo(this.frame.view.z * e), t && this.commitCrop();
	}
	setAngle(e, t) {
		let n = Math.round(Math.min(45, Math.max(-45, e)) * 10) / 10;
		Math.abs(n) < H && (n = 0);
		let r = {
			...this.edits,
			angle: n,
			crop: null,
			viewports: {}
		};
		t ? this.commit(r) : this.put(r);
	}
	onStraighten(e) {
		e.stopPropagation();
		let t = e.target.value;
		this.straightening = e.type === "input", this.setAngle(t, e.type === "change");
	}
	onSlider(e, t) {
		t.stopPropagation();
		let n = t.target.value;
		t.type === "change" ? this.commit({
			...this.edits,
			[e]: n
		}) : this.put({
			...this.edits,
			[e]: n
		});
	}
	applyFilter(e, t = 100, n = !0) {
		let r = {
			...this.edits,
			...u(d[e], t)
		};
		n ? this.commit(r) : this.put(r);
	}
	onStrength(e) {
		e.stopPropagation();
		let t = p(k(this.edits));
		if (!t || !t.index) return;
		let n = Math.max(1, e.target.value);
		this.applyFilter(t.index, n, e.type === "change");
	}
	makeThumbs() {
		let e = this.baseData, t = this.frame.sel;
		if (!e || !t) return;
		let n = 128 / Math.min(t.w, t.h), r = document.createElement("canvas");
		r.width = Math.max(1, Math.round(Math.min(t.w * n, 256))), r.height = Math.max(1, Math.round(Math.min(t.h * n, 256)));
		let i = r.getContext("2d", { willReadFrequently: !0 });
		i.drawImage(this.base, t.x, t.y, t.w, t.h, 0, 0, r.width, r.height);
		let a = i.getImageData(0, 0, r.width, r.height);
		this.thumbs = d.map((e) => {
			let t = new ImageData(new Uint8ClampedArray(a.data), a.width, a.height);
			return c(t, {
				...m,
				...e.values
			}), i.putImageData(t, 0, 0), r.toDataURL("image/jpeg", .8);
		});
	}
	makeTargetThumbs() {
		if (!this.baseData) return;
		let e = k(this.edits), t = {};
		for (let n of ["", ...this.viewportList.map((e) => e.name)]) {
			let r = this.tool === "crop" && n === this.frameTarget && this.frame.sel ? this.frame.sel : this.previewCrop(n);
			if (!r) continue;
			let i = 96 / Math.max(r.w, r.h), a = document.createElement("canvas");
			a.width = Math.max(1, Math.round(r.w * i)), a.height = Math.max(1, Math.round(r.h * i));
			let y = a.getContext("2d", { willReadFrequently: !0 });
			if (y.drawImage(this.base, r.x, r.y, r.w, r.h, 0, 0, a.width, a.height), !f(e)) {
				let t = y.getImageData(0, 0, a.width, a.height);
				c(t, e), y.putImageData(t, 0, 0);
			}
			t[n] = a.toDataURL("image/jpeg", .8);
		}
		this.targetThumbs = t;
	}
	revokeCompare() {
		this.compareUrls && (URL.revokeObjectURL(this.compareUrls.before), URL.revokeObjectURL(this.compareUrls.after)), this.compareUrls = void 0;
	}
	async setView(e) {
		if (this.compareMode = e, e === "edited") this.comparing = !1, this.revokeCompare();
		else {
			if (await J.start(), this.compareUrls || await this.refreshCompare(), this.compareMode === "edited") return this.revokeCompare();
			this.comparing = !!this.compareUrls;
		}
	}
	async refreshCompare() {
		let e = this.frame.sel, t = this.canvas;
		if (!e || !t) return;
		let n = async (t) => {
			let n = document.createElement("canvas");
			n.width = Math.max(1, Math.round(e.w)), n.height = Math.max(1, Math.round(e.h)), n.getContext("2d").drawImage(t, e.x, e.y, e.w, e.h, 0, 0, n.width, n.height);
			let r = await new Promise((e) => n.toBlob(e));
			return r ? URL.createObjectURL(r) : "";
		}, r = {
			before: await n(this.base),
			after: await n(t)
		};
		this.revokeCompare(), this.compareUrls = r;
	}
	setFocus(e, t) {
		let n = {
			x: Math.round(G(e.x) * 1e3) / 1e3,
			y: Math.round(G(e.y) * 1e3) / 1e3
		}, r = {
			...this.edits,
			focus: n
		};
		t ? this.commit(r) : this.put(r);
	}
	focusPoint(e) {
		let t = this.frame.geometry(), n = e.currentTarget;
		if (!t) return;
		let r = n.getBoundingClientRect();
		return {
			x: G((e.clientX - r.left - t.ox) / t.s / this.base.width),
			y: G((e.clientY - r.top - t.oy) / t.s / this.base.height)
		};
	}
	onFocusSlider(e, t) {
		t.stopPropagation();
		let n = t.target.value / 100, r = this.edits.focus ?? {
			x: .5,
			y: .5
		};
		this.setFocus(e === "x" ? {
			...r,
			x: n
		} : {
			...r,
			y: n
		}, t.type === "change");
	}
	onKeydown = (e) => {
		if ((e.ctrlKey || e.metaKey) && !e.altKey) {
			let t = e.key.toLowerCase();
			t === "z" && !e.shiftKey ? (e.preventDefault(), this.undo()) : (t === "z" && e.shiftKey || t === "y") && (e.preventDefault(), this.redo());
		}
	};
	onStageKey(e) {
		if (e.target === e.currentTarget) {
			if (e.key === "Escape" && (this.frame.dragging || this.focusDrag !== void 0)) e.preventDefault(), this.focusDrag === void 0 ? this.frame.cancel() : (this.focusDrag = void 0, this.put({ ...this.history[this.at] }));
			else if (this.tool === "crop") this.frame.key(e);
			else if (this.tool === "focus" && !e.altKey && !e.ctrlKey && !e.metaKey) {
				let t = {
					ArrowLeft: [-1, 0],
					ArrowRight: [1, 0],
					ArrowUp: [0, -1],
					ArrowDown: [0, 1]
				}[e.key];
				if (!t) return;
				e.preventDefault();
				let n = this.edits.focus ?? {
					x: .5,
					y: .5
				}, r = e.shiftKey ? .1 : .01;
				this.setFocus({
					x: n.x + t[0] * r,
					y: n.y + t[1] * r
				}, !0);
			}
		}
	}
	onDown(e) {
		if (this.pointers.set(e.pointerId, {
			x: e.clientX,
			y: e.clientY
		}), this.pointers.size === 2 && this.tool === "crop") {
			this.frame.cancel();
			let [e, t] = [...this.pointers.values()];
			this.pinch = {
				dist: Math.hypot(e.x - t.x, e.y - t.y) || 1,
				zoom: this.frame.view.z
			};
		} else if (this.tool === "crop") this.frame.pointerDown(e, e.currentTarget);
		else if (this.tool === "focus" && (e.pointerType !== "mouse" || e.button === 0)) {
			let t = this.focusPoint(e);
			if (!t) return;
			e.preventDefault();
			let n = e.currentTarget;
			try {
				n.setPointerCapture(e.pointerId);
			} catch {}
			n.focus({
				preventScroll: !0,
				focusVisible: !1
			}), this.focusDrag = e.pointerId, this.setFocus(t, !1);
		} else (e.pointerType !== "mouse" || e.button === 0) && (this.holding = !0);
	}
	onMove(e) {
		let t = this.pointers.get(e.pointerId);
		if (t && (t.x = e.clientX, t.y = e.clientY), this.pinch && this.pointers.size === 2) {
			let [e, t] = [...this.pointers.values()];
			this.frame.zoomTo(this.pinch.zoom * (Math.hypot(e.x - t.x, e.y - t.y) / this.pinch.dist));
		} else if (this.tool === "crop") this.frame.pointerMove(e, e.currentTarget);
		else if (this.tool === "focus" && this.focusDrag === e.pointerId) {
			let t = this.focusPoint(e);
			t && this.setFocus(t, !1);
		}
	}
	onUp(e) {
		if (this.pointers.delete(e.pointerId), this.pinch) this.pointers.size || (this.pinch = void 0, this.commitCrop());
		else if (this.tool === "crop") this.frame.pointerUp(e);
		else if (this.tool === "focus") {
			if (this.focusDrag !== e.pointerId) return;
			this.focusDrag = void 0;
			let t = this.focusPoint(e);
			t && e.type === "pointerup" && this.setFocus(t, !0);
		} else this.holding = !1;
	}
	onWheel(e) {
		if (this.tool !== "crop") return;
		e.preventDefault();
		let t = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
		this.zoomBy(Math.exp(-t * (e.ctrlKey ? .01 : .002)), !1), clearTimeout(this.wheelTimer), this.wheelTimer = window.setTimeout(() => this.commitCrop(), 300);
	}
	onDoubleClick() {
		this.tool === "crop" && this.frame.view.z !== 1 && (this.frame.zoomTo(1), this.commitCrop());
	}
	onRadioKey = (e) => {
		let t = e.currentTarget, n = [...t.querySelectorAll("[role=radio]")], r = n.indexOf(e.target);
		if (r < 0 || e.altKey || e.ctrlKey || e.metaKey) return;
		let i = getComputedStyle(t).direction === "rtl" ? 1 : -1, a = {
			ArrowLeft: i,
			ArrowRight: -i,
			ArrowUp: -1,
			ArrowDown: 1
		}[e.key], y = a ? (r + a + n.length) % n.length : e.key === "Home" ? 0 : e.key === "End" ? n.length - 1 : -1;
		y < 0 || (e.preventDefault(), n[y].focus(), n[y].scrollIntoView?.({
			block: "nearest",
			inline: "nearest"
		}), n[y].click());
	};
	t(e, t) {
		return this.i18n.t(e, t);
	}
	compareStyle() {
		let e = this.frame.sel, t = this.frame.geometry();
		return !e || !t ? {} : this.compareMode === "slider" ? {
			left: `${t.ox + e.x * t.s}px`,
			top: `${t.oy + e.y * t.s}px`,
			inlineSize: `${e.w * t.s}px`
		} : { inlineSize: `${Math.floor(Math.min(t.w, t.h * (e.w / e.h) * 2) * .9)}px` };
	}
	formatLabel(e) {
		return e === "free" || e === "" ? this.t("editorFormatFree") : e === "original" ? this.t("editorFormatOriginal") : e === "1" || e === "1/1" ? this.t("editorFormatSquare") : e.replace("/", ":");
	}
	shape(e) {
		let t = e === "free" || e === "" ? 1 : this.lockFor("", {
			...this.edits,
			ratio: e
		}) ?? 1;
		return s`<span class="shape ${e === "free" || e === "" ? "free" : e === "original" ? "original" : ""}" aria-hidden="true"><i style=${E(t >= 1 ? {
			inlineSize: "100%",
			aspectRatio: String(t)
		} : {
			blockSize: "100%",
			aspectRatio: String(t)
		})}></i></span>`;
	}
	panelHead(e) {
		let t = this.t(I[e]);
		return s`<div class="panel-head">
      <span class="title">${t}</span>
      <bk-button variant="ghost" size="sm" icon="restart-alt" label=${this.t(L[e])} ?disabled=${!q(this.edits, e)}
        @click=${() => this.resetTool(e)}></bk-button>
    </div>`;
	}
	targetTiles(e) {
		let t = this.edits, n = [{
			name: "",
			label: this.t("editorTargetPicture"),
			ratio: this.formatOf(t) ? this.formatLabel(this.formatOf(t)) : ""
		}, ...this.viewportList.map((e) => ({
			name: e.name,
			label: e.name,
			ratio: this.formatLabel(e.ratio)
		}))];
		return s`<div class="tiles target-tiles" role=${e ? "radiogroup" : "group"} aria-label=${this.t("editorTarget")} @keydown=${e ? this.onRadioKey : S}>
      ${n.filter((t) => e || t.name).map((n) => s`<button type="button" class="tile" part="target" role=${e ? "radio" : S}
        aria-checked=${e ? String(this.target === n.name) : S} tabindex=${e && this.target !== n.name ? "-1" : "0"}
        @click=${() => {
			this.setTarget(n.name), this.tool !== "crop" && this.setTool("crop");
		}}>
        ${this.targetThumbs[n.name] ? s`<img class="preview" src=${this.targetThumbs[n.name]} alt="">` : s`<span class="preview"></span>`}
        <span>${n.label}</span>
        <span class="sub">${n.ratio || s`&nbsp;`}${n.name && !t.viewports?.[n.name] ? s`<bk-icon name="center-focus" size="sm" title=${this.t("editorAuto")}></bk-icon><span class="sr-only">${this.t("editorAuto")}</span>` : S}</span>
      </button>`)}
    </div>`;
	}
	renderCropPanel() {
		let e = this.edits, t = (e) => this.t(e), n = this.formats.split(/\s+/).filter(Boolean), r = this.formatOf(e) || "free", i = (e) => r === e || e !== "free" && e !== "original" && r === K(e), a = !!C(r) && C(r) !== 1 && r !== "original", y = this.viewportList, v = s`<bk-button variant="ghost" size="sm" icon="crop-rotate" label=${t("editorSwapRatio")} ?disabled=${!a}
      @click=${() => this.setFormat(K(r))}></bk-button>`, z = !this.target;
		return s`<div class="panel crop-panel ${z && n.length > 1 ? "" : "no-format"}" part="panel">
      ${this.panelHead("crop")}
      ${y.length ? s`<div class="section targets-section" role="group" aria-labelledby="targets-heading">
        <div class="heading-row"><span class="heading" id="targets-heading">${t("editorTarget")}</span>
          ${this.target && e.viewports?.[this.target] ? s`<bk-button variant="ghost" size="sm" icon="center-focus" label=${t("editorFollowFocus")}
            @click=${() => this.commit({
			...this.edits,
			viewports: {
				...this.edits.viewports,
				[this.target]: null
			}
		})}></bk-button>` : S}</div>
        <div class="wide-only">${this.targetTiles(!0)}</div>
        <bk-segmented class="narrow-only" size="sm" aria-label=${t("editorTarget")} .value=${this.target}
          @input=${(e) => e.stopPropagation()}
          @change=${(e) => {
			e.stopPropagation(), this.setTarget(e.target.value);
		}}>
          <bk-segmented-item value="">${t("editorTargetPicture")}</bk-segmented-item>
          ${y.map((e) => s`<bk-segmented-item value=${e.name}>${e.name}</bk-segmented-item>`)}
        </bk-segmented>
      </div>` : S}
      <div class="section format-section">
        ${z && n.length > 1 ? s`<div class="heading-row wide-only"><span class="heading" id="format-heading">${t("editorFormat")}</span>${v}</div>
          <div class="tiles wide-only" role="radiogroup" aria-labelledby="format-heading" @keydown=${this.onRadioKey}>
            ${n.map((e) => s`<button type="button" class="tile" part="format" role="radio" aria-checked=${String(i(e))}
              tabindex=${i(e) ? "0" : "-1"} @click=${() => this.setFormat(e)}>
              ${this.shape(i(e) ? r : e)}<span>${this.formatLabel(i(e) ? r : e)}</span>
            </button>`)}
          </div>` : S}
        <div class="format-row narrow-only row">${z && n.length > 1 ? s`<bk-menu class="format-menu" @select=${(e) => {
			e.stopPropagation(), this.setFormat(e.detail.value);
		}}>
            <bk-button slot="trigger" class="format" variant="ghost" icon="crop" aria-label=${`${t("editorFormat")}: ${this.formatLabel(r)}`}>${this.formatLabel(r)}</bk-button>
            ${n.map((e) => s`<bk-menu-item type="radio" value=${i(e) ? r : e} ?checked=${i(e)}><span slot="end" class="menu-shape">${this.shape(i(e) ? r : e)}</span>${this.formatLabel(i(e) ? r : e)}</bk-menu-item>`)}
          </bk-menu>${v}` : S}</div>
      </div>
      <div class="section turns-section" role="group" aria-labelledby="turn-heading">
        <span class="heading" id="turn-heading">${t("editorTurn")}</span>
        <div class="group turns">
          <bk-button variant="ghost" icon="rotate-left" label=${t("editorRotateLeft")} @click=${() => this.turn(-90)}></bk-button>
          <bk-button variant="ghost" icon="rotate-right" label=${t("editorRotateRight")} @click=${() => this.turn(90)}></bk-button>
          <bk-button variant="ghost" icon="flip" label=${t("editorFlipX")} @click=${() => this.flip("x")}></bk-button>
          <bk-button variant="ghost" icon="flip" class="flip-y" label=${t("editorFlipY")} @click=${() => this.flip("y")}></bk-button>
        </div>
      </div>
      <div class="section straighten-section">
        <span class="heading" aria-hidden="true">${t("editorStraighten")}</span>
        <bk-input-slider class="straighten ${e.angle ? "changed" : ""}" part="straighten" aria-label=${t("editorStraighten")} size="sm" min="-45" max="45" step="0.5"
          origin="0" show-value .value=${e.angle} .formatOptions=${U}
          @input=${this.onStraighten} @change=${this.onStraighten} @dblclick=${() => this.setAngle(0, !0)}><bk-icon slot="start" name="straighten"></bk-icon></bk-input-slider>
      </div>
    </div>`;
	}
	renderFiltersPanel() {
		let e = this.edits, t = (e) => this.t(e), n = p(k(e)), r = n?.index ?? 0, i = (e, i) => s`<button type="button" class="tile" part="filter" role="radio"
      aria-checked=${String(n?.index === i)} tabindex=${i === r ? "0" : "-1"}
      @click=${() => this.applyFilter(i)}>
      ${this.thumbs[i] ? s`<img class="thumb" src=${this.thumbs[i]} alt="">` : s`<span class="thumb"></span>`}
      <span>${t(e.name)}</span>
    </button>`;
		return s`<div class="panel filters-panel" part="panel">
      ${this.levelsChart()}
      ${this.panelHead("filters")}
      <div class="section">
        <div class="tiles filter-tiles wide-only" role="radiogroup" aria-label=${t("editorFilters")} @keydown=${this.onRadioKey}>${d.map(i)}</div>
        <div class="filters-row narrow-only" role="radiogroup" aria-label=${t("editorFilters")} @keydown=${this.onRadioKey}>${d.map(i)}</div>
      </div>
      <div class="section strength-section">
        <span class="heading" aria-hidden="true">${t("editorStrength")}</span>
        <bk-input-slider class="strength ${n?.index ? "changed" : ""}" aria-label=${t("editorStrength")} size="sm" min="0" max="100" step="1" show-value
          .formatOptions=${W} .value=${n?.index ? n.strength : 100} ?disabled=${!n?.index}
          @input=${this.onStrength} @change=${this.onStrength}></bk-input-slider>
      </div>
    </div>`;
	}
	renderAdjustPanel() {
		let e = this.edits, t = (e) => this.t(e), n = (n) => s`<bk-input-slider class=${e[n] ? "changed" : ""} aria-label=${t(F[n])} size="sm"
      min=${n === "vignette" ? 0 : -100} max="100" step="1" origin=${n === "vignette" ? S : 0} show-value .value=${e[n]}
      @input=${(e) => this.onSlider(n, e)} @change=${(e) => this.onSlider(n, e)}
      @dblclick=${() => this.commit({
			...this.edits,
			[n]: 0
		})}></bk-input-slider>`, r = (r, i, a) => s`<div class="section" role="group" aria-labelledby=${r}><span class="heading" id=${r}>${t(i)}</span>${a.map((r) => s`<div class="adjustment ${e[r] ? "changed" : ""}"><span aria-hidden="true">${t(F[r])}</span>${n(r)}</div>`)}</div>`;
		return s`<div class="panel adjust-panel" part="panel">
      ${this.levelsChart()}
      ${this.panelHead("adjust")}
      <div class="wide-only section">${r("light", "editorLight", [
			"brightness",
			"contrast",
			"highlights",
			"shadows"
		])}</div>
      <div class="wide-only section">${r("colour", "editorColour", ["saturation", "warmth"])}</div>
      <div class="wide-only section">${r("effects", "editorEffects", ["vignette"])}</div>
      <div class="narrow-only section">
        <div class="picker">
          <bk-chip-group selection="single" aria-label=${t("editorAdjust")} .value=${this.active}
            @input=${(e) => e.stopPropagation()}
            @change=${(e) => {
			e.stopPropagation(), this.active = e.target.value;
		}}>
            ${l.map((n) => s`<bk-chip value=${n} size="sm" ?dot=${!!e[n]}>${t(F[n])}</bk-chip>`)}
          </bk-chip-group>
        </div>
        ${n(this.active)}
      </div>
    </div>`;
	}
	renderFocusPanel() {
		let e = this.edits, t = (e) => this.t(e), n = e.focus ?? {
			x: .5,
			y: .5
		}, r = (r) => s`<bk-input-slider class=${e.focus ? "changed" : ""} label=${t(r === "x" ? "editorFocusX" : "editorFocusY")} size="sm"
      min="0" max="100" step="1" show-value .formatOptions=${W} .value=${Math.round(n[r] * 100)}
      @input=${(e) => this.onFocusSlider(r, e)} @change=${(e) => this.onFocusSlider(r, e)}
      @dblclick=${() => this.setFocus(r === "x" ? {
			...n,
			x: .5
		} : {
			...n,
			y: .5
		}, !0)}></bk-input-slider>`;
		return s`<div class="panel focus-panel" part="panel">
      ${this.panelHead("focus")}
      <p class="hint">${t("editorFocusHint")}</p>
      <div class="section focus-sliders">${r("x")}${r("y")}</div>
      ${this.viewportList.length ? s`<div class="section wide-only">
        <span class="heading">${t("editorTarget")}</span>
        ${this.targetTiles(!1)}
      </div>` : S}
    </div>`;
	}
	renderFocusLayer() {
		let e = this.frame.geometry();
		if (!e || !this.baseData) return S;
		let t = this.edits.focus ?? {
			x: .5,
			y: .5
		}, n = this.base, r = [], i = this.edits, a = [...i.crop || i.ratio ? [{
			name: "",
			label: this.t("editorTargetPicture")
		}] : [], ...this.viewportList.map((e) => ({
			name: e.name,
			label: e.name
		}))].flatMap((t) => {
			let n = this.previewCrop(t.name);
			if (!n) return [];
			let i = {
				x: e.ox + n.x * e.s,
				y: e.oy + n.y * e.s,
				w: n.w * e.s,
				h: n.h * e.s
			}, a = {
				x: i.x,
				y: i.y,
				w: t.label.length * 8 + 16,
				h: 24
			};
			for (; r.some((e) => a.x < e.x + e.w && e.x < a.x + a.w && a.y < e.y + e.h && e.y < a.y + a.h);) a.y += a.h;
			return r.push({ ...a }), [{
				...i,
				label: t.label,
				tag: a
			}];
		});
		return s`<div class="backdrop" style=${E({
			left: `${e.ox}px`,
			top: `${e.oy}px`,
			width: `${n.width * e.s}px`,
			height: `${n.height * e.s}px`
		})}></div>
    ${a.map((e) => s`<div class="outline" part="outline" style=${E({
			left: `${e.x}px`,
			top: `${e.y}px`,
			width: `${e.w}px`,
			height: `${e.h}px`
		})}><span class="sr-only">${e.label}</span></div>`)}
    ${a.map((e) => s`<span class="outline-name" aria-hidden="true" style=${E({
			left: `${e.tag.x}px`,
			top: `${e.tag.y}px`
		})}>${e.label}</span>`)}
    <span class="focus-point" part="focus" style=${E({
			left: `${Math.round(e.ox + t.x * this.base.width * e.s)}px`,
			top: `${Math.round(e.oy + t.y * this.base.height * e.s)}px`
		})}></span>`;
	}
	renderTools(e) {
		let t = this.toolList;
		return t.length < 2 ? S : e === "tabbar" ? s`<bk-segmented size="sm" block aria-label=${this.t("editorTool")} .value=${this.tool}
      @input=${(e) => e.stopPropagation()}
      @change=${(e) => {
			e.stopPropagation(), this.setTool(e.target.value);
		}}>
      ${t.map((e) => s`<bk-segmented-item value=${e}>${this.t(I[e])}${q(this.edits, e) ? s`<span slot="end" class="dot" aria-hidden="true"></span>` : S}</bk-segmented-item>`)}
    </bk-segmented>` : s`<bk-segmented size="sm" class="tools-choice" aria-label=${this.t("editorTool")} .value=${this.tool}
      @input=${(e) => e.stopPropagation()}
      @change=${(e) => {
			e.stopPropagation(), this.setTool(e.target.value);
		}}>
      ${t.map((e) => s`<bk-segmented-item value=${e} icon=${R[e]} title=${this.t(I[e])}>
        <span class="tool-name">${this.t(I[e])}</span>${q(this.edits, e) ? s`<span slot="end" class="dot" aria-hidden="true"></span>` : S}
      </bk-segmented-item>`)}
    </bk-segmented>`;
	}
	renderCompare() {
		let e = (e) => this.t(e), t = this.compareMode, n = (n, r) => s`<bk-menu-item type="radio" name="compare" value=${n} ?checked=${t === n}>${e(r)}</bk-menu-item>`;
		return s`<bk-menu class="compare-menu ${t === "edited" ? "" : "on"}" part="compare" placement="bottom-end" label=${e("editorCompare")}
        @select=${(e) => {
			e.stopPropagation(), this.setView(e.detail.value);
		}}>
      <bk-button slot="trigger" variant="ghost" icon="compare" label=${e("editorCompare")}></bk-button>
      ${n("edited", "editorCompareEdited")}${n("slider", "editorCompareSlider")}${n("side", "editorCompareSide")}
    </bk-menu>`;
	}
	renderSize() {
		let e = this.tool === "crop" ? this.frame.rect && {
			width: this.frame.rect.width / this.scale,
			height: this.frame.rect.height / this.scale
		} : this.tool === "focus" ? this.fullSize && {
			width: this.fullSize.w,
			height: this.fullSize.h
		} : void 0;
		if (!e) return S;
		let t = new Intl.NumberFormat(this.i18n.locale);
		return s`<span class="readout" part="size">${this.t("editorSize", {
			width: t.format(Math.round(e.width)),
			height: t.format(Math.round(e.height))
		})}</span>`;
	}
	renderZoom() {
		return s`<bk-zoom class="zoom" part="zoom" variant="compact" min="1" max=${V} step="0.05" increment="0.25"
        .value=${this.frame.view.z} @input=${this.onZoom} @change=${this.onZoom}>
      <bk-button slot="end" variant="ghost" icon="fit-screen" label=${this.t("zoomFit")} ?disabled=${this.frame.view.z <= 1}
        @click=${() => {
			this.frame.zoomTo(1), this.commitCrop();
		}}></bk-button>
    </bk-zoom>`;
	}
	render() {
		let e = (e) => this.t(e), t = this.tool, n = t === "crop" || t === "focus";
		return s`<div class="editor ${t} ${this.gliding ? "gliding" : ""}" part="base">
      <div class="header ${this.compact ? "compact" : ""}" part="header">
        <div class="start">
          <bk-button variant="ghost" icon="undo" label=${e("editorUndo")} ?disabled=${this.at <= 0} @click=${() => this.undo()}></bk-button>
          <bk-button variant="ghost" icon="redo" label=${e("editorRedo")} ?disabled=${this.at >= this.history.length - 1} @click=${() => this.redo()}></bk-button>
          <slot name="start" @slotchange=${this.onActions}></slot>
        </div>
        ${this.renderTools("header")}
        <div class="end">
          ${t === "filters" || t === "adjust" ? this.renderCompare() : t === "crop" ? this.renderZoom() : S}
          ${this.compact ? s`<bk-button variant="ghost" icon="restart-alt" label=${e("editorReset")} ?disabled=${A.every((e) => !q(this.edits, e))} @click=${() => this.reset()}></bk-button>` : s`<bk-button variant="ghost" ?disabled=${A.every((e) => !q(this.edits, e))} @click=${() => this.reset()}>${e("editorReset")}</bk-button>`}
          <slot name="actions" @slotchange=${this.onActions}></slot>
        </div>
      </div>
      <div class="main">
        <div class="viewport">
          <div class="stage" part="stage" aria-busy=${this.status === "loading" ? "true" : S} tabindex=${n ? "0" : "-1"} role=${n ? "group" : S}
            aria-label=${t === "crop" ? e("cropFrame") : t === "focus" ? e("editorFocus") : S} aria-describedby=${n ? "help" : S}
            @keydown=${this.onStageKey} @pointerdown=${this.onDown} @pointermove=${this.onMove} @pointerup=${this.onUp} @pointercancel=${this.onUp}
            @wheel=${this.onWheel} @dblclick=${this.onDoubleClick}>
            <div class="turn ${this.spin ? "jump spinning" : ""} ${this.comparing && this.compareMode === "side" ? "covered" : ""}" style=${E({ rotate: `${this.spin}deg` })}>
              <canvas class="picture" part="image" role="img" aria-label=${e("imageEditor")} style=${E(this.frame.imageStyle())}></canvas>
              ${t === "focus" ? S : this.frame.template(t === "crop", { fine: this.straightening })}
            </div>
            ${t === "focus" ? this.renderFocusLayer() : S}
            ${this.comparing && this.compareUrls ? s`${this.compareMode === "side" ? s`<div class="compare side"><bk-image-compare style=${E(this.compareStyle())} variant="side" before-src=${this.compareUrls.before}
                  after-src=${this.compareUrls.after} before-label=${e("editorBefore")} after-label=${e("editorAfter")}></bk-image-compare></div>` : s`<bk-image-compare class="compare" style=${E(this.compareStyle())} before-src=${this.compareUrls.before}
                  after-src=${this.compareUrls.after} before-label=${e("editorBefore")} after-label=${e("editorAfter")}></bk-image-compare>`}` : S}
            ${this.loader.visible ? s`<div class="status"><bk-spinner size="lg" label=${e("loading")}></bk-spinner></div>` : S}
            ${this.status === "error" ? s`<p class="status error" role="alert"><bk-icon name="error" size="md"></bk-icon>${e("imageError")}</p>` : S}
            ${this.renderSize()}
            <span class="sr-only" id="help">${e(t === "focus" ? "editorFocusHelp" : "cropHelpFree")}</span>
          </div>
        </div>
        ${t === "crop" ? this.renderCropPanel() : t === "filters" ? this.renderFiltersPanel() : t === "adjust" ? this.renderAdjustPanel() : this.renderFocusPanel()}
      </div>
      <div class="tabbar" part="tabs">${this.renderTools("tabbar")}</div>
    </div>`;
	}
};
n("bk-image-editor", X);
export { X as t };
