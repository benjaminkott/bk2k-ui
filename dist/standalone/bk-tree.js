import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/toggle-control-CeOegglg.js";
import "./chunks/icons-shared-p8-lX0Ir.js";
import { K as e, Q as t, Y as n, Z as r, _ as i, c as a, ct as o, it as s, t as c, tt as l } from "./chunks/base-s3v2ML2a.js";
import { _, r as d, y } from "./chunks/state-C5jUTwtS.js";
import { a as p, i as m, r as h, t as g } from "./chunks/drag-DfZO4OpH.js";
import { A as u, b } from "./chunks/common-_JV9Pund.js";
import { A as f } from "./chunks/parts-Dij-JSZL.js";
import { t as v } from "./chunks/typeahead-CTUSPo-a.js";
import { t as x } from "./chunks/virtual-FZzlTFGF.js";
import { BkTreeItem as S } from "./bk-tree-item.js";
import "./bk-skeleton.js";
// dist/i18n/parts/en/components/bk-tree.js
a("en", "components/bk-tree", {
	loading: "Loading…",
	treeInstructionsMove: "To move the item, press {keys}. Choose a place with the arrow keys and press Enter.",
	treeInstructionsMoveRename: "To move the item, press {keys}. Choose a place with the arrow keys and press Enter. To rename it, press F2.",
	treeInstructionsRename: "To rename the item, press F2.",
	treeMoveAfter: "{item}, after {target}.",
	treeMoveBefore: "{item}, before {target}.",
	treeMoveCancelled: "Move cancelled. {item} stays in its place.",
	treeMoveInto: "{item}, into {target}.",
	treeMovePickedUp: "{item} picked up. Choose a place with the arrow keys.",
	treeMovedAfter: "{item} moved after {target}.",
	treeMovedBefore: "{item} moved before {target}.",
	treeMovedInto: "{item} moved into {target}."
});
// dist/components/bk-tree.js
var C = 700, w = "Mod+X", T = class extends n {
	static properties = {
		selection: {
			reflect: !0,
			useDefault: !0
		},
		loading: {
			type: Boolean,
			reflect: !0
		},
		persistKey: { attribute: "persist-key" },
		reorderable: {
			type: Boolean,
			reflect: !0
		},
		renamable: {
			type: Boolean,
			reflect: !0
		},
		uncontrolled: {
			type: Boolean,
			reflect: !0
		},
		ghost: { state: !0 }
	};
	i18n = new c(this);
	drag = null;
	pending = null;
	active = null;
	typeahead = new v();
	observer = t(() => {
		this.restore(), this.syncItems(), this.syncFocus(), this.observer.takeRecords(), this.requestUpdate();
	});
	known = /* @__PURE__ */ new WeakSet();
	authored = /* @__PURE__ */ new WeakMap();
	restored = /* @__PURE__ */ new WeakSet();
	stored = new f(this, () => this.persistKey && `tree:${this.persistKey}`, { onChange: () => {
		this.restored = /* @__PURE__ */ new WeakSet(), this.restore();
	} });
	internals = this.attachInternals();
	constructor() {
		super(), this.internals.role = "tree", this.selection = "single", this.loading = !1, this.reorderable = !1, this.renamable = !1, this.uncontrolled = !1, this.ghost = "", new x(this, {
			sentinel: () => this.renderRoot?.querySelector(".sentinel") ?? null,
			loading: () => this.loading,
			count: () => this.items.length
		}), this.addEventListener("keydown", this.onKeydown), this.addEventListener("focusin", this.onFocusIn), this.addEventListener("toggle", this.onToggle, { capture: !0 }), this.addEventListener("pointerdown", this.onPointerDown), this.addEventListener("focusout", this.onFocusOut), this.addEventListener("dragstart", this.onNativeDrag);
	}
	connectedCallback() {
		super.connectedCallback(), this.observer.observe(this, {
			childList: !0,
			subtree: !0,
			attributes: !0,
			attributeFilter: [
				"expanded",
				"selected",
				"current",
				"disabled",
				"has-children",
				"fixed"
			]
		}), queueMicrotask(() => {
			this.restore(), this.syncItems(), this.syncFocus(), this.observer.takeRecords();
		});
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer.disconnect(), this.clearPending(), this.end(!1);
	}
	static styles = [i, o`
    :host { display: block; }
    /* The label of the dragged item follows the pointer. */
    .ghost {
      position: fixed; inset-block-start: 0; inset-inline-start: 0; z-index: 10; pointer-events: none;
      max-inline-size: var(--bk-measure-min); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      padding: var(--bk-row-pad) var(--bk-row-pad-inline); border-radius: var(--bk-tree-item-radius, var(--bk-row-radius));
      background: var(--bk-tree-ghost-bg, var(--bk-layer-overlay-bg)); box-shadow: var(--bk-tree-ghost-shadow, var(--bk-layer-overlay-shadow));
      font-family: var(--bk-tree-item-font-family, var(--bk-font)); font-size: var(--bk-tree-item-font-size, var(--bk-text-sm));
      line-height: var(--bk-line-height-tight); color: var(--bk-text);
    }
    @media (forced-colors: active) { .ghost { border: var(--bk-border-width) solid CanvasText; } }
    .loading-row {
      display: flex; align-items: center; min-block-size: var(--bk-tree-item-height, max(var(--bk-space-6), calc(var(--bk-icon-sm) + 2 * var(--bk-row-pad))));
      padding-inline: var(--bk-tree-item-padding, var(--bk-row-pad-inline));
    }
    .loading-row bk-skeleton { flex: 1; --bk-skeleton-width: var(--bk-tree-loading-width, 60%); }
    /* It covers the last stretch of the tree: the tree loads more when that stretch comes into view. */
    .sentinel {
      block-size: var(--bk-tree-loadmore-distance, var(--bk-space-16)); margin-block-start: calc(-1 * var(--bk-tree-loadmore-distance, var(--bk-space-16)));
      pointer-events: none;
    }
  `];
	get items() {
		return [...r(this)?.querySelectorAll("bk-tree-item") ?? []].filter((e) => e instanceof S && e.closest("bk-tree") === this);
	}
	get visibleItems() {
		return this.items.filter((e) => {
			for (let t = e.parentItem; t; t = t.parentItem) if (!t.expanded) return !1;
			return !0;
		});
	}
	get selectedItem() {
		return this.items.find((e) => e.selected) ?? null;
	}
	get selectedItems() {
		return this.items.filter((e) => e.selected);
	}
	focus(e) {
		this.syncFocus(), this.active?.focus(e);
	}
	choose(e) {
		if (e.disabled) return !0;
		if (this.selection !== "multiple") {
			if (!_(this, "select", {
				item: e,
				items: [e]
			}, !0)) return !1;
			for (let t of this.items) t.selected = t === e;
			return !0;
		}
		let t = !(e.selected && !e.mixed), n = [e, ...e.querySelectorAll("bk-tree-item")].filter((t) => t instanceof S && (t === e || !t.disabled)), r = new Map(this.items.map((e) => [e, [e.selected, e.mixed]]));
		for (let e of n) e.selected = t;
		if (this.syncChecks(), !_(this, "select", {
			item: e,
			items: this.selectedItems
		}, !0)) {
			for (let [e, [t, n]] of r) e.selected = t, e.mixed = n;
			return !1;
		}
		return !0;
	}
	willUpdate(e) {
		super.willUpdate(e), (e.has("selection") || e.has("reorderable") || e.has("renamable")) && this.syncItems(), e.has("reorderable") && !this.reorderable && this.end(!1);
	}
	syncItems() {
		let e = this.items, t = this.selection === "multiple", n = /* @__PURE__ */ new Map();
		for (let r of e) {
			let e = r.parentItem ?? this;
			n.has(e) || n.set(e, []), n.get(e).push(r), r.checkable !== t && (r.checkable = t), !t && r.mixed && (r.mixed = !1);
		}
		for (let e of n.values()) e.forEach((t, n) => t.setPlace(n + 1, e.length));
		let r = b(w, { locale: this.i18n.locale });
		for (let t of e) {
			let e = this.reorderable && this.canDrag(t), n = this.renamable && !t.disabled, i = e && n ? this.i18n.t("treeInstructionsMoveRename", { keys: r }) : e ? this.i18n.t("treeInstructionsMove", { keys: r }) : n ? this.i18n.t("treeInstructionsRename") : "";
			t.instructions !== i && (t.instructions = i);
		}
		if (t) {
			for (let t of e) {
				if (this.known.has(t)) continue;
				this.known.add(t);
				let e = t.parentItem;
				e?.selected && !e.mixed && !t.disabled && (t.selected = !0);
			}
			this.syncChecks();
		} else for (let t of e) this.known.add(t);
	}
	syncChecks() {
		let e = this.items;
		for (let t = e.length - 1; t >= 0; t--) {
			let n = e[t], r = n.childItems.filter((e) => !e.disabled);
			if (!r.length) {
				n.mixed &&= !1;
				continue;
			}
			let i = r.every((e) => e.selected && !e.mixed), a = r.some((e) => e.selected || e.mixed);
			n.selected !== i && (n.selected = i), n.mixed !== (!i && a) && (n.mixed = !i && a);
		}
	}
	restore() {
		if (!this.persistKey) return;
		let e = this.stored.value;
		for (let t of this.items) this.restored.has(t) || (this.restored.add(t), this.authored.has(t) || this.authored.set(t, t.expanded), t.expanded = e ? e.includes(t.persistId) : this.authored.get(t));
	}
	onToggle = (e) => {
		let t = e.target;
		this.persistKey && t instanceof S && t.closest("bk-tree") === this && this.stored.set(this.items.filter((e) => e.isBranch && e.expanded).map((e) => e.persistId));
	};
	syncFocus() {
		let e = this.visibleItems.filter((e) => !e.disabled);
		if (this.active && !e.includes(this.active)) {
			let t = this.active.parentItem;
			for (; t && !e.includes(t);) t = t.parentItem;
			this.active = t;
		}
		let t = e.find((e) => e.selected) ?? e.find((e) => e.current), n = this.active ?? t ?? e[0] ?? null;
		this.active = n;
		for (let e of this.items) {
			let t = e === n ? 0 : -1;
			e.tabIndex !== t && (e.tabIndex = t);
		}
	}
	focusItem(e) {
		e && (this.active = e, this.syncFocus(), e.focus());
	}
	onFocusIn = (e) => {
		let t = e.target;
		t instanceof S && t.closest("bk-tree") === this && t !== this.active && (this.active = t, this.syncFocus());
	};
	onKeydown = (e) => {
		let t = e.target;
		if (!(t instanceof S) || t.closest("bk-tree") !== this || t.renaming) return;
		if (this.drag?.mode === "keys") {
			this.keyboardStep(e, this.drag);
			return;
		}
		if (this.reorderable && !this.drag && u(e, w)) {
			this.canDrag(t) && (e.preventDefault(), this.begin("keys", t));
			return;
		}
		let n = this.visibleItems.filter((e) => !e.disabled || e === t), r = n.indexOf(t), i = this.matches(":dir(rtl)");
		switch (e.key === " " && this.typeahead.active ? "" : e.key === "ArrowRight" ? i ? "Left" : "Right" : e.key === "ArrowLeft" ? i ? "Right" : "Left" : e.key) {
			case "ArrowDown":
				this.focusItem(n[r + 1]);
				break;
			case "ArrowUp":
				this.focusItem(n[r - 1]);
				break;
			case "Home":
				this.focusItem(n[0]);
				break;
			case "End":
				this.focusItem(n[n.length - 1]);
				break;
			case "Right":
				if (!t.isBranch) break;
				t.expanded ? this.focusItem(t.childItems.find((e) => !e.disabled)) : t.toggle(!0);
				break;
			case "Left":
				t.isBranch && t.expanded ? t.toggle(!1) : this.focusItem(t.parentItem ?? void 0);
				break;
			case "Enter":
				t.disabled || t.activate();
				break;
			case " ":
				t.disabled || this.choose(t);
				break;
			case "F2":
				if (!this.renamable) return;
				t.rename();
				break;
			case "*": {
				let e = t.parentItem?.childItems ?? this.items.filter((e) => !e.parentItem);
				for (let t of e) t.toggle(!0);
				break;
			}
			default: {
				if (!v.accepts(e)) return;
				let t = n.map((e) => e.label), i = this.typeahead.find(e.key, t, r, (e) => !n[e].disabled);
				i >= 0 && this.focusItem(n[i]);
			}
		}
		e.preventDefault();
	};
	canDrag(e) {
		return this.reorderable && !e.disabled && !e.fixed;
	}
	get topItems() {
		return [...this.children].filter((e) => e instanceof S);
	}
	siblingsOf(e) {
		return e ? e.childItems : this.topItems;
	}
	allowed(e, t) {
		let n = t.target;
		return n === e || e.contains(n) ? !1 : t.position !== "into" || !n.leaf && !n.disabled;
	}
	resolve(e, t) {
		let { target: n, position: r } = t;
		if (r === "into") return {
			parent: n,
			index: n.childItems.filter((t) => t !== e.item).length
		};
		let i = n.parentItem, a = this.siblingsOf(i).filter((t) => t !== e.item).indexOf(n);
		return {
			parent: i,
			index: r === "before" ? a : a + 1
		};
	}
	unchanged(e, t) {
		let n = this.resolve(e, t);
		return n.parent === e.parent && n.index === e.index;
	}
	targets(e) {
		return this.visibleItems.filter((t) => t !== e.item && !e.item.contains(t));
	}
	places(e) {
		let t = [];
		for (let n of this.targets(e)) t.push({
			target: n,
			position: "before"
		}), this.allowed(e.item, {
			target: n,
			position: "into"
		}) && t.push({
			target: n,
			position: "into"
		});
		let n = this.topItems.filter((t) => t !== e.item).at(-1);
		return n && t.push({
			target: n,
			position: "after"
		}), t;
	}
	placeAt(e, t, n) {
		let r = this.getBoundingClientRect();
		if (t < r.left || t > r.right || n < r.top || n > r.bottom) return null;
		let i = this.targets(e);
		if (!i.length) return null;
		let a = e.item.getBoundingClientRect();
		if (n >= a.top && n < a.bottom) return null;
		let o = i[0], s = o.rowBox(), c = 1e400;
		for (let e of i) {
			let t = e.rowBox(), r = Math.max(t.top - n, 0, n - t.bottom);
			if (r < c && (o = e, s = t, c = r), r === 0) break;
		}
		let l = (n - s.top) / s.height, _ = this.allowed(e.item, {
			target: o,
			position: "into"
		}) ? l < .25 ? "before" : l > .75 ? "after" : "into" : l < .5 ? "before" : "after";
		if (_ === "after" && o.expanded) {
			let t = o.childItems.find((t) => t !== e.item);
			t && (o = t, _ = "before");
		}
		return {
			target: o,
			position: _
		};
	}
	showPlace(e, t) {
		let n = e.place;
		(n?.target !== t?.target || n?.position !== t?.position) && (n && (n.target.dropPosition = ""), e.place = t, t && (t.target.dropPosition = t.position));
	}
	begin(e, t, n = 0, r = 0) {
		let i = t.parentItem, a = t.rowBox(), o = {
			mode: e,
			item: t,
			parent: i,
			index: this.siblingsOf(i).indexOf(t),
			place: null,
			x: n,
			y: r,
			offX: n - a.left,
			offY: r - a.top,
			raf: 0,
			scrollers: [],
			hover: null,
			hoverTimer: 0
		};
		if (this.drag = o, t.dragging = !0, e === "pointer") {
			this.ghost = t.label, o.scrollers = m(this), getSelection()?.removeAllRanges(), document.addEventListener("selectstart", h, !0), window.addEventListener("touchmove", h, { passive: !1 }), window.addEventListener("keydown", this.onDragKey, !0);
			let e = () => {
				this.drag === o && (this.frame(o), o.raf = requestAnimationFrame(e));
			};
			o.raf = requestAnimationFrame(e);
		} else this.showPlace(o, this.places(o).find((e) => this.unchanged(o, e)) ?? null), d(this.i18n.t("treeMovePickedUp", { item: t.label }), { source: this });
	}
	frame(e) {
		g(e.scrollers, e.x, e.y);
		let t = this.renderRoot.querySelector(".ghost");
		t && (t.style.translate = `${Math.round(e.x - e.offX)}px ${Math.round(e.y - e.offY)}px`);
		let n = this.placeAt(e, e.x, e.y);
		this.showPlace(e, n);
		let r = n?.position === "into" && n.target.isBranch && !n.target.expanded ? n.target : null;
		r !== e.hover && (window.clearTimeout(e.hoverTimer), e.hover = r, r && (e.hoverTimer = window.setTimeout(() => {
			this.drag === e && e.hover === r && r.toggle(!0);
		}, C)));
	}
	end(e) {
		let t = this.drag;
		if (!t) return;
		this.drag = null, cancelAnimationFrame(t.raf), window.clearTimeout(t.hoverTimer), document.removeEventListener("selectstart", h, !0), window.removeEventListener("touchmove", h), window.removeEventListener("keydown", this.onDragKey, !0), this.ghost = "", t.item.dragging = !1;
		let n = t.place;
		this.showPlace(t, null);
		let r = t.mode === "keys", i = t.item.label, a = () => {
			r && d(this.i18n.t("treeMoveCancelled", { item: i }), { source: this });
		};
		if (!e || !n || this.unchanged(t, n)) {
			a();
			return;
		}
		let { target: o, position: s } = n, { parent: c, index: l } = this.resolve(t, n), p = t.item.matches(":focus-within");
		if (!_(this, "move", {
			item: t.item,
			target: o,
			position: s,
			parent: c,
			index: l
		}, !0)) {
			a();
			return;
		}
		let m = s === "before" ? "treeMovedBefore" : s === "after" ? "treeMovedAfter" : "treeMovedInto";
		if (d(this.i18n.t(m, {
			item: i,
			target: o.label
		}), { source: this }), this.uncontrolled) {
			let e = this.siblingsOf(c).filter((e) => e !== t.item), n = e[l] ?? null;
			n ? n.before(t.item) : e.length ? e[e.length - 1].after(t.item) : (c ?? this).append(t.item);
		}
		if (s === "into" && !o.expanded && (o.expanded = !0, y(o, !0)), r || p) {
			let e = t.item.value;
			requestAnimationFrame(() => {
				let n = this.items, a = n.includes(t.item) && t.item.label === i ? t.item : n.find((t) => t.label === i && t.value === e);
				a && !a.matches(":focus-within") && (this.active = a, this.syncFocus(), a.focus(r ? {} : {
					preventScroll: !0,
					focusVisible: !1
				}));
			});
		}
	}
	keyboardStep(e, t) {
		if (e.key === "Tab" || (e.preventDefault(), e.stopPropagation(), e.key === "Escape")) {
			this.end(!1);
			return;
		}
		if (e.key === "Enter" || e.key === " " || u(e, "Mod+V")) {
			this.end(!0);
			return;
		}
		let n = this.matches(":dir(rtl)"), r = e.key === "ArrowRight" ? n ? "Left" : "Right" : e.key === "ArrowLeft" ? n ? "Right" : "Left" : e.key, i = t.place?.target;
		if (r === "Right" || r === "Left") {
			i?.isBranch && !i.contains(t.item) && i.toggle(r === "Right");
			return;
		}
		let a = this.places(t);
		if (!a.length) return;
		let o = a.findIndex((e) => e.target === i && e.position === t.place?.position), s = r === "ArrowDown" ? a[Math.min(a.length - 1, o + 1)] : r === "ArrowUp" ? a[Math.max(0, o - 1)] : r === "Home" ? a[0] : r === "End" ? a[a.length - 1] : null;
		if (!s || s === a[o]) return;
		this.showPlace(t, s), (s.target.shadowRoot?.querySelector("[part~='row']") ?? s.target).scrollIntoView({ block: "nearest" });
		let c = s.position === "before" ? "treeMoveBefore" : s.position === "after" ? "treeMoveAfter" : "treeMoveInto";
		d(this.i18n.t(c, {
			item: t.item.label,
			target: s.target.label
		}), { source: this });
	}
	onPointerDown = (e) => {
		if (!this.reorderable || this.drag || this.pending || e.button !== 0 || !e.isPrimary) return;
		let t = e.target?.closest?.("bk-tree-item");
		if (!(t instanceof S) || t.closest("bk-tree") !== this || !this.canDrag(t) || t.renaming) return;
		let n = e.composedPath(), r = !1;
		for (let e of n) {
			if (e === t) break;
			if (e instanceof Element) {
				if (e.matches("input, textarea, select, [contenteditable]:not([contenteditable='false'])")) return;
				e.matches(".row") && (r = !0);
			}
		}
		if (!r && e.target !== t) return;
		let i = e.pointerType === "touch";
		this.pending = {
			item: t,
			x: e.clientX,
			y: e.clientY,
			id: e.pointerId,
			longPress: i,
			timer: 0
		}, i && (this.pending.timer = window.setTimeout(() => this.startPending(), 300)), window.addEventListener("pointermove", this.onPointerMove, !0), window.addEventListener("pointerup", this.onPointerUp, !0), window.addEventListener("pointercancel", this.onPointerCancel, !0), window.addEventListener("contextmenu", this.onContextMenu, !0);
	};
	startPending() {
		let e = this.pending;
		e && !this.drag && (window.clearTimeout(e.timer), e.timer = 0, this.begin("pointer", e.item, e.x, e.y));
	}
	onPointerMove = (e) => {
		let t = this.pending;
		if (!t || e.pointerId !== t.id) return;
		if (this.drag?.mode === "pointer") {
			this.drag.x = e.clientX, this.drag.y = e.clientY, e.preventDefault();
			return;
		}
		let n = Math.hypot(e.clientX - t.x, e.clientY - t.y);
		t.longPress ? n > 8 && this.clearPending() : n < 4 || this.drag || (this.begin("pointer", t.item, t.x, t.y), this.drag.x = e.clientX, this.drag.y = e.clientY);
	};
	onPointerUp = (e) => {
		if (!this.pending || e.pointerId !== this.pending.id) return;
		let t = this.drag?.mode === "pointer" ? this.drag : null;
		t && (t.x = e.clientX, t.y = e.clientY, this.frame(t), p()), this.clearPending(), t && this.end(!0);
	};
	onPointerCancel = (e) => {
		this.pending && e.pointerId === this.pending.id && (this.clearPending(), this.drag?.mode === "pointer" && this.end(!1));
	};
	onContextMenu = (e) => {
		(this.pending?.longPress || this.drag?.mode === "pointer") && e.preventDefault();
	};
	clearPending() {
		this.pending?.timer && window.clearTimeout(this.pending.timer), this.pending = null, window.removeEventListener("pointermove", this.onPointerMove, !0), window.removeEventListener("pointerup", this.onPointerUp, !0), window.removeEventListener("pointercancel", this.onPointerCancel, !0), window.removeEventListener("contextmenu", this.onContextMenu, !0);
	}
	onDragKey = (e) => {
		e.key === "Escape" && this.drag?.mode === "pointer" && (e.preventDefault(), e.stopPropagation(), this.clearPending(), this.end(!1));
	};
	onNativeDrag = (e) => {
		(this.pending || this.drag) && e.preventDefault();
	};
	onFocusOut = (e) => {
		if (this.drag?.mode !== "keys") return;
		let t = e.relatedTarget;
		t && this.contains(t) || this.end(!1);
	};
	updated(e) {
		super.updated(e), e.has("loading") && (this.internals.ariaBusy = this.loading ? "true" : null), e.has("selection") && (this.internals.ariaMultiSelectable = this.selection === "multiple" ? "true" : null);
	}
	render() {
		return s`<slot></slot>
      ${this.loading ? s`<div class="loading-row" part="loading" aria-hidden="true"><bk-skeleton></bk-skeleton></div>` : ""}
      <div class="sentinel" aria-hidden="true"></div>
      ${this.ghost ? s`<div class="ghost" part="ghost" aria-hidden="true">${this.ghost}</div>` : l}`;
	}
};
e("bk-tree", T);
export { T as BkTree };
