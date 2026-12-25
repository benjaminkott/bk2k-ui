import "./chunks/intl-B_XMJ9rF.js";
import "./chunks/tokens-ddP0ebZQ.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./chunks/slots-BVo3O-Mr.js";
import "./chunks/anchor-C2IuVVOp.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-HQYLQhYW.js";
import "./chunks/shortcuts-YgZS8YMW.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-CE6ENMV5.js";
import { i } from "./chunks/format-BNlDjox6.js";
import { c, l, t as s } from "./chunks/i18n-PfFKELlG.js";
import { t as a } from "./chunks/define-WfZfIn-y.js";
import { C as o, t as u, y as d } from "./chunks/styles-BFPFCrrC.js";
import "./bk-button.js";
import "./chunks/bk-icon-DaJR7MpX.js";
import "./chunks/arrow-down-CaU2LOAq.js";
import "./chunks/person-HLMahhIH.js";
// dist/i18n/parts/load/components/bk-message-list.js
l("en", "components/bk-message-list", {
	conversation: "Conversation",
	jumpToLatest: "Go to latest",
	newMessages: {
		one: "{count} new message",
		other: "{count} new messages"
	},
	pinnedPrompt: "Your message"
}), c("components/bk-message-list", { de: () => import("./chunks/bk-message-list-1gUHwPNW.js") });
// dist/components/bk-message-list.js
var f = 48, p = 8, m = 3, h = 20, g = 2400, _ = 1e7, v = class extends n {
	static properties = {
		label: {},
		pinPrompt: {
			type: Boolean,
			attribute: "pin-prompt",
			reflect: !0
		},
		jumpLabel: { attribute: "jump-label" },
		end: { state: !0 },
		fresh: { state: !0 },
		pinned: { state: !0 }
	};
	i18n = new s(this);
	io;
	ro;
	pinIo;
	above = /* @__PURE__ */ new Set();
	countAtLeave = 0;
	lastAtLeave;
	strictIo;
	left = !1;
	moved = !1;
	placed = !1;
	endTop = 0;
	endMax = 0;
	endGauges = [0, 0];
	leaveTimer;
	touchY = 0;
	tracked;
	trackIo;
	passed = /* @__PURE__ */ new Set();
	chosen;
	highlighted;
	aligning = 0;
	goal;
	alignedAt = 0;
	stillFrames = 0;
	framesLeft = 0;
	constructor() {
		super(), this.pinPrompt = !1, this.end = !0, this.fresh = 0, this.pinned = null;
	}
	static styles = [
		u,
		o,
		d,
		r`
    /* bk-message-rail reads the height of the pinned bar and stays below it. */
    :host { position: relative; display: flex; flex-direction: column; min-height: 0; min-width: 0; --_bk-message-list-pinned-size: 0px; }
    :host([pin-prompt]) { --_bk-message-list-pinned-size: calc(round(up, calc(var(--bk-text-sm) * var(--bk-leading-body)), 1px) + 2 * var(--bk-space-1-5) + var(--bk-border-width)); }
    /* The browser scrolls the list on a layer of its own (will-change). Without it, Chromium with one pixel per CSS pixel can
       leave the view black or old: older messages come in above, the list scrolls to its end in the same frame, and the
       messages in view change from skipped to rendered (content-visibility). */
    .scroller { flex: 1 1 auto; will-change: scroll-position; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: var(--bk-message-list-padding, 0); }
    /* A message scrolled to stays clear of the pinned bar. */
    :host([pin-prompt]) .scroller { scroll-padding-block-start: var(--_bk-message-list-pinned-size); }
    .messages ::slotted(*) { scroll-margin-block-start: var(--bk-message-list-jump-gap, var(--bk-space-2)); }
    /* Two boxes that nobody sees and nobody can scroll. The browser makes the position of the first smaller when the content
       gets shorter, and the position of the second when the list gets taller. Each keeps the smaller position, also when the
       size comes back before the list can see the change (see lowest). */
    .messages { position: relative; }
    .gauge { position: absolute; inset: 0; overflow: clip; contain: strict; visibility: hidden; pointer-events: none; --_bk-message-list-gauge: 10000000px; }
    .gauge > div { block-size: 100%; overflow: hidden; overflow-anchor: none; }
    .messages > .gauge > div { block-size: calc(var(--_bk-message-list-gauge) - 100%); }
    .gauge > div > div { block-size: var(--_bk-message-list-gauge); }
    /* At the end the list itself keeps the end in view (see movedUp). */
    .scroller.end { overflow-anchor: none; }
    .scroller:focus { outline: none; }
    .scroller:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .messages {
      display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--bk-message-list-gap, var(--bk-space-flow));
      max-inline-size: var(--bk-message-list-max-width, none); margin-inline: auto;
      /* A message with a header starts a turn: bk-message reads this gap (no :state() inside ::slotted()). */
      --_bk-message-turn-gap: var(--bk-message-list-turn-gap, var(--bk-space-3));
    }
    /* The browser does not lay out or paint a message that is far out of view, so the cost of a long conversation does not
       grow with its length. A message keeps its last height; one that was never in view counts with an estimate, and the
       scroll anchor of the browser corrects the difference. The clip margin leaves room for focus rings and shadows. */
    @supports (overflow-anchor: auto) and (overflow-clip-margin: 1px) {
      .messages ::slotted(*) {
        content-visibility: auto; contain-intrinsic-block-size: auto calc(10 * var(--bk-space-4)); overflow-clip-margin: var(--bk-space-3);
      }
    }
    /* A message with a header starts a turn: it gets more room above than the next message of the same author. */
    .sentinel { block-size: 1px; margin-block-start: -1px; }
    .jump { position: absolute; inset-block-end: var(--bk-space-3); inset-inline-start: 50%; translate: -50% 0; z-index: 1; }
    :host(:dir(rtl)) .jump { translate: 50% 0; }
    /* Over the top of the log, not in its flow: the messages don't move when it comes and goes. */
    .pinned {
      position: absolute; inset-block-start: 0; inset-inline: 0; z-index: 1;
      display: flex; align-items: center; gap: var(--bk-space-2); margin: 0;
      padding: var(--bk-space-1-5) var(--bk-message-list-pinned-padding-inline, var(--bk-space-4));
      border: 0; border-block-end: var(--bk-border-width) solid var(--bk-message-list-pinned-border, var(--bk-line));
      /* Opaque also on hover: the tint lies over the background, and the messages below do not show through. */
      --_bk-interactive-bg: var(--bk-message-list-pinned-bg, var(--bk-layer-sticky-bg)); color: var(--bk-text-muted);
      font: inherit; font-size: var(--bk-text-sm); line-height: var(--bk-line-height-body); text-align: start; cursor: pointer;
      --_bk-interactive-focus-offset: var(--bk-focus-offset-inset);
    }
    .pinned .row { display: flex; align-items: center; gap: var(--bk-space-1-5); inline-size: 100%; max-inline-size: var(--bk-message-list-max-width, none); margin-inline: auto; min-width: 0; }
    /* As the icon in the header of a message (bk-text): the prompt starts where the names start. */
    .pinned bk-icon { flex: none; --bk-icon-size: 1em; color: var(--bk-text-faint); }
    .pinned .text { flex: 1; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
    .pinned .time { flex: none; font-size: var(--bk-text-xs); color: var(--bk-text-faint); }
    @media (hover: hover) { .pinned:hover { color: var(--bk-text); } }
  `
	];
	get atEnd() {
		return this.end;
	}
	scrollToEnd() {
		this.stopAligning(), this.chosen = void 0, this.toEnd(), this.reportPlace();
	}
	scrollToMessage(e, { highlight: t = !1 } = {}) {
		let n = this.find(e);
		if (!n || n.parentElement !== this || n.slot) return !1;
		this.stopAligning();
		let r = {
			el: n,
			mark: n
		};
		return this.scroller && this.align(r), this.keepAligned(r), this.reportPlace(), t && this.highlight(n), !0;
	}
	highlight(e) {
		let t = this.find(e);
		if (!t || t === this || !this.contains(t)) return !1;
		this.highlighted?.cancel();
		let n = "var(--bk-message-list-highlight-spread, var(--bk-space-1-5))", r = "var(--bk-message-list-highlight-bg, var(--bk-accent-soft))", i = {
			backgroundColor: r,
			boxShadow: `0 0 0 ${n} ${r}`,
			borderRadius: "var(--bk-message-list-highlight-radius, var(--bk-radius-md))",
			outline: "1px solid var(--bk-message-list-highlight-border, var(--bk-accent-ring))",
			outlineOffset: n
		}, c = {
			...i,
			backgroundColor: "transparent",
			boxShadow: `0 0 0 ${n} transparent`,
			outline: "1px solid transparent"
		};
		return this.highlighted = t.animate(matchMedia("(prefers-reduced-motion: reduce)").matches ? [i, i] : [
			i,
			{
				...i,
				offset: .7
			},
			c
		], {
			duration: g,
			id: "bk-highlight"
		}), !0;
	}
	find(e) {
		return typeof e == "string" ? [...this.children].find((t) => t.id === e) : e;
	}
	scrub(e) {
		if (e === "end") {
			this.scrollToEnd();
			return;
		}
		let t = [...this.children].find((e) => !e.slot), n = e === "start" ? t && {
			el: t,
			top: _,
			mark: this.tracked?.targets[0]
		} : e;
		n && this.keepAligned(n);
	}
	readPlace() {
		if (this.end) return "end";
		let e = this.scroller?.getBoundingClientRect().top ?? 0, t = [...this.children].find((t) => !t.slot && t.getBoundingClientRect().bottom > e);
		return t && {
			el: t,
			top: this.topOf(t),
			mark: this.chosen?.el
		};
	}
	keepAligned(e) {
		this.goal = e, this.stillFrames = 0, this.framesLeft = h, this.aligning ||= (this.scroller && (this.alignedAt = this.scroller.scrollTop), requestAnimationFrame(this.alignStep));
	}
	alignStep = () => {
		let e = this.goal, t = this.scrolledAway();
		if (t && (this.chosen = void 0), t || e.el.parentElement !== this) {
			this.stopAligning(), this.reportPlace();
			return;
		}
		let n = this.chosen?.el;
		this.stillFrames = this.scroller && !this.align(e) ? this.stillFrames + 1 : 0, n !== this.chosen?.el && this.reportPlace(), this.stillFrames < m && --this.framesLeft ? this.aligning = requestAnimationFrame(this.alignStep) : (this.stopAligning(), this.reportPlace());
	};
	scrolledAway() {
		let { scroller: e } = this;
		if (!e) return !1;
		let t = e.scrollTop - this.alignedAt;
		return t > 1 || t < -1 && this.distance > 1;
	}
	stopAligning() {
		cancelAnimationFrame(this.aligning), this.aligning = 0, this.goal = void 0, this.scroller?.style.removeProperty("overflow-anchor");
	}
	align(e) {
		let t = this.scroller, { el: n, mark: r } = e, i = this.topOf(n);
		t.style.setProperty("overflow-anchor", "none"), t.scrollHeight <= t.clientHeight ? n.scrollIntoView({ block: "start" }) : t.scrollTop += i - this.wantedTop(e, i);
		let c = this.topOf(n);
		return this.alignedAt = t.scrollTop, this.chosen = r && {
			el: r,
			top: r === n ? c : this.topOf(r)
		}, this.distance > f && this.setEnd(!1), Math.abs(c - i) >= 1;
	}
	wantedTop({ el: e, next: t, part: n, top: r }, i) {
		if (r !== void 0) return r;
		let c = (parseFloat(getComputedStyle(this.scroller).scrollPaddingBlockStart) || 0) + (parseFloat(getComputedStyle(e).scrollMarginBlockStart) || 0);
		return t && n ? c - n * (this.topOf(t) - i) : c;
	}
	topOf(e) {
		let t = this.scroller;
		return e.getBoundingClientRect().top - t.getBoundingClientRect().top - t.clientTop;
	}
	track(e, t) {
		this.tracked && e && this.tracked.targets.at(-1) !== e.at(-1) && (this.chosen = void 0), this.tracked = e && t ? {
			targets: e,
			change: t
		} : void 0, this.watchPlace(), this.reportPlace();
	}
	scrollByWheel(e) {
		let t = this.scroller;
		t && (this.stopAligning(), e.deltaY < 0 && this.leave(), t.scrollTop += e.deltaY * (e.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : e.deltaMode === WheelEvent.DOM_DELTA_PAGE ? t.clientHeight : 1));
	}
	watchPlace() {
		this.trackIo?.disconnect(), this.trackIo = void 0;
		let e = this.tracked?.targets ?? [], t = new Set(e);
		for (let e of this.passed) t.has(e) || this.passed.delete(e);
		let n = this.scroller;
		if (!n || !e.length) return;
		let r = (parseFloat(getComputedStyle(n).scrollPaddingBlockStart) || 0) + 2 * (parseFloat(getComputedStyle(e[0]).scrollMarginBlockStart) || 0) + 1;
		this.trackIo = new IntersectionObserver((e) => {
			for (let t of e) t.boundingClientRect.top < (t.rootBounds?.top ?? 0) ? this.passed.add(t.target) : this.passed.delete(t.target);
			this.reportPlace();
		}, {
			root: n,
			rootMargin: `${-r}px 0px 10000000px 0px`,
			threshold: [0, 1]
		});
		for (let t of e) this.trackIo.observe(t);
	}
	reportPlace() {
		if (!this.tracked) return;
		let { targets: e, change: t } = this.tracked;
		t((this.chosen && e.includes(this.chosen.el) ? this.chosen.el : void 0) ?? (this.end ? e.at(-1) : e.findLast((e) => this.passed.has(e))));
	}
	toEnd() {
		if (this.aligning) return;
		let e = this.scroller;
		if (!e) return;
		let t = e.scrollTop;
		e.scrollTop = e.scrollHeight, this.clearHeader(e), this.hold(e), this.endTop !== t && (this.placed = !0), this.left = !1, this.setEnd(!0);
	}
	clearHeader(e) {
		let t = e.getBoundingClientRect(), n = getComputedStyle(e), r = this.messages(), i = this.pinPrompt && r.some((e) => e.getAttribute("from") === "user" && e.getBoundingClientRect().bottom <= t.top), c = this.renderRoot.querySelector(".pinned")?.offsetHeight, l = t.top + e.clientTop + (i ? c ?? (parseFloat(n.scrollPaddingBlockStart) || 0) : 0);
		for (let t of r) {
			let r = t.getBoundingClientRect();
			if (r.top >= l || r.bottom <= l) continue;
			let i = t.shadowRoot?.querySelector("[part=\"header\"]:not([hidden])")?.getBoundingClientRect();
			if (!i || i.top >= l || i.bottom <= l) continue;
			let c = parseFloat(n.paddingBlockEnd) || 0;
			l - i.top <= c && (e.scrollTop -= Math.min(c, l - i.top + p));
			return;
		}
	}
	leave() {
		let e = this.scroller;
		!this.end || !e || e.scrollTop <= 0 || (this.left = !0, this.moved = !1, this.setEnd(!1), clearTimeout(this.leaveTimer), this.leaveTimer = setTimeout(() => {
			this.left && !this.moved && this.toEnd();
		}, 200));
	}
	onWheel = {
		handleEvent: (e) => {
			this.stopAligning(), e.deltaY < 0 && this.leave();
		},
		passive: !0
	};
	onTouchStart = {
		handleEvent: (e) => {
			this.stopAligning(), this.touchY = e.touches[0]?.clientY ?? 0;
		},
		passive: !0
	};
	onTouchMove = {
		handleEvent: (e) => {
			(e.touches[0]?.clientY ?? 0) > this.touchY + 2 && this.leave();
		},
		passive: !0
	};
	onScroll = {
		handleEvent: () => {
			this.moved = !0, this.chosen && !this.aligning && Math.abs(this.topOf(this.chosen.el) - this.chosen.top) > 1 && (this.chosen = void 0, this.reportPlace()), this.placed ? this.placed = !1 : this.end && this.follow();
		},
		passive: !0
	};
	hold(e) {
		this.endTop = e.scrollTop, this.endMax = e.scrollHeight - e.clientHeight, this.endGauges = this.gauges.map((e) => (e.scrollTop = e.scrollHeight, e.scrollTop));
	}
	get gauges() {
		return [...this.renderRoot.querySelectorAll(".gauge > div")];
	}
	get lowest() {
		let e = this.gauges.reduce((e, t, n) => e + Math.max(0, this.endGauges[n] - t.scrollTop), 0);
		return Math.min(this.endTop, this.endMax - e);
	}
	get distance() {
		let e = this.scroller;
		return e ? e.scrollHeight - e.scrollTop - e.clientHeight : 0;
	}
	get movedUp() {
		let e = this.scroller;
		return !!e && this.distance > f && e.scrollTop < this.lowest - 1;
	}
	follow() {
		let e = this.scroller;
		e && (this.movedUp ? this.setEnd(!1) : e.scrollTop < this.endTop - 1 && e.scrollTop >= this.lowest - 1 && this.distance > 1 ? this.toEnd() : this.hold(e));
	}
	onKeydown(e) {
		this.stopAligning(), (e.key === "ArrowUp" || e.key === "PageUp" || e.key === "Home" || e.key === " " && e.shiftKey) && this.leave();
	}
	setEnd(e) {
		if (e !== this.end) {
			if (this.end = e, e) this.fresh = 0;
			else {
				let e = this.messages();
				this.countAtLeave = e.length, this.lastAtLeave = e.at(-1);
			}
			this.reportPlace();
		}
	}
	messages() {
		return ((this.renderRoot?.querySelector(".messages slot"))?.assignedElements() ?? []).filter((e) => e.localName === "bk-message");
	}
	onSlotChange = () => {
		if (!this.end) {
			let e = this.messages(), t = this.lastAtLeave ? e.indexOf(this.lastAtLeave) : -1;
			this.fresh = t >= 0 ? e.length - 1 - t : Math.max(0, e.length - this.countAtLeave);
		}
		this.watchPrompts();
	};
	watchPrompts() {
		if (this.pinIo?.disconnect(), this.above.clear(), !this.pinPrompt || !this.scroller) this.pinned = null;
		else {
			this.pinIo ??= new IntersectionObserver((e) => {
				for (let t of e) {
					let e = t.rootBounds?.top ?? 0;
					!t.isIntersecting && t.boundingClientRect.bottom <= e ? this.above.add(t.target) : this.above.delete(t.target);
				}
				this.pinned = [...this.prompts()].reverse().find((e) => this.above.has(e)) ?? null;
			}, {
				root: this.scroller,
				rootMargin: "0px 0px 10000000px 0px"
			});
			for (let e of this.prompts()) this.pinIo.observe(e);
		}
	}
	prompts() {
		return this.messages().filter((e) => e.getAttribute("from") === "user");
	}
	jumpToPinned() {
		let e = this.pinned;
		e && (this.scrollToMessage(e), e.focus?.({ preventScroll: !0 }));
	}
	updated(e) {
		e.has("pinPrompt") && this.hasUpdated && (this.watchPrompts(), this.watchPlace());
	}
	get scroller() {
		return this.renderRoot?.querySelector(".scroller") ?? null;
	}
	firstUpdated() {
		this.observe();
	}
	connectedCallback() {
		super.connectedCallback(), this.hasUpdated && this.observe();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.io?.disconnect(), this.strictIo?.disconnect(), this.ro?.disconnect(), this.pinIo?.disconnect(), this.trackIo?.disconnect(), clearTimeout(this.leaveTimer), this.stopAligning(), this.trackIo = void 0, this.io = this.strictIo = this.ro = this.pinIo = void 0;
	}
	observe() {
		let e = this.scroller, t = this.renderRoot.querySelector(".sentinel"), n = this.renderRoot.querySelector(".messages");
		e && t && n && !this.io && (this.io = new IntersectionObserver(([t]) => {
			t.isIntersecting ? (this.left = !1, this.end || this.hold(e), this.setEnd(!0)) : this.end && !this.movedUp ? this.toEnd() : this.setEnd(!1);
		}, {
			root: e,
			rootMargin: `0px 0px ${f}px 0px`
		}), this.io.observe(t), this.strictIo = new IntersectionObserver(([t]) => {
			t.isIntersecting && this.left && (this.left = !1, this.hold(e), this.setEnd(!0));
		}, { root: e }), this.strictIo.observe(t), this.ro = new ResizeObserver(() => {
			this.end && (this.movedUp ? this.setEnd(!1) : this.toEnd());
		}), this.ro.observe(n), this.ro.observe(e), this.watchPrompts(), this.watchPlace());
	}
	render() {
		let n = this.i18n.t.bind(this.i18n), r = this.jumpLabel || (this.fresh ? n("newMessages", { count: this.fresh }) : n("jumpToLatest")), c = this.pinned, l = c ? (c.textContent ?? "").replace(/\s+/g, " ").trim() : "", s = c?.getAttribute("time");
		return e`${c ? e`<button class="pinned interactive filled" part="pinned" type="button" @click=${this.jumpToPinned}>
        <span class="row"><bk-icon name="person"></bk-icon><span class="sr-only">${n("pinnedPrompt")}: </span><span class="text">${l}</span>
        ${s ? e`<span class="time">${i(s, {
			timeStyle: "short",
			locale: this.i18n.locale
		})}</span>` : t}</span>
      </button>` : t}
      <slot name="rail"></slot>
      <div class="scroller ${this.end ? "end" : ""}" part="scroller" role="log" aria-live="polite" aria-label=${this.label || this.i18n.t("conversation")} tabindex="0"
        @wheel=${this.onWheel} @touchstart=${this.onTouchStart} @touchmove=${this.onTouchMove} @scroll=${this.onScroll} @keydown=${this.onKeydown}>
        <div class="messages" part="messages"><slot @slotchange=${this.onSlotChange}></slot><div class="gauge" aria-hidden="true"><div><div></div></div></div></div>
        <div class="sentinel" aria-hidden="true"></div>
      </div>
      <div class="gauge" aria-hidden="true"><div><div></div></div></div>
      ${this.end ? t : e`<bk-button class="jump" part="jump" floating size="sm" icon="arrow-down" @click=${() => this.scrollToEnd()}>${r}</bk-button>`}`;
	}
};
a("bk-message-list", v);
export { v as BkMessageList };
