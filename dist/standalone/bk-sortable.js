import "./chunks/tokens-B-dk20vn.js";
import "./chunks/late-BamYK50P.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/slots-Czs52KPS.js";
import "./chunks/command-DroMwB4P.js";
import "./chunks/sheet-Cq4aw3kI.js";
import "./chunks/popover-base-Cc4mOS0M.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/shortcuts-DSDQJ3EG.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-DfJsbqp7.js";
import "./bk-kbd.js";
import "./chunks/own-text-mpZVnMyX.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/check-CGQetfNS.js";
import "./chunks/chevron-right-C5EFg70Y.js";
import "./chunks/close-Bk0WdZF6.js";
import "./chunks/description-f66FNSjr.js";
import "./chunks/external-Cdc4yXet.js";
import "./chunks/label-DmUQDmlB.js";
import "./chunks/menu-BZBIsRxP.js";
import "./bk-menu-label.js";
import "./chunks/typeahead-CTUSPo-a.js";
import "./bk-menu-list.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-D1DWc3JQ.js";
import "./chunks/live-ISisUpQe.js";
import "./chunks/style-map-BYZZXTL2.js";
import "./chunks/counter-bf8MWQdA.js";
import "./chunks/announcer-ChnNRclB.js";
import "./chunks/dictation-DfJjPFry.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./chunks/grid-step-BLtfN_eZ.js";
import "./chunks/results-keys-BBXDbyPc.js";
import "./chunks/field-DvN_kc6t.js";
import "./chunks/form-control-Cv5oJjUT.js";
import "./chunks/text-field-BPU5gf4L.js";
import "./chunks/submit-BFiXnMTZ.js";
import "./chunks/mic-CA-L195M.js";
import "./chunks/search-JvoKTUkt.js";
import "./chunks/stop-CkBF7AT2.js";
import "./chunks/visibility-BCKLCZoa.js";
import "./chunks/visibility-off-qyusA7Pv.js";
import "./chunks/bk-input-text-D6gLJV-J.js";
import "./chunks/host-vars-DdccxEVF.js";
import "./chunks/hue-BGQ_SqsS.js";
import "./chunks/info-oLiVyFm8.js";
import "./chunks/warning-BcdURHAe.js";
import "./bk-status-dot.js";
import "./chunks/image-zgX7Vxhn.js";
import "./chunks/person-HLMahhIH.js";
import "./chunks/remove-DYF_4AwL.js";
import "./chunks/schedule-DXn2cRCi.js";
import "./bk-avatar.js";
import "./bk-skeleton.js";
import "./chunks/match-BR7lDvXv.js";
import "./chunks/options-DRo51mf9.js";
import "./chunks/scroll-BpNiWY0n.js";
import "./bk-menu.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-CE6ENMV5.js";
import { c as i, l as a, t as o } from "./chunks/i18n-CkStqZHT.js";
import { c } from "./chunks/anchor-C2IuVVOp.js";
import { t as s } from "./chunks/define-Bsyxro1s.js";
import { a as l, i as u, r as d, t as f } from "./chunks/drag-DfZO4OpH.js";
import { n as p } from "./chunks/events-CslF_ewR.js";
import { i as m, n as h, t as g } from "./chunks/handle-menu-CG3wRW3n.js";
import "./bk-menu-context.js";
import "./bk-menu-divider.js";
import "./bk-menu-item.js";
import { t as _ } from "./chunks/light-styles-mJ1Tgbv6.js";
import { C, t as y } from "./chunks/styles-BzahBZEO.js";
import "./chunks/arrow-back-BiOOzjab.js";
import "./chunks/arrow-down-CaU2LOAq.js";
import "./chunks/arrow-forward-BjmV60AD.js";
import "./chunks/arrow-up-BebhA1Kr.js";
import "./chunks/keyboard-BhYZd5Hm.js";
import "./chunks/vertical-align-bottom-ASaW2-HM.js";
import "./chunks/vertical-align-top-Bsvyx3jM.js";
// dist/i18n/parts/load/components/bk-sortable.js
a("en", "components/bk-sortable", {
	menu: "Menu",
	sortableCancelled: "Move cancelled. {item} is back at position {position} of {total}.",
	sortableDropped: "{item} dropped. Position {position} of {total}.",
	sortableDroppedList: "{item} dropped in {list}. Position {position} of {total}.",
	sortableHandle: "Move {item}",
	sortableInstructions: "Press Space or Enter to pick up the item. Use the arrow keys to move it. Press Space or Enter to drop it, or Escape to cancel.",
	sortableListN: "list {n}",
	sortableMoveBottom: "Move to bottom",
	sortableMoveDown: "Move down",
	sortableMoveToList: "Move to {list}",
	sortableMoveTop: "Move to top",
	sortableMoveUp: "Move up",
	sortableMoved: "{item}, position {position} of {total}.",
	sortableMovedList: "{item}, in {list}, position {position} of {total}.",
	sortablePickedUp: "{item} picked up. Position {position} of {total}."
}), i("components/bk-sortable", { de: () => import("./chunks/bk-sortable-CZu9UGr4.js") });
// dist/components/bk-sortable.js
var b = null, x = /* @__PURE__ */ new Set(), S = /* @__PURE__ */ new WeakSet(), v = "a[href], button, input, select, textarea, [tabindex]", w = r`
  @layer bk.components {
    :is(bk-sortable, bk-item-group):not([disabled]) [data-sortable-grip] { cursor: var(--bk-sortable-cursor, grab); }
    :is(bk-sortable, bk-item-group):not([disabled]) [data-sortable-grip="handle"] { touch-action: none; }
    :is(bk-sortable, bk-item-group) [data-sortable-grip]:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    /* The lifted item leaves the flow at its own size, also when the app positions it (!important): the placeholder fills its place. */
    :is(bk-sortable, bk-item-group) > [data-sortable-dragging] {
      position: absolute !important; z-index: 2; margin: 0;
      inline-size: var(--_bk-sortable-w); block-size: var(--_bk-sortable-h);
      translate: var(--_bk-sortable-x, 0px) var(--_bk-sortable-y, 0px);
      box-shadow: var(--bk-sortable-lifted-shadow, var(--bk-layer-overlay-shadow));
      opacity: var(--bk-sortable-lifted-opacity, 0.92);
      cursor: var(--bk-sortable-dragging-cursor, grabbing);
    }
    :is(bk-sortable, bk-item-group) > [data-sortable-dragging] [data-sortable-grip], :is(bk-sortable, bk-item-group) > [data-sortable-dragging][data-sortable-grip] {
      cursor: var(--bk-sortable-dragging-cursor, grabbing);
    }
    /* swap: the item that changes places with the lifted one. */
    :is(bk-sortable, bk-item-group) > [data-sortable-target] {
      outline: calc(2 * var(--bk-border-width)) dashed var(--bk-sortable-placeholder-border, var(--bk-line-strong)); outline-offset: var(--bk-focus-offset);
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
		swap: {
			type: Boolean,
			reflect: !0
		},
		message: { state: !0 },
		moves: { state: !0 }
	};
	menuName = "";
	i18n = new o(this);
	pending = null;
	restoreFocus = 0;
	get defaultHandle() {
		return "";
	}
	constructor() {
		super(), this.orientation = "vertical", this.group = "", this.handle = this.defaultHandle, this.label = "", this.uncontrolled = !1, this.disabled = !1, this.swap = !1, this.message = "", this.moves = [], this.addEventListener("pointerdown", this.onPointerDown), this.addEventListener("keydown", this.onKeyDown), this.addEventListener("click", this.onClick), this.addEventListener("focusout", this.onFocusOut), this.addEventListener("dragstart", this.onNativeDrag);
	}
	static styles = [
		y,
		C,
		h,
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
      background: var(--bk-sortable-placeholder-bg, var(--bk-neutral-soft));
      border: var(--bk-border-width) dashed var(--bk-sortable-placeholder-border, var(--bk-line-strong));
      border-radius: var(--bk-sortable-placeholder-radius, var(--_bk-sortable-r));
    }
    .placeholder[hidden] { display: none; }
    :host([orientation="horizontal"]) .placeholder { inline-size: var(--_bk-sortable-w); }
    @media (forced-colors: active) { .placeholder { border-color: Highlight; } }
  `
	];
	connectedCallback() {
		super.connectedCallback(), x.add(this), _(this, w);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), x.delete(this), this.clearPending(), b && (b.origin === this || b.target === this) && this.end(!1);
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
		return !this.disabled && !e.hasAttribute("data-sortable-disabled") && !e.hasAttribute("data-sortable-empty");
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
				r.removeAttribute("data-sortable-grip"), c(r, {
					description: null,
					haspopup: null
				});
				continue;
			}
			r.setAttribute("data-sortable-grip", n ? "handle" : "item");
			let i = r.matches(v) || !!r.shadowRoot?.delegatesFocus;
			i || (r.tabIndex = 0), n && !i && !n.hasAttribute("role") && n.setAttribute("role", "button"), n && !n.hasAttribute("aria-label") && !n.hasAttribute("label") && !n.textContent?.trim() && n.setAttribute("aria-label", this.i18n.t("sortableHandle", { item: this.nameOf(t) })), c(r, {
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
		let n = this.items;
		if (this.swap) return !n[t]?.hasAttribute("data-sortable-disabled");
		let r = n.filter((t) => t !== e.item);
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
		if (this.swap) return this.placeAt(e, t, n);
		let r = this.rest(e), i = this.rtl, a = (e) => i ? t > e.left + e.width / 2 : t < e.left + e.width / 2;
		for (let e = 0; e < r.length; e++) {
			let t = r[e].getBoundingClientRect();
			if (this.orientation === "vertical" ? n < t.top + t.height / 2 : this.orientation === "horizontal" ? a(t) : n < t.top || n <= t.bottom && a(t)) return e;
		}
		return r.length;
	}
	boxOf(e, t) {
		let n = this.items[t];
		return (n === e.item ? this.placeholder : n)?.getBoundingClientRect();
	}
	placeAt(e, t, n) {
		let r = e.from, i = 1e400;
		for (let a = 0; a < this.items.length; a++) {
			let o = this.boxOf(e, a), c = o ? (o.left + o.width / 2 - t) ** 2 + (o.top + o.height / 2 - n) ** 2 : 1e400;
			c < i && ([r, i] = [a, c]);
		}
		return r;
	}
	showPlaceholder(e, t) {
		let n = this.placeholder, r = e ? this.rest(e) : this.items;
		if (this.toggleAttribute("data-sortable-at-start", !!e && t === 0), this.swap && (this.items.forEach((n, r) => n.toggleAttribute("data-sortable-target", !!e && r === t && n !== e.item)), e && t !== null && (t = e.from)), !e || t === null) {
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
		let n = this.swap && this.boxOf(e, e.to) || t.getBoundingClientRect(), r = e.item.getBoundingClientRect();
		e.tx = n.left - (r.left - e.tx), e.ty = n.top - (r.top - e.ty), e.origin.style.setProperty("--_bk-sortable-x", `${e.tx}px`), e.origin.style.setProperty("--_bk-sortable-y", `${e.ty}px`);
	}
	begin(e, t, n = 0, r = 0, i = !1) {
		let a = this.items.indexOf(t), o = t.getBoundingClientRect();
		if (b = {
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
		}, this.showPlaceholder(b, a), t.setAttribute("data-sortable-dragging", ""), e === "pointer") {
			b.scrollers = u(this), getSelection()?.removeAllRanges(), document.addEventListener("selectstart", d, !0), window.addEventListener("touchmove", d, { passive: !1 }), window.addEventListener("keydown", this.onDragKey, !0);
			let e = () => {
				b && b.mode === "pointer" && (this.frame(b), b.raf = requestAnimationFrame(e));
			};
			this.frame(b), b.raf = requestAnimationFrame(e);
		} else this.coverPlaceholder(b), i || this.announce("sortablePickedUp", t, a, this.items.length);
	}
	frame(e) {
		f(e.scrollers, e.x, e.y);
		let t = e.item.getBoundingClientRect();
		e.tx = e.x - e.offX - (t.left - e.tx), e.ty = e.y - e.offY - (t.top - e.ty), this.style.setProperty("--_bk-sortable-x", `${e.tx}px`), this.style.setProperty("--_bk-sortable-y", `${e.ty}px`);
		let n = this.listAt(e.x, e.y);
		if (!this.swap && n === e.target && n.onPlaceholder(e.x, e.y)) return;
		let r = n.nearestAllowed(e, n.indexAt(e, e.x, e.y));
		(n !== e.target || r !== e.to) && (e.target && e.target !== n && e.target.showPlaceholder(null, null), e.target = r === null ? null : n, e.to = r ?? e.from, n.showPlaceholder(e, r));
	}
	peers() {
		return !this.group || this.swap ? [this] : [...x].filter((e) => e === this || e.group === this.group && !e.disabled && !e.swap && e.isConnected).sort((e, t) => e.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
	}
	listAt(e, t) {
		let n = this, r = 1e400;
		for (let i of this.peers()) {
			let a = i.getBoundingClientRect(), o = Math.max(a.left - e, 0, e - a.right), c = Math.max(a.top - t, 0, t - a.bottom), s = o * o + c * c;
			(s < r || s === 0 && r === 0 && n.contains(i)) && (n = i, r = s);
		}
		return n;
	}
	end(e) {
		let t = b;
		if (!t) return;
		b = null, cancelAnimationFrame(t.raf), document.removeEventListener("selectstart", d, !0), window.removeEventListener("touchmove", d), window.removeEventListener("keydown", this.onDragKey, !0), t.item.removeAttribute("data-sortable-dragging"), t.origin.style.removeProperty("--_bk-sortable-x"), t.origin.style.removeProperty("--_bk-sortable-y");
		for (let e of x) e.showPlaceholder(null, null);
		for (let e of [
			"--_bk-sortable-w",
			"--_bk-sortable-h",
			"--_bk-sortable-r"
		]) t.origin.style.removeProperty(e);
		let n = t.target, r = t.mode === "keyboard", i = () => t.origin.getRootNode().activeElement, a = t.item.contains(i());
		if (!e || !n || n === t.origin && t.to === t.from) {
			r && this.announce(e ? "sortableDropped" : "sortableCancelled", t.item, t.from, t.origin.items.length);
			return;
		}
		let o = {
			item: t.item,
			from: t.from,
			to: t.to,
			fromList: t.origin,
			toList: n
		};
		if (!p(t.origin, "reorder", o, !0)) {
			this.announce("sortableCancelled", t.item, t.from, t.origin.items.length);
			return;
		}
		let c = n === t.origin ? n.items.length : n.items.length + 1, s = n !== t.origin && n.label;
		if (this.announce(s ? "sortableDroppedList" : "sortableDropped", t.item, t.to, c, n.label), t.origin.uncontrolled && t.origin.swap) {
			let e = n.items[t.to], r = e.nextSibling;
			r === t.item ? n.insertBefore(t.item, e) : (n.insertBefore(e, t.item), n.insertBefore(t.item, r)), n.syncItems();
		} else if (t.origin.uncontrolled) {
			let e = n.items.filter((e) => e !== t.item), r = e[t.to] ?? (e.length ? e[e.length - 1].nextSibling : null);
			n.insertBefore(t.item, r), n.syncItems();
		}
		(r || a) && (cancelAnimationFrame(this.restoreFocus), this.restoreFocus = requestAnimationFrame(() => {
			let e = n.items[t.to];
			e && !e.contains(i()) && n.gripOf(e).focus(r ? { preventScroll: !1 } : {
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
		if (b || !this.canDrag(e)) return;
		this.begin("keyboard", e, 0, 0, !0);
		let i = b, a = t.nearestAllowed(i, n, r);
		a === null || t === this && a === i.from ? this.end(!1) : (i.target = t, i.to = a, this.end(!0));
	}
	movesOf(e) {
		let t = this.items.indexOf(e), n = { item: e }, r = this.rest(n).length, i = (e, r) => {
			let i = this.nearestAllowed(n, e, r);
			return i !== null && i !== t;
		}, a = (e) => this.i18n.t(e), o = (t, n, r, a, o) => ({
			key: t,
			icon: n,
			label: r,
			disabled: !i(a, o),
			run: () => this.moveItem(e, this, a, o)
		}), c = [
			o("up", "arrow-up", a("sortableMoveUp"), t - 1, -1),
			o("down", "arrow-down", a("sortableMoveDown"), t + 1, 1),
			o("top", "vertical-align-top", a("sortableMoveTop"), 0, 1),
			o("bottom", "vertical-align-bottom", a("sortableMoveBottom"), r, -1)
		];
		return this.peers().filter((e) => e !== this).forEach((t, r) => {
			let i = t.label || this.i18n.t("sortableListN", { n: this.peers().indexOf(t) + 1 }), a = t.items.length;
			c.push({
				key: `list-${r}`,
				icon: this.matches(":dir(rtl)") ? "arrow-back" : "arrow-forward",
				label: this.i18n.t("sortableMoveToList", { list: i }),
				divider: r === 0,
				disabled: t.nearestAllowed(n, a, -1) === null,
				run: () => this.moveItem(e, t, a, -1)
			});
		}), c;
	}
	openMenu(e, t, n) {
		!b && this.canDrag(e) && (this.menuName = this.i18n.t("sortableHandle", { item: this.nameOf(e) }), this.moves = this.movesOf(e), m(this, t, n));
	}
	onClick = (e) => {
		if (this.disabled || b || e.detail === 0 || S.has(e) || e.button !== 0) return;
		let t = this.itemOf(e.target), n = t && this.handleOf(t);
		t && n && n.contains(e.target) && (S.add(e), this.openMenu(t, n, {
			x: e.clientX,
			y: n.getBoundingClientRect().bottom
		}));
	};
	onPointerDown = (e) => {
		if (b || this.disabled || e.button !== 0 || !e.isPrimary || S.has(e)) return;
		let t = this.itemOf(e.target);
		if (!t || !this.canDrag(t)) return;
		let n = this.handleOf(t);
		if (n && !n.contains(e.target)) return;
		if (!n) for (let n of e.composedPath()) {
			if (n === t) break;
			if (n instanceof Element && n.matches("input, textarea, select, [contenteditable]:not([contenteditable='false'])")) return;
		}
		S.add(e);
		let r = e.pointerType === "touch" && !n;
		this.pending = {
			item: t,
			x: e.clientX,
			y: e.clientY,
			id: e.pointerId,
			longPress: r,
			timer: 0
		}, r && (this.pending.timer = window.setTimeout(() => this.startPending(), 300)), window.addEventListener("pointermove", this.onPointerMove, !0), window.addEventListener("pointerup", this.onPointerUp, !0), window.addEventListener("pointercancel", this.onPointerCancel, !0), window.addEventListener("contextmenu", this.onContextMenu, !0);
	};
	startPending() {
		let e = this.pending;
		e && !b && (window.clearTimeout(e.timer), e.timer = 0, this.begin("pointer", e.item, e.x, e.y));
	}
	onPointerMove = (e) => {
		let t = this.pending;
		if (!t || e.pointerId !== t.id) return;
		if (b?.mode === "pointer" && b.origin === this) {
			b.x = e.clientX, b.y = e.clientY, e.preventDefault();
			return;
		}
		let n = Math.hypot(e.clientX - t.x, e.clientY - t.y);
		t.longPress ? n > 8 && this.clearPending() : n < 4 || (this.begin("pointer", t.item, t.x, t.y), b.x = e.clientX, b.y = e.clientY);
	};
	onPointerUp = (e) => {
		if (!this.pending || e.pointerId !== this.pending.id) return;
		let t = b?.mode === "pointer" && b.origin === this;
		t && (b.x = e.clientX, b.y = e.clientY, this.frame(b), l()), this.clearPending(), t && this.end(!0);
	};
	onPointerCancel = (e) => {
		this.pending && e.pointerId === this.pending.id && (this.clearPending(), b?.mode === "pointer" && b.origin === this && this.end(!1));
	};
	onContextMenu = (e) => {
		(this.pending?.longPress || b?.mode === "pointer") && e.preventDefault();
	};
	clearPending() {
		this.pending?.timer && window.clearTimeout(this.pending.timer), this.pending = null, window.removeEventListener("pointermove", this.onPointerMove, !0), window.removeEventListener("pointerup", this.onPointerUp, !0), window.removeEventListener("pointercancel", this.onPointerCancel, !0), window.removeEventListener("contextmenu", this.onContextMenu, !0);
	}
	onDragKey = (e) => {
		e.key === "Escape" && b?.mode === "pointer" && (e.preventDefault(), e.stopPropagation(), this.clearPending(), this.end(!1));
	};
	onNativeDrag = (e) => {
		(this.pending || b) && e.preventDefault();
	};
	onKeyDown = (e) => {
		if (b?.mode === "keyboard") {
			b.origin === this && this.keyboardStep(e, b);
			return;
		}
		if (!b && !this.disabled && !S.has(e) && (e.key === "ContextMenu" || e.key === "F10" && e.shiftKey)) {
			let t = this.itemOf(e.target), n = t && this.handleOf(t);
			t && n?.contains(e.target) && (e.preventDefault(), S.add(e), this.openMenu(t, n));
			return;
		}
		if (b || this.disabled || S.has(e) || e.key !== " " && e.key !== "Enter" || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
		let t = this.itemOf(e.target);
		if (!t || !this.canDrag(t)) return;
		let n = this.gripOf(t);
		(n === t ? e.target !== t : !n.contains(e.target)) || (e.preventDefault(), S.add(e), this.begin("keyboard", t));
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
		let r = t.target ?? this, i = r.orientation, a = r.rtl, o = a ? "ArrowRight" : "ArrowLeft", c = a ? "ArrowLeft" : "ArrowRight", s = r.rest(t).length, l = 0, u = null, d = 0;
		if (n === "Home" ? u = 0 : n === "End" ? u = s : i === "vertical" ? n === "ArrowUp" ? l = -1 : n === "ArrowDown" ? l = 1 : n === o ? d = -1 : n === c && (d = 1) : i === "horizontal" ? n === o ? l = -1 : n === c ? l = 1 : n === "ArrowUp" ? d = -1 : n === "ArrowDown" && (d = 1) : n === o ? l = -1 : n === c ? l = 1 : (n === "ArrowUp" || n === "ArrowDown") && (l = (n === "ArrowUp" ? -1 : 1) * r.columns()), !l && u === null && !d) return;
		e.preventDefault(), e.stopPropagation();
		let f = r, p;
		if (d) {
			let e = this.peers(), n = e[e.indexOf(r) + d];
			if (!n) return;
			f = n, p = n.nearestAllowed(t, Math.min(t.to, n.rest(t).length));
		} else if (u !== null) p = r.nearestAllowed(t, u, u === 0 ? 1 : -1);
		else if ((p = r.nearestAllowed(t, Math.max(0, Math.min(s, t.to + l)), Math.sign(l))) === t.to) return;
		if (p === null) return;
		t.target && t.target !== f && t.target.showPlaceholder(null, null), t.target = f, t.to = p, f.showPlaceholder(t, p), this.coverPlaceholder(t), (f.swap ? f.items[p] : f.placeholder)?.scrollIntoView({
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
		let t = b;
		if (t?.mode !== "keyboard" || t.origin !== this) return;
		let n = e.relatedTarget;
		n && t.item.contains(n) || this.end(!1);
	};
	renderPlaceholder() {
		return e`<div class="placeholder" part="placeholder" aria-hidden="true" hidden></div>`;
	}
	renderSortable() {
		return e`<span class="sr-only" aria-live="polite" aria-atomic="true">${this.message}</span>
      ${this.moves.length ? g(this.menuName, this.moves) : t}`;
	}
	render() {
		return e`<slot @slotchange=${() => this.syncItems()}></slot>${this.renderPlaceholder()}${this.renderSortable()}`;
	}
};
s("bk-sortable", T);
export { T as BkSortable };
