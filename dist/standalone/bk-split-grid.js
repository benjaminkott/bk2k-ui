import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/style-map-BMvn17E7.js";
import { t as a } from "./chunks/repeat-Dxf3qZZl.js";
import { i as o, n as s, r as c, t as l } from "./chunks/define-CzVPD4Zi.js";
import { n as u } from "./chunks/events-DQ4e9cPN.js";
import { t as d } from "./chunks/i18n-CNsBRNPu.js";
import { t as f } from "./chunks/state-XYmTmnOw.js";
import { d as p, t as m } from "./chunks/styles-DwSR-9a3.js";
// dist/components/bk-split-grid.js
var h = () => matchMedia("(prefers-reduced-motion: reduce)").matches, g = 260, _ = 220, v = 150, y = "cubic-bezier(0.2, 0, 0, 1)", b = (e) => e ? e.split(/[\s,]+/).map((e) => parseFloat(e)).filter((e) => Number.isFinite(e)) : void 0, x = (e, t) => Array.isArray(e) && e.length === t && e.every((e) => typeof e == "number" && e > 0), S = (e) => {
	let t = e.reduce((e, t) => e + t, 0);
	return e.map((e) => e / t);
}, C = (e) => Array(e).fill(1 / e), w = (e, t) => e.slice(0, t).reduce((e, t) => e + t, 0), T = (e, t, n) => `calc(${e * 100}% + var(--_bk-split-grid-gap) * ${t - e * (n - 1)})`, E = (e, t, n = e.length) => T(w(e, t), t, n), D = (e, t, n = e.length) => T(w(e, t + 1), t, n), O = (e, t) => T(w(e, t + 1), t + .5, e.length), k = class extends n {
	static shadowRootOptions = {
		...n.shadowRootOptions,
		slotAssignment: "manual"
	};
	static properties = {
		min: {
			type: Number,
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
			fromAttribute: b,
			toAttribute: (e) => e?.join(" ")
		} },
		defaultSizes: {
			attribute: "default-sizes",
			converter: { fromAttribute: b }
		},
		rowSizes: {
			attribute: "row-sizes",
			converter: {
				fromAttribute: b,
				toAttribute: (e) => e?.join(" ")
			}
		},
		defaultRowSizes: {
			attribute: "default-row-sizes",
			converter: { fromAttribute: b }
		},
		minRow: {
			type: Number,
			attribute: "min-row",
			reflect: !0,
			useDefault: !0
		},
		stackBelow: {
			type: Number,
			attribute: "stack-below",
			reflect: !0,
			useDefault: !0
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
	i18n = new d(this);
	stored = new f(this, () => this.persistKey && `split-grid:${this.persistKey}:${this.layoutKey}`);
	storedRows = new f(this, () => this.persistKey && `split-grid:${this.persistKey}:${this.layoutKey}:rows:${this.rowCount}`);
	width = 0;
	gapPx = 0;
	lastBoxes = null;
	resizing = !1;
	constructor() {
		super(), this.min = 320, this.minRow = 160, this.cols = 0, this.rows = 0, this.stackBelow = 0, this.fit = 0, this.fr = [], this.rfr = [], this.scrolling = !1;
	}
	get panes() {
		return [...s(this)?.children ?? []].filter((e) => e instanceof HTMLElement && !e.hidden && ![
			"TEMPLATE",
			"SCRIPT",
			"STYLE"
		].includes(e.tagName));
	}
	get zoomedPane() {
		return this.panes.find((e) => e.hasAttribute("data-zoomed")) ?? null;
	}
	get stacked() {
		return this.stackBelow > 0 && this.width > 0 && this.width < this.stackBelow;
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
		return x(n, t) ? S(n) : C(t);
	}
	mutations = c(() => this.requestUpdate());
	sizer = o(([e]) => {
		this.width = e.contentRect.width;
		let t = this.renderRoot.querySelector(".grid");
		this.gapPx = t && parseFloat(getComputedStyle(t).columnGap) || 0;
		let n = Math.max(1, Math.floor((this.width + this.gapPx) / (this.min + this.gapPx)));
		n === this.fit ? this.requestUpdate() : (this.fit = n, this.updateComplete.then(() => this.emitSizes("resize"))), this.measure();
	});
	gridHeight = 0;
	gridSizer = o(([e]) => {
		let t = e.contentRect.height;
		Math.abs(t - this.gridHeight) > .5 && (this.gridHeight = t, this.requestUpdate()), this.measure();
	});
	measure() {
		let e = this.renderRoot.querySelector(".scroller");
		if (!e) return;
		let t = e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1;
		t !== this.scrolling && (this.scrolling = t);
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
		}), this.observePanes(), this.sizer.observe(this);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.mutations.disconnect(), this.paneObserver.disconnect(), this.sizer.disconnect(), this.gridSizer.disconnect();
	}
	paneObserver = c(() => this.requestUpdate());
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
		let t = this.panes, n = this.zoomedPane, r = t.length !== this.shown.length || t.some((e, t) => e !== this.shown[t]) || n !== this.shownZoom;
		r && this.observePanes();
		let i = this.columnCount, a = this.rowCount;
		if (!this.resizing) {
			let e = this.stored.value ?? this.sizes;
			this.fr = x(e, i) ? S(e) : this.defaults("col");
			let t = this.storedRows.value ?? this.rowSizes;
			this.rfr = x(t, a) ? S(t) : this.defaults("row");
		}
		this.hasUpdated && (r || i !== this.shownCols || a !== this.shownRows || e.has("areas") || e.has("rows") || e.has("cols")) && (this.lastBoxes = this.boxes()), this.shown = t, this.shownZoom = n, this.shownCols = i, this.shownRows = a;
	}
	updated() {
		let e = this.cells();
		e.forEach(([e, t]) => {
			let n = t.querySelector("slot");
			n.assignedElements()[0] !== e && n.assign(e);
		});
		let t = this.lastBoxes;
		if (this.lastBoxes = null, this.measure(), !t || h()) return;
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
					duration: _,
					easing: y
				});
				continue;
			}
			let a = i.left - e.left, o = i.top - e.top, s = e.width ? i.width / e.width : 1, c = e.height ? i.height / e.height : 1;
			Math.abs(a) < 1 && Math.abs(o) < 1 && Math.abs(s - 1) < .01 && Math.abs(c - 1) < .01 || r.animate([{
				transformOrigin: "top left",
				transform: `translate(${a}px, ${o}px) scale(${s}, ${c})`
			}, {
				transformOrigin: "top left",
				transform: "none"
			}], {
				duration: g,
				easing: y
			});
		}
		let n = this.renderRoot.getAnimations();
		n.length && Promise.all(n.map((e) => e.finished.catch(() => void 0))).then(() => this.measure());
	}
	cells() {
		return [...this.renderRoot.querySelectorAll(".cell")].map((e, t) => [this.shown[t], e]);
	}
	boxes() {
		return new Map(this.cells().filter(([, e]) => !e.hidden).map(([e, t]) => [e, t.getBoundingClientRect()]));
	}
	async leave(e) {
		if (h()) return;
		let t = this.cells().filter(([t]) => e.includes(t)).map(([, e]) => e.animate([{
			opacity: 1,
			transform: "none"
		}, {
			opacity: 0,
			transform: "scale(0.96)"
		}], {
			duration: v,
			easing: "ease-in",
			fill: "forwards"
		}));
		await Promise.all(t.map((e) => e.finished.catch(() => void 0))), setTimeout(() => t.forEach((e) => e.cancel()), 500);
	}
	emitSizes(e) {
		u(this, e, {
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
		let r = this.tracks(e), i = r[t] + r[t + 1], a = Math.min((e === "col" ? this.min : this.minRow) / n, i / 2);
		return {
			pair: i,
			lo: a,
			hi: i - a
		};
	}
	setBorder(e, t, n, r) {
		let { pair: i, lo: a, hi: o } = this.bounds(e, t, r), s = Math.min(Math.max(n, a), o), c = [...this.tracks(e)];
		c[t] = s, c[t + 1] = i - s, e === "col" ? this.fr = c : this.rfr = c;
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
		let { el: t, axis: n, i: r } = this.dividerOf(e), i = this.renderRoot.querySelector(".grid").getBoundingClientRect(), a = this.matches(":dir(rtl)"), o = this.room(n), s = w(this.tracks(n), r), c = !0;
		try {
			t.setPointerCapture(e.pointerId);
		} catch {
			c = !1;
		}
		let l = c ? t : window;
		this.resizing = !0, this.setAttribute("resizing", n), t.classList.add("active");
		let u = 0, d = null, f = () => {
			u = 0, d !== null && (this.setBorder(n, r, d, o), d = null, this.emitSizes("resize"));
		}, p = (t) => {
			let c = t;
			c.pointerId === e.pointerId && (d = ((n === "row" ? c.clientY - i.top : a ? i.right - c.clientX : c.clientX - i.left) - this.gapPx * (r + .5)) / o - s, u ||= requestAnimationFrame(f));
		}, m = (r) => {
			(r.pointerId === void 0 || r.pointerId === e.pointerId) && (l.removeEventListener("pointermove", p), l.removeEventListener("pointerup", m), l.removeEventListener("pointercancel", m), t.removeEventListener("lostpointercapture", m), u && cancelAnimationFrame(u), f(), this.resizing = !1, this.removeAttribute("resizing"), t.classList.remove("active"), this.commit(n));
		};
		l.addEventListener("pointermove", p), l.addEventListener("pointerup", m), l.addEventListener("pointercancel", m), c && t.addEventListener("lostpointercapture", m, { once: !0 });
	}
	onDividerKey(e) {
		let { axis: t, i: n } = this.dividerOf(e), r = this.matches(":dir(rtl)"), i = this.room(t), { lo: a, hi: o } = this.bounds(t, n, i), s = e.shiftKey ? .1 : .01, c = this.tracks(t), l = c[n], u = c.join(), d = t === "row" ? "ArrowUp" : r ? "ArrowRight" : "ArrowLeft", f = t === "row" ? "ArrowDown" : r ? "ArrowLeft" : "ArrowRight";
		switch (e.key) {
			case d:
				this.setBorder(t, n, l - s, i);
				break;
			case f:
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
		m,
		p,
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
    @media (forced-colors: active) {
      .divider.active::after, .divider:focus-visible::after { background: Highlight; }
    }
  `
	];
	render() {
		let n = this.shown, r = this.shownZoom, o = this.stacked, s = this.columnCount, c = this.rowCount, l = this.template, u = l ? this.letters(l) : [], d = this.fr.length === s ? this.fr : C(s), f = this.rowsShare, p = f || this.rows <= 0 ? c : Math.max(1, Math.min(this.rows, n.length)), m = f && this.rfr.length === c ? this.rfr : Array(c).fill(1 / p), h = !!r || o, g = h ? "minmax(0, 1fr)" : d.map((e) => `minmax(0, ${e}fr)`).join(" "), _ = "var(--_bk-split-grid-gap)", v = h ? {} : f ? { gridTemplateRows: m.map((e) => `minmax(0, ${e}fr)`).join(" ") } : this.rows > 0 ? { gridAutoRows: `calc((100% - ${_} * ${Math.min(this.rows, n.length) - 1}) / ${Math.min(this.rows, n.length)})` } : {}, y = h || s < 2 ? "0" : `calc(${this.min / Math.min(...d)}px + ${_} * ${s - 1})`, b = f ? `calc(${this.minRow / Math.min(...m)}px + ${_} * ${c - 1})` : "0", x = l ? { gridTemplateAreas: l.map((e) => `"${e}"`).join(" ") } : {}, S = (e) => String(Math.round(e * 100)), w = (e) => Math.max(1, (e === "col" ? this.width : this.gridHeight) - this.gapPx * ((e === "col" ? s : c) - 1)), T = (e, t, n) => t === 0 ? "0" : E(e, t, n), k = (e, t, n) => t === e.length - 1 && n === e.length ? "0" : `calc(100% - ${D(e, t, n)})`;
		return e`<div class="scroller" part="scroller" role=${this.scrolling ? "region" : t} tabindex=${this.scrolling ? "0" : t}
        aria-label=${this.scrolling ? this.label || this.i18n.t("content") : t}><div class="grid ${o ? "stacked" : ""}" style=${i({
			gridTemplateColumns: g,
			minWidth: y,
			minHeight: b,
			...v,
			...x
		})}>
        ${a(n, (e) => e, (t, n) => e`<div class="cell" part="cell" style=${i({ gridArea: l ? u[n] : void 0 })} ?hidden=${!!r && r !== t}><slot></slot></div>`)}
        ${this.segments().map(({ axis: t, index: n, from: r, to: a }) => {
			let o = t === "col" ? d : m, c = t === "col" ? m : d, { lo: l, hi: u } = this.bounds(t, n, w(t)), f = t === "col" ? {
				insetInlineStart: O(o, n),
				insetBlockStart: T(c, r, p),
				insetBlockEnd: k(c, a, p)
			} : {
				insetBlockStart: O(o, n),
				insetInlineStart: T(c, r, s),
				insetInlineEnd: k(c, a, s)
			};
			return e`<div class="divider ${t}" part="divider" role="separator" tabindex="0" aria-orientation=${t === "col" ? "vertical" : "horizontal"}
            aria-label=${this.dividerLabel(t, n + 1)} aria-valuenow=${S(o[n])} aria-valuemin=${S(l)} aria-valuemax=${S(u)}
            data-axis=${t} data-index=${n} style=${i(f)}
            @pointerdown=${this.onDividerDown} @keydown=${this.onDividerKey} @dblclick=${this.onDividerReset}><span class="bk-grip" aria-hidden="true"></span></div>`;
		})}
      </div></div>`;
	}
};
l("bk-split-grid", k);
export { k as BkSplitGrid };
