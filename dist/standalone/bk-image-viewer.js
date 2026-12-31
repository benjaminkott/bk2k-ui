import "./chunks/tokens-B-dk20vn.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-D1DWc3JQ.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/anchor-Dv7Zhfv4.js";
import "./chunks/shortcuts-ZyR_YE_q.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BFiXnMTZ.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-CE6ENMV5.js";
import { c as i, i as a, t as o } from "./chunks/define-DhPnT8na.js";
import { t as s } from "./chunks/repeat-DbhVnEkP.js";
import { t as f } from "./chunks/if-defined-Jy3ojgpy.js";
import { t as l } from "./chunks/same-data-Cn9XjJGn.js";
import { n as u, t as d } from "./chunks/layout-C9YVmIWa.js";
import { c, t as p } from "./chunks/i18n-CZhU98gG.js";
import { n as m, t as h } from "./chunks/events-CslF_ewR.js";
import { C, t as _ } from "./chunks/styles-BzahBZEO.js";
import { t as v } from "./chunks/scope-CMT3wj2Y.js";
import { n as y, t as b } from "./chunks/scroll-edges-Dpcgj097.js";
import "./chunks/bk-icon-B8wE5OBX.js";
import "./bk-button.js";
import "./bk-spinner.js";
import { i as x } from "./chunks/scroll-hck0Kpe9.js";
import { t as S } from "./chunks/loading-DJ3qrupp.js";
import { t as g } from "./chunks/host-vars-DdccxEVF.js";
import { n as w } from "./chunks/slots-C2tjcZWf.js";
import { i as T, n as E, r as D, t as O } from "./chunks/pan-zoom-D7GMnZgj.js";
import "./chunks/actual-size-JYH1eeKD.js";
import "./chunks/chevron-down-EqO1rUOU.js";
import "./chunks/chevron-left-C4-IZ6bC.js";
import "./chunks/chevron-right-C5EFg70Y.js";
import "./chunks/chevron-up-Cil0Rrnh.js";
import "./chunks/error-CTe8j4Kh.js";
import "./chunks/fit-screen-C2TIffPk.js";
import "./chunks/zoom-in-DPmFJKxj.js";
import "./chunks/zoom-out-C80mafKo.js";
// dist/i18n/parts/en/components/bk-image-viewer.js
c("en", "components/bk-image-viewer", {
	details: "Details",
	dismiss: "Dismiss",
	imageCounter: "{index} of {total}",
	imageError: "Cannot load the image.",
	imageViewer: "Image viewer",
	nextImage: "Next image",
	panDown: "Pan down",
	panGroup: "Pan the image",
	panLeft: "Pan left",
	panRight: "Pan right",
	panUp: "Pan up",
	previousImage: "Previous image",
	zoomActual: "Actual size",
	zoomFit: "Fit to view",
	zoomIn: "Zoom in",
	zoomLevel: "Zoom level",
	zoomOut: "Zoom out"
});
// dist/components/bk-image-viewer.js
var k = 8, A = 16, j = 3, M = 1.5, N = 2.5, P = 48, F = 8, I = 300, L = (e, t, n) => Math.min(n, Math.max(t, e)), R = class extends a {
	static shadowRootOptions = {
		...n.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		items: {
			attribute: !1,
			hasChanged: l
		},
		index: { type: Number },
		filmstrip: {
			type: Boolean,
			reflect: !0
		},
		loop: {
			type: Boolean,
			reflect: !0
		},
		immersive: {
			type: Boolean,
			reflect: !0
		},
		shaped: {
			type: Boolean,
			reflect: !0
		},
		pageable: {
			type: Boolean,
			reflect: !0
		},
		first: {
			type: Boolean,
			reflect: !0
		},
		last: {
			type: Boolean,
			reflect: !0
		},
		position: {
			type: Number,
			reflect: !0,
			useDefault: !0
		},
		total: {
			type: Number,
			reflect: !0,
			useDefault: !0
		},
		label: {},
		prevLabel: { attribute: "prev-label" },
		nextLabel: { attribute: "next-label" },
		zoomInLabel: { attribute: "zoom-in-label" },
		zoomOutLabel: { attribute: "zoom-out-label" },
		fitLabel: { attribute: "fit-label" },
		actualSizeLabel: { attribute: "actual-size-label" },
		errorLabel: { attribute: "error-label" },
		panLabel: { attribute: "pan-label" },
		detailsLabel: { attribute: "details-label" },
		loading: { state: !0 },
		failed: { state: !0 },
		zoomed: { state: !0 },
		ratio: { state: !0 },
		thumbRatio: { state: !0 },
		naturalSize: { state: !0 }
	};
	pz = new O(this, {
		min: () => Math.min(1, this.actualScale),
		max: () => Math.max(k, this.actualScale * A),
		content: () => this.box.w && this.box.h ? {
			w: this.fit.w / this.box.w,
			h: this.fit.h / this.box.h
		} : {
			w: 1,
			h: 1
		},
		onChange: () => this.onViewChange()
	});
	quiet = !1;
	viewChanged = !1;
	pendingView = null;
	loadedKey = "";
	dialogKeys = new D(this, () => this.immersive, (e) => this.onKey(e));
	swipeX = 0;
	smooth = !1;
	raf = 0;
	box = {
		x: 0,
		y: 0,
		w: 0,
		h: 0
	};
	fit = {
		w: 0,
		h: 0
	};
	natural = {
		w: 0,
		h: 0
	};
	percent;
	sizeWatch = 0;
	pointers = /* @__PURE__ */ new Map();
	drag = {
		x: 0,
		y: 0,
		vx: .5,
		vy: .5,
		moved: !1
	};
	pinch = {
		dist: 1,
		zoom: 1,
		x: 0,
		y: 0
	};
	lastTap = {
		t: 0,
		x: 0,
		y: 0
	};
	preloaded = /* @__PURE__ */ new Set();
	observed = null;
	shot = null;
	previousShot = null;
	loader = new S(this);
	resizer = i(() => {
		this.measure(), this.clampPan(), this.apply(!1);
	});
	i18n = new p(this);
	slots = new w(this);
	internals = this.attachInternals();
	newPicture = !1;
	constructor() {
		super(), this.items = [], this.index = 0, this.filmstrip = !1, this.loop = !1, this.immersive = !1, this.shaped = !1, this.pageable = !1, this.first = !1, this.last = !1, this.position = 0, this.total = 0, this.label = "", this.prevLabel = "", this.nextLabel = "", this.zoomInLabel = "", this.zoomOutLabel = "", this.fitLabel = "", this.actualSizeLabel = "", this.errorLabel = "", this.panLabel = "", this.detailsLabel = "", this.loading = !1, this.failed = !1, this.zoomed = !1, this.ratio = 0, this.thumbRatio = 0, this.naturalSize = 0;
	}
	static styles = [
		_,
		C,
		b,
		v(".panel"),
		r`
    :host { display: block; height: 100%; min-height: 0; max-block-size: var(--bk-image-viewer-max-height, none); }
    .viewer {
      /* Without a height of the host, the sizer gives the height; a maximum height of the host caps it. */
      max-block-size: inherit;
      color-scheme: var(--bk-image-viewer-color-scheme, dark);
      --_bk-image-viewer-pad: var(--bk-image-viewer-padding, var(--bk-space-3));
      --_bk-image-viewer-control: var(--bk-image-viewer-control-size, var(--bk-control-lg));
      --_bk-image-viewer-fg: var(--bk-image-viewer-fg, var(--bk-on-media));
      --_bk-image-viewer-control-bg: var(--bk-image-viewer-control-bg, var(--bk-media-control-bg));
      --_bk-image-viewer-control-radius: var(--bk-image-viewer-control-radius, var(--bk-radius-control, var(--bk-radius-md)));
      position: relative; height: 100%; min-height: 0; overflow: hidden; border-radius: inherit;
      display: grid; grid-template-rows: auto minmax(0, 1fr) auto;
      background: var(--bk-image-viewer-bg, var(--bk-media-backdrop));
      color: var(--_bk-image-viewer-fg); font-family: var(--bk-font);
    }
    .viewer:focus { outline: none; }
    .viewer:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    /* Details: only with content in the slot. They are a part of the viewer: one box, one dark scheme, one toolbar.
       The panel is one step lighter than the viewer. It is a level of its own (levelScope), so a card or a field in it
       steps up from its colour. */
    .panel {
      position: relative; min-width: 0; min-height: 0; display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr);
      --bk-level: 1; --bk-ground: var(--_bk-image-viewer-details-bg); --bk-ground-tint: transparent;
      --_bk-image-viewer-details-bg: var(--bk-image-viewer-details-bg, oklch(from var(--bk-media-backdrop) calc(l + var(--bk-surface-lift)) c h / 1));
      background: var(--_bk-image-viewer-details-bg); color: var(--bk-image-viewer-details-fg, var(--bk-text));
      border-block-start: var(--bk-border-width) solid var(--bk-line);
    }
    .details {
      --_bk-scroll-edges-block: 1; --_bk-scroll-edges-inline: 0;
      min-width: 0; min-height: 0; overflow: auto; overscroll-behavior: contain;
      padding: var(--bk-image-viewer-details-padding, var(--bk-padding-container, var(--bk-space-4)));
      font-family: var(--bk-font); font-size: var(--bk-type-body); line-height: var(--bk-line-height-body);
    }
    .details:focus { outline: none; }
    /* The ring is on the panel: the scroll fade of the details would cover it. */
    .panel:has(> .details:focus-visible)::after {
      content: ""; position: absolute; inset: 0; z-index: 3; pointer-events: none;
      outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset);
    }
    :host(:state(details):not([shaped])) { container-type: inline-size; }
    /* On a dark page the viewer is as dark as the page: a hairline shows that the picture and the details are one box.
       It is on the host, in the colour scheme of the page. */
    :host(:state(details):not([immersive])) { position: relative; }
    :host(:state(details):not([immersive]))::after {
      content: ""; position: absolute; inset: 0; z-index: 5; pointer-events: none;
      border: var(--bk-border-width) solid var(--bk-media-line); border-radius: inherit;
    }
    /* Under the picture. The page does not show through: the viewer and the details are one surface. */
    :host(:state(details)) .viewer {
      display: flex; flex-direction: column;
      background: var(--bk-image-viewer-bg, oklch(from var(--bk-media-backdrop) l c h / 1));
    }
    :host(:state(details)) :is(.bar, .foot) { flex: none; }
    :host(:state(details)) .main { flex: 1 3 auto; }
    /* A share of the height applies only in a viewer with a height. Without one, all details show. */
    :host(:state(details)) .panel { flex: 0 1 auto; max-block-size: var(--bk-image-viewer-details-height, 40%); }

    .empty { height: 100%; background: var(--bk-image-viewer-bg, var(--bk-media-backdrop)); }

    /* shaped: the box takes the shape of the image. The width follows the ratio under the cap, never wider than
       the container and never wider than the natural image. The height comes from the ratio. */
    :host([shaped]) {
      height: auto; max-block-size: none;
      inline-size: min(100%, var(--_bk-image-viewer-natural, 100%), calc(var(--bk-image-viewer-max-height, calc(infinity * 1px)) * var(--_bk-image-viewer-ratio, 4 / 3)));
    }
    :host([shaped]) .viewer { height: auto; grid-template-rows: auto auto; container-type: inline-size; }
    /* A shaped box takes the shape of the image: the details stand under it, at its width. */
    :host([shaped]:state(details)) .main { flex: none; }
    :host([shaped]:state(details)) .panel { max-block-size: var(--bk-image-viewer-details-height, 20rem); }
    :host([shaped]) .empty { height: auto; aspect-ratio: 4 / 3; }
    :host([shaped]) .main { aspect-ratio: var(--_bk-image-viewer-ratio, 4 / 3); }
    :host([shaped]) .sizer { display: none; }
    :host([shaped]) .frame { inset: 0; }
    /* The toolbar lies over the top of the image. Only its controls take the pointer. */
    :host(:is([shaped], [immersive])) .bar { position: absolute; z-index: 4; inset-block-start: 0; inset-inline: 0; pointer-events: none; }
    :host(:is([shaped], [immersive])) :is(.tools, .actions) { pointer-events: auto; }
    /* A pill: the text keeps a distance from the round corners. */
    :host(:is([shaped], [immersive])) .counter:not(:empty) {
      display: inline-flex; align-items: center; min-block-size: var(--_bk-image-viewer-control);
      padding-inline: max(var(--bk-space-3), var(--_bk-image-viewer-control-radius));
      border-radius: var(--_bk-image-viewer-control-radius); background: var(--_bk-image-viewer-control-bg); backdrop-filter: var(--bk-glass);
    }

    .control {
      --bk-button-ghost-bg: var(--_bk-image-viewer-control-bg);
      --bk-button-neutral-text: var(--bk-image-viewer-control-fg, var(--_bk-image-viewer-fg));
      --bk-button-neutral-tint: var(--bk-image-viewer-control-hover, var(--bk-hover));
      --bk-button-height-lg: var(--_bk-image-viewer-control);
      --bk-button-radius: var(--_bk-image-viewer-control-radius);
      --bk-button-icon-size: var(--bk-icon-lg);
      backdrop-filter: var(--bk-glass); border-radius: var(--_bk-image-viewer-control-radius);
    }
    ::slotted([slot="actions"]) { border-radius: var(--_bk-image-viewer-control-radius); backdrop-filter: var(--bk-glass); }

    /* Counter at the start, the zoom tools in the middle, the actions (a close button) at the end. */
    .lead { display: contents; }
    .bar { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: var(--bk-space-2); padding: var(--_bk-image-viewer-pad); }
    .counter { justify-self: start; }
    .actions { display: flex; align-items: center; justify-self: end; gap: var(--bk-space-2); }
    .counter {
      padding-inline: var(--bk-space-2); font-size: var(--bk-type-body); font-variant-numeric: tabular-nums; white-space: nowrap;
      color: var(--bk-image-viewer-muted, var(--bk-on-media-muted));
    }
    /* The zoom tools are one bar: one glass background, the buttons in it have none of their own. The bar
       is as tall as a button outside it (the close button), so the toolbar stays one line. */
    .tools {
      --_bk-image-viewer-tools-pad: var(--bk-image-viewer-tools-padding, var(--bk-space-1));
      display: flex; align-items: center; gap: var(--bk-image-viewer-tools-gap, var(--bk-space-0)); padding: var(--_bk-image-viewer-tools-pad);
      border-radius: var(--_bk-image-viewer-control-radius); background: var(--_bk-image-viewer-control-bg); backdrop-filter: var(--bk-glass);
    }
    .tools .control {
      --bk-button-ghost-bg: transparent; --bk-button-height-lg: calc(var(--_bk-image-viewer-control) - 2 * var(--_bk-image-viewer-tools-pad));
      /* Concentric with the corner of the bar. */
      --bk-button-radius: max(0px, calc(var(--_bk-image-viewer-control-radius) - var(--_bk-image-viewer-tools-pad))); backdrop-filter: none;
    }
    .level {
      min-width: 5ch; text-align: center; font-size: var(--bk-type-small); font-variant-numeric: tabular-nums;
      color: var(--bk-image-viewer-muted, var(--bk-on-media-muted));
    }

    .main { position: relative; min-height: 0; }
    /* Without a height, the viewer is as high as the image at the width of the frame (the shape of the image, else of the thumbnail). */
    .sizer {
      visibility: hidden; pointer-events: none; aspect-ratio: var(--_bk-image-viewer-ratio, 4 / 3);
      margin-inline: calc(var(--_bk-image-viewer-control) + 2 * var(--_bk-image-viewer-pad)); max-block-size: 100%;
    }
    .stage { position: absolute; inset: 0; overflow: hidden; touch-action: none; user-select: none; -webkit-user-select: none; }
    .stage.steps { cursor: zoom-in; }
    .stage.zoomed { cursor: grab; }
    .stage.zoomed:active { cursor: grabbing; }
    .frame { position: absolute; inset: 0 calc(var(--_bk-image-viewer-control) + 2 * var(--_bk-image-viewer-pad)); transform-origin: 50% 50%; container-type: size; }
    .frame.animate { transition: transform var(--bk-duration) var(--bk-ease); }
    .frame img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; -webkit-user-drag: none; }
    .image { z-index: 1; opacity: 0; transition: opacity var(--bk-duration) var(--bk-ease); }
    .image.loaded { opacity: 1; }
    /* A broken image shows no alt text or broken-image mark; the error message says it. */
    .image.failed { visibility: hidden; }
    .image.pixelated { image-rendering: pixelated; }
    /* The placeholder shows only in the shape of the full image (cut to it), so nothing jumps when that arrives. */
    .placeholder { visibility: hidden; }
    .placeholder.shaped {
      visibility: inherit; margin: auto; object-fit: cover;
      width: min(100cqw, 100cqh * var(--_bk-image-viewer-ratio)); height: min(100cqh, 100cqw / var(--_bk-image-viewer-ratio));
    }
    .image.loaded ~ .placeholder { visibility: hidden; transition: visibility 0s var(--bk-duration); }
    /* The last image stays in view while the next one loads; the next one fades in over it. */
    .previous { z-index: 0; }
    .previous.gone { visibility: hidden; transition: visibility 0s var(--bk-duration); }
    .frame.swap .placeholder { visibility: hidden; }
    /* The LoadingController shows it only if loading takes longer than --bk-loading-delay. */
    .spinner {
      position: absolute; inset: 0; margin: auto; z-index: 2; width: fit-content; height: fit-content; display: flex;
      padding: var(--bk-space-2); border-radius: var(--bk-radius-full); background: var(--_bk-image-viewer-control-bg); color: var(--_bk-image-viewer-fg);
      animation: bk-image-viewer-appear var(--bk-duration) var(--bk-ease);
    }
    @keyframes bk-image-viewer-appear { from { opacity: 0; } }
    .error {
      position: absolute; inset: 0; margin: auto; z-index: 2; width: fit-content; height: fit-content;
      display: flex; align-items: center; gap: var(--bk-space-2); font-size: var(--bk-type-body);
    }
    /* A small closed cross: up above, left and right beside the centre, down below. The directions are physical,
       also right to left. Two glass bars draw the plus behind the arrows; the vertical bar leaves out the centre, so
       the glass is the same everywhere. Each bar has round ends. */
    .pan {
      position: absolute; z-index: 3; inset-block-end: var(--_bk-image-viewer-pad); inset-inline-end: var(--_bk-image-viewer-pad);
      display: grid; grid-template-areas: ". up ." "left . right" ". down ."; direction: ltr;
    }
    .pan[hidden] { display: none; }
    .pan::before, .pan::after {
      content: ""; z-index: -1; border-radius: var(--_bk-image-viewer-control-radius);
      background: var(--_bk-image-viewer-control-bg); backdrop-filter: var(--bk-glass);
    }
    .pan::before { grid-row: 2; grid-column: 1 / -1; }
    .pan::after {
      grid-row: 1 / -1; grid-column: 2;
      mask: linear-gradient(currentColor 0 0) top / 100% calc(100% / 3) no-repeat, linear-gradient(currentColor 0 0) bottom / 100% calc(100% / 3) no-repeat;
    }
    .pan .up { grid-area: up; }
    .pan .left { grid-area: left; }
    .pan .right { grid-area: right; }
    .pan .down { grid-area: down; }
    .pan .control {
      position: relative; backdrop-filter: none; --bk-button-ghost-bg: transparent;
      --bk-button-height-sm: var(--bk-image-viewer-pan-size, var(--bk-target-floor)); --bk-button-icon-size: var(--bk-icon-sm);
      --bk-button-radius: var(--_bk-image-viewer-control-radius);
    }
    /* On a coarse pointer the hit area grows to --bk-target-min; the visible arrow stays small. */
    .pan .control::before { content: ""; position: absolute; inset: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    .nav { position: absolute; top: 50%; translate: 0 -50%; z-index: 3; }
    .prev { left: var(--_bk-image-viewer-pad); }
    .next { right: var(--_bk-image-viewer-pad); }

    .foot { display: grid; justify-items: center; gap: var(--bk-space-3); padding: var(--_bk-image-viewer-pad); min-width: 0; }
    /* Immersive: the image uses the whole area, and the controls float over it. Only the controls take the pointer. */
    :host([immersive]) .viewer { grid-template-rows: minmax(0, 1fr); }
    :host([immersive]) .frame { inset: 0; }
    :host([immersive]) .foot { position: absolute; z-index: 4; inset-block-end: 0; inset-inline: 0; pointer-events: none; }
    :host([immersive]) .foot > * { pointer-events: auto; }
    /* The cross is at the end of the bottom area, out of the way of the image. */
    :host([immersive]) .foot .pan { position: static; justify-self: end; }
    :host([immersive]) .caption {
      padding: var(--bk-space-1-5) var(--bk-space-3); border-radius: var(--_bk-image-viewer-control-radius);
      background: var(--_bk-image-viewer-control-bg); backdrop-filter: var(--bk-glass);
    }
    :host([immersive]) .filmstrip {
      border-radius: var(--_bk-image-viewer-control-radius); background: var(--_bk-image-viewer-control-bg); backdrop-filter: var(--bk-glass);
      /* The corners of the thumbnails are concentric with the corners of the strip. */
      --_bk-image-viewer-thumb-radius: max(0px, calc(var(--_bk-image-viewer-control-radius) - var(--_bk-image-viewer-strip-pad)));
    }
    :host([immersive]:state(details)) .viewer { display: grid; grid-template: minmax(0, 1fr) fit-content(var(--bk-image-viewer-details-height, 40%)) / minmax(0, 1fr); }
    :host([immersive]:state(details)) :is(.bar, .main, .foot) { grid-area: 1 / 1; }
    :host([immersive]:state(details)) :is(.bar, .foot) { position: relative; inset: auto; }
    :host([immersive]:state(details)) .bar { align-self: start; }
    :host([immersive]:state(details)) .foot { align-self: end; }
    :host([immersive]:state(details)) .panel { grid-row: 2; max-block-size: none; }
    /* Beside the picture. The toolbar runs over both columns: its actions (the close button of the lightbox) are in the
       corner of the whole viewer, over the details. The details start under them. */
    @container (min-width: 641px) {
      :host(:state(details):not([shaped])) .viewer {
        display: grid; grid-template: auto minmax(0, 1fr) auto / minmax(0, 1fr) min(var(--bk-image-viewer-details-width, var(--bk-width-panel)), 50%);
      }
      :host(:state(details):not([shaped])) .bar { grid-area: 1 / 1 / 2 / -1; grid-template-columns: subgrid; column-gap: 0; }
      :host(:state(details):not([shaped])) .lead {
        display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: var(--bk-space-2);
        padding-inline-end: var(--_bk-image-viewer-pad); container-type: inline-size;
      }
      :host(:state(details):not([shaped])) .actions { grid-column: 2; z-index: 1; }
      :host(:state(details):not([shaped])) .main { grid-area: 2 / 1; }
      :host(:state(details):not([shaped])) .foot { grid-area: 3 / 1; }
      :host([immersive]:state(details):not([shaped])) .main { grid-area: 1 / 1 / -1 / 2; }
      :host(:state(details):not([shaped])) .panel {
        grid-area: 1 / 2 / -1 / 3; grid-template-rows: subgrid; max-block-size: none;
        border-block-start: 0; border-inline-start: var(--bk-border-width) solid var(--bk-line);
      }
      /* The picture gives the height of a viewer without one; long details do not. */
      :host(:not([shaped])) .details { contain: size; grid-row: 1 / -1; }
      :host(:not([shaped])) .corner { grid-row: 2 / -1; }
      :host(:not([shaped])) .details.corner { padding-block-start: var(--bk-space-1); }
    }
    .caption {
      margin: 0; max-width: var(--bk-measure-prose); text-align: center; line-height: var(--bk-line-height-body);
      font-size: var(--bk-image-viewer-caption-size, var(--bk-type-body));
      color: var(--bk-image-viewer-caption-color, var(--_bk-image-viewer-fg));
    }
    /* The space between two pictures and the space at the edge of the strip are the same: the edge gets the
       transparent border of one thumbnail on top of the gap. */
    .filmstrip {
      --_bk-image-viewer-thumb-border: 2px;
      --_bk-image-viewer-strip-gap: var(--bk-image-viewer-filmstrip-gap, var(--bk-space-1));
      --_bk-image-viewer-strip-pad: calc(var(--_bk-image-viewer-strip-gap) + var(--_bk-image-viewer-thumb-border));
      display: flex; gap: var(--_bk-image-viewer-strip-gap); max-width: 100%; overflow-x: auto;
      padding: var(--_bk-image-viewer-strip-pad); scrollbar-width: thin;
    }
    .thumb {
      --_bk-image-viewer-size: var(--bk-image-viewer-filmstrip-size, 56px);
      flex: none; width: var(--_bk-image-viewer-size); height: var(--_bk-image-viewer-size); padding: 0; overflow: hidden; cursor: pointer;
      border: var(--_bk-image-viewer-thumb-border) solid transparent;
      border-radius: var(--bk-image-viewer-filmstrip-radius, var(--_bk-image-viewer-thumb-radius, var(--bk-radius-sm)));
      /* The loading background stays inside the border: the picture has no light frame around it. */
      background: var(--bk-image-viewer-thumb-bg, var(--bk-surface-2)) padding-box; opacity: 0.6;
      -webkit-tap-highlight-color: transparent;
      transition: opacity var(--bk-duration-fast) var(--bk-ease), border-color var(--bk-duration-fast) var(--bk-ease);
    }
    @media (hover: hover) { .thumb:hover { opacity: 0.9; } }
    .thumb:active { opacity: 1; }
    .thumb[aria-current="true"] { opacity: 1; border-color: var(--bk-image-viewer-filmstrip-active, var(--bk-accent-solid)); }
    .thumb:focus { outline: none; }
    /* The filmstrip scrolls, so the ring sits inside the thumbnail. */
    .thumb:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); opacity: 1; }
    .thumb img { display: block; width: 100%; height: 100%; object-fit: cover; }

    @media (max-width: 640px) {
      .frame { inset: 0; }
      .sizer { margin-inline: 0; }
    }
    @media (max-width: 480px) {
      .level, .fit, .actual { display: none; }
      /* The counter, the zoom tools and a few actions fit in one line. */
      .bar, .actions { gap: var(--bk-space-1); }
      .counter { padding-inline: var(--bk-space-1); }
    }
    /* A shaped box can be narrow on a wide screen: its own width counts. */
    @container (max-width: 480px) {
      :host(:is([shaped], :state(details))) :is(.level, .fit, .actual) { display: none; }
    }
    @media (prefers-reduced-motion: reduce) { .frame.animate, .image, .previous.gone { transition: none; } .spinner { animation: none; } }
    @media (forced-colors: active) {
      .viewer { background: Canvas; color: CanvasText; }
      .panel { background: Canvas; color: CanvasText; border-color: CanvasText; }
      .spinner { background: Canvas; }
      .thumb { opacity: 1; border-color: CanvasText; }
      .thumb[aria-current="true"] { border-color: Highlight; outline: 2px solid Highlight; }
    }
  `
	];
	get frame() {
		return this.renderRoot?.querySelector(".frame") ?? null;
	}
	get image() {
		return this.renderRoot?.querySelector(".image") ?? null;
	}
	focus(e) {
		let t = this.renderRoot?.querySelector(".viewer");
		t ? t.focus(e) : this.updateComplete.then(() => this.renderRoot.querySelector(".viewer")?.focus(e));
	}
	previous() {
		this.go(this.index - 1);
	}
	next() {
		this.go(this.index + 1);
	}
	resetZoom() {
		this.silently(() => this.zoomFit());
	}
	get view() {
		let { zoom: e, x: t, y: n } = this.pz.get(), { kx: r, ky: i } = this.pictureScale();
		return {
			zoom: e,
			x: .5 + (t - .5) * r,
			y: .5 + (n - .5) * i
		};
	}
	set view(e) {
		this.pendingView = {
			...this.view,
			...e
		}, this.applyPendingView();
	}
	get naturalWidth() {
		return this.failed ? 0 : this.image?.naturalWidth ?? 0;
	}
	get naturalHeight() {
		return this.failed ? 0 : this.image?.naturalHeight ?? 0;
	}
	actualSize() {
		this.silently(() => this.zoomActual());
	}
	zoomFit() {
		this.pz.set({
			zoom: 1,
			x: .5,
			y: .5
		}), this.apply(!0);
	}
	zoomActual() {
		this.box.w || this.measure(), this.zoomTo(this.actualScale);
	}
	get current() {
		return this.items[this.index];
	}
	get actualScale() {
		return this.natural.w && this.fit.w ? this.natural.w / this.fit.w : 1;
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.resizer.disconnect(), this.observed = null, this.pointers.clear(), cancelAnimationFrame(this.raf), this.raf = 0, cancelAnimationFrame(this.sizeWatch), this.sizeWatch = 0;
	}
	willUpdate(e) {
		let t = this.items.length;
		this.index = L(Math.trunc(this.index) || 0, 0, Math.max(0, t - 1));
		let n = this.hasUpdated && this.renderRoot instanceof ShadowRoot ? this.renderRoot.activeElement : null;
		if (n && (n.matches(".prev") && !this.canStep(-1) || n.matches(".next") && !this.canStep(1)) && this.focus(), e.has("index") || e.has("items")) {
			let e = this.items[this.index], n = e ? {
				key: `${this.index}|${e.full || e.src}`,
				src: e.full || e.src,
				thumb: e.src,
				alt: e.alt
			} : null;
			if (n ? this.shot && this.shot.key !== n.key && (this.failed ? this.previousShot = null : this.loading || (this.previousShot = this.shot)) : this.previousShot = null, this.previousShot?.key === n?.key && (this.previousShot = null), this.newPicture = this.shot?.key !== n?.key, this.shot = n, this.loading = t > 0, this.failed = !1, this.swipeX = 0, this.silently(() => this.pz.set({
				zoom: 1,
				x: .5,
				y: .5
			})), this.zoomed = !1, this.natural = {
				w: 0,
				h: 0
			}, this.ratio = e?.width && e.height ? e.width / e.height : 0, this.naturalSize = e?.width && e.height ? e.width : 0, this.thumbRatio = 0, e) {
				let t = new Image();
				t.src = e.full || e.src, t.complete && t.naturalWidth && t.naturalHeight && (this.loading = !1, this.ratio = t.naturalWidth / t.naturalHeight, this.naturalSize = t.naturalWidth);
			}
		}
		this.loader.set(this.loading), this.slots.has("details") ? this.internals.states.add("details") : this.internals.states.delete("details"), g(this, {
			"--_bk-image-viewer-ratio": String(this.ratio || this.thumbRatio || ""),
			"--_bk-image-viewer-natural": this.naturalSize && this.ratio ? `${this.naturalSize}px` : ""
		});
	}
	updated(e) {
		let t = this.frame;
		if (t !== this.observed && (this.resizer.disconnect(), t && this.resizer.observe(t), this.observed = t), e.has("immersive") && this.dialogKeys.bind(), e.has("index") || e.has("items")) {
			let e = this.image;
			e?.complete && e.naturalWidth && (this.loading || !this.ratio ? queueMicrotask(() => this.onImageLoad()) : this.place.request()), this.apply(!1), this.ratio || this.watchSize(), this.preloadNeighbours(), x(this, () => this.renderRoot.querySelector(".thumb[aria-current=\"true\"]")), this.newPicture && (this.newPicture = !1, u(() => {
				let e = this.renderRoot.querySelector(".details"), t = e?.scrollTop;
				return () => {
					t && e.scrollTo({
						top: 0,
						behavior: "instant"
					});
				};
			})), this.applyPendingView();
		}
	}
	silently(e) {
		let t = this.quiet;
		this.quiet = !0;
		try {
			e();
		} finally {
			this.quiet = t;
		}
	}
	onViewChange() {
		this.quiet || (this.pendingView = null, this.viewChanged = !0);
	}
	pictureScale() {
		return {
			kx: this.fit.w ? this.box.w / this.fit.w : 1,
			ky: this.fit.h ? this.box.h / this.fit.h : 1
		};
	}
	applyPendingView() {
		let e = this.pendingView;
		if (!e || !this.hasUpdated || this.isUpdatePending || !this.frame) return;
		this.measure();
		let { kx: t, ky: n } = this.pictureScale();
		this.silently(() => this.pz.set({
			zoom: e.zoom,
			x: .5 + (e.x - .5) / t,
			y: .5 + (e.y - .5) / n
		})), this.apply(!1), this.ratio && (this.pendingView = null);
	}
	watchSize() {
		cancelAnimationFrame(this.sizeWatch);
		let e = () => {
			this.sizeWatch = 0;
			let t = this.image;
			!t || this.failed || this.ratio || (t.naturalWidth && t.naturalHeight ? (this.ratio = t.naturalWidth / t.naturalHeight, this.naturalSize = t.naturalWidth, this.measure(), this.apply(!1), this.applyPendingView()) : this.sizeWatch = requestAnimationFrame(e));
		};
		this.sizeWatch = requestAnimationFrame(e);
	}
	preloadNeighbours() {
		let e = this.items.length;
		if (!(e < 2)) for (let t of [this.index + 1, this.index - 1]) {
			if (!this.loop && (t < 0 || t >= e)) continue;
			let n = this.items[(t + e) % e], r = n.full || n.src;
			if (this.preloaded.has(r)) continue;
			this.preloaded.add(r);
			let i = new Image();
			i.decoding = "async", i.src = r;
		}
	}
	go(e) {
		let t = this.items.length;
		if (t < 2) return !1;
		let n = this.loop ? (e % t + t) % t : L(e, 0, t - 1);
		return n !== this.index && (this.index = n, m(this, "change", { index: n }), !0);
	}
	canStep(e) {
		let t = this.items.length;
		return t > 1 && (this.loop || (e < 0 ? this.index > 0 : this.index < t - 1)) ? "own" : this.pageable && !(e < 0 ? this.first : this.last) ? "app" : !1;
	}
	step(e) {
		let t = this.canStep(e);
		return t === "own" ? this.go(this.index + e) : t === "app" && m(this, "page", { direction: e < 0 ? "previous" : "next" }, !0), t;
	}
	get panStep() {
		return Math.max(40, this.box.w * .1);
	}
	onKey(e) {
		if (e.composedPath().some((e) => e instanceof Element && e.classList.contains("panel") && e.getRootNode() === this.renderRoot) || e.altKey || e.ctrlKey || e.metaKey) return;
		let t = this.panStep, n = this.zoomed ? {
			ArrowLeft: () => this.panBy(t, 0),
			ArrowRight: () => this.panBy(-t, 0),
			ArrowUp: () => this.panBy(0, t),
			ArrowDown: () => this.panBy(0, -t)
		} : {
			ArrowLeft: () => this.step(-1),
			ArrowRight: () => this.step(1)
		};
		Object.assign(n, {
			Home: () => this.go(0),
			End: () => this.go(this.items.length - 1)
		});
		let r = {
			"+": () => this.zoomTo(this.pz.zoom * M),
			"=": () => this.zoomTo(this.pz.zoom * M),
			"-": () => this.zoomTo(this.pz.zoom / M),
			0: () => this.zoomFit(),
			1: () => this.zoomActual()
		};
		if (r[e.key]) {
			let t = this.pz.get();
			r[e.key]();
			let n = this.pz.get();
			(n.zoom !== t.zoom || n.x !== t.x || n.y !== t.y) && e.preventDefault();
			return;
		}
		let i = n[e.key];
		i && (e.preventDefault(), i());
	}
	measure() {
		let e = this.frame;
		if (!e) return;
		let t = (e.parentElement ?? e).getBoundingClientRect(), n = parseFloat(getComputedStyle(e).left) || 0, r = Math.max(0, t.width - 2 * n), i = t.height;
		this.box = {
			x: t.left + t.width / 2,
			y: t.top + t.height / 2,
			w: r,
			h: i
		};
		let a = this.image;
		if (a?.naturalWidth && a.naturalHeight) {
			let e = Math.min(r / a.naturalWidth, i / a.naturalHeight);
			this.fit = {
				w: a.naturalWidth * e,
				h: a.naturalHeight * e
			}, this.natural = {
				w: a.naturalWidth,
				h: a.naturalHeight
			};
		} else this.fit = this.ratio ? this.ratio > r / i ? {
			w: r,
			h: r / this.ratio
		} : {
			w: i * this.ratio,
			h: i
		} : {
			w: r,
			h: i
		}, this.natural = {
			w: 0,
			h: 0
		};
	}
	offset(e = this.box.w, t = this.box.h) {
		let { zoom: n, x: r, y: i } = this.pz.get();
		return {
			tx: (.5 - r) * e * n,
			ty: (.5 - i) * t * n
		};
	}
	apply(e) {
		this.smooth = e;
		let t = this.pz.zoom > 1.001;
		t !== this.zoomed && (this.zoomed = t), this.raf ||= requestAnimationFrame(() => {
			this.raf = 0;
			let e = this.frame;
			if (!e) return;
			e.classList.toggle("animate", this.smooth);
			let { tx: t, ty: n } = this.offset();
			e.style.transform = `translate3d(${t + this.swipeX}px, ${n}px, 0) scale(${this.pz.zoom})`;
			let r = this.natural.w ? this.pz.zoom / this.actualScale : 0;
			this.image?.classList.toggle("pixelated", r >= j);
			let i = this.renderRoot.querySelector(".level");
			i && (i.textContent = r ? this.formatPercent(r) : ""), this.viewChanged && (this.viewChanged = !1, m(this, "viewchange", this.view));
		});
	}
	formatPercent(e) {
		let t = this.i18n.locale;
		return this.percent?.resolvedOptions().locale !== t && (this.percent = new Intl.NumberFormat(t, {
			style: "percent",
			maximumFractionDigits: 0
		})), this.percent.format(e);
	}
	clampPan() {
		this.silently(() => this.pz.set({}));
	}
	zoomTo(e, t = this.box.x, n = this.box.y, r = !0) {
		this.box.w || this.measure(), this.pz.zoomAt(e, .5 + (t - this.box.x) / this.box.w, .5 + (n - this.box.y) / this.box.h), this.apply(r);
	}
	panBy(e, t) {
		this.box.w || this.measure();
		let { zoom: n, x: r, y: i } = this.pz.get();
		this.pz.set({
			x: r - e / (this.box.w * n),
			y: i - t / (this.box.h * n)
		}), this.apply(!0);
	}
	onWheel(e) {
		if (!this.immersive && !this.zoomed && !e.ctrlKey && !e.metaKey) return;
		e.preventDefault();
		let t = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
		this.zoomTo(this.pz.zoom * Math.exp(-t * (e.ctrlKey ? .01 : .002)), e.clientX, e.clientY, !1);
	}
	onPointerDown(e) {
		if (e.pointerType !== "mouse" || e.button === 0) {
			if (E(e), this.pointers.set(e.pointerId, {
				x: e.clientX,
				y: e.clientY
			}), this.pointers.size === 1) {
				this.measure();
				let { x: t, y: n } = this.pz.get();
				this.drag = {
					x: e.clientX,
					y: e.clientY,
					vx: t,
					vy: n,
					moved: !1
				};
			} else if (this.pointers.size === 2) {
				let [e, t] = [...this.pointers.values()];
				this.pinch = {
					dist: Math.hypot(e.x - t.x, e.y - t.y) || 1,
					zoom: this.pz.zoom,
					x: (e.x + t.x) / 2,
					y: (e.y + t.y) / 2
				}, this.swipeX = 0, this.drag.moved = !0;
			}
		}
	}
	onPointerMove(e) {
		let t = this.pointers.get(e.pointerId);
		if (!t) return;
		if (t.x = e.clientX, t.y = e.clientY, this.pointers.size === 2) {
			let [e, t] = [...this.pointers.values()], n = (e.x + t.x) / 2, r = (e.y + t.y) / 2, { zoom: i, x: a, y: o } = this.pz.get();
			this.pz.set({
				x: a - (n - this.pinch.x) / (this.box.w * i),
				y: o - (r - this.pinch.y) / (this.box.h * i)
			}), this.pinch.x = n, this.pinch.y = r, this.zoomTo(this.pinch.zoom * (Math.hypot(e.x - t.x, e.y - t.y) / this.pinch.dist), n, r, !1);
			return;
		}
		if (this.pointers.size !== 1) return;
		let n = e.clientX - this.drag.x, r = e.clientY - this.drag.y;
		if (!(!this.drag.moved && Math.hypot(n, r) < F)) {
			if (this.drag.moved = !0, this.zoomed) {
				let e = this.pz.zoom;
				this.pz.set({
					x: this.drag.vx - n / (this.box.w * e),
					y: this.drag.vy - r / (this.box.h * e)
				});
			} else (this.items.length > 1 || this.pageable) && (this.swipeX = n);
			this.apply(!1);
		}
	}
	onPointerUp(e) {
		if (!this.pointers.delete(e.pointerId)) return;
		if (this.pointers.size === 1) {
			let [e] = [...this.pointers.values()], { x: t, y: n } = this.pz.get();
			this.drag = {
				x: e.x,
				y: e.y,
				vx: t,
				vy: n,
				moved: !0
			};
			return;
		}
		if (this.pointers.size) return;
		let t = this.swipeX;
		t ? (this.swipeX = 0, (e.type === "pointercancel" || Math.abs(t) <= P || this.step(t < 0 ? 1 : -1) !== "own") && this.apply(!0)) : !this.drag.moved && e.type === "pointerup" && this.onTap(e);
	}
	onTap(e) {
		let t = Math.abs(e.clientX - this.box.x) > this.fit.w / 2 || Math.abs(e.clientY - this.box.y) > this.fit.h / 2;
		if (this.immersive && e.pointerType !== "touch") {
			if (!this.zoomed && t) {
				h(this, "dismiss");
				return;
			}
			let n = T(this.pz.zoom);
			n ? this.zoomTo(n, e.clientX, e.clientY) : this.zoomFit();
			return;
		}
		let n = e.timeStamp, r = this.lastTap;
		n - r.t < I && Math.hypot(e.clientX - r.x, e.clientY - r.y) < 30 ? (this.lastTap = {
			t: 0,
			x: 0,
			y: 0
		}, this.zoomed ? this.zoomFit() : this.zoomTo(N, e.clientX, e.clientY)) : (this.lastTap = {
			t: n,
			x: e.clientX,
			y: e.clientY
		}, !this.zoomed && t && h(this, "dismiss"));
	}
	onImageLoad(e) {
		if (e && e.target !== this.image) return;
		this.loading = !1;
		let t = this.image;
		t?.naturalWidth && t.naturalHeight && (this.ratio = t.naturalWidth / t.naturalHeight, this.naturalSize = t.naturalWidth), this.place.request();
	}
	place = new d(this, () => (this.measure(), () => this.placeImage()));
	placeImage() {
		let e = this.image?.getAttribute("src") ?? "";
		this.preloaded.add(e), this.apply(!1), this.applyPendingView();
		let t = `${this.index}|${e}`;
		t !== this.loadedKey && (this.loadedKey = t, this.dispatchEvent(new Event("load")));
	}
	onThumbLoad(e) {
		let t = e.target;
		t.naturalWidth && t.naturalHeight && (this.thumbRatio = t.naturalWidth / t.naturalHeight);
	}
	onImageError(e) {
		e.target === this.image && (this.loading = !1, this.failed = !0);
	}
	counter(e) {
		if (e > 1) return {
			index: this.index + 1,
			total: e
		};
		let t = Math.trunc(Number(this.total)) || 0, n = Math.trunc(Number(this.position)) || 0;
		return n >= 1 && t >= n ? {
			index: n,
			total: t
		} : null;
	}
	render() {
		let t = this.items[this.index];
		return t ? this.renderViewer(t) : e`<div class="empty" part="base"></div>`;
	}
	renderViewer(n) {
		let r = this.items.length, i = r > 1, a = this.filmstrip && i, o = this.shot ?? {
			key: `${this.index}|${n.full || n.src}`,
			src: n.full || n.src,
			thumb: n.src,
			alt: n.alt
		}, l = this.previousShot ? [this.previousShot, o] : [o], u = !!this.previousShot && this.loading, d = this.counter(r), c = this.slots.has("actions") ? "corner" : "", p = e`<span class="pan" part="pan" role="group" aria-label=${this.panLabel || this.i18n.t("panGroup")} ?hidden=${!this.zoomed}>
          <bk-button variant="ghost" class="control up" size="sm" icon="chevron-up" label=${this.i18n.t("panUp")} @click=${() => this.panBy(0, this.panStep)}></bk-button>
          <bk-button variant="ghost" class="control left" size="sm" icon="chevron-left" label=${this.i18n.t("panLeft")} @click=${() => this.panBy(this.panStep, 0)}></bk-button>
          <bk-button variant="ghost" class="control right" size="sm" icon="chevron-right" label=${this.i18n.t("panRight")} @click=${() => this.panBy(-this.panStep, 0)}></bk-button>
          <bk-button variant="ghost" class="control down" size="sm" icon="chevron-down" label=${this.i18n.t("panDown")} @click=${() => this.panBy(0, -this.panStep)}></bk-button>
        </span>`;
		return e`<div class="viewer" part="base" role="region" tabindex="0"
        aria-label=${this.label || this.i18n.t("imageViewer")} @keydown=${this.onKey}>
      <div class="bar" part="toolbar"><div class="lead">
        <span class="counter" part="counter" aria-live="polite" aria-atomic="true">${d ? e`<span aria-hidden="true">${d.index} / ${d.total}</span><span class="sr-only">${this.i18n.t("imageCounter", d)}</span>` : t}</span>
        <span class="tools">
          <bk-button variant="ghost" class="control" size="lg" label=${this.zoomOutLabel || this.i18n.t("zoomOut")} icon="zoom-out" @click=${() => this.zoomTo(this.pz.zoom / M)}></bk-button>
          <output class="level" part="zoom-level" aria-live="off" aria-label=${this.i18n.t("zoomLevel")}></output>
          <bk-button variant="ghost" class="control" size="lg" label=${this.zoomInLabel || this.i18n.t("zoomIn")} icon="zoom-in" @click=${() => this.zoomTo(this.pz.zoom * M)}></bk-button>
          <bk-button variant="ghost" class="control fit" size="lg" label=${this.fitLabel || this.i18n.t("zoomFit")} icon="fit-screen" @click=${() => this.zoomFit()}></bk-button>
          <bk-button variant="ghost" class="control actual" size="lg" label=${this.actualSizeLabel || this.i18n.t("zoomActual")} icon="actual-size" @click=${() => this.zoomActual()}></bk-button>
        </span></div>
        <span class="actions"><slot name="actions"></slot></span>
      </div>
      <div class="main">
        <div class="sizer" aria-hidden="true"></div>
        <div class="stage ${this.zoomed ? "zoomed" : ""} ${this.immersive ? "steps" : ""}" part="stage" @wheel=${this.onWheel}
          @pointerdown=${this.onPointerDown} @pointermove=${this.onPointerMove}
          @pointerup=${this.onPointerUp} @pointercancel=${this.onPointerUp}>
          <div class="frame ${u ? "swap" : ""}">${s(l, (e) => e.key, (n) => {
			let r = n === o, i = r ? `image ${this.loading ? "" : "loaded"} ${this.failed ? "failed" : ""}` : `previous ${u ? "" : "gone"}`;
			return e`<img class=${i}
              part=${f(r ? "image" : void 0)} src=${n.src} alt=${r ? n.alt : ""} aria-hidden=${f(r ? void 0 : "true")}
              decoding="async" draggable="false" @load=${this.onImageLoad} @error=${this.onImageError}>${r && n.src !== n.thumb ? e`<img
              class="placeholder ${this.ratio ? "shaped" : ""}" src=${n.thumb} alt="" aria-hidden="true" decoding="async" draggable="false" @load=${this.onThumbLoad}>` : t}`;
		})}</div>
          ${this.loader.visible ? e`<span class="spinner"><bk-spinner size="lg"></bk-spinner></span>` : t}
          ${this.failed ? e`<p class="error" role="alert"><bk-icon name="error" size="md"></bk-icon>${this.errorLabel || this.i18n.t("imageError")}</p>` : t}
        </div>
        ${this.immersive ? t : p}
        ${i || this.pageable ? e`
          <bk-button variant="ghost" class="control nav prev" part="nav" size="lg" icon="chevron-left" label=${this.prevLabel || this.i18n.t("previousImage")} ?disabled=${!this.canStep(-1)} @click=${() => this.step(-1)}></bk-button>
          <bk-button variant="ghost" class="control nav next" part="nav" size="lg" icon="chevron-right" label=${this.nextLabel || this.i18n.t("nextImage")} ?disabled=${!this.canStep(1)} @click=${() => this.step(1)}></bk-button>` : t}
      </div>
      <div class="foot" ?hidden=${!n.caption && !a && !(this.immersive && this.zoomed)}>
        ${this.immersive ? p : t}
        ${n.caption ? e`<p class="caption" part="caption">${n.caption}</p>` : t}
        ${a ? e`<div class="filmstrip" part="filmstrip">
          ${this.items.map((t, n) => e`<button type="button" class="thumb" part="thumb" aria-label=${t.alt || this.i18n.t("imageCounter", {
			index: n + 1,
			total: r
		})}
            aria-current=${n === this.index ? "true" : "false"} @click=${() => this.go(n)}>
            <img src=${t.src} alt="" loading="lazy" decoding="async" draggable="false">
          </button>`)}
        </div>` : t}
      </div>
      <div class="panel bk-edges" ?hidden=${!this.slots.has("details")}>
        <div class="details bk-edges-viewport ${c}" part="details" role="group" tabindex="0"
          aria-label=${this.detailsLabel || this.i18n.t("details")}><slot name="details"></slot></div>${y("block")}
      </div>
    </div>`;
	}
};
o("bk-image-viewer", R);
export { R as BkImageViewer };
