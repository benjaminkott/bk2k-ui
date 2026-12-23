import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/late-DPCOhvZi.js";
import "./chunks/if-defined-Cl56BkEC.js";
import "./chunks/slots-BtFY2vtW.js";
import "./chunks/sheet-Bmfw20qP.js";
import "./chunks/popover-base-D8paZPxD.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/shortcuts-B95c3xJg.js";
import "./chunks/registry-CABGb7ur.js";
import "./chunks/bk-icon-S07KCBiH.js";
import "./bk-kbd.js";
import "./chunks/own-text-mpZVnMyX.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/check-Bjv5OWln.js";
import "./chunks/chevron-right-Bzx5RJhM.js";
import "./chunks/close-ARPw07wz.js";
import "./chunks/description-D14tq06x.js";
import "./chunks/external-C2e7NaNp.js";
import "./chunks/label-Cuj7cYQj.js";
import "./chunks/menu-CGA_d85t.js";
import "./bk-menu-label.js";
import "./chunks/typeahead-CTUSPo-a.js";
import "./bk-menu-list.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-C4vAJHj5.js";
import "./chunks/live-Cp7PpI3U.js";
import "./chunks/style-map-B97Ikipr.js";
import "./chunks/counter-x-tcrjcZ.js";
import "./chunks/announcer-6tMlCOq1.js";
import "./chunks/dictation-BC6kj0Z7.js";
import "./chunks/loading-D_ZNj2WS.js";
import "./chunks/field-Dju4ZVjT.js";
import "./chunks/form-control-DprpWYED.js";
import "./chunks/text-field-CKVEMEuH.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/mic-CPhzOPNU.js";
import "./chunks/search-Chl_61WE.js";
import "./chunks/stop-BcX0bdO0.js";
import "./chunks/visibility-CJ-I0AYq.js";
import "./chunks/visibility-off-BhBOA_mj.js";
import "./chunks/bk-input-text-Cxm3jutJ.js";
import "./chunks/host-vars-B8vg3QrR.js";
import "./chunks/hue-Di9wAlus.js";
import "./chunks/info-Cb2yzy2W.js";
import "./chunks/warning-Bdzw586k.js";
import "./bk-status-dot.js";
import "./chunks/image-DcNEJc8Y.js";
import "./chunks/person-CMs4L3gV.js";
import "./chunks/remove-BfjZtp2L.js";
import "./chunks/schedule-D9xA-iaL.js";
import "./bk-avatar.js";
import "./bk-skeleton.js";
import "./chunks/match-DAlKN8fk.js";
import "./chunks/options-CC4ffUE9.js";
import "./chunks/scroll-CoHdMkkf.js";
import "./bk-menu.js";
import "./chunks/keyboard-C9VW1h89.js";
import "./bk-spinner.js";
import "./bk-tooltip.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-DhzMfPbw.js";
import { a as i, i as a, o, t as s } from "./chunks/define-C0eNrWwq.js";
import { n as c } from "./chunks/events-CslF_ewR.js";
import { a as l, n as u, r as d, t as f } from "./chunks/resolve-length-BB4vMBTX.js";
import { i as p, n as m, t as h } from "./chunks/handle-menu-pJM-bGak.js";
import "./bk-menu-context.js";
import "./bk-menu-divider.js";
import "./bk-menu-item.js";
import { c as g, l as _, t as v } from "./chunks/i18n-Bmm0-lrE.js";
import { i as y } from "./chunks/anchor-CTm-xIGo.js";
import { i as b } from "./chunks/command-rZlbOYA9.js";
import { t as x } from "./chunks/state-Dlor7ZAx.js";
import { f as S, t as C } from "./chunks/styles-QZza-cKi.js";
import "./bk-button.js";
import "./chunks/chevron-left-FISOVZJl.js";
import "./chunks/grid-C6gGWllf.js";
// dist/i18n/parts/load/components/bk-split.js
_("en", "components/bk-split", {
	resizePane: "Resize pane {index}",
	sizeCollapse: "Collapse",
	sizeReset: "Reset size",
	sizeRestore: "Restore",
	splitBack: "Back"
}), g("components/bk-split", { de: () => import("./chunks/bk-split-DFLDL0qm.js") });
// dist/components/bk-split.js
var w = /* @__PURE__ */ new Set([
	"TEMPLATE",
	"SCRIPT",
	"STYLE"
]), T = 220, E = 12, D = "cubic-bezier(0.2, 0, 0, 1)", O = () => matchMedia("(prefers-reduced-motion: reduce)").matches, k = (e, t = 0, n = e.length) => e.slice(t, n).reduce((e, t) => e + t, 0), A = (e) => Array(e).fill(1 / e), j = (e, t, n) => Math.min(Math.max(e, t), n), M = (e, t) => e.length === t.length && e.every((e, n) => Math.abs(e - t[n]) < 1e-6), N = (e, t) => Array.isArray(e) && e.length === t && e.every((e) => typeof e == "number");
function P(e) {
	let t = k(e);
	return t > 0 && e.every((e) => Number.isFinite(e) && e >= 0) ? e.map((e) => e / t) : [];
}
function F(e) {
	if (!e?.trim()) return [];
	let t = e.trim().split(/[\s,]+/).map((e) => /^\d*\.?\d+(%|fr)?$/.test(e) ? parseFloat(e) : NaN);
	return t.some(Number.isNaN) ? [] : P(t);
}
var I = class extends n {
	static shadowRootOptions = {
		...n.shadowRootOptions,
		slotAssignment: "manual"
	};
	static properties = {
		orientation: {
			reflect: !0,
			useDefault: !0
		},
		sizes: { converter: {
			fromAttribute: F,
			toAttribute: (e) => e.join(" ")
		} },
		persistKey: { attribute: "persist-key" },
		stackBelow: { attribute: "stack-below" },
		floatBelow: { attribute: "float-below" },
		resizeLabel: { attribute: "resize-label" },
		show: { reflect: !0 },
		backLabel: { attribute: "back-label" },
		moves: { state: !0 }
	};
	menuName = "";
	pressAt = {
		x: 0,
		y: 0
	};
	i18n = new v(this);
	autoAxis = "vertical";
	panes = [];
	fr = [];
	defaults = [];
	restore = /* @__PURE__ */ new WeakMap();
	chosen = /* @__PURE__ */ new WeakSet();
	openers = /* @__PURE__ */ new WeakMap();
	kept = /* @__PURE__ */ new Map();
	measuredAxis = "";
	lastFloats = /* @__PURE__ */ new Set();
	inerted = /* @__PURE__ */ new WeakSet();
	room = 0;
	track = 0;
	width = 0;
	dragging = !1;
	observed = !1;
	ownSizes = !1;
	authored = [];
	loaded = !1;
	stored = new x(this, () => this.persistKey && `split:${this.persistKey}`, { onChange: (e) => {
		if (!this.loaded) return;
		let t = e === void 0 ? this.defaults : N(e, this.panes.length) ? P(e) : null;
		t?.length && !M(t, this.fr) && (this.fr = this.fit(t), this.ownSizes = !0, this.sizes = [...this.fr]);
	} });
	authoredShow;
	showSeen = !1;
	storedShow = new x(this, () => this.persistKey && `split:${this.persistKey}:show`, { onChange: (e) => {
		this.authoredShow ??= this.show, this.show = e === "list" || e === "detail" ? e : this.authoredShow;
	} });
	storedPx = new x(this, () => this.persistKey && `split:${this.persistKey}:px`);
	mutations = i((e) => {
		e.some((e) => e.type === "childList" || e.target.parentElement === this) && this.requestUpdate();
	});
	sizer = o(([e]) => {
		let t = e.contentRect;
		if (this.width = t.width, this.readScale(), this.updateAxis(t.width, t.height), this.updateStacked(), this.updateFloating(), this.stacked) return;
		let n = this.renderRoot.querySelector(".divider"), r = this.axis === "vertical";
		this.track = n ? r ? n.offsetHeight : n.offsetWidth : 0;
		let i = this.room;
		this.room = Math.max(0, (r ? t.height : t.width) - this.track * (this.panes.length - 1));
		let a = this.room > 0 ? this.keepSizes(this.fr, this.measuredAxis === this.axis ? i : 0) : this.fr;
		this.measuredAxis = this.axis;
		let o = this.fit(a);
		M(o, this.fr) || (this.fr = o, this.applyTemplate()), this.syncDividers();
	});
	constructor() {
		super(), this.orientation = "horizontal", this.sizes = [], this.moves = [];
	}
	connectedCallback() {
		super.connectedCallback(), this.mutations.observe(this, {
			childList: !0,
			subtree: !0,
			attributes: !0,
			attributeFilter: [
				"data-min",
				"data-max",
				"data-collapsible",
				"data-keep-size",
				"data-size"
			]
		}), this.addEventListener("pointerdown", this.onPress), this.addEventListener("keydown", this.onEscape), this.hasUpdated && this.observeGrid();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.mutations.disconnect(), this.sizer.disconnect(), this.removeEventListener("pointerdown", this.onPress), this.removeEventListener("keydown", this.onEscape);
	}
	openFloat() {
		for (let e of this.floats()) if (this.fr[e] > 0) return this.panes[e];
		return null;
	}
	onPress = (e) => {
		let t = this.openFloat();
		t && !e.composedPath().includes(t) && this.dismiss(t);
	};
	onEscape = (e) => {
		if (e.key !== "Escape" || e.defaultPrevented || this.dragging) return;
		let t = this.openFloat();
		t && this.dismiss(t);
	};
	dismiss(e) {
		let t = e.contains(y());
		this.toggle(e, !1);
		let n = this.openers.get(e);
		t && n?.isConnected && n.focus();
	}
	static styles = [
		C,
		S,
		m,
		r`
    :host {
      display: block; min-width: 0; min-height: 0;
      --_bk-split-line: var(--bk-split-divider-width, var(--bk-border-width));
      --_bk-split-track: max(var(--bk-split-gap, 0px), var(--_bk-split-line));
      --_bk-split-grab: var(--bk-split-divider-size, 8px);
    }
    .grid {
      display: grid; inline-size: 100%; block-size: 100%;
      grid-template-columns: var(--_bk-split-tpl, auto); grid-template-rows: minmax(0, 1fr);
    }
    :host([axis="vertical"]) .grid { grid-template-columns: minmax(0, 1fr); grid-template-rows: var(--_bk-split-tpl, auto); }
    ::slotted(*) { min-width: 0; min-height: 0; overflow: auto; }
    /* A collapsed pane's padding would still poke out of its 0 track: hide it once the track has closed. */
    ::slotted([data-collapsed]) { visibility: hidden; transition: visibility 0s ${T}ms; }
    /* One pane at a time: a stacked split with \`show\` leaves the other panes out. */
    ::slotted([data-unshown]) { display: none !important; }
    .back { display: none; }
    :host([stacked][show="detail"]) .back { display: flex; justify-content: flex-start; padding-block-start: var(--bk-split-back-padding, var(--bk-space-2)); }
    ::slotted(:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    :host([resizing]) { cursor: col-resize; user-select: none; -webkit-user-select: none; }
    :host([resizing][axis="vertical"]) { cursor: row-resize; }
    :host([resizing]) ::slotted(*) { pointer-events: none; }

    /* Over the sticky parts of the panes (the header of a pane or a table), which touch the line. */
    .divider { position: relative; z-index: 4; cursor: col-resize; touch-action: none; outline: none; --_bk-grip-color: var(--bk-split-divider-hover, var(--bk-accent-solid)); }
    :host([axis="vertical"]) .divider { cursor: row-resize; }
    /* Grab area: wider than the line and the track, overlapping the panes a little. */
    .divider::before {
      content: ""; position: absolute; inset-block: 0; left: 50%; width: max(var(--_bk-split-grab), 100%); translate: -50% 0;
      border-radius: var(--bk-radius-sm);
    }
    /* The visible line. */
    .divider::after {
      content: ""; position: absolute; inset-block: 0; left: 50%; width: var(--_bk-split-line); translate: -50% 0;
      background: var(--bk-split-divider-color, var(--bk-line));
      transition: background-color var(--bk-duration-fast) var(--bk-ease), width var(--bk-duration-fast) var(--bk-ease);
    }
    :host([axis="vertical"]) .divider::before { inset-block: auto; inset-inline: 0; top: 50%; left: 0; width: auto; height: max(var(--_bk-split-grab), 100%); translate: 0 -50%; }
    :host([axis="vertical"]) .divider::after { inset-block: auto; inset-inline: 0; top: 50%; left: 0; width: auto; height: var(--_bk-split-line); translate: 0 -50%; }
    /* Hover lights up after a short delay, so moving the pointer across does not flicker. */
    @media (hover: hover) {
      .divider:hover::after { transition-delay: 150ms; background: var(--bk-split-divider-hover, var(--bk-accent-solid)); width: var(--bk-split-divider-active-width, 3px); }
      :host([axis="vertical"]) .divider:hover::after { width: auto; height: var(--bk-split-divider-active-width, 3px); }
    }
    .divider:focus-visible::after, .divider.active::after {
      background: var(--bk-split-divider-hover, var(--bk-accent-solid)); width: var(--bk-split-divider-active-width, 3px);
    }
    :host([axis="vertical"]) .divider:focus-visible::after,
    :host([axis="vertical"]) .divider.active::after { width: auto; height: var(--bk-split-divider-active-width, 3px); }

    .grid { position: relative; }
    /* A floating pane lies over its neighbour at the edge, on the overlay layer. */
    ::slotted([data-floating]) {
      position: absolute; inset-block: 0; z-index: 5;
      inline-size: min(var(--bk-split-float-width, var(--bk-width-panel)), 100% - var(--bk-split-float-gap, var(--bk-space-8)));
      background: var(--bk-split-float-bg, var(--bk-layer-overlay-bg));
      box-shadow: var(--bk-split-float-shadow, var(--bk-layer-overlay-shadow));
    }
    ::slotted([data-floating="end"]) { inset-inline-end: 0; border-inline-start: var(--bk-border-width) solid var(--bk-split-float-border, var(--bk-layer-overlay-border)); }
    ::slotted([data-floating="start"]) { inset-inline-start: 0; border-inline-end: var(--bk-border-width) solid var(--bk-split-float-border, var(--bk-layer-overlay-border)); }
    /* Closed, it has no track to shrink into: it goes away entirely, whatever display the app gives the pane. */
    ::slotted([data-floating][data-collapsed]) { display: none !important; }
    .divider[hidden] { display: none; }

    :host([stacked]) .grid {
      grid-template-columns: minmax(0, 1fr); grid-template-rows: none; grid-auto-rows: auto; block-size: auto;
      gap: var(--bk-split-stack-gap, var(--bk-space-4));
    }
    :host([stacked]) .divider { display: none; }
    /* One pane at a time: the shown pane fills the block size of the split, like the panes side by side, and scrolls
       inside. In a split without a fixed height the 1fr row takes the height of its content. */
    :host([stacked]:is([show="list"], [show="detail"])) .grid { block-size: 100%; grid-template-rows: minmax(0, 1fr); }
    :host([stacked][show="detail"]) .grid { grid-template-rows: auto minmax(0, 1fr); }

    @media (prefers-reduced-motion: reduce) {
      .divider::after, ::slotted([data-collapsed]) { transition: none; }
    }
    @media (forced-colors: active) {
      .divider::after { background: CanvasText; }
      .divider:hover::after, .divider:focus-visible::after, .divider.active::after { background: Highlight; }
    }
  `
	];
	get axis() {
		return this.orientation === "auto" ? this.autoAxis : this.orientation === "vertical" ? "vertical" : "horizontal";
	}
	paneSize(e) {
		let t = e?.trim();
		if (t) {
			if (t.endsWith("%")) {
				let e = parseFloat(t);
				return Number.isFinite(e) && e > 0 ? { frac: Math.min(e / 100, 1) } : void 0;
			}
			if (d(t)) return this.stepPx[t] ??= l(this, t), { px: this.stepPx[t] };
		}
	}
	paneMin(e, t) {
		let n = this.panes[e];
		if (n?.splitMin) return { px: n.splitMin };
		let r = n?.dataset;
		return this.paneSize((t === "vertical" ? r?.minBlock : r?.minInline) ?? r?.min);
	}
	minPx(e, t) {
		let n = this.paneMin(e, t);
		return n && "px" in n ? n.px : 0;
	}
	stackPx = 0;
	floatPx = 0;
	stepPx = {};
	readScale() {
		this.stepPx = {}, this.stackPx = u(this.stackBelow) ? f(this, this.stackBelow) : 0, this.floatPx = u(this.floatBelow) ? f(this, this.floatBelow) : 0;
	}
	updateAxis(e, t) {
		if (this.orientation !== "auto" || !e || !t) return this.reflectAxis();
		let n = (e) => this.panes.slice(1).reduce((t, n, r) => t + this.minPx(r + 1, e), 0), r = e - this.minPx(0, "horizontal"), i = t - this.minPx(0, "vertical"), a = this.panes.length > 1 && r >= n("horizontal"), o = i >= n("vertical"), s = a && (!o || r * t > e * i) ? "horizontal" : "vertical";
		if (s === this.autoAxis) return this.reflectAxis();
		this.autoAxis = s, this.reflectAxis(), this.applyTemplate(), this.requestUpdate();
	}
	reflectAxis() {
		let e = this.axis === "vertical" ? "vertical" : null;
		this.getAttribute("axis") !== e && (e ? this.setAttribute("axis", e) : this.removeAttribute("axis"));
	}
	get stacked() {
		return this.hasAttribute("stacked");
	}
	willUpdate(e) {
		super.willUpdate(e), this.panes = [...a(this)?.children ?? []].filter((e) => e instanceof HTMLElement && !w.has(e.tagName));
		let t = this.panes.length, n = t !== this.fr.length, r = this.ownSizes;
		if (this.ownSizes = !1, e.has("sizes") && !r && (this.authored = [...this.sizes ?? []]), !n && !e.has("persistKey") && (!e.has("sizes") || r)) return;
		let i = this.authored.length === t ? P(this.authored) : [];
		(!r || n) && (this.defaults = i.length ? i : A(t));
		let o = i.length ? i : A(t);
		this.persistKey && (!this.loaded || n || e.has("persistKey")) && (o = this.load(t) ?? o), this.loaded = !0, this.floating && (this.closeFloats(o), this.lastFloats = this.floats()), this.fr = this.fit(this.room > 0 ? this.keepSizes(o, 0) : o), M(this.sizes ?? [], this.fr) || (this.sizes = [...this.fr]);
	}
	updated(e) {
		super.updated(e);
		let t = this.renderRoot.querySelectorAll("slot");
		this.panes.forEach((e, n) => t[n]?.assign(e)), this.syncFloating(), this.applyTemplate(), this.syncDividers(), this.syncInert(), (e.has("stackBelow") || e.has("floatBelow")) && this.readScale(), e.has("stackBelow") && this.updateStacked(), e.has("show") && this.onShow(e.get("show")), e.has("orientation") && this.reflectAxis(), (e.has("floatBelow") || e.has("orientation")) && this.updateFloating(), (e.has("orientation") || !this.observed) && this.observeGrid();
	}
	observeGrid() {
		let e = this.grid;
		e && (this.sizer.disconnect(), this.sizer.observe(e), this.observed = !0);
	}
	get grid() {
		return this.renderRoot.querySelector(".grid");
	}
	onShow(e) {
		if (this.showSeen && this.show && this.storedShow.set(this.show), this.showSeen = !0, !this.stacked || !this.show || !e || e === this.show) return;
		let t = this.panes[this.show === "detail" ? this.panes.length - 1 : 0];
		if (!t) return;
		let n = [...t.querySelectorAll("*")].find((e) => b(e) || e.matches("h1, h2, h3, [role='heading']")) ?? t;
		n.focus(), n.matches(":focus-within") || n.hasAttribute("tabindex") || (n.tabIndex = -1, n.focus());
	}
	onBack = () => {
		this.show = "list", this.updateComplete.then(() => c(this, "change", {
			sizes: [...this.fr],
			show: "list"
		}));
	};
	updateStacked() {
		let e = this.stackPx > 0 && this.width > 0 && this.width < this.stackPx;
		e !== this.stacked && (this.toggleAttribute("stacked", e), this.syncInert(), this.requestUpdate());
	}
	minOf(e) {
		let t = this.paneMin(e, this.axis);
		return t ? "frac" in t ? t.frac : this.room > 0 && t.px > 0 ? Math.min(t.px / this.room, 1) : 0 : 0;
	}
	maxOf(e) {
		let t = this.paneSize(this.panes[e]?.dataset.max);
		return t ? "frac" in t ? t.frac : this.room > 0 && t.px > 0 ? Math.min(t.px / this.room, 1) : 1 : 1;
	}
	collapsible(e) {
		return !!this.panes[e]?.hasAttribute("data-collapsible");
	}
	toggleOnly(e) {
		return this.panes[e]?.getAttribute("data-collapsible") === "toggle";
	}
	keepsSize(e) {
		return !!this.panes[e]?.hasAttribute("data-keep-size");
	}
	keptPx(e) {
		let t = this.axis, n = this.paneSize(this.panes[e]?.dataset.size), r = n && "px" in n ? n.px : 0;
		return this.kept.get(e)?.[t] ?? this.storedPx.value?.[t]?.[e] ?? (r > 0 ? r : void 0);
	}
	rememberSizes(e = !1) {
		if (this.room <= 0) return;
		let t = this.axis;
		if (this.fr.forEach((e, n) => {
			!this.keepsSize(n) || e <= 0 || this.kept.set(n, {
				...this.kept.get(n),
				[t]: Math.round(e * this.room)
			});
		}), !e || !this.persistKey || ![...this.fr.keys()].some((e) => this.keepsSize(e))) return;
		let n = { ...this.storedPx.value };
		for (let e of ["horizontal", "vertical"]) {
			let t = this.panes.map((t, n) => this.kept.get(n)?.[e] ?? this.storedPx.value?.[e]?.[n] ?? null);
			t.some((e) => e !== null) && (n[e] = t);
		}
		this.storedPx.set(n);
	}
	keepSizes(e, t) {
		let n = e.map((e, t) => t).filter((t) => this.keepsSize(t) && e[t] > 0);
		if (!n.length) return e;
		let r = [...e], i = 0;
		for (let a of n) {
			let n = t > 0 ? e[a] * t : this.keptPx(a);
			n !== void 0 && (r[a] = Math.min(1, n / this.room), i += r[a] - e[a]);
		}
		if (i === 0) return e;
		let a = r.map((e, t) => t).filter((e) => !n.includes(e) && r[e] > 0), o = k(a.map((e) => r[e]));
		if (o <= 0) return e;
		let s = o - i;
		if (s <= 0) return e;
		for (let e of a) r[e] = r[e] / o * s;
		return r;
	}
	fit(e) {
		let t = [...e], n = t.map((e, t) => e > 0 || !this.collapsible(t) ? this.minOf(t) : 0);
		return k(n) >= 1 || (t.forEach((e, r) => {
			let i = e - Math.max(this.maxOf(r), n[r]);
			if (i <= 1e-9) return;
			let a = t.map((e, t) => t).filter((e) => e !== r && t[e] > 0 && t[e] < this.maxOf(e));
			a.length && (t[r] -= i, a.forEach((e) => {
				t[e] += i / a.length;
			}));
		}), t.forEach((e, r) => {
			let i = n[r] - e;
			if (i <= 1e-9) return;
			t[r] = n[r];
			let a = t.map((e, t) => t).filter((e) => e !== r).sort((e, r) => t[r] - n[r] - (t[e] - n[e]));
			for (let e of a) {
				let r = Math.min(i, Math.max(0, t[e] - n[e]));
				if (t[e] -= r, (i -= r) <= 1e-9) break;
			}
		})), t;
	}
	pairBounds(e) {
		let t = this.fr[e] + this.fr[e + 1], n = this.minOf(e), r = this.minOf(e + 1);
		n + r > t && ([n, r] = [n * t / (n + r || 1), r * t / (n + r || 1)]);
		let i = Math.max(n, t - this.maxOf(e + 1)), a = Math.min(t - r, this.maxOf(e));
		return {
			pair: t,
			lo: Math.min(i, a),
			hi: Math.max(i, a),
			minA: n,
			minB: r
		};
	}
	setBorder(e, t, n, r = !1) {
		let { pair: i, lo: a, hi: o, minA: s, minB: c } = this.pairBounds(e);
		r && (t = this.magnet(e, t, i));
		let l = j(t, a, o);
		n && this.collapsible(e) && t < s / 2 && (l = 0), n && this.collapsible(e + 1) && i - t < c / 2 && (l = i);
		let u = [...this.fr];
		u[e] = l, u[e + 1] = i - l, this.fr = u;
	}
	magnet(e, t, n) {
		if (!this.room) return t;
		let [r, i] = [this.defaults[e] ?? 0, this.defaults[e + 1] ?? 0], a = [n / 2, r + i > 0 ? n * r / (r + i) : n / 2], o = E / this.room;
		return a.find((e) => Math.abs(e - t) <= o) ?? t;
	}
	template(e, t = "var(--_bk-split-track)") {
		let n = this.floats();
		return e.map((r, i) => (n.has(i) ? "0px" : `minmax(0, ${(r * 100).toFixed(4)}fr)`) + (i < e.length - 1 ? ` ${n.has(i) || n.has(i + 1) ? "0px" : t} ` : "")).join("");
	}
	get floating() {
		return this.hasAttribute("floating");
	}
	floats() {
		let e = this.panes.length, t = /* @__PURE__ */ new Set();
		return !this.floating || e < 2 || (this.collapsible(0) && t.add(0), this.collapsible(e - 1) && t.add(e - 1)), t;
	}
	updateFloating() {
		let e = this.floatPx > 0 && this.axis !== "vertical" && !this.stacked && this.width > 0 && this.width < this.floatPx;
		e !== this.floating && (this.toggleAttribute("floating", e), e ? this.closeFloats(this.fr) : this.lastFloats.forEach((e) => {
			let t = this.panes[e];
			if (!t || this.chosen.has(t) || this.fr[e] !== 0) return;
			let n = e > 0 ? e - 1 : e + 1, r = Math.min(this.openSize(e), this.fr[n]);
			this.fr[e] = r, this.fr[n] -= r;
		}), this.lastFloats = e ? this.floats() : /* @__PURE__ */ new Set(), this.syncFloating(), this.syncInert(), this.applyTemplate(), this.requestUpdate(), this.emitResize());
	}
	closeFloats(e) {
		this.floats().forEach((t) => {
			let n = this.panes[t];
			if (!n || this.chosen.has(n) || !(e[t] > 0)) return;
			let r = t > 0 ? t - 1 : t + 1;
			this.restore.set(n, e[t]), e[r] += e[t], e[t] = 0;
		});
	}
	syncFloating() {
		let e = this.floats(), t = this.panes.length - 1;
		this.panes.forEach((n, r) => {
			let i = e.has(r) ? r === 0 && t > 0 ? "start" : "end" : null;
			n.getAttribute("data-floating") !== i && (i ? n.setAttribute("data-floating", i) : n.removeAttribute("data-floating"));
		});
	}
	applyTemplate() {
		this.grid?.style.setProperty("--_bk-split-tpl", this.template(this.fr));
	}
	animateTo(e) {
		let t = this.template(this.fr, `${this.track}px`);
		this.fr = e, this.applyTemplate();
		let n = this.grid;
		if (!n || O() || this.stacked || !this.room) return;
		let r = this.axis === "vertical" ? "gridTemplateRows" : "gridTemplateColumns";
		n.animate({ [r]: [t, this.template(e, `${this.track}px`)] }, {
			duration: T,
			easing: D
		});
	}
	dividerHidden(e, t = this.floats()) {
		return t.has(e) || t.has(e + 1) ? !0 : this.toggleOnly(e) && this.fr[e] === 0 || this.toggleOnly(e + 1) && this.fr[e + 1] === 0;
	}
	syncDividers() {
		let e = this.floats();
		this.renderRoot.querySelectorAll(".divider").forEach((t, n) => {
			if (n >= this.fr.length - 1) return;
			let r = this.dividerHidden(n, e);
			t.hidden !== r && (t.hidden = r);
			let { lo: i, hi: a } = this.pairBounds(n), o = (e) => String(Math.round(e * 100));
			t.ariaControlsElements = this.panes[n] ? [this.panes[n]] : null, t.setAttribute("aria-valuenow", o(this.fr[n])), t.setAttribute("aria-valuemin", o(this.collapsible(n) ? 0 : i)), t.setAttribute("aria-valuemax", o(this.collapsible(n + 1) ? this.fr[n] + this.fr[n + 1] : a));
		});
	}
	syncInert() {
		let e = this.stacked, t = this.show === "detail" ? this.panes.length - 1 : this.show === "list" ? 0 : -1;
		this.panes.forEach((n, r) => {
			let i = e && t >= 0 && this.panes.length > 1 && r !== t;
			i !== n.hasAttribute("data-unshown") && n.toggleAttribute("data-unshown", i);
			let a = !e && this.fr[r] === 0 || i, o = !e && this.fr[r] === 0;
			o !== n.hasAttribute("data-collapsed") && n.toggleAttribute("data-collapsed", o), a && !n.inert ? (n.inert = !0, this.inerted.add(n)) : !a && this.inerted.has(n) && (n.inert = !1, this.inerted.delete(n));
		});
	}
	load(e) {
		let t = this.stored.value;
		if (!N(t, e)) return null;
		let n = P(t);
		return n.length ? n : null;
	}
	save() {
		this.stored.set(this.fr.map((e) => Math.round(e * 1e5) / 1e5));
	}
	emitResize() {
		c(this, "resize", { sizes: [...this.fr] });
	}
	commit(e) {
		this.panes.forEach((t, n) => {
			e[n] > 0 && this.fr[n] === 0 && this.restore.set(t, e[n]);
		}), this.syncInert(), this.syncDividers(), this.rememberSizes(!0), this.save(), this.ownSizes = !0, this.sizes = [...this.fr], c(this, "change", { sizes: [...this.fr] });
	}
	onPointerDown(e) {
		if (e.button !== 0 || this.dragging || this.stacked) return;
		let t = e.currentTarget, n = Number(t.dataset.index);
		e.preventDefault(), this.pressAt = {
			x: e.clientX,
			y: e.clientY
		};
		let r = this.axis === "vertical", i = !r && this.matches(":dir(rtl)"), a = this.grid.getBoundingClientRect();
		this.track = r ? t.offsetHeight : t.offsetWidth, this.room = Math.max(1, (r ? a.height : a.width) - this.track * (this.panes.length - 1));
		let o = (e) => r ? e.clientY - a.top : i ? a.right - e.clientX : e.clientX - a.left, s = [...this.fr], c = k(s, 0, n), l = (c + s[n]) * this.room + n * this.track + this.track / 2, u = o(e) - l, d = !0;
		try {
			t.setPointerCapture(e.pointerId);
		} catch {
			d = !1;
		}
		let f = d ? t : window;
		this.dragging = !0, this.toggleAttribute("resizing", !0), t.classList.add("active");
		let p = null, m = !1, h = 0, g = !1, _ = () => {
			h = 0, p === null || g || (this.setBorder(n, p, !0, !m), p = null, this.applyTemplate(), this.syncDividers(), this.syncInert(), this.emitResize());
		}, v = (t) => {
			let r = t;
			r.pointerId === e.pointerId && (p = (o(r) - u - n * this.track - this.track / 2) / this.room - c, m = r.altKey, h ||= requestAnimationFrame(_));
		}, y = () => {
			this.dragging && (f.removeEventListener("pointermove", v), f.removeEventListener("pointerup", y), f.removeEventListener("pointercancel", y), t.removeEventListener("lostpointercapture", y), window.removeEventListener("keydown", b, !0), h && cancelAnimationFrame(h), g || _(), this.dragging = !1, this.toggleAttribute("resizing", !1), t.classList.remove("active"), !g && !M(s, this.fr) && this.commit(s));
		}, b = (n) => {
			n.key === "Escape" && (n.preventDefault(), n.stopPropagation(), g = !0, this.fr = s, this.applyTemplate(), this.syncDividers(), this.syncInert(), this.emitResize(), y(), d && t.hasPointerCapture(e.pointerId) && t.releasePointerCapture(e.pointerId));
		};
		f.addEventListener("pointermove", v, { passive: !0 }), f.addEventListener("pointerup", y, { passive: !0 }), f.addEventListener("pointercancel", y, { passive: !0 }), d && t.addEventListener("lostpointercapture", y, { once: !0 }), window.addEventListener("keydown", b, !0);
	}
	onKeydown(e) {
		if (this.dragging) return;
		let t = Number(e.currentTarget.dataset.index), n = this.axis === "vertical", r = !n && this.matches(":dir(rtl)"), i = n ? "ArrowUp" : r ? "ArrowRight" : "ArrowLeft", a = n ? "ArrowDown" : r ? "ArrowLeft" : "ArrowRight", o = e.shiftKey ? .1 : .01, s = [...this.fr], { pair: c, lo: l, hi: u } = this.pairBounds(t), d = this.fr[t], f = (e, t) => Math.abs(e - t) < 1e-6;
		if (e.key === "ContextMenu" || e.key === "F10" && e.shiftKey) e.preventDefault(), this.openMenu(t, e.currentTarget);
		else {
			switch (e.key) {
				case i:
					this.collapsible(t + 1) && f(d, c) ? this.setBorder(t, u, !1) : this.collapsible(t) && d <= l + 1e-6 ? this.setBorder(t, 0, !0) : this.setBorder(t, d - o, !1);
					break;
				case a:
					this.collapsible(t) && d === 0 ? this.setBorder(t, l, !1) : this.collapsible(t + 1) && d >= u - 1e-6 ? this.setBorder(t, c, !0) : this.setBorder(t, d + o, !1);
					break;
				case "Home":
					this.setBorder(t, l, !1);
					break;
				case "End":
					this.setBorder(t, u, !1);
					break;
				case "Enter":
					e.preventDefault(), this.toggleAt(t);
					return;
				default: return;
			}
			e.preventDefault(), M(s, this.fr) || (this.applyTemplate(), this.emitResize(), this.commit(s));
		}
	}
	toggle(e, t) {
		let n = this.panes.indexOf(e);
		if (n < 0) return !1;
		let r = this.fr[n] > 0;
		if (!this.collapsible(n) || this.stacked || (this.chosen.add(e), t === r)) return r;
		if (!r) {
			let t = y();
			t && !e.contains(t) && this.openers.set(e, t);
		}
		return this.flip(n, n > 0 ? n - 1 : n + 1), this.fr[n] > 0;
	}
	release(e) {
		let t = this.panes.indexOf(e);
		t < 0 || (this.chosen.delete(e), this.collapsible(t) && !this.stacked && this.fr[t] > 0 != !this.floats().has(t) && this.flip(t, t > 0 ? t - 1 : t + 1, !0));
	}
	toggleAt(e) {
		let t = this.collapsible(e) ? e : this.collapsible(e + 1) ? e + 1 : -1;
		t >= 0 && this.flip(t, t === e ? e + 1 : e);
	}
	openSize(e) {
		let t = this.keepsSize(e) && this.room > 0 ? this.keptPx(e) : void 0;
		return t === void 0 ? this.restore.get(this.panes[e]) ?? this.defaults[e] ?? 0 : Math.min(1, t / this.room);
	}
	flip(e, t, n = !1) {
		let r = [...this.fr], i = [...this.fr];
		if (i[e] > 0) i[t] += i[e], i[e] = 0;
		else {
			let n = Math.max(this.openSize(e), this.minOf(e)), r = Math.min(n, i[t] - this.minOf(t));
			if (r <= 0) return;
			i[e] = r, i[t] -= r;
		}
		if (this.animateTo(i), !n) return this.commit(r);
		this.syncInert(), this.syncDividers(), this.requestUpdate(), this.emitResize();
	}
	onDblclick(e) {
		let t = Number(e.currentTarget.dataset.index);
		if ([t, t + 1].find((e) => this.collapsible(e) && this.fr[e] === 0) !== void 0) {
			this.toggleAt(t);
			return;
		}
		let n = [...this.fr], r = this.fit(this.defaults);
		M(n, r) || (this.animateTo(r), this.commit(n));
	}
	setShare(e, t) {
		let n = [...this.fr];
		this.setBorder(e, this.pairBounds(e).pair * t, !1);
		let r = [...this.fr];
		this.fr = n, M(n, r) || (this.animateTo(r), this.commit(n));
	}
	resetSizes() {
		let e = [...this.fr], t = this.fit(this.defaults);
		M(e, t) || (this.animateTo(t), this.commit(e));
	}
	movesOf(e) {
		let { pair: t, lo: n, hi: r } = this.pairBounds(e), i = new Intl.NumberFormat(this.i18n.locale, {
			style: "percent",
			maximumFractionDigits: 0
		}), a = 1e-4, o = [
			.25,
			.5,
			.75
		].map((o) => ({
			key: `share-${o}`,
			label: i.format(o),
			disabled: t * o < n - a || t * o > r + a || Math.abs(this.fr[e] - t * o) < a,
			run: () => this.setShare(e, o)
		}));
		if ([e, e + 1].find((e) => this.collapsible(e)) !== void 0) {
			let t = [e, e + 1].some((e) => this.collapsible(e) && this.fr[e] === 0);
			o.push({
				key: "collapse",
				label: this.i18n.t(t ? "sizeRestore" : "sizeCollapse"),
				run: () => this.toggleAt(e)
			});
		}
		return o.push({
			key: "reset",
			label: this.i18n.t("sizeReset"),
			divider: !0,
			disabled: M(this.fr, this.fit(this.defaults)),
			run: () => this.resetSizes()
		}), o;
	}
	openMenu(e, t, n) {
		this.dragging || this.stacked || (this.menuName = this.label(e + 1), this.moves = this.movesOf(e), p(this, t, n));
	}
	onClick(e) {
		if (e.detail !== 1 || e.button !== 0 || this.dragging || Math.hypot(e.clientX - this.pressAt.x, e.clientY - this.pressAt.y) > 4) return;
		let t = e.currentTarget;
		this.openMenu(Number(t.dataset.index), t, {
			x: e.clientX,
			y: e.clientY
		});
	}
	label(e) {
		return this.resizeLabel ? this.resizeLabel.replace("{index}", String(e)) : this.i18n.t("resizePane", { index: e });
	}
	render() {
		let n = this.panes.length, r = this.axis === "vertical" ? "horizontal" : "vertical", i = this.floats(), a = e`<div class="back" part="back-row"><bk-button variant="ghost" part="back" icon="chevron-left" @click=${this.onBack}>${this.backLabel || this.i18n.t("splitBack")}</bk-button></div>`;
		return e`<div class="grid">${this.panes.map((o, s) => e`${s === n - 1 && n > 1 ? a : t}<slot></slot>${s < n - 1 ? e`<div class="divider" part="divider" role="separator" tabindex="0" data-index=${s} ?hidden=${this.dividerHidden(s, i)}
          aria-orientation=${r} aria-label=${this.label(s + 1)}
          @pointerdown=${this.onPointerDown} @keydown=${this.onKeydown} @click=${this.onClick} @dblclick=${this.onDblclick}><span class="bk-grip" aria-hidden="true"></span></div>` : t}`)}</div>${this.moves.length ? h(this.menuName, this.moves) : t}`;
	}
};
s("bk-split", I);
export { I as BkSplit, F as parseSizes };
