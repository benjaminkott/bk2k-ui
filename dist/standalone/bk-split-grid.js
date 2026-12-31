import "./chunks/tokens-B-dk20vn.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-D1DWc3JQ.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-CE6ENMV5.js";
import { c as i, i as a, o, s, t as p } from "./chunks/define-DhPnT8na.js";
import { t as l } from "./chunks/layout-C9YVmIWa.js";
import { t as u } from "./chunks/style-map-BYZZXTL2.js";
import { t as d } from "./chunks/repeat-DbhVnEkP.js";
import { n as b } from "./chunks/events-CslF_ewR.js";
import { c, t as m } from "./chunks/i18n-CZhU98gG.js";
import { t as h } from "./chunks/announcer-ChnNRclB.js";
import { a as g, r as _ } from "./chunks/drag-DfZO4OpH.js";
import { t as v } from "./chunks/light-styles-mJ1Tgbv6.js";
import { t as y } from "./chunks/state-C-udOcvX.js";
import { f, t as x } from "./chunks/styles-BzahBZEO.js";
import { a as S, c as C, i as w, t as T } from "./chunks/resolve-length-CwcuUiH_.js";
// dist/i18n/parts/en/components/bk-split-grid.js
c("en", "components/bk-split-grid", {
	content: "Content",
	resizeColumn: "Resize column {index}",
	resizeRow: "Resize row {index}",
	sortableCancelled: "Move cancelled. {item} is back at position {position} of {total}.",
	sortableDropped: "{item} dropped. Position {position} of {total}.",
	sortableInstructions: "Press Space or Enter to pick up the item. Use the arrow keys to move it. Press Space or Enter to drop it, or Escape to cancel.",
	sortableMoved: "{item}, position {position} of {total}.",
	sortablePickedUp: "{item} picked up. Position {position} of {total}."
});
// dist/components/bk-split-grid.js
var E = () => matchMedia("(prefers-reduced-motion: reduce)").matches, D = 260, O = 220, k = 150, A = "cubic-bezier(0.2, 0, 0, 1)", j = r`
  @layer bk.components {
    bk-split-grid [data-split-grid-handle] { cursor: var(--bk-split-grid-handle-cursor, grab); touch-action: none; }
    bk-split-grid[dragging] [data-split-grid-handle] { cursor: var(--bk-split-grid-dragging-cursor, grabbing); }
  }
`, M = "a[href], button, summary, input, select, textarea", N = (e) => e ? e.split(/[\s,]+/).map((e) => parseFloat(e)).filter((e) => Number.isFinite(e)) : void 0, P = (e, t) => Array.isArray(e) && e.length === t && e.every((e) => typeof e == "number" && e > 0), F = (e) => {
	let t = e.reduce((e, t) => e + t, 0);
	return e.map((e) => e / t);
}, I = (e) => Array(e).fill(1 / e), L = (e, t) => e.slice(0, t).reduce((e, t) => e + t, 0), R = (e, t, n) => `calc(${e * 100}% + var(--_bk-split-grid-gap) * ${t - e * (n - 1)})`, z = (e, t, n = e.length) => R(L(e, t), t, n), B = (e, t, n = e.length) => R(L(e, t + 1), t, n), V = (e, t) => R(L(e, t + 1), t + .5, e.length), H = class extends a {
	static shadowRootOptions = {
		...n.shadowRootOptions,
		slotAssignment: "manual"
	};
	static properties = {
		min: {
			reflect: !0,
			useDefault: !0
		},
		cols: {
			type: Number,
			reflect: !0,
			useDefault: !0
		},
		rows: {
			type: Number,
			reflect: !0,
			useDefault: !0
		},
		areas: { reflect: !0 },
		sizes: { converter: {
			fromAttribute: N,
			toAttribute: (e) => e?.join(" ")
		} },
		defaultSizes: {
			attribute: "default-sizes",
			converter: { fromAttribute: N }
		},
		rowSizes: {
			attribute: "row-sizes",
			converter: {
				fromAttribute: N,
				toAttribute: (e) => e?.join(" ")
			}
		},
		defaultRowSizes: {
			attribute: "default-row-sizes",
			converter: { fromAttribute: N }
		},
		minRow: {
			attribute: "min-row",
			reflect: !0,
			useDefault: !0
		},
		stackBelow: {
			attribute: "stack-below",
			reflect: !0
		},
		persistKey: { attribute: "persist-key" },
		resizeLabel: { attribute: "resize-label" },
		resizeRowLabel: { attribute: "resize-row-label" },
		label: {},
		scrolling: { state: !0 },
		fit: { state: !0 },
		fr: { state: !0 },
		rfr: { state: !0 }
	};
	i18n = new m(this);
	stored = new y(this, () => this.persistKey && `split-grid:${this.persistKey}:${this.layoutKey}`);
	storedRows = new y(this, () => this.persistKey && `split-grid:${this.persistKey}:${this.layoutKey}:rows:${this.rowCount}`);
	width = 0;
	gapPx = 0;
	minPx = 320;
	minRowPx = 160;
	stackPx = 0;
	readScale() {
		this.minPx = C(this, S(this.min) ? this.min : "lg", 320), this.minRowPx = C(this, S(this.minRow) ? this.minRow : "xs", 160), this.stackPx = w(this.stackBelow) ? T(this, this.stackBelow) : 0;
	}
	lastBoxes = null;
	widthFrame = 0;
	resizing = !1;
	constructor() {
		super(), this.min = "lg", this.minRow = "xs", this.cols = 0, this.rows = 0, this.fit = 0, this.fr = [], this.rfr = [], this.scrolling = !1, this.addEventListener("pointerdown", this.onPaneDown), this.addEventListener("keydown", this.onPaneKey), this.addEventListener("focusin", this.onPaneFocusIn), this.addEventListener("focusout", this.onPaneFocusOut), this.addEventListener("dragstart", this.onNativeDrag);
	}
	get panes() {
		return [...o(this)?.children ?? []].filter((e) => e instanceof HTMLElement && !e.hidden && ![
			"TEMPLATE",
			"SCRIPT",
			"STYLE"
		].includes(e.tagName));
	}
	get zoomedPane() {
		return this.panes.find((e) => e.hasAttribute("data-zoomed")) ?? null;
	}
	get stacked() {
		return this.stackPx > 0 && this.width > 0 && this.width < this.stackPx;
	}
	get template() {
		let e = (this.areas ?? "").split(",").map((e) => e.trim().replace(/\s+/g, " ")).filter(Boolean);
		if (!e.length || this.zoomedPane || this.stacked) return null;
		let t = e[0].split(" ").length;
		return e.some((e) => e.split(" ").length !== t) || this.letters(e).length !== this.panes.length || this.fit && t > this.fit ? null : e;
	}
	letters(e) {
		return [...new Set(e.join(" ").split(" "))];
	}
	get columnCount() {
		let e = this.panes.length;
		if (!e || this.zoomedPane || this.stacked) return 1;
		let t = this.template;
		return t ? t[0].split(" ").length : this.cols > 0 ? Math.min(this.cols, e) : this.rows > 0 ? Math.ceil(e / Math.min(this.rows, e)) : Math.max(1, this.fit ? Math.min(e, this.fit) : e);
	}
	get rowCount() {
		let e = this.panes.length;
		return !e || this.zoomedPane || this.stacked ? 1 : this.template?.length ?? Math.ceil(e / this.columnCount);
	}
	get rowsShare() {
		let e = this.rowCount;
		return e > 1 && (this.rows <= 0 || this.rows === e);
	}
	get matrix() {
		if (this.zoomedPane || this.stacked || !this.panes.length) return null;
		let e = this.template;
		if (e) {
			let t = this.letters(e);
			return e.map((e) => e.split(" ").map((e) => t.indexOf(e)));
		}
		let t = this.columnCount, n = this.panes.length;
		return Array.from({ length: this.rowCount }, (e, r) => Array.from({ length: t }, (e, i) => r * t + i < n ? r * t + i : -1));
	}
	segments() {
		let e = this.matrix;
		if (!e) return [];
		let t = e.length, n = e[0].length, r = [], i = (e, t, n, i) => {
			let a = -1;
			for (let o = 0; o <= n; o++) o < n && i(o) ? a < 0 && (a = o) : a >= 0 && (r.push({
				axis: e,
				index: t,
				from: a,
				to: o - 1
			}), a = -1);
		}, a = (e, t) => e !== t && (e >= 0 || t >= 0);
		for (let r = 0; r < n - 1; r++) i("col", r, t, (t) => a(e[t][r], e[t][r + 1]));
		if (this.rowsShare) for (let r = 0; r < t - 1; r++) i("row", r, n, (t) => a(e[r][t], e[r + 1][t]));
		return r;
	}
	get layoutKey() {
		return this.template?.join(",") ?? String(this.columnCount);
	}
	defaults(e) {
		let t = e === "col" ? this.columnCount : this.rowCount, n = e === "col" ? this.defaultSizes : this.defaultRowSizes;
		return P(n, t) ? F(n) : I(t);
	}
	mutations = s(() => this.requestUpdate());
	sizer = i(([e]) => {
		let { width: t } = e.contentRect, n = this.gapPx, r = t !== this.width;
		r && (cancelAnimationFrame(this.widthFrame), this.widthFrame = requestAnimationFrame(() => {
			this.widthFrame = 0;
		})), this.width = t;
		let i = this.renderRoot.querySelector(".grid");
		this.gapPx = i && parseFloat(getComputedStyle(i).columnGap) || 0, this.readScale();
		let a = Math.max(1, Math.floor((this.width + this.gapPx) / (this.minPx + this.gapPx)));
		a === this.fit ? (r || n !== this.gapPx) && this.requestUpdate() : (this.fit = a, this.updateComplete.then(() => this.emitSizes("resize"))), this.measure()();
	});
	gridHeight = 0;
	gridSizer = i(([e]) => {
		let t = e.contentRect.height;
		Math.abs(t - this.gridHeight) > .5 && (this.gridHeight = t, this.requestUpdate()), this.measure()();
	});
	scrolls = new l(this, () => this.measure());
	measure() {
		let e = this.renderRoot.querySelector(".scroller");
		if (!e) return () => {};
		let t = e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1;
		return () => {
			t !== this.scrolling && (this.scrolling = t);
		};
	}
	firstUpdated() {
		this.gridSizer.observe(this.renderRoot.querySelector(".grid"));
	}
	connectedCallback() {
		super.connectedCallback(), this.mutations.observe(this, {
			childList: !0,
			attributes: !0,
			subtree: !1,
			attributeFilter: ["hidden"]
		}), this.observePanes(), this.sizer.observe(this), v(this, j);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.endDrag(!1), this.mutations.disconnect(), this.paneObserver.disconnect(), this.sizer.disconnect(), this.gridSizer.disconnect(), cancelAnimationFrame(this.widthFrame), this.widthFrame = 0;
	}
	paneObserver = s(() => this.requestUpdate());
	observePanes() {
		this.paneObserver.disconnect();
		for (let e of this.children) this.paneObserver.observe(e, {
			attributes: !0,
			attributeFilter: ["data-zoomed", "hidden"]
		});
	}
	shown = [];
	shownZoom = null;
	shownCols = 0;
	shownRows = 0;
	willUpdate(e) {
		this.width > 0 && (e.has("min") || e.has("minRow") || e.has("stackBelow")) && (this.readScale(), this.fit = Math.max(1, Math.floor((this.width + this.gapPx) / (this.minPx + this.gapPx))));
		let t = this.panes, n = this.zoomedPane, r = t.length !== this.shown.length || t.some((e, t) => e !== this.shown[t]) || n !== this.shownZoom;
		r && this.observePanes(), r && this.drag && (this.panesChanged = !0);
		let i = this.columnCount, a = this.rowCount;
		if (!this.resizing) {
			let e = this.stored.value ?? this.sizes;
			this.fr = P(e, i) ? F(e) : this.defaults("col");
			let t = this.storedRows.value ?? this.rowSizes;
			this.rfr = P(t, a) ? F(t) : this.defaults("row");
		}
		let o = i !== this.shownCols || a !== this.shownRows || e.has("areas") || e.has("rows") || e.has("cols");
		this.hasUpdated && (r || o && !this.widthFrame) && (this.lastBoxes = this.boxes()), this.shown = t, this.shownZoom = n, this.shownCols = i, this.shownRows = a;
	}
	updated() {
		this.panesChanged && (this.panesChanged = !1, this.endDrag(!1));
		let e = this.cells();
		e.forEach(([e, t]) => {
			let n = t.querySelector("slot");
			n.assignedElements()[0] !== e && n.assign(e);
		});
		let t = this.lastBoxes;
		if (this.lastBoxes = null, this.scrolls.request(), !t || E()) return;
		for (let [n, r] of e) {
			if (r.hidden) continue;
			let e = r.getBoundingClientRect(), i = t.get(n);
			if (!i) {
				r.animate([{
					opacity: 0,
					transform: "scale(0.96)"
				}, {
					opacity: 1,
					transform: "none"
				}], {
					duration: O,
					easing: A
				});
				continue;
			}
			let a = i.left - e.left, o = i.top - e.top, s = e.width ? i.width / e.width : 1, p = e.height ? i.height / e.height : 1;
			Math.abs(a) < 1 && Math.abs(o) < 1 && Math.abs(s - 1) < .01 && Math.abs(p - 1) < .01 || r.animate([{
				transformOrigin: "top left",
				transform: `translate(${a}px, ${o}px) scale(${s}, ${p})`
			}, {
				transformOrigin: "top left",
				transform: "none"
			}], {
				duration: D,
				easing: A
			});
		}
		let n = this.renderRoot.getAnimations();
		n.length && Promise.all(n.map((e) => e.finished.catch(() => void 0))).then(this.scrolls.request);
	}
	cells() {
		return [...this.renderRoot.querySelectorAll(".cell")].map((e, t) => [this.shown[t], e]);
	}
	boxes() {
		return new Map(this.cells().filter(([, e]) => !e.hidden).map(([e, t]) => [e, t.getBoundingClientRect()]));
	}
	async leave(e) {
		if (E()) return;
		let t = this.cells().filter(([t]) => e.includes(t)).map(([, e]) => e.animate([{
			opacity: 1,
			transform: "none"
		}, {
			opacity: 0,
			transform: "scale(0.96)"
		}], {
			duration: k,
			easing: "ease-in",
			fill: "forwards"
		}));
		await Promise.all(t.map((e) => e.finished.catch(() => void 0))), setTimeout(() => t.forEach((e) => e.cancel()), 500);
	}
	drag = null;
	panesChanged = !1;
	restoreFocus = 0;
	paneOf(e) {
		return e.composedPath().find((e) => e instanceof HTMLElement && e.parentElement === this && this.shown.includes(e)) ?? null;
	}
	handleOf(e, t) {
		let n = e.composedPath(), r = n.indexOf(t), i = n.slice(0, r < 0 ? n.length : r + 1).find((e) => e instanceof HTMLElement && e.hasAttribute("data-split-grid-handle"));
		if (!i) return null;
		for (let e of n) {
			if (e === i) break;
			if (e instanceof HTMLElement && e.matches("a[href], button, summary, label, input, textarea, select, [contenteditable]:not([contenteditable='false']), [role=button], [role=link], [role=menuitem], [role=checkbox], [role=switch], [role=tab], [role=slider], [role=textbox]") && !i.shadowRoot?.contains(e)) return null;
		}
		return i;
	}
	nameOf(e, t) {
		return (e.dataset.splitGridLabel || e.getAttribute("aria-label") || (t ?? e.querySelector("[data-split-grid-handle]"))?.textContent || "").replace(/\s+/g, " ").trim().slice(0, 80);
	}
	say(e, t, n) {
		h(this.i18n.t(e, {
			item: this.nameOf(t.pane, t.handle),
			position: n + 1,
			total: this.shown.length
		}));
	}
	cellOf(e) {
		return this.renderRoot.querySelectorAll(".cell")[e] ?? null;
	}
	setTarget(e, t) {
		t !== e.to && (e.to !== e.from && this.cellOf(e.to)?.classList.remove("target"), e.to = t, t !== e.from && this.cellOf(t)?.classList.add("target"));
	}
	onPaneDown = (e) => {
		if (this.drag || e.button !== 0 || !e.isPrimary) return;
		let t = this.paneOf(e), n = t && this.handleOf(e, t);
		if (!t || !n) return;
		let r = this.shown.indexOf(t);
		this.drag = {
			keyboard: !1,
			pane: t,
			handle: n,
			from: r,
			to: r,
			started: !1,
			id: e.pointerId,
			x0: e.clientX,
			y0: e.clientY,
			x: e.clientX,
			y: e.clientY,
			offX: 0,
			offY: 0,
			raf: 0,
			rects: null,
			box: null,
			outside: !1
		}, window.addEventListener("pointermove", this.onDragMove, !0), window.addEventListener("pointerup", this.onDragUp, !0), window.addEventListener("pointercancel", this.onDragCancel, !0);
	};
	startDrag(e) {
		e.started = !0;
		try {
			e.handle.setPointerCapture(e.id);
		} catch {}
		this.setAttribute("dragging", ""), this.cellOf(e.from)?.classList.add("dragging"), getSelection()?.removeAllRanges(), document.addEventListener("selectstart", _, !0), window.addEventListener("touchmove", _, { passive: !1 }), window.addEventListener("keydown", this.onDragKey, !0), window.addEventListener("scroll", this.onDragScroll, !0), e.handle.addEventListener("lostpointercapture", this.onDragCancel), this.measureDrag(e);
		let t = this.renderRoot.querySelector(".ghost");
		if (!t) return;
		let n = e.handle.getBoundingClientRect();
		t.textContent = this.nameOf(e.pane, e.handle), t.style.inlineSize = `${Math.round(n.width)}px`, t.style.minBlockSize = `${Math.round(n.height)}px`, t.style.transform = `translate(${Math.round(n.left)}px, ${Math.round(n.top)}px)`, t.showPopover?.();
		let r = t.getBoundingClientRect();
		e.offX = Math.min(Math.max(e.x0 - n.left, 0), r.width), e.offY = Math.min(Math.max(e.y0 - n.top, 0), r.height), e.ghostW = r.width, e.ghostH = r.height;
	}
	measureDrag(e) {
		e.rects = [...this.renderRoot.querySelectorAll(".cell")].map((e) => e.hidden ? null : e.getBoundingClientRect()), e.box = (this.renderRoot.querySelector(".scroller") ?? this).getBoundingClientRect();
	}
	onDragScroll = () => {
		this.drag && (this.drag.rects = null);
	};
	onDragMove = (e) => {
		let t = this.drag;
		if (t && !t.keyboard && e.pointerId === t.id) {
			if (t.x = e.clientX, t.y = e.clientY, !t.started) {
				if (Math.hypot(t.x - t.x0, t.y - t.y0) < 4) return;
				this.startDrag(t);
			}
			e.preventDefault(), t.raf ||= requestAnimationFrame(() => this.dragFrame(t));
		}
	};
	dragFrame(e, t = !1) {
		if (e.raf = 0, this.drag !== e) return;
		e.rects || this.measureDrag(e);
		let n = this.renderRoot.querySelector(".ghost");
		if (n) {
			let t = Math.min(Math.max(e.x - e.offX, 0), Math.max(0, window.innerWidth - (e.ghostW ?? 0))), r = Math.min(Math.max(e.y - e.offY, 0), Math.max(0, window.innerHeight - (e.ghostH ?? 0)));
			n.style.transform = `translate(${Math.round(t)}px, ${Math.round(r)}px)`;
		}
		let r = e.box;
		if (!(e.x >= r.left && e.x <= r.right && e.y >= r.top && e.y <= r.bottom)) {
			this.setTarget(e, e.from), e.outside = !0, t || this.emitOutside("dragoutside", e, !1);
			return;
		}
		let i = e.rects.findIndex((t) => !!t && e.x >= t.left && e.x <= t.right && e.y >= t.top && e.y <= t.bottom);
		this.setTarget(e, i < 0 ? e.from : i), e.outside && (e.outside = !1, this.emitOutside("dragoutside", e, !0));
	}
	emitOutside(e, t, n) {
		let r = {
			pane: t.pane,
			clientX: t.x,
			clientY: t.y
		};
		e === "dropoutside" ? b(this, e, r) : b(this, e, {
			...r,
			inside: n
		});
	}
	onDragUp = (e) => {
		let t = this.drag;
		t && !t.keyboard && e.pointerId === t.id && (t.started ? (t.x = e.clientX, t.y = e.clientY, cancelAnimationFrame(t.raf), this.dragFrame(t, !0), g(), this.endDrag(!0)) : this.endDrag(!1));
	};
	onDragCancel = (e) => {
		let t = this.drag;
		t && !t.keyboard && e.pointerId === t.id && this.endDrag(!1);
	};
	onDragKey = (e) => {
		e.key === "Escape" && this.drag?.started && !this.drag.keyboard && (e.preventDefault(), e.stopPropagation(), this.endDrag(!1));
	};
	onNativeDrag = (e) => {
		this.drag && !this.drag.keyboard && e.preventDefault();
	};
	endDrag(e) {
		let t = this.drag;
		if (!t || (this.drag = null, cancelAnimationFrame(t.raf), window.removeEventListener("pointermove", this.onDragMove, !0), window.removeEventListener("pointerup", this.onDragUp, !0), window.removeEventListener("pointercancel", this.onDragCancel, !0), window.removeEventListener("keydown", this.onDragKey, !0), window.removeEventListener("scroll", this.onDragScroll, !0), window.removeEventListener("touchmove", _), document.removeEventListener("selectstart", _, !0), t.handle.removeEventListener("lostpointercapture", this.onDragCancel), !t.started && !t.keyboard)) return;
		t.handle.hasPointerCapture?.(t.id) && t.handle.releasePointerCapture(t.id), this.removeAttribute("dragging");
		for (let e of this.renderRoot.querySelectorAll(".cell")) e.classList.remove("dragging", "target");
		let n = this.renderRoot.querySelector(".ghost");
		if (n?.matches(":popover-open") && n.hidePopover(), t.outside) {
			e && this.emitOutside("dropoutside", t, !1), this.emitOutside("dragoutside", t, !0);
			return;
		}
		if (!e || t.to === t.from) {
			t.keyboard && this.say(e ? "sortableDropped" : "sortableCancelled", t, t.from);
			return;
		}
		let r = this.shown.filter((e) => e !== t.pane);
		if (r.splice(t.to, 0, t.pane), !b(this, "reorder", {
			pane: t.pane,
			from: t.from,
			to: t.to,
			order: r
		}, !0)) this.say("sortableCancelled", t, t.from);
		else if (this.say("sortableDropped", t, t.to), t.keyboard) {
			let e = t.handle;
			cancelAnimationFrame(this.restoreFocus), this.updateComplete.then(() => {
				this.restoreFocus = requestAnimationFrame(() => {
					e.isConnected && !e.matches(":focus-within") && e.focus({ preventScroll: !0 });
				});
			});
		}
	}
	keyHandle(e, t) {
		let n = this.handleOf(e, t);
		return n && e.composedPath()[0] === n && !n.matches(M) ? n : null;
	}
	onPaneFocusIn = (e) => {
		let t = this.paneOf(e), n = t && this.keyHandle(e, t);
		n && !n.hasAttribute("aria-description") && n.setAttribute("aria-description", this.i18n.t("sortableInstructions"));
	};
	onPaneFocusOut = (e) => {
		let t = this.drag;
		if (!t?.keyboard) return;
		let n = e.relatedTarget;
		n && t.pane.contains(n) || this.endDrag(!1);
	};
	onPaneKey = (e) => {
		let t = this.drag;
		if (!t) {
			if (e.key !== " " && e.key !== "Enter" || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
			let t = this.paneOf(e), n = t && this.keyHandle(e, t);
			if (!t || !n || this.zoomedPane || this.shown.length < 2) return;
			e.preventDefault(), e.stopPropagation();
			let r = this.shown.indexOf(t);
			this.drag = {
				keyboard: !0,
				pane: t,
				handle: n,
				from: r,
				to: r,
				started: !0,
				id: -1,
				x0: 0,
				y0: 0,
				x: 0,
				y: 0,
				offX: 0,
				offY: 0,
				raf: 0,
				rects: null,
				box: null,
				outside: !1
			}, this.cellOf(r)?.classList.add("dragging"), this.say("sortablePickedUp", this.drag, r);
			return;
		}
		if (!t.keyboard) return;
		let n = this.shown.length - 1, r = this.matches(":dir(rtl)"), i = t.to;
		switch (e.key) {
			case " ":
			case "Enter":
				e.preventDefault(), e.stopPropagation(), this.endDrag(!0);
				return;
			case "Escape":
				e.preventDefault(), e.stopPropagation(), this.endDrag(!1);
				return;
			case "Tab":
				this.endDrag(!1);
				return;
			case r ? "ArrowRight" : "ArrowLeft":
				i = Math.max(0, i - 1);
				break;
			case r ? "ArrowLeft" : "ArrowRight":
				i = Math.min(n, i + 1);
				break;
			case "ArrowUp":
				i = this.vertical(i, -1);
				break;
			case "ArrowDown":
				i = this.vertical(i, 1);
				break;
			case "Home":
				i = 0;
				break;
			case "End":
				i = n;
				break;
			default: return;
		}
		e.preventDefault(), e.stopPropagation(), i !== t.to && (this.setTarget(t, i), this.cellOf(i)?.scrollIntoView({
			block: "nearest",
			inline: "nearest"
		}), this.say("sortableMoved", t, i));
	};
	vertical(e, t) {
		let n = [...this.renderRoot.querySelectorAll(".cell")].map((e) => e.getBoundingClientRect()), r = n[e];
		if (!r) return e;
		let i = r.left + r.width / 2, a = e, o = 1e400;
		return n.forEach((n, s) => {
			if (s === e || n.width === 0 || !(t < 0 ? n.bottom <= r.top + 1 : n.top >= r.bottom - 1)) return;
			let p = Math.abs(t < 0 ? r.top - n.bottom : n.top - r.bottom) * 4 + Math.abs(n.left + n.width / 2 - i);
			p < o && (o = p, a = s);
		}), a;
	}
	emitSizes(e) {
		b(this, e, {
			sizes: [...this.fr],
			rowSizes: [...this.rfr]
		});
	}
	commit(e) {
		e === "col" ? (this.sizes = [...this.fr], this.persistKey && this.stored.set([...this.fr])) : (this.rowSizes = [...this.rfr], this.persistKey && this.storedRows.set([...this.rfr])), this.emitSizes("change");
	}
	tracks(e) {
		return e === "col" ? this.fr : this.rfr;
	}
	room(e) {
		let t = this.renderRoot.querySelector(".grid")?.getBoundingClientRect(), n = e === "col" ? t?.width ?? this.width : t?.height ?? 0;
		return Math.max(1, n - this.gapPx * (this.tracks(e).length - 1));
	}
	bounds(e, t, n) {
		let r = this.tracks(e), i = r[t] + r[t + 1], a = Math.min((e === "col" ? this.minPx : this.minRowPx) / n, i / 2);
		return {
			pair: i,
			lo: a,
			hi: i - a
		};
	}
	setBorder(e, t, n, r) {
		let { pair: i, lo: a, hi: o } = this.bounds(e, t, r), s = Math.min(Math.max(n, a), o), p = [...this.tracks(e)];
		p[t] = s, p[t + 1] = i - s, e === "col" ? this.fr = p : this.rfr = p;
	}
	dividerOf(e) {
		let t = e.currentTarget;
		return {
			el: t,
			axis: t.dataset.axis,
			i: Number(t.dataset.index)
		};
	}
	onDividerDown(e) {
		if (e.button !== 0) return;
		e.preventDefault();
		let { el: t, axis: n, i: r } = this.dividerOf(e), i = this.renderRoot.querySelector(".grid").getBoundingClientRect(), a = this.matches(":dir(rtl)"), o = this.room(n), s = L(this.tracks(n), r), p = !0;
		try {
			t.setPointerCapture(e.pointerId);
		} catch {
			p = !1;
		}
		let l = p ? t : window;
		this.resizing = !0, this.setAttribute("resizing", n), t.classList.add("active");
		let u = 0, d = null, b = () => {
			u = 0, d !== null && (this.setBorder(n, r, d, o), d = null, this.emitSizes("resize"));
		}, c = (t) => {
			t.pointerId === e.pointerId && (d = ((n === "row" ? t.clientY - i.top : a ? i.right - t.clientX : t.clientX - i.left) - this.gapPx * (r + .5)) / o - s, u ||= requestAnimationFrame(b));
		}, m = (r) => {
			(r.pointerId === void 0 || r.pointerId === e.pointerId) && (l.removeEventListener("pointermove", c), l.removeEventListener("pointerup", m), l.removeEventListener("pointercancel", m), t.removeEventListener("lostpointercapture", m), u && cancelAnimationFrame(u), b(), this.resizing = !1, this.removeAttribute("resizing"), t.classList.remove("active"), this.commit(n));
		};
		l.addEventListener("pointermove", c), l.addEventListener("pointerup", m), l.addEventListener("pointercancel", m), p && t.addEventListener("lostpointercapture", m, { once: !0 });
	}
	onDividerKey(e) {
		let { axis: t, i: n } = this.dividerOf(e), r = this.matches(":dir(rtl)"), i = this.room(t), { lo: a, hi: o } = this.bounds(t, n, i), s = e.shiftKey ? .1 : .01, p = this.tracks(t), l = p[n], u = p.join(), d = t === "row" ? "ArrowUp" : r ? "ArrowRight" : "ArrowLeft", b = t === "row" ? "ArrowDown" : r ? "ArrowLeft" : "ArrowRight";
		switch (e.key) {
			case d:
				this.setBorder(t, n, l - s, i);
				break;
			case b:
				this.setBorder(t, n, l + s, i);
				break;
			case "Home":
				this.setBorder(t, n, a, i);
				break;
			case "End":
				this.setBorder(t, n, o, i);
				break;
			default: return;
		}
		e.preventDefault(), this.tracks(t).join() !== u && (this.emitSizes("resize"), this.commit(t));
	}
	onDividerReset(e) {
		let { axis: t } = this.dividerOf(e), n = this.defaults(t);
		n.join() !== this.tracks(t).join() && (t === "col" ? this.fr = n : this.rfr = n, this.commit(t));
	}
	dividerLabel(e, t) {
		let n = e === "col" ? this.resizeLabel : this.resizeRowLabel;
		return n ? n.replace("{index}", String(t)) : this.i18n.t(e === "col" ? "resizeColumn" : "resizeRow", { index: t });
	}
	static styles = [
		x,
		f,
		r`
    :host {
      --_bk-split-grid-gap: var(--bk-split-grid-gap, var(--bk-space-components));
      display: flex; min-width: 0; min-height: 0;
    }
    .scroller {
      flex: 1; display: flex; min-width: 0; min-height: 0; overflow: auto; outline: none;
      padding: var(--bk-split-grid-inset, var(--bk-space-1));
    }
    .scroller:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    :host([resizing]) { cursor: col-resize; user-select: none; -webkit-user-select: none; }
    :host([resizing="row"]) { cursor: row-resize; }
    :host([resizing]) .cell { pointer-events: none; }
    .grid { position: relative; flex: 1; min-width: 0; min-height: 0; display: grid; gap: var(--_bk-split-grid-gap); grid-auto-rows: minmax(0, 1fr); }
    .grid.stacked { grid-auto-rows: minmax(var(--bk-split-grid-stack-min, 480px), 1fr); }
    .cell { position: relative; display: flex; flex-direction: column; min-width: 0; min-height: 0; }
    .cell[hidden] { display: none; }
    ::slotted(*) { flex: 1; min-width: 0; min-height: 0; }

    /* The gap between two panes is the grip; its line shows while hovered, focused or dragged. */
    .divider { position: absolute; z-index: 4; touch-action: none; outline: none; --_bk-grip-color: var(--bk-split-grid-divider-active, var(--bk-accent-solid)); }
    .divider.col { inline-size: var(--_bk-split-grid-gap); translate: -50% 0; cursor: col-resize; }
    :host(:dir(rtl)) .divider.col { translate: 50% 0; }
    .divider.row { block-size: var(--_bk-split-grid-gap); translate: 0 -50%; cursor: row-resize; }
    .divider::after {
      content: ""; position: absolute; border-radius: var(--bk-radius-full);
      background: transparent; transition: background-color var(--bk-duration-fast) var(--bk-ease);
    }
    .divider.col::after {
      inset-block: var(--bk-split-grid-divider-inset, var(--bk-space-5)); left: 50%;
      inline-size: var(--bk-split-grid-divider-width, 3px); translate: -50% 0;
    }
    .divider.row::after {
      inset-inline: var(--bk-split-grid-divider-inset, var(--bk-space-5)); top: 50%;
      block-size: var(--bk-split-grid-divider-width, 3px); translate: 0 -50%;
    }
    @media (hover: hover) { .divider:hover::after { background: var(--bk-split-grid-divider-color, var(--bk-line-hover)); } }
    .divider.active::after, .divider:focus-visible::after { background: var(--bk-split-grid-divider-active, var(--bk-accent-solid)); }
    @media (prefers-reduced-motion: reduce) { .divider::after { transition: none; } }

    /* Moving a pane: the lifted pane, the drop mark and the ghost that follows the pointer. */
    :host([dragging]) { user-select: none; -webkit-user-select: none; }
    .cell.dragging { opacity: var(--bk-split-grid-drag-opacity, 0.45); }
    .cell.target {
      outline: var(--bk-split-grid-drop-width, var(--bk-focus-width)) solid var(--bk-split-grid-drop-color, var(--bk-accent-solid));
      outline-offset: var(--bk-focus-offset);
      border-radius: var(--bk-split-grid-drop-radius, var(--bk-radius-container, var(--bk-radius-lg)));
    }
    .ghost {
      position: fixed; inset: 0 auto auto 0; margin: 0; pointer-events: none;
      max-inline-size: var(--bk-split-grid-ghost-max-width, var(--bk-measure-display));
      align-items: center; overflow: hidden; white-space: nowrap; text-overflow: ellipsis;
      padding: 0 var(--bk-split-grid-ghost-padding, var(--bk-space-3));
      color: var(--bk-split-grid-ghost-color, var(--bk-text)); font: inherit; font-size: var(--bk-type-small); font-weight: var(--bk-weight-medium);
      line-height: var(--bk-line-height-body);
      background: var(--bk-split-grid-ghost-bg, var(--bk-layer-overlay-bg));
      border: var(--bk-border-width) solid var(--bk-split-grid-ghost-border, var(--bk-layer-overlay-border));
      border-radius: var(--bk-split-grid-ghost-radius, var(--bk-radius-md));
      box-shadow: var(--bk-split-grid-ghost-shadow, var(--bk-layer-overlay-shadow), var(--bk-ring-focus));
      cursor: var(--bk-split-grid-dragging-cursor, grabbing);
    }
    .ghost:popover-open { display: flex; }
    @media (forced-colors: active) {
      .divider.active::after, .divider:focus-visible::after { background: Highlight; }
      .cell.target { outline-color: Highlight; }
    }
  `
	];
	render() {
		let n = this.shown, r = this.shownZoom, i = this.stacked, a = this.columnCount, o = this.rowCount, s = this.template, p = s ? this.letters(s) : [], l = this.fr.length === a ? this.fr : I(a), b = this.rowsShare, c = b || this.rows <= 0 ? o : Math.max(1, Math.min(this.rows, n.length)), m = b && this.rfr.length === o ? this.rfr : Array(o).fill(1 / c), h = !!r || i, g = h ? "minmax(0, 1fr)" : l.map((e) => `minmax(0, ${e}fr)`).join(" "), _ = "var(--_bk-split-grid-gap)", v = h ? {} : b ? { gridTemplateRows: m.map((e) => `minmax(0, ${e}fr)`).join(" ") } : this.rows > 0 ? { gridAutoRows: `calc((100% - ${_} * ${Math.min(this.rows, n.length) - 1}) / ${Math.min(this.rows, n.length)})` } : {}, y = h || a < 2 ? "0" : `calc(${this.minPx / Math.min(...l)}px + ${_} * ${a - 1})`, f = b ? `calc(${this.minRowPx / Math.min(...m)}px + ${_} * ${o - 1})` : "0", x = s ? { gridTemplateAreas: s.map((e) => `"${e}"`).join(" ") } : {}, S = (e) => String(Math.round(e * 100)), C = (e) => Math.max(1, (e === "col" ? this.width : this.gridHeight) - this.gapPx * ((e === "col" ? a : o) - 1)), w = (e, t, n) => t === 0 ? "0" : z(e, t, n), T = (e, t, n) => t === e.length - 1 && n === e.length ? "0" : `calc(100% - ${B(e, t, n)})`;
		return e`<div class="scroller" part="scroller" @scroll=${this.onDragScroll} role=${this.scrolling ? "region" : t} tabindex=${this.scrolling ? "0" : t}
        aria-label=${this.scrolling ? this.label || this.i18n.t("content") : t}><div class="grid ${i ? "stacked" : ""}" style=${u({
			gridTemplateColumns: g,
			minWidth: y,
			minHeight: f,
			...v,
			...x
		})}>
        ${d(n, (e) => e, (t, n) => e`<div class="cell" part="cell" style=${u({ gridArea: s ? p[n] : void 0 })} ?hidden=${!!r && r !== t}><slot></slot></div>`)}
        ${this.segments().map(({ axis: t, index: n, from: r, to: i }) => {
			let o = t === "col" ? l : m, s = t === "col" ? m : l, { lo: p, hi: d } = this.bounds(t, n, C(t)), b = t === "col" ? {
				insetInlineStart: V(o, n),
				insetBlockStart: w(s, r, c),
				insetBlockEnd: T(s, i, c)
			} : {
				insetBlockStart: V(o, n),
				insetInlineStart: w(s, r, a),
				insetInlineEnd: T(s, i, a)
			};
			return e`<div class="divider ${t}" part="divider" role="separator" tabindex="0" aria-orientation=${t === "col" ? "vertical" : "horizontal"}
            aria-label=${this.dividerLabel(t, n + 1)} aria-valuenow=${S(o[n])} aria-valuemin=${S(p)} aria-valuemax=${S(d)}
            data-axis=${t} data-index=${n} style=${u(b)}
            @pointerdown=${this.onDividerDown} @keydown=${this.onDividerKey} @dblclick=${this.onDividerReset}><span class="bk-grip" aria-hidden="true"></span></div>`;
		})}
      </div></div><div class="ghost" part="ghost" popover="manual" aria-hidden="true"></div>`;
	}
};
p("bk-split-grid", H);
export { H as BkSplitGrid };
