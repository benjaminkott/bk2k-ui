import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/i18n-B6Al9xCK.js";
import { c as a } from "./chunks/anchor-CNX3nt2F.js";
import { t as o } from "./chunks/define-CzVPD4Zi.js";
import { n as s } from "./chunks/events-DQ4e9cPN.js";
import { i as c, n as l, t as u } from "./chunks/handle-menu-ZVR_msk2.js";
import "./bk-menu-context.js";
import "./bk-menu-divider.js";
import "./bk-menu-item.js";
import { t as d } from "./chunks/light-styles-CFbyUU7I.js";
import { t as f, x as p } from "./chunks/styles-DwSR-9a3.js";
import "./chunks/grid-BV0_DQ5v.js";
import "./chunks/keyboard-Cq9klEyN.js";
// dist/components/bk-sortable.js
var m = null, h = /* @__PURE__ */ new Set(), g = /* @__PURE__ */ new WeakSet(), _ = "input, textarea, select, [contenteditable]:not([contenteditable='false'])", v = "a[href], button, input, select, textarea, [tabindex]", y = 4, b = 8, x = 300, S = 48, C = 18, w = r`
  @layer bk.components {
    :is(bk-sortable, bk-item-group):not([disabled]) [data-sortable-grip] { cursor: var(--bk-sortable-cursor, grab); }
    :is(bk-sortable, bk-item-group):not([disabled]) [data-sortable-grip="handle"] { touch-action: none; }
    :is(bk-sortable, bk-item-group) [data-sortable-grip]:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    /* The lifted item leaves the flow at its own size: the placeholder holds its place in the list. */
    :is(bk-sortable, bk-item-group) > [data-sortable-dragging] {
      position: absolute; z-index: 2; margin: 0;
      inline-size: var(--_bk-sortable-w); block-size: var(--_bk-sortable-h);
      translate: var(--_bk-sortable-x, 0px) var(--_bk-sortable-y, 0px);
      box-shadow: var(--bk-sortable-lifted-shadow, var(--bk-layer-overlay-shadow), var(--bk-ring-focus));
      opacity: var(--bk-sortable-lifted-opacity, 0.92);
      cursor: var(--bk-sortable-dragging-cursor, grabbing);
    }
    :is(bk-sortable, bk-item-group) > [data-sortable-dragging] [data-sortable-grip], :is(bk-sortable, bk-item-group) > [data-sortable-dragging][data-sortable-grip] {
      cursor: var(--bk-sortable-dragging-cursor, grabbing);
    }
    @media (forced-colors: active) {
      :is(bk-sortable, bk-item-group) > [data-sortable-dragging] { outline: var(--bk-border-width) solid Highlight; }
    }
  }
`, T = class extends n {
	static properties = {
		orientation: {
			reflect: !0,
			useDefault: !0
		},
		group: {
			reflect: !0,
			useDefault: !0
		},
		handle: {
			reflect: !0,
			useDefault: !0
		},
		label: {},
		uncontrolled: {
			type: Boolean,
			reflect: !0
		},
		disabled: {
			type: Boolean,
			reflect: !0
		},
		message: { state: !0 },
		moves: { state: !0 }
	};
	menuName = "";
	i18n = new i(this);
	pending = null;
	restoreFocus = 0;
	get defaultHandle() {
		return "";
	}
	constructor() {
		super(), this.orientation = "vertical", this.group = "", this.handle = this.defaultHandle, this.label = "", this.uncontrolled = !1, this.disabled = !1, this.message = "", this.moves = [], this.addEventListener("pointerdown", this.onPointerDown), this.addEventListener("keydown", this.onKeyDown), this.addEventListener("click", this.onClick), this.addEventListener("focusout", this.onFocusOut), this.addEventListener("dragstart", this.onNativeDrag);
	}
	static styles = [
		f,
		p,
		l,
		r`
    :host {
      position: relative; display: grid; grid-template-columns: minmax(0, 1fr); min-width: 0;
      gap: var(--bk-sortable-gap, var(--bk-space-flow));
      min-block-size: var(--bk-sortable-min-block-size, auto);
    }
    :host([orientation="horizontal"]) {
      display: flex; flex-wrap: wrap; align-items: center;
      gap: var(--bk-sortable-gap, var(--bk-space-cluster));
    }
    :host([orientation="grid"]) {
      grid-template-columns: repeat(auto-fill, minmax(min(var(--bk-sortable-min, 160px), 100%), 1fr));
      gap: var(--bk-sortable-gap, var(--bk-space-components));
    }
    /* The placeholder is a sibling of the slot: with \`order\` it stands between the slotted items. */
    .placeholder {
      pointer-events: none; min-inline-size: 0; block-size: var(--_bk-sortable-h);
      background: var(--bk-sortable-placeholder-bg, var(--bk-accent-soft));
      border: var(--bk-border-width) dashed var(--bk-sortable-placeholder-border, var(--bk-accent-solid));
      border-radius: var(--bk-sortable-placeholder-radius, var(--_bk-sortable-r));
    }
    .placeholder[hidden] { display: none; }
    :host([orientation="horizontal"]) .placeholder { inline-size: var(--_bk-sortable-w); }
    @media (forced-colors: active) { .placeholder { border-color: Highlight; } }
  `
	];
	connectedCallback() {
		super.connectedCallback(), h.add(this), d(this, w);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), h.delete(this), this.clearPending(), m && (m.origin === this || m.target === this) && this.end(!1);
	}
	get items() {
		return [...this.children].filter((e) => e instanceof HTMLElement && !e.hidden && ![
			"TEMPLATE",
			"SCRIPT",
			"STYLE"
		].includes(e.tagName));
	}
	updated(e) {
		super.updated(e), this.syncItems();
	}
	get placeholder() {
		return this.renderRoot.querySelector(".placeholder");
	}
	handleOf(e) {
		let t = this.handle || "[data-sortable-handle]";
		return e.matches(t) ? null : e.querySelector(t);
	}
	gripOf(e) {
		return this.handleOf(e) ?? e;
	}
	canDrag(e) {
		return !this.disabled && !e.hasAttribute("data-sortable-disabled");
	}
	itemOf(e) {
		let t = e;
		for (; t && t.parentNode !== this;) t = t.parentNode;
		return t instanceof HTMLElement && this.items.includes(t) ? t : null;
	}
	nameOf(e) {
		return (e.dataset.sortableLabel || e.getAttribute("aria-label") || e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 80);
	}
	syncItems() {
		let e = this.disabled ? null : this.i18n.t("sortableInstructions");
		for (let t of this.items) {
			let n = this.handleOf(t), r = n ?? t;
			if (!this.canDrag(t)) {
				r.removeAttribute("data-sortable-grip"), a(r, {
					description: null,
					haspopup: null
				});
				continue;
			}
			r.setAttribute("data-sortable-grip", n ? "handle" : "item");
			let i = r.matches(v) || !!r.shadowRoot?.delegatesFocus;
			i || (r.tabIndex = 0), n && !i && !n.hasAttribute("role") && n.setAttribute("role", "button"), n && !n.hasAttribute("aria-label") && !n.hasAttribute("label") && !n.textContent?.trim() && n.setAttribute("aria-label", this.i18n.t("sortableHandle", { item: this.nameOf(t) })), a(r, {
				description: e,
				haspopup: n ? "menu" : null
			});
		}
	}
	get rtl() {
		return getComputedStyle(this).direction === "rtl";
	}
	rest(e) {
		return this.items.filter((t) => t !== e.item);
	}
	allowed(e, t) {
		let n = this.items, r = n.filter((t) => t !== e.item);
		return r.splice(t, 0, e.item), n.every((e, t) => !e.hasAttribute("data-sortable-disabled") || r.indexOf(e) === t);
	}
	nearestAllowed(e, t, n = 0) {
		let r = this.rest(e).length;
		if (t < 0 || t > r) return null;
		if (this.allowed(e, t)) return t;
		for (let i = 1; i <= r; i++) {
			let a = n < 0 ? [t - i] : n > 0 ? [t + i] : [t - i, t + i];
			for (let t of a) if (t >= 0 && t <= r && this.allowed(e, t)) return t;
		}
		return null;
	}
	indexAt(e, t, n) {
		let r = this.rest(e), i = this.rtl, a = (e) => i ? t > e.left + e.width / 2 : t < e.left + e.width / 2;
		for (let e = 0; e < r.length; e++) {
			let t = r[e].getBoundingClientRect();
			if (this.orientation === "vertical" ? n < t.top + t.height / 2 : this.orientation === "horizontal" ? a(t) : n < t.top || n <= t.bottom && a(t)) return e;
		}
		return r.length;
	}
	showPlaceholder(e, t) {
		let n = this.placeholder, r = e ? this.rest(e) : this.items;
		if (this.toggleAttribute("data-sortable-at-start", !!e && t === 0), !e || t === null) {
			n && (n.hidden = !0);
			for (let e of r) e.style.removeProperty("order");
			for (let t of [
				"--_bk-sortable-w",
				"--_bk-sortable-h",
				"--_bk-sortable-r"
			]) this !== e?.origin && this.style.removeProperty(t);
		} else this.style.setProperty("--_bk-sortable-w", `${e.w}px`), this.style.setProperty("--_bk-sortable-h", `${e.h}px`), this.style.setProperty("--_bk-sortable-r", e.r), r.forEach((e, t) => e.style.setProperty("order", String(2 * t + 2))), n && (n.style.order = String(2 * t + 1), n.toggleAttribute("data-first", t === 0), n.hidden = !1);
	}
	onPlaceholder(e, t) {
		let n = this.placeholder;
		if (!n || n.hidden) return !1;
		let r = n.getBoundingClientRect();
		return e >= r.left && e <= r.right && t >= r.top && t <= r.bottom;
	}
	coverPlaceholder(e) {
		let t = (e.target ?? e.origin).placeholder;
		if (!t || t.hidden) return;
		let n = t.getBoundingClientRect(), r = e.item.getBoundingClientRect();
		e.tx = n.left - (r.left - e.tx), e.ty = n.top - (r.top - e.ty), e.origin.style.setProperty("--_bk-sortable-x", `${e.tx}px`), e.origin.style.setProperty("--_bk-sortable-y", `${e.ty}px`);
	}
	begin(e, t, n = 0, r = 0, i = !1) {
		let a = this.items.indexOf(t), o = t.getBoundingClientRect();
		if (m = {
			mode: e,
			item: t,
			origin: this,
			from: a,
			target: this,
			to: a,
			x: n,
			y: r,
			offX: n - o.left,
			offY: r - o.top,
			tx: 0,
			ty: 0,
			raf: 0,
			scrollers: [],
			w: o.width,
			h: o.height,
			r: getComputedStyle(t).borderRadius
		}, this.showPlaceholder(m, a), t.setAttribute("data-sortable-dragging", ""), e === "pointer") {
			m.scrollers = O(this), getSelection()?.removeAllRanges(), document.addEventListener("selectstart", E, !0), window.addEventListener("touchmove", E, { passive: !1 }), window.addEventListener("keydown", this.onDragKey, !0);
			let e = () => {
				m && m.mode === "pointer" && (this.frame(m), m.raf = requestAnimationFrame(e));
			};
			this.frame(m), m.raf = requestAnimationFrame(e);
		} else this.coverPlaceholder(m), i || this.announce("sortablePickedUp", t, a, this.items.length);
	}
	frame(e) {
		k(e.scrollers, e.x, e.y);
		let t = e.item.getBoundingClientRect();
		e.tx = e.x - e.offX - (t.left - e.tx), e.ty = e.y - e.offY - (t.top - e.ty), this.style.setProperty("--_bk-sortable-x", `${e.tx}px`), this.style.setProperty("--_bk-sortable-y", `${e.ty}px`);
		let n = this.listAt(e.x, e.y);
		if (n === e.target && n.onPlaceholder(e.x, e.y)) return;
		let r = n.nearestAllowed(e, n.indexAt(e, e.x, e.y));
		(n !== e.target || r !== e.to) && (e.target && e.target !== n && e.target.showPlaceholder(null, null), e.target = r === null ? null : n, e.to = r ?? e.from, n.showPlaceholder(e, r));
	}
	peers() {
		return this.group ? [...h].filter((e) => e === this || e.group === this.group && !e.disabled && e.isConnected).sort((e, t) => e.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1) : [this];
	}
	listAt(e, t) {
		let n = this, r = 1e400;
		for (let i of this.peers()) {
			let a = i.getBoundingClientRect(), o = Math.max(a.left - e, 0, e - a.right), s = Math.max(a.top - t, 0, t - a.bottom), c = o * o + s * s;
			(c < r || c === 0 && r === 0 && n.contains(i)) && (n = i, r = c);
		}
		return n;
	}
	end(e) {
		let t = m;
		if (!t) return;
		m = null, cancelAnimationFrame(t.raf), document.removeEventListener("selectstart", E, !0), window.removeEventListener("touchmove", E), window.removeEventListener("keydown", this.onDragKey, !0), t.item.removeAttribute("data-sortable-dragging"), t.origin.style.removeProperty("--_bk-sortable-x"), t.origin.style.removeProperty("--_bk-sortable-y");
		for (let e of h) e.showPlaceholder(null, null);
		for (let e of [
			"--_bk-sortable-w",
			"--_bk-sortable-h",
			"--_bk-sortable-r"
		]) t.origin.style.removeProperty(e);
		let n = t.target, r = t.mode === "keyboard", i = t.item.contains(document.activeElement);
		if (!e || !n || n === t.origin && t.to === t.from) {
			r && this.announce(e ? "sortableDropped" : "sortableCancelled", t.item, t.from, t.origin.items.length);
			return;
		}
		let a = {
			item: t.item,
			from: t.from,
			to: t.to,
			fromList: t.origin,
			toList: n
		};
		if (!s(t.origin, "reorder", a, !0)) {
			this.announce("sortableCancelled", t.item, t.from, t.origin.items.length);
			return;
		}
		let o = n === t.origin ? n.items.length : n.items.length + 1, c = n !== t.origin && n.label;
		if (this.announce(c ? "sortableDroppedList" : "sortableDropped", t.item, t.to, o, n.label), t.origin.uncontrolled) {
			let e = n.items.filter((e) => e !== t.item), r = e[t.to] ?? (e.length ? e[e.length - 1].nextSibling : null);
			n.insertBefore(t.item, r), n.syncItems();
		}
		(r || i) && (cancelAnimationFrame(this.restoreFocus), this.restoreFocus = requestAnimationFrame(() => {
			let e = n.items[t.to];
			e && !e.contains(document.activeElement) && n.gripOf(e).focus(r ? { preventScroll: !1 } : {
				preventScroll: !0,
				focusVisible: !1
			});
		}));
	}
	announce(e, t, n, r, i = "") {
		this.message = this.i18n.t(e, {
			item: this.nameOf(t),
			position: n + 1,
			total: r,
			list: i
		});
	}
	moveItem(e, t, n, r) {
		if (m || !this.canDrag(e)) return;
		this.begin("keyboard", e, 0, 0, !0);
		let i = m, a = t.nearestAllowed(i, n, r);
		a === null || t === this && a === i.from ? this.end(!1) : (i.target = t, i.to = a, this.end(!0));
	}
	movesOf(e) {
		let t = this.items.indexOf(e), n = { item: e }, r = this.rest(n).length, i = (e, r) => {
			let i = this.nearestAllowed(n, e, r);
			return i !== null && i !== t;
		}, a = (e) => this.i18n.t(e), o = (t, n, r, a) => ({
			key: t,
			label: n,
			disabled: !i(r, a),
			run: () => this.moveItem(e, this, r, a)
		}), s = [
			o("up", a("sortableMoveUp"), t - 1, -1),
			o("down", a("sortableMoveDown"), t + 1, 1),
			o("top", a("sortableMoveTop"), 0, 1),
			o("bottom", a("sortableMoveBottom"), r, -1)
		];
		return this.peers().filter((e) => e !== this).forEach((t, r) => {
			let i = t.label || this.i18n.t("sortableListN", { n: this.peers().indexOf(t) + 1 }), a = t.items.length;
			s.push({
				key: `list-${r}`,
				label: this.i18n.t("sortableMoveToList", { list: i }),
				divider: r === 0,
				disabled: t.nearestAllowed(n, a, -1) === null,
				run: () => this.moveItem(e, t, a, -1)
			});
		}), s;
	}
	openMenu(e, t, n) {
		!m && this.canDrag(e) && (this.menuName = this.i18n.t("sortableHandle", { item: this.nameOf(e) }), this.moves = this.movesOf(e), c(this, t, n));
	}
	onClick = (e) => {
		if (this.disabled || m || e.detail === 0 || g.has(e) || e.button !== 0) return;
		let t = this.itemOf(e.target), n = t && this.handleOf(t);
		t && n && n.contains(e.target) && (g.add(e), this.openMenu(t, n, {
			x: e.clientX,
			y: n.getBoundingClientRect().bottom
		}));
	};
	onPointerDown = (e) => {
		if (m || this.disabled || e.button !== 0 || !e.isPrimary || g.has(e)) return;
		let t = this.itemOf(e.target);
		if (!t || !this.canDrag(t)) return;
		let n = this.handleOf(t);
		if (n && !n.contains(e.target)) return;
		if (!n) for (let n of e.composedPath()) {
			if (n === t) break;
			if (n instanceof Element && n.matches(_)) return;
		}
		g.add(e);
		let r = e.pointerType === "touch" && !n;
		this.pending = {
			item: t,
			x: e.clientX,
			y: e.clientY,
			id: e.pointerId,
			longPress: r,
			timer: 0
		}, r && (this.pending.timer = window.setTimeout(() => this.startPending(), x)), window.addEventListener("pointermove", this.onPointerMove, !0), window.addEventListener("pointerup", this.onPointerUp, !0), window.addEventListener("pointercancel", this.onPointerCancel, !0), window.addEventListener("contextmenu", this.onContextMenu, !0);
	};
	startPending() {
		let e = this.pending;
		e && !m && (window.clearTimeout(e.timer), e.timer = 0, this.begin("pointer", e.item, e.x, e.y));
	}
	onPointerMove = (e) => {
		let t = this.pending;
		if (!t || e.pointerId !== t.id) return;
		if (m?.mode === "pointer" && m.origin === this) {
			m.x = e.clientX, m.y = e.clientY, e.preventDefault();
			return;
		}
		let n = Math.hypot(e.clientX - t.x, e.clientY - t.y);
		t.longPress ? n > b && this.clearPending() : n < y || (this.begin("pointer", t.item, t.x, t.y), m.x = e.clientX, m.y = e.clientY);
	};
	onPointerUp = (e) => {
		if (!this.pending || e.pointerId !== this.pending.id) return;
		let t = m?.mode === "pointer" && m.origin === this;
		t && (m.x = e.clientX, m.y = e.clientY, this.frame(m), window.addEventListener("click", D, !0), setTimeout(() => window.removeEventListener("click", D, !0), 0)), this.clearPending(), t && this.end(!0);
	};
	onPointerCancel = (e) => {
		this.pending && e.pointerId === this.pending.id && (this.clearPending(), m?.mode === "pointer" && m.origin === this && this.end(!1));
	};
	onContextMenu = (e) => {
		(this.pending?.longPress || m?.mode === "pointer") && e.preventDefault();
	};
	clearPending() {
		this.pending?.timer && window.clearTimeout(this.pending.timer), this.pending = null, window.removeEventListener("pointermove", this.onPointerMove, !0), window.removeEventListener("pointerup", this.onPointerUp, !0), window.removeEventListener("pointercancel", this.onPointerCancel, !0), window.removeEventListener("contextmenu", this.onContextMenu, !0);
	}
	onDragKey = (e) => {
		e.key === "Escape" && m?.mode === "pointer" && (e.preventDefault(), e.stopPropagation(), this.clearPending(), this.end(!1));
	};
	onNativeDrag = (e) => {
		(this.pending || m) && e.preventDefault();
	};
	onKeyDown = (e) => {
		if (m?.mode === "keyboard") {
			m.origin === this && this.keyboardStep(e, m);
			return;
		}
		if (!m && !this.disabled && !g.has(e) && (e.key === "ContextMenu" || e.key === "F10" && e.shiftKey)) {
			let t = this.itemOf(e.target), n = t && this.handleOf(t);
			t && n?.contains(e.target) && (e.preventDefault(), g.add(e), this.openMenu(t, n));
			return;
		}
		if (m || this.disabled || g.has(e) || e.key !== " " && e.key !== "Enter" || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
		let t = this.itemOf(e.target);
		if (!t || !this.canDrag(t)) return;
		let n = this.gripOf(t);
		(n === t ? e.target !== t : !n.contains(e.target)) || (e.preventDefault(), g.add(e), this.begin("keyboard", t));
	};
	keyboardStep(e, t) {
		let n = e.key;
		if (n === "Tab") {
			this.end(!1);
			return;
		}
		if (n === "Escape") {
			e.preventDefault(), e.stopPropagation(), this.end(!1);
			return;
		}
		if (n === " " || n === "Enter") {
			e.preventDefault(), e.stopPropagation(), this.end(!0);
			return;
		}
		let r = t.target ?? this, i = r.orientation, a = r.rtl, o = a ? "ArrowRight" : "ArrowLeft", s = a ? "ArrowLeft" : "ArrowRight", c = r.rest(t).length, l = 0, u = null, d = 0;
		if (n === "Home" ? u = 0 : n === "End" ? u = c : i === "vertical" ? n === "ArrowUp" ? l = -1 : n === "ArrowDown" ? l = 1 : n === o ? d = -1 : n === s && (d = 1) : i === "horizontal" ? n === o ? l = -1 : n === s ? l = 1 : n === "ArrowUp" ? d = -1 : n === "ArrowDown" && (d = 1) : n === o ? l = -1 : n === s ? l = 1 : (n === "ArrowUp" || n === "ArrowDown") && (l = (n === "ArrowUp" ? -1 : 1) * r.columns()), !l && u === null && !d) return;
		e.preventDefault(), e.stopPropagation();
		let f = r, p;
		if (d) {
			let e = this.peers(), n = e[e.indexOf(r) + d];
			if (!n) return;
			f = n, p = n.nearestAllowed(t, Math.min(t.to, n.rest(t).length));
		} else if (u !== null) p = r.nearestAllowed(t, u, u === 0 ? 1 : -1);
		else if (p = r.nearestAllowed(t, Math.max(0, Math.min(c, t.to + l)), Math.sign(l)), p === t.to) return;
		if (p === null) return;
		t.target && t.target !== f && t.target.showPlaceholder(null, null), t.target = f, t.to = p, f.showPlaceholder(t, p), this.coverPlaceholder(t), f.placeholder?.scrollIntoView({
			block: "nearest",
			inline: "nearest"
		});
		let m = f === this ? f.items.length : f.items.length + 1;
		this.announce(f !== this && f.label ? "sortableMovedList" : "sortableMoved", t.item, p, m, f.label);
	}
	columns() {
		let e = this.placeholder, t = [...this.items.filter((e) => !e.hasAttribute("data-sortable-dragging")), ...e && !e.hidden ? [e] : []].map((e) => e.getBoundingClientRect().top);
		if (!t.length) return 1;
		let n = Math.min(...t);
		return Math.max(1, t.filter((e) => Math.abs(e - n) < 1).length);
	}
	onFocusOut = (e) => {
		let t = m;
		if (t?.mode !== "keyboard" || t.origin !== this) return;
		let n = e.relatedTarget;
		n && t.item.contains(n) || this.end(!1);
	};
	renderPlaceholder() {
		return e`<div class="placeholder" part="placeholder" aria-hidden="true" hidden></div>`;
	}
	renderSortable() {
		return e`<span class="sr-only" aria-live="polite" aria-atomic="true">${this.message}</span>
      ${this.moves.length ? u(this.menuName, this.moves) : t}`;
	}
	render() {
		return e`<slot @slotchange=${() => this.syncItems()}></slot>${this.renderPlaceholder()}${this.renderSortable()}`;
	}
};
function E(e) {
	e.preventDefault();
}
function D(e) {
	e.preventDefault(), e.stopPropagation(), window.removeEventListener("click", D, !0);
}
function O(e) {
	let t = [], n = e;
	for (; n && (n = n.assignedSlot ?? n.parentNode ?? null, n instanceof ShadowRoot && (n = n.host), n instanceof Element && n !== document.documentElement && n !== document.body);) {
		let e = getComputedStyle(n);
		/(auto|scroll|overlay)/.test(e.overflowY + e.overflowX) && t.push(n);
	}
	return document.scrollingElement && t.push(document.scrollingElement), t;
}
function k(e, t, n) {
	for (let r of e) {
		let e = r === document.scrollingElement, i = e ? {
			top: 0,
			left: 0,
			bottom: innerHeight,
			right: innerWidth
		} : r.getBoundingClientRect();
		if (!e && (t < i.left || t > i.right || n < i.top || n > i.bottom)) continue;
		let a = (e) => e < S ? Math.ceil(C * (1 - Math.max(e, 0) / S)) : 0, o = a(i.bottom - n) - a(n - i.top), s = a(i.right - t) - a(t - i.left), c = o > 0 && r.scrollTop + r.clientHeight < r.scrollHeight || o < 0 && r.scrollTop > 0, l = s > 0 && r.scrollLeft + r.clientWidth < r.scrollWidth || s < 0 && r.scrollLeft > 0;
		if (c || l) {
			r.scrollBy(l ? s : 0, c ? o : 0);
			return;
		}
	}
}
o("bk-sortable", T);
export { T as BkSortable };
