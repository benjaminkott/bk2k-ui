import { a as e, f as t, l as n, o as r, t as i } from "./chunks/define-DuHOzgPA.js";
import { t as a } from "./chunks/repeat-ByxgYpeK.js";
import { n as o } from "./chunks/events-DQ4e9cPN.js";
import { t as s } from "./chunks/i18n-1ETkcsDi.js";
import { t as c } from "./chunks/state-AHewhyNZ.js";
import { p as l, t as u } from "./chunks/styles-DGcyDZbc.js";
// dist/components/bk-tiles.js
var d = () => matchMedia("(prefers-reduced-motion: reduce)").matches, f = 260, p = 220, m = 150, h = "cubic-bezier(0.2, 0, 0, 1)", g = "application/x-bk-tile", _ = "input, textarea, select, [contenteditable=''], [contenteditable='true']", v = (e) => e ? e.split(/[\s,]+/).map((e) => parseFloat(e)).filter((e) => Number.isFinite(e)) : void 0, y = (e, t) => Array.isArray(e) && e.length === t && e.every((e) => typeof e == "number" && e > 0), b = (e) => {
	let t = e.reduce((e, t) => e + t, 0);
	return e.map((e) => e / t);
}, x = (e) => Array(e).fill(1 / e), S = class extends e {
	static shadowRootOptions = {
		...e.shadowRootOptions,
		slotAssignment: "manual"
	};
	static properties = {
		min: {
			type: Number,
			reflect: !0
		},
		cols: {
			type: Number,
			reflect: !0
		},
		rows: {
			type: Number,
			reflect: !0
		},
		areas: { reflect: !0 },
		sizes: { converter: {
			fromAttribute: v,
			toAttribute: (e) => e?.join(" ")
		} },
		defaultSizes: {
			attribute: "default-sizes",
			converter: { fromAttribute: v }
		},
		stackBelow: {
			type: Number,
			attribute: "stack-below",
			reflect: !0
		},
		persistKey: { attribute: "persist-key" },
		resizeLabel: { attribute: "resize-label" },
		label: {},
		scrolling: { state: !0 },
		fit: { state: !0 },
		fr: { state: !0 },
		message: { state: !0 }
	};
	i18n = new s(this);
	stored = new c(this, () => this.persistKey && `tiles:${this.persistKey}:${this.layoutKey}`);
	width = 0;
	gapPx = 0;
	lastBoxes = null;
	resizing = -1;
	drag = null;
	constructor() {
		super(), this.min = 320, this.cols = 0, this.rows = 0, this.stackBelow = 0, this.fit = 0, this.fr = [], this.message = "", this.scrolling = !1;
	}
	get tiles() {
		return [...this.children].filter((e) => e instanceof HTMLElement && !e.hidden && ![
			"TEMPLATE",
			"SCRIPT",
			"STYLE"
		].includes(e.tagName));
	}
	get zoomedTile() {
		return this.tiles.find((e) => e.hasAttribute("data-zoomed")) ?? null;
	}
	get stacked() {
		return this.stackBelow > 0 && this.width > 0 && this.width < this.stackBelow;
	}
	get template() {
		let e = (this.areas ?? "").split(",").map((e) => e.trim().replace(/\s+/g, " ")).filter(Boolean);
		if (!e.length || this.zoomedTile || this.stacked) return null;
		let t = e[0].split(" ").length;
		return e.some((e) => e.split(" ").length !== t) || this.letters(e).length !== this.tiles.length || this.fit && t > this.fit ? null : e;
	}
	letters(e) {
		return [...new Set(e.join(" ").split(" "))];
	}
	get columnCount() {
		let e = this.tiles.length;
		if (!e || this.zoomedTile || this.stacked) return 1;
		let t = this.template;
		return t ? t[0].split(" ").length : this.cols > 0 ? Math.min(this.cols, e) : this.rows > 0 ? Math.ceil(e / Math.min(this.rows, e)) : Math.max(1, this.fit ? Math.min(e, this.fit) : e);
	}
	get layoutKey() {
		return this.template?.join(",") ?? String(this.columnCount);
	}
	get defaults() {
		let e = this.columnCount;
		return y(this.defaultSizes, e) ? b(this.defaultSizes) : x(e);
	}
	mutations = new MutationObserver(() => this.requestUpdate());
	sizer = new ResizeObserver(([e]) => {
		this.width = e.contentRect.width;
		let t = this.renderRoot.querySelector(".grid");
		this.gapPx = t && parseFloat(getComputedStyle(t).columnGap) || 0;
		let n = Math.max(1, Math.floor((this.width + this.gapPx) / (this.min + this.gapPx)));
		n === this.fit ? this.requestUpdate() : (this.fit = n, this.updateComplete.then(() => this.emitSizes("resize"))), this.measure();
	});
	gridSizer = new ResizeObserver(() => this.measure());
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
		}), this.observeTiles(), this.sizer.observe(this);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.mutations.disconnect(), this.tileObserver.disconnect(), this.sizer.disconnect(), this.gridSizer.disconnect();
	}
	tileObserver = new MutationObserver(() => this.requestUpdate());
	observeTiles() {
		this.tileObserver.disconnect();
		for (let e of this.children) this.tileObserver.observe(e, {
			attributes: !0,
			attributeFilter: ["data-zoomed", "hidden"]
		});
	}
	shown = [];
	shownZoom = null;
	shownCols = 0;
	willUpdate(e) {
		let t = this.tiles, n = this.zoomedTile, r = t.length !== this.shown.length || t.some((e, t) => e !== this.shown[t]) || n !== this.shownZoom;
		r && this.observeTiles();
		let i = this.columnCount;
		if (this.resizing < 0) {
			let e = this.stored.value ?? this.sizes;
			this.fr = y(e, i) ? b(e) : this.defaults;
		}
		this.hasUpdated && (r || i !== this.shownCols || e.has("areas") || e.has("rows")) && (this.lastBoxes = this.boxes()), this.shown = t, this.shownZoom = n, this.shownCols = i;
	}
	updated() {
		let e = this.cells();
		e.forEach(([e, t]) => {
			let n = t.querySelector("slot");
			n.assignedElements()[0] !== e && n.assign(e);
		});
		let t = this.lastBoxes;
		if (this.lastBoxes = null, this.measure(), !t || d()) return;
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
					duration: p,
					easing: h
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
				duration: f,
				easing: h
			});
		}
		let n = this.renderRoot.getAnimations();
		n.length && Promise.all(n.map((e) => e.finished.catch(() => void 0))).then(() => this.measure());
	}
	cells() {
		let e = this.shown;
		return [...this.renderRoot.querySelectorAll(".cell")].map((t, n) => [e[n], t]);
	}
	boxes() {
		return new Map(this.cells().filter(([, e]) => !e.hidden).map(([e, t]) => [e, t.getBoundingClientRect()]));
	}
	async leave(e) {
		if (d()) return;
		let t = this.cells().filter(([t]) => e.includes(t)).map(([, e]) => e.animate([{
			opacity: 1,
			transform: "none"
		}, {
			opacity: 0,
			transform: "scale(0.96)"
		}], {
			duration: m,
			easing: "ease-in",
			fill: "forwards"
		}));
		await Promise.all(t.map((e) => e.finished.catch(() => void 0))), setTimeout(() => t.forEach((e) => e.cancel()), 500);
	}
	emitSizes(e) {
		o(this, e, {
			sizes: [...this.fr],
			fit: this.fit
		});
	}
	commit() {
		this.sizes = [...this.fr], this.persistKey && this.stored.set([...this.fr]), this.emitSizes("change");
	}
	get room() {
		let e = this.renderRoot.querySelector(".grid")?.getBoundingClientRect().width ?? this.width;
		return Math.max(1, e - this.gapPx * (this.fr.length - 1));
	}
	bounds(e, t) {
		let n = this.fr[e] + this.fr[e + 1], r = Math.min(this.min / t, n / 2);
		return {
			pair: n,
			lo: r,
			hi: n - r
		};
	}
	setBorder(e, t, n) {
		let { pair: r, lo: i, hi: a } = this.bounds(e, n), o = Math.min(Math.max(t, i), a), s = [...this.fr];
		s[e] = o, s[e + 1] = r - o, this.fr = s;
	}
	onDividerDown(e) {
		if (e.button !== 0) return;
		e.preventDefault();
		let t = e.currentTarget, n = Number(t.dataset.index), r = this.renderRoot.querySelector(".grid").getBoundingClientRect(), i = this.matches(":dir(rtl)"), a = this.room, o = this.fr.slice(0, n).reduce((e, t) => e + t, 0), s = !0;
		try {
			t.setPointerCapture(e.pointerId);
		} catch {
			s = !1;
		}
		let c = s ? t : window;
		this.resizing = n, this.toggleAttribute("resizing", !0), t.classList.add("active");
		let l = 0, u = null, d = () => {
			l = 0, u !== null && (this.setBorder(n, u, a), u = null, this.emitSizes("resize"));
		}, f = (t) => {
			let s = t;
			s.pointerId === e.pointerId && (u = ((i ? r.right - s.clientX : s.clientX - r.left) - this.gapPx * (n + .5)) / a - o, l ||= requestAnimationFrame(d));
		}, p = (n) => {
			(n.pointerId === void 0 || n.pointerId === e.pointerId) && (c.removeEventListener("pointermove", f), c.removeEventListener("pointerup", p), c.removeEventListener("pointercancel", p), t.removeEventListener("lostpointercapture", p), l && cancelAnimationFrame(l), d(), this.resizing = -1, this.toggleAttribute("resizing", !1), t.classList.remove("active"), this.commit());
		};
		c.addEventListener("pointermove", f), c.addEventListener("pointerup", p), c.addEventListener("pointercancel", p), s && t.addEventListener("lostpointercapture", p, { once: !0 });
	}
	onDividerKey(e) {
		let t = Number(e.currentTarget.dataset.index), n = this.matches(":dir(rtl)"), r = this.room, { lo: i, hi: a } = this.bounds(t, r), o = e.shiftKey ? .1 : .01, s = this.fr[t], c = this.fr.join();
		switch (e.key) {
			case n ? "ArrowRight" : "ArrowLeft":
				this.setBorder(t, s - o, r);
				break;
			case n ? "ArrowLeft" : "ArrowRight":
				this.setBorder(t, s + o, r);
				break;
			case "Home":
				this.setBorder(t, i, r);
				break;
			case "End":
				this.setBorder(t, a, r);
				break;
			default: return;
		}
		e.preventDefault(), this.fr.join() !== c && (this.emitSizes("resize"), this.commit());
	}
	onDividerReset() {
		let e = this.defaults;
		e.join() !== this.fr.join() && (this.fr = e, this.commit());
	}
	dividerLabel(e) {
		return this.resizeLabel ? this.resizeLabel.replace("{index}", String(e)) : this.i18n.t("resizeColumn", { index: e });
	}
	tileOf(e) {
		return e.composedPath().find((e) => e instanceof HTMLElement && e.parentElement === this && this.shown.includes(e)) ?? null;
	}
	handleOf(e, t) {
		for (let n of e.composedPath()) {
			if (n === t) return null;
			if (n instanceof HTMLElement) {
				if (n.matches(_)) return null;
				if (n.hasAttribute("data-tiles-handle")) return n;
			}
		}
		return null;
	}
	nameOf(e) {
		return e.dataset.tilesLabel || e.getAttribute("aria-label") || e.textContent?.trim().slice(0, 60) || "";
	}
	announce(e, t, n) {
		this.message = this.i18n.t(e, {
			item: this.nameOf(t),
			position: n + 1,
			total: this.shown.length
		});
	}
	onPointerDown(e) {
		let t = this.tileOf(e);
		if (!t) return;
		let n = this.handleOf(e, t);
		for (let r of e.composedPath()) {
			if (r === t) break;
			r instanceof HTMLElement && r.hasAttribute("data-tiles-handle") && (r.draggable = r === n);
		}
	}
	onDragStart(e) {
		let t = this.tileOf(e);
		if (!t || !e.dataTransfer || this.zoomedTile || this.shown.length < 2 || !this.handleOf(e, t)) return;
		e.dataTransfer.setData(g, ""), e.dataTransfer.effectAllowed = "move";
		let n = this.shown.indexOf(t);
		this.drag = {
			tile: t,
			from: n,
			to: n,
			keyboard: !1
		}, this.requestUpdate();
	}
	onDragOver(e) {
		if (!this.drag || this.drag.keyboard || !e.dataTransfer?.types.includes(g)) return;
		e.preventDefault(), e.dataTransfer.dropEffect = "move";
		let t = this.tileOf(e), n = t ? this.shown.indexOf(t) : this.drag.from;
		n !== this.drag.to && (this.drag.to = n, this.requestUpdate());
	}
	onDrop(e) {
		if (!this.drag || this.drag.keyboard || !e.dataTransfer?.types.includes(g)) return;
		e.preventDefault();
		let t = this.tileOf(e);
		t && (this.drag.to = this.shown.indexOf(t)), this.finish(!0);
	}
	onDragEnd() {
		this.drag && !this.drag.keyboard && this.finish(!1);
	}
	finish(e) {
		let t = this.drag;
		t && (this.drag = null, this.requestUpdate(), t.keyboard && this.announce(e ? "sortableDropped" : "sortableCancelled", t.tile, e ? t.to : t.from), e && t.to !== t.from && o(this, "reorder", {
			item: t.tile,
			from: t.from,
			to: t.to
		}, !0));
	}
	keyHandle(e, t) {
		let n = this.handleOf(e, t);
		if (!n) return null;
		let r = e.composedPath()[0];
		return r === n || r.getRootNode() === n.shadowRoot ? n : null;
	}
	onKeydown(e) {
		let t = this.tileOf(e);
		if (!t) return;
		let n = this.drag;
		if (!n) {
			if (e.key !== " " && e.key !== "Enter" || !this.keyHandle(e, t) || this.zoomedTile || this.shown.length < 2) return;
			e.preventDefault(), e.stopPropagation();
			let n = this.shown.indexOf(t);
			this.drag = {
				tile: t,
				from: n,
				to: n,
				keyboard: !0
			}, this.announce("sortablePickedUp", t, n), this.requestUpdate();
			return;
		}
		if (!n.keyboard || t !== n.tile) return;
		let r = this.shown.length - 1, i = this.matches(":dir(rtl)"), a = n.to;
		switch (e.key) {
			case " ":
			case "Enter":
				e.preventDefault(), e.stopPropagation(), this.finish(!0);
				return;
			case "Escape":
				e.preventDefault(), e.stopPropagation(), this.finish(!1);
				return;
			case "Tab":
				this.finish(!1);
				return;
			case i ? "ArrowRight" : "ArrowLeft":
				a = Math.max(0, a - 1);
				break;
			case i ? "ArrowLeft" : "ArrowRight":
				a = Math.min(r, a + 1);
				break;
			case "ArrowUp":
				a = this.vertical(a, -1);
				break;
			case "ArrowDown":
				a = this.vertical(a, 1);
				break;
			case "Home":
				a = 0;
				break;
			case "End":
				a = r;
				break;
			default: return;
		}
		e.preventDefault(), a !== n.to && (n.to = a, this.announce("sortableMoved", n.tile, a), this.requestUpdate());
	}
	vertical(e, t) {
		let n = this.cells().map(([, e]) => e.getBoundingClientRect()), r = n[e];
		if (!r) return e;
		let i = r.left + r.width / 2, a = e, o = Infinity;
		return n.forEach((n, s) => {
			if (s === e || n.width === 0 || !(t < 0 ? n.bottom <= r.top + 1 : n.top >= r.bottom - 1)) return;
			let c = Math.abs(t < 0 ? r.top - n.bottom : n.top - r.bottom) * 4 + Math.abs(n.left + n.width / 2 - i);
			c < o && (o = c, a = s);
		}), a;
	}
	onFocusIn(e) {
		let t = this.tileOf(e), n = t && this.handleOf(e, t);
		n && !n.hasAttribute("aria-description") && n.setAttribute("aria-description", this.i18n.t("sortableInstructions"));
	}
	onFocusOut(e) {
		if (!this.drag?.keyboard) return;
		let t = e.relatedTarget;
		t && this.drag.tile.contains(t) || this.finish(!1);
	}
	static styles = [
		u,
		l,
		t`
    :host {
      --_gap: var(--bk-tiles-gap, var(--bk-space-components));
      display: flex; min-width: 0; min-height: 0;
    }
    .scroller {
      flex: 1; display: flex; min-width: 0; min-height: 0; overflow: auto; outline: none;
      padding: var(--bk-tiles-inset, var(--bk-space-1));
    }
    .scroller:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    :host([resizing]) { cursor: col-resize; user-select: none; -webkit-user-select: none; }
    :host([resizing]) .cell { pointer-events: none; }
    .grid { position: relative; flex: 1; min-width: 0; min-height: 0; display: grid; gap: var(--_gap); grid-auto-rows: minmax(0, 1fr); }
    .grid.stacked { grid-auto-rows: minmax(var(--bk-tiles-stack-min, 480px), 1fr); }
    .cell { position: relative; display: flex; flex-direction: column; min-width: 0; min-height: 0; border-radius: var(--bk-radius-container, var(--bk-radius-lg)); }
    .cell[hidden] { display: none; }
    ::slotted(*) { flex: 1; min-width: 0; min-height: 0; }
    .cell.dragging { opacity: var(--bk-tiles-dragging-opacity, 0.45); }
    .cell.target {
      outline: var(--bk-tiles-drop-width, 2px) dashed var(--bk-tiles-drop-color, var(--bk-accent-solid));
      outline-offset: var(--bk-focus-offset);
    }

    /* The gap between two columns is the grip; its line shows while hovered, focused or dragged. */
    .divider { position: absolute; inset-block: 0; z-index: 4; inline-size: var(--_gap); translate: -50% 0; cursor: col-resize; touch-action: none; outline: none; }
    :host(:dir(rtl)) .divider { translate: 50% 0; }
    .divider::after {
      content: ""; position: absolute; inset-block: var(--bk-tiles-divider-inset, var(--bk-space-5)); left: 50%;
      inline-size: var(--bk-tiles-divider-width, 3px); translate: -50% 0; border-radius: var(--bk-radius-full);
      background: transparent; transition: background-color var(--bk-duration-fast) var(--bk-ease);
    }
    @media (hover: hover) { .divider:hover::after { background: var(--bk-tiles-divider-color, var(--bk-line-hover)); } }
    .divider.active::after, .divider:focus-visible::after { background: var(--bk-tiles-divider-active, var(--bk-accent-solid)); }
    .divider:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    @media (prefers-reduced-motion: reduce) { .divider::after { transition: none; } }
    @media (forced-colors: active) {
      .divider.active::after, .divider:focus-visible::after { background: Highlight; }
      .cell.target { outline-color: Highlight; }
    }
  `
	];
	render() {
		let e = this.shown, t = this.shownZoom, i = this.stacked, o = this.columnCount, s = this.template, c = s ? this.letters(s) : [], l = this.fr.length === o ? this.fr : x(o), u = !!t || i, d = u ? "minmax(0, 1fr)" : l.map((e) => `minmax(0, ${e}fr)`).join(" "), f = !u && this.rows > 0 ? `grid-auto-rows: calc((100% - var(--_gap) * ${Math.min(this.rows, e.length) - 1}) / ${Math.min(this.rows, e.length)});` : "", p = u || o < 2 ? "0" : `calc(${this.min / Math.min(...l)}px + var(--_gap) * ${o - 1})`, m = s ? `grid-template-areas: ${s.map((e) => `"${e}"`).join(" ")};` : "", h = 0, g = u || o < 2 ? [] : l.slice(0, -1).map((e, t) => (h += e, `calc(${h * 100}% + var(--_gap) * ${t + .5 - h * (o - 1)})`)), _ = this.drag, v = (e) => String(Math.round(e * 100));
		return n`<div class="scroller" part="scroller" role=${this.scrolling ? "region" : r} tabindex=${this.scrolling ? "0" : r}
        aria-label=${this.scrolling ? this.label || this.i18n.t("content") : r}><div class="grid ${i ? "stacked" : ""}" style="grid-template-columns: ${d}; min-width: ${p}; ${f} ${m}"
        @pointerdown=${this.onPointerDown} @dragstart=${this.onDragStart} @dragover=${this.onDragOver} @drop=${this.onDrop}
        @dragend=${this.onDragEnd} @keydown=${this.onKeydown} @focusin=${this.onFocusIn} @focusout=${this.onFocusOut}>
        ${a(e, (e) => e, (e, r) => n`<div class="cell ${_?.tile === e ? "dragging" : ""} ${_ && _.to === r && _.from !== r ? "target" : ""}"
          part="cell" style=${s ? `grid-area: ${c[r]}` : ""} ?hidden=${!!t && t !== e}><slot></slot></div>`)}
        ${g.map((e, t) => {
			let { lo: r, hi: i } = this.bounds(t, Math.max(1, this.width - this.gapPx * (o - 1)));
			return n`<div class="divider" part="divider" role="separator" tabindex="0" aria-orientation="vertical"
            aria-label=${this.dividerLabel(t + 1)} aria-valuenow=${v(l[t])} aria-valuemin=${v(r)} aria-valuemax=${v(i)}
            data-index=${t} style="inset-inline-start: ${e}"
            @pointerdown=${this.onDividerDown} @keydown=${this.onDividerKey} @dblclick=${this.onDividerReset}></div>`;
		})}
      </div></div>
      <span class="sr-only" aria-live="assertive" aria-atomic="true">${this.message}</span>`;
	}
};
i("bk-tiles", S);
export { S as BkTiles };
