import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/parts-wdcVs4U-.js";
import "./chunks/icons-shared-D12Y9uf9.js";
import { $ as e, X as t, _ as n, at as r, c as i, lt as u, nt as o, q as s, t as c } from "./chunks/base-BHYrK8c5.js";
import { t as l } from "./chunks/guard-a55MLq9A.js";
import { a, dt as d, lt as f, rt as p, st as m, t as h, ut as g } from "./chunks/common-DByvcmBg.js";
import { i as v } from "./chunks/format-Hr3ZRHoc.js";
import { _ } from "./chunks/state-C5jUTwtS.js";
import { n as y, t as b } from "./chunks/scroll-edges-CynFWf01.js";
import "./bk-message-list.js";
// dist/i18n/parts/en/components/bk-message-rail.js
i("en", "components/bk-message-rail", {
	content: "Content",
	messageRail: "Your messages",
	messageRailItem: "{time}: {text}"
});
// dist/components/bk-message-rail.js
var x = 150, S = 100, C = 240, w = 3, T = .35, E = (e) => {
	let t = e.slice(0, 480).replace(/\s+/g, " ").trim();
	return t.length > C ? `${t.slice(0, C)}…` : t;
}, D = class extends t {
	static properties = {
		items: {
			attribute: !1,
			hasChanged: a
		},
		label: {},
		shown: { state: !0 },
		current: { state: !0 },
		active: { state: !0 },
		anchorTop: { state: !0 },
		waiting: { state: !0 }
	};
	i18n = new c(this);
	list = null;
	loaded = /* @__PURE__ */ new Map();
	messages = [];
	stale = !0;
	mo = e(() => this.refresh());
	idMo = e(() => this.refresh());
	centres;
	hint;
	hovered = !1;
	pointerY = 0;
	timer;
	drag;
	dragged = !1;
	wheeled = !1;
	edgeFrame = 0;
	edgeTime = 0;
	constructor() {
		super(), this.items = [], this.shown = !1, this.current = -1, this.active = -1, this.anchorTop = 0;
	}
	static styles = [
		n,
		b,
		u`
    /* The host covers the list and lets the pointer through. So the strip can calculate with the height of the list:
       100% in the frame. Do not use container query units (cqh) here. With them, Chromium styles the frame and each dash
       again on every style update of the page, for example in each frame of an animation somewhere else. */
    :host {
      position: absolute; inset: var(--_bk-message-list-pinned-size, 0px) 0 0; z-index: 1; display: block; overflow: clip;
      pointer-events: none;
    }
    @media (hover: none), (pointer: coarse) { :host { display: none; } }
    .frame {
      --_bk-message-rail-gap: round(up, var(--bk-message-rail-gap, var(--bk-space-3)), 1px);
      --_bk-message-rail-margin: var(--bk-message-rail-margin, var(--bk-space-6));
      --_bk-message-rail-room: max(0px, 100% - 2 * var(--_bk-message-rail-margin));
      --_bk-message-rail-gaps-size: calc(var(--_bk-message-rail-gaps) * var(--_bk-message-rail-gap));
      /* The distance is a whole number of pixels between the two limits. */
      --_bk-message-rail-step: clamp(round(up, var(--bk-message-rail-distance-min, var(--bk-space-1-5)), 1px),
        round(down, calc((var(--_bk-message-rail-room) - var(--_bk-message-rail-gaps-size)) / var(--_bk-message-rail-count)), 1px),
        round(up, var(--bk-message-rail-distance, var(--bk-space-2)), 1px));
      --_bk-message-rail-block: min(round(down, var(--_bk-message-rail-room), 1px), calc(var(--_bk-message-rail-count) * var(--_bk-message-rail-step) + var(--_bk-message-rail-gaps-size)));
      position: absolute; inset-inline-start: 0; inset-block-start: round(down, calc((100% - var(--_bk-message-rail-block)) / 2), 1px);
      inline-size: var(--bk-message-rail-size, calc(var(--bk-space-6) + var(--bk-space-1))); block-size: var(--_bk-message-rail-block);
      border-radius: var(--bk-radius-xs);
    }
    /* The ring is on the frame: the fade of the strip would hide a part of it. */
    .frame:has(.strip:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .strip {
      --_bk-scroll-edges-block: 1; --_bk-scroll-edges-inline: 0; --_bk-scroll-edges-size: var(--bk-message-rail-fade, var(--bk-space-8));
      position: relative; block-size: 100%; overflow: hidden auto; overscroll-behavior: contain; scrollbar-width: none; cursor: pointer; pointer-events: auto;
      user-select: none; -webkit-user-select: none; touch-action: none;
    }
    .strip:focus { outline: none; }
    .frame > .bk-edge { --_bk-scroll-edges-size: var(--bk-message-rail-fade, var(--bk-space-8)); }
    /* The strip takes the pointer and finds the nearest dash. */
    .item {
      position: relative; box-sizing: border-box; pointer-events: none;
      /* The step again, from the height of the strip. In a strip that fits, the division has no remainder. */
      block-size: max(round(up, var(--bk-message-rail-distance-min, var(--bk-space-1-5)), 1px),
        round(calc((100% - var(--_bk-message-rail-gaps-size)) / var(--_bk-message-rail-count)), 1px));
    }
    .item.gap { margin-block-start: var(--_bk-message-rail-gap); }
    .dash {
      --_bk-message-rail-dash: round(up, var(--bk-message-rail-dash-height, var(--bk-space-0)), 1px);
      position: absolute; inset-inline-start: var(--bk-message-rail-inset, var(--bk-space-3));
      inset-block-start: round(down, calc((100% - var(--_bk-message-rail-dash)) / 2), 1px);
      inline-size: var(--bk-message-rail-dash-width, var(--bk-space-2)); block-size: var(--_bk-message-rail-dash);
      border-radius: var(--bk-radius-full); background: var(--bk-message-rail-color, var(--bk-line-strong));
      transition: inline-size var(--bk-duration-fast) var(--bk-ease), background-color var(--bk-duration-fast) var(--bk-ease);
    }
    .near .dash, .current .dash { inline-size: var(--bk-message-rail-dash-width-current, var(--bk-space-3)); }
    .active .dash, .waiting .dash { inline-size: var(--bk-message-rail-dash-width-active, var(--bk-space-4)); }
    .current .dash, .active .dash, .waiting .dash { background: var(--bk-message-rail-color-current, var(--bk-text)); }
    @media (forced-colors: active) {
      .dash { forced-color-adjust: none; background: GrayText; }
      .current .dash, .active .dash, .waiting .dash { background: CanvasText; }
    }
    .anchor { position: absolute; inset-block-start: 0; inset-inline: 0; pointer-events: none; }
    .hint { display: grid; gap: var(--bk-space-0); }
    .text { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; font-weight: var(--bk-weight-regular); }
  `
	];
	connectedCallback() {
		super.connectedCallback();
		let e = this.parentElement;
		if (this.list = e?.localName === "bk-message-list" ? e : null, this.list) {
			this.mo.observe(this.list, { childList: !0 }), this.idMo.observe(this.list, {
				subtree: !0,
				attributes: !0,
				attributeFilter: ["id"]
			});
			for (let e of [
				"wheel",
				"touchmove",
				"pointerdown",
				"keydown"
			]) this.list.addEventListener(e, this.onReader, { passive: !0 });
		}
		d(this, this.readSize), this.refresh();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.endDrag(), g(this, this.readSize), this.mo.disconnect(), this.idMo.disconnect();
		for (let e of [
			"wheel",
			"touchmove",
			"pointerdown",
			"keydown"
		]) this.list?.removeEventListener(e, this.onReader);
		this.list?.track(), this.list = null, clearTimeout(this.timer), this.hovered = !1, this.active = -1, this.waiting = void 0;
	}
	refresh() {
		this.stale = !0, this.requestUpdate();
	}
	readSize = () => {
		let e = this.clientWidth > 0 && this.clientWidth >= p(this, "var(--bk-message-rail-show-from, var(--bk-breakpoint-md))", 640);
		return () => {
			this.centres = void 0, this.shown = e, this.requestUpdate(), this.updateComplete.then(() => this.followPlace());
		};
	};
	get visible() {
		return this.shown && this.items.length > 1;
	}
	get strip() {
		return this.renderRoot?.querySelector(".strip") ?? null;
	}
	get tooltip() {
		return this.renderRoot?.querySelector("bk-tooltip") ?? null;
	}
	willUpdate(e) {
		if (e.has("items")) {
			this.stale = !0;
			let t = e.get("items")?.[this.active]?.id;
			this.active >= 0 && (this.active = this.items.findIndex((e) => e.id === t));
		}
		(e.has("items") || e.has("shown")) && (this.centres = void 0), (this.stale || e.has("shown")) && this.connectItems(), this.hint = this.items[this.active] ?? this.hint;
	}
	connectItems() {
		this.stale = !1;
		let e = this.list;
		if (this.loaded.clear(), this.messages = [], !e) return;
		if (!this.visible) {
			e.track();
			return;
		}
		let t = /* @__PURE__ */ new Map();
		for (let n of e.children) n.id && t.set(n.id, n);
		this.items.forEach((e, n) => {
			let r = t.get(e.id);
			this.messages[n] = r, r && this.loaded.set(r, n);
		});
		let n = this.waiting;
		n !== void 0 && t.has(n) && (this.waiting = void 0, e.scrollToMessage(t.get(n), { highlight: !0 })), e.track([...this.loaded.keys()], this.onPlace);
	}
	onPlace = (e) => {
		let t = this.loaded.values().next().value;
		this.current = e ? this.loaded.get(e) ?? -1 : t === void 0 ? this.items.length - 1 : Math.max(0, t - 1);
	};
	updated(e) {
		(e.has("current") || e.has("items") || e.has("shown")) && this.followPlace();
	}
	followPlace() {
		this.drag || this.current < 0 || !this.wheeled && (this.hovered || this.active >= 0) || f(() => {
			let e = this.isConnected ? this.placeOf(this.current) : void 0;
			return () => {
				e !== void 0 && (this.strip.scrollTop = e);
			};
		});
	}
	reveal(e) {
		let t = this.placeOf(e);
		t !== void 0 && (this.strip.scrollTop = t);
	}
	placeOf(e) {
		let t = this.strip, n = this.measure()[e];
		if (!(!t || n === void 0 || t.scrollHeight <= t.clientHeight)) return Math.round(n - t.clientHeight / 2);
	}
	measure() {
		return this.centres ??= [...this.renderRoot.querySelectorAll(".item")].map((e) => e.offsetTop + e.offsetHeight / 2);
	}
	nearest(e) {
		let t = this.strip, n = this.measure(), r = e - t.getBoundingClientRect().top + t.scrollTop, i = 0, u = n.length - 1;
		for (; i < u;) {
			let e = i + u >> 1;
			(n[e] + n[e + 1]) / 2 < r ? i = e + 1 : u = e;
		}
		return i;
	}
	activate(e, t = 0) {
		let n = e !== this.active;
		this.active = e, this.anchorTop = (this.measure()[e] ?? 0) - (this.strip?.scrollTop ?? 0), n && (clearTimeout(this.timer), t && !this.tooltip?.open ? this.timer = setTimeout(() => this.tooltip?.show(), t) : this.updateComplete.then(() => this.active >= 0 && this.tooltip?.show()));
	}
	hideTooltip() {
		clearTimeout(this.timer), this.tooltip?.hide();
	}
	onPointerMove = (e) => {
		e.pointerType !== "touch" && (this.hovered = !0, this.wheeled = !1, this.pointerY = e.clientY, this.drag ? this.moveDrag(this.drag) : this.activate(this.nearest(e.clientY), x));
	};
	onPointerEnter = (e) => {
		this.drag || (this.centres = void 0, clearTimeout(this.timer), this.tooltip?.open || (this.active = -1), this.onPointerMove(e));
	};
	onPointerLeave = () => {
		this.hovered && !this.drag && (this.hovered = !1, this.wheeled = !1, clearTimeout(this.timer), this.timer = setTimeout(() => {
			this.active = -1, this.hideTooltip();
		}, S));
	};
	onTooltipEnter = () => clearTimeout(this.timer);
	onTooltipLeave = () => {
		this.hovered = !0, this.onPointerLeave();
	};
	onPointerDown = (e) => {
		if (this.dragged = !1, e.pointerType === "touch" || e.button !== 0 || !e.isPrimary) return;
		let t = this.strip;
		try {
			t.setPointerCapture(e.pointerId);
		} catch {}
		this.centres = void 0, this.drag = {
			pointerId: e.pointerId,
			startY: e.clientY,
			moved: !1,
			free: !1,
			from: void 0
		}, this.pointerY = e.clientY, window.addEventListener("keydown", this.onDragKeydown, !0);
	};
	moveDrag(e) {
		if (!e.moved) {
			if (Math.abs(this.pointerY - e.startY) <= w) return;
			e.moved = this.dragged = !0, e.from = this.list?.readPlace(), this.waiting = void 0;
		}
		this.scrub(e), !this.edgeFrame && this.edgeSpeed(e) && (this.edgeTime = performance.now(), this.edgeFrame = requestAnimationFrame(this.moveStrip));
	}
	scrub(e) {
		let t = this.strip;
		if (!t) return;
		let n = this.measure(), r = this.pointerY - t.getBoundingClientRect().top + t.scrollTop, i = this.nearest(this.pointerY);
		this.activate(i);
		let u = this.items.length - 1, o = r < 0 ? "start" : r > t.scrollHeight ? "end" : void 0;
		if (o && this.messages[i]) {
			e.to !== o && this.list?.scrub(o), e.to = o;
			return;
		}
		let s = r < n[i] ? Math.max(0, i - 1) : i, c = Math.min(u, s + 1), l = c > s ? Math.max(0, Math.min(1, (r - n[s]) / (n[c] - n[s]))) : 0, a = this.messages[i];
		if (!a) return;
		let d = `${s} ${l}`;
		if (e.to === d) return;
		e.to = d;
		let [f, p] = [this.messages[s], this.messages[c]];
		this.list?.scrub(f && p ? {
			el: f,
			next: p,
			part: l,
			mark: a
		} : {
			el: a,
			mark: a
		});
	}
	edgeSpeed(e) {
		let t = this.strip;
		if (!t) return 0;
		let n = t.scrollHeight - t.clientHeight;
		if (n <= 0) return 0;
		let r = t.getBoundingClientRect(), i = Math.max(1, Math.min(p(this, "var(--bk-message-rail-fade, var(--bk-space-8))", 32), r.height / 4)), u = r.top + i - this.pointerY, o = this.pointerY - r.bottom + i;
		return u <= 0 && o <= 0 ? (e.free = !0, 0) : u > 0 ? t.scrollTop > 0 && (e.free || this.pointerY < e.startY) ? -.35 * Math.min(3, u / i) : 0 : t.scrollTop < n - 1 && (e.free || this.pointerY > e.startY) ? T * Math.min(3, o / i) : 0;
	}
	moveStrip = (e) => {
		this.edgeFrame = 0;
		let { drag: t, strip: n } = this, r = t && this.edgeSpeed(t);
		if (!t || !n || !r) return;
		let i = r * Math.max(1, Math.min(50, e - this.edgeTime));
		this.edgeTime = e, n.scrollTop += Math.sign(i) * Math.max(1, Math.round(Math.abs(i))), this.scrub(t), this.edgeFrame = requestAnimationFrame(this.moveStrip);
	};
	onPointerUp = (e) => {
		let t = this.drag;
		if (!t || e.pointerId !== t.pointerId) return;
		this.endDrag();
		let n = this.items[this.active];
		t.moved && n && !this.messages[this.active] && this.choose(this.active);
	};
	onCaptureLost = (e) => {
		e.pointerId === this.drag?.pointerId && this.endDrag();
	};
	onDragKeydown = (e) => {
		let t = this.drag;
		e.key === "Escape" && t && (e.preventDefault(), e.stopImmediatePropagation(), this.dragged = !0, this.endDrag(), t.moved && t.from && this.list?.scrub(t.from), this.active = -1, this.hideTooltip());
	};
	endDrag() {
		let e = this.drag;
		if (!e) return;
		this.drag = void 0, cancelAnimationFrame(this.edgeFrame), this.edgeFrame = 0, window.removeEventListener("keydown", this.onDragKeydown, !0);
		let t = this.strip;
		t?.hasPointerCapture(e.pointerId) && t.releasePointerCapture(e.pointerId);
	}
	onStripScroll = () => {
		this.drag || this.wheeled || (this.hovered ? this.activate(this.nearest(this.pointerY), x) : this.active >= 0 && this.activate(this.active));
	};
	onWheel = {
		handleEvent: (e) => {
			e.ctrlKey || (e.preventDefault(), this.drag || (this.wheeled = this.hovered, this.active = -1, this.hideTooltip(), this.list?.scrollByWheel(e)));
		},
		passive: !1
	};
	onFocus = () => {
		this.strip?.matches(":focus-visible") && this.toDash(this.current >= 0 ? this.current : this.items.length - 1);
	};
	onBlur = () => {
		this.hovered || (this.active = -1, this.hideTooltip());
	};
	toDash(e) {
		let t = Math.max(0, Math.min(this.items.length - 1, e));
		this.reveal(t), this.activate(t);
	}
	onKeydown = (e) => {
		if (e.ctrlKey || e.metaKey || e.altKey) return;
		let t = this.active >= 0 ? this.active : this.current;
		if (e.key === "ArrowDown") this.toDash(t + 1);
		else if (e.key === "ArrowUp") this.toDash(t - 1);
		else if (e.key === "Home") this.toDash(0);
		else if (e.key === "End") this.toDash(this.items.length - 1);
		else if (e.key === "Enter" || e.key === " ") t >= 0 && !e.repeat && this.choose(t);
		else return;
		e.preventDefault();
	};
	onClick = (e) => {
		if (this.dragged) {
			this.dragged = !1;
			return;
		}
		let t = this.nearest(e.clientY);
		this.hideTooltip(), this.choose(t);
	};
	choose(e) {
		let t = this.items[e];
		!t || (this.waiting = void 0, !_(this, "select", {
			id: t.id,
			loaded: [...this.list?.children ?? []].some((e) => e.id === t.id)
		}, !0)) || this.list?.scrollToMessage(t.id, { highlight: !0 }) || (this.waiting = t.id);
	}
	onReader = (e) => {
		this.waiting !== void 0 && !e.composedPath().includes(this) && (this.waiting = void 0);
	};
	when(e) {
		return e.time ? v(e.time, {
			weekday: "short",
			month: "short",
			day: "numeric",
			hour: "numeric",
			minute: "2-digit",
			locale: this.i18n.locale
		}) : "";
	}
	render() {
		if (!this.visible) return o;
		let { items: e, active: t, current: n, hint: i } = this, u = (t) => t > 0 && !!e[t].gap, s = {
			"--_bk-message-rail-count": String(e.length),
			"--_bk-message-rail-gaps": String(e.filter((e, t) => u(t)).length)
		};
		return r`<div class="frame bk-edges" style=${h(s)}>
        <div class="strip bk-edges-viewport" part="strip" role="listbox" tabindex="0" aria-label=${this.label || this.i18n.t("messageRail")}
          aria-activedescendant=${m(t >= 0 ? `item-${t}` : void 0)} aria-busy=${m(this.waiting === void 0 ? void 0 : "true")}
          @pointerenter=${this.onPointerEnter} @pointermove=${this.onPointerMove} @pointerleave=${this.onPointerLeave}
          @pointerdown=${this.onPointerDown} @pointerup=${this.onPointerUp} @lostpointercapture=${this.onCaptureLost} @click=${this.onClick}
          @wheel=${this.onWheel} @scroll=${this.onStripScroll} @focus=${this.onFocus} @blur=${this.onBlur} @keydown=${this.onKeydown}>${e.map((e, i) => {
			let s = `${u(i) ? "gap" : ""} ${i === n ? "current" : ""} ${i === t ? "active" : t >= 0 && Math.abs(i - t) === 1 ? "near" : ""} ${e.id === this.waiting ? "waiting" : ""}`;
			return l([
				e,
				s,
				this.i18n.locale,
				this.i18n.t("messageRailItem")
			], () => {
				let t = this.when(e), u = E(e.text);
				return r`<div id="item-${i}" role="option" class="item ${s}"
              aria-selected=${i === n ? "true" : "false"} aria-label=${t ? this.i18n.t("messageRailItem", {
					time: t,
					text: u
				}) : u} aria-description=${e.note || o}><span class="dash" part="dash"></span></div>`;
			});
		})}</div>${y("block")}
        <!-- The centre of this box is the active dash. Its size changes with each move, so the tooltip follows. -->
        <span class="anchor" id="anchor" aria-hidden="true" style=${h({ "block-size": `${2 * this.anchorTop}px` })}></span>
      </div>
      <bk-tooltip for="anchor" placement="end" @pointerenter=${this.onTooltipEnter} @pointerleave=${this.onTooltipLeave}><div class="hint" slot="content">${i ? r`
        ${i.time ? r`<span class="time">${this.when(i)}</span>` : o}
        ${i.note ? r`<span class="note">${i.note}</span>` : o}
        <span class="text">${E(i.text)}</span>` : o}</div></bk-tooltip>`;
	}
};
s("bk-message-rail", D);
export { D as BkMessageRail };
