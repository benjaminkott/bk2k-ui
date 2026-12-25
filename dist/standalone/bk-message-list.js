import "./chunks/intl-B_XMJ9rF.js";
import "./chunks/tokens-yUStV4Ic.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./chunks/slots-DwXlEYGR.js";
import "./chunks/anchor-C2IuVVOp.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-HQYLQhYW.js";
import "./chunks/shortcuts-CE-5UvY5.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import { a as e, n as t, t as n, u } from "./chunks/lit-CE6ENMV5.js";
import { i } from "./chunks/format-BNlDjox6.js";
import { c, l, t as s } from "./chunks/i18n-D3y5_9G0.js";
import { t as a } from "./chunks/define-bCbYtSG7.js";
import { C as o, t as r, y as d } from "./chunks/styles-X0gPQvC3.js";
import "./bk-button.js";
import "./chunks/bk-icon-ClxGs0Jf.js";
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
}), c("components/bk-message-list", { de: () => import("./chunks/bk-message-list-Bx-aCJZt.js") });
// dist/components/bk-message-list.js
var f = 48, p = 8, m = class extends n {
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
	constructor() {
		super(), this.pinPrompt = !1, this.end = !0, this.fresh = 0, this.pinned = null;
	}
	static styles = [
		r,
		o,
		d,
		u`
    :host { position: relative; display: flex; flex-direction: column; min-height: 0; min-width: 0; }
    /* The browser scrolls the list on a layer of its own (will-change). Without it, Chromium with one pixel per CSS pixel can
       leave the view black or old: older messages come in above, the list scrolls to its end in the same frame, and the
       messages in view change from skipped to rendered (content-visibility). */
    .scroller { flex: 1 1 auto; will-change: scroll-position; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: var(--bk-message-list-padding, 0); }
    /* A message scrolled to stays clear of the pinned bar. */
    :host([pin-prompt]) .scroller { scroll-padding-block-start: calc(round(up, calc(var(--bk-text-sm) * var(--bk-leading-body)), 1px) + 2 * var(--bk-space-1-5) + var(--bk-border-width)); }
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
      font: inherit; font-size: var(--bk-text-sm); text-align: start; cursor: pointer;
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
		let e = this.scroller;
		if (!e) return;
		let t = e.scrollTop;
		e.scrollTop = e.scrollHeight, this.clearHeader(e), this.hold(e), this.endTop !== t && (this.placed = !0), this.left = !1, this.setEnd(!0);
	}
	clearHeader(e) {
		let t = e.getBoundingClientRect(), n = getComputedStyle(e), u = this.messages(), i = this.pinPrompt && u.some((e) => e.getAttribute("from") === "user" && e.getBoundingClientRect().bottom <= t.top), c = this.renderRoot.querySelector(".pinned")?.offsetHeight, l = t.top + e.clientTop + (i ? c ?? (parseFloat(n.scrollPaddingBlockStart) || 0) : 0);
		for (let t of u) {
			let u = t.getBoundingClientRect();
			if (u.top >= l || u.bottom <= l) continue;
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
			this.left && !this.moved && this.scrollToEnd();
		}, 200));
	}
	onWheel = {
		handleEvent: (e) => {
			e.deltaY < 0 && this.leave();
		},
		passive: !0
	};
	onTouchStart = {
		handleEvent: (e) => {
			this.touchY = e.touches[0]?.clientY ?? 0;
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
			this.moved = !0, this.placed ? this.placed = !1 : this.end && this.follow();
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
		e && (this.movedUp ? this.setEnd(!1) : e.scrollTop < this.endTop - 1 && e.scrollTop >= this.lowest - 1 && this.distance > 1 ? this.scrollToEnd() : this.hold(e));
	}
	onKeydown(e) {
		(e.key === "ArrowUp" || e.key === "PageUp" || e.key === "Home" || e.key === " " && e.shiftKey) && this.leave();
	}
	setEnd(e) {
		if (e !== this.end) {
			if (this.end = e, e) this.fresh = 0;
			else {
				let e = this.messages();
				this.countAtLeave = e.length, this.lastAtLeave = e.at(-1);
			}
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
		this.pinned?.scrollIntoView({ block: "start" }), this.pinned?.focus?.({ preventScroll: !0 });
	}
	updated(e) {
		e.has("pinPrompt") && this.hasUpdated && this.watchPrompts();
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
		super.disconnectedCallback(), this.io?.disconnect(), this.strictIo?.disconnect(), this.ro?.disconnect(), this.pinIo?.disconnect(), clearTimeout(this.leaveTimer), this.io = this.strictIo = this.ro = this.pinIo = void 0;
	}
	observe() {
		let e = this.scroller, t = this.renderRoot.querySelector(".sentinel"), n = this.renderRoot.querySelector(".messages");
		e && t && n && !this.io && (this.io = new IntersectionObserver(([t]) => {
			t.isIntersecting ? (this.left = !1, this.end || this.hold(e), this.setEnd(!0)) : this.end && !this.movedUp ? this.scrollToEnd() : this.setEnd(!1);
		}, {
			root: e,
			rootMargin: `0px 0px ${f}px 0px`
		}), this.io.observe(t), this.strictIo = new IntersectionObserver(([t]) => {
			t.isIntersecting && this.left && (this.left = !1, this.hold(e), this.setEnd(!0));
		}, { root: e }), this.strictIo.observe(t), this.ro = new ResizeObserver(() => {
			this.end && (this.movedUp ? this.setEnd(!1) : this.scrollToEnd());
		}), this.ro.observe(n), this.ro.observe(e), this.watchPrompts());
	}
	render() {
		let n = this.i18n.t.bind(this.i18n), u = this.jumpLabel || (this.fresh ? n("newMessages", { count: this.fresh }) : n("jumpToLatest")), c = this.pinned, l = c ? (c.textContent ?? "").replace(/\s+/g, " ").trim() : "", s = c?.getAttribute("time");
		return e`${c ? e`<button class="pinned interactive filled" part="pinned" type="button" @click=${this.jumpToPinned}>
        <span class="row"><bk-icon name="person"></bk-icon><span class="sr-only">${n("pinnedPrompt")}: </span><span class="text">${l}</span>
        ${s ? e`<span class="time">${i(s, {
			timeStyle: "short",
			locale: this.i18n.locale
		})}</span>` : t}</span>
      </button>` : t}
      <div class="scroller ${this.end ? "end" : ""}" part="scroller" role="log" aria-live="polite" aria-label=${this.label || this.i18n.t("conversation")} tabindex="0"
        @wheel=${this.onWheel} @touchstart=${this.onTouchStart} @touchmove=${this.onTouchMove} @scroll=${this.onScroll} @keydown=${this.onKeydown}>
        <div class="messages" part="messages"><slot @slotchange=${this.onSlotChange}></slot><div class="gauge" aria-hidden="true"><div><div></div></div></div></div>
        <div class="sentinel" aria-hidden="true"></div>
      </div>
      <div class="gauge" aria-hidden="true"><div><div></div></div></div>
      ${this.end ? t : e`<bk-button class="jump" part="jump" floating size="sm" icon="arrow-down" @click=${() => this.scrollToEnd()}>${u}</bk-button>`}`;
	}
};
a("bk-message-list", m);
export { m as BkMessageList };
