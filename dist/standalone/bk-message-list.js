import "./chunks/intl-B_XMJ9rF.js";
import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/if-defined-Cl56BkEC.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-D_ZNj2WS.js";
import "./chunks/slots-BtFY2vtW.js";
import "./chunks/anchor-CTm-xIGo.js";
import "./chunks/registry-CABGb7ur.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-BB4vMBTX.js";
import "./chunks/shortcuts-B95c3xJg.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-Cuj7cYQj.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-DhzMfPbw.js";
import { i } from "./chunks/format-C0dVUgMG.js";
import { c as a, l as o, t as s } from "./chunks/i18n-Bmm0-lrE.js";
import { t as c } from "./chunks/define-C0eNrWwq.js";
import { C as l, t as u, y as d } from "./chunks/styles-QZza-cKi.js";
import "./bk-button.js";
import "./chunks/bk-icon-S07KCBiH.js";
import "./chunks/arrow-down-fvMpv8fZ.js";
import "./chunks/person-CMs4L3gV.js";
// dist/i18n/parts/load/components/bk-message-list.js
o("en", "components/bk-message-list", {
	conversation: "Conversation",
	jumpToLatest: "Go to latest",
	newMessages: {
		one: "{count} new message",
		other: "{count} new messages"
	},
	pinnedPrompt: "Your message"
}), a("components/bk-message-list", { de: () => import("./chunks/bk-message-list-Cffo7PuG.js") });
// dist/components/bk-message-list.js
var f = 48, p = class extends n {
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
	strictIo;
	left = !1;
	moved = !1;
	leaveTimer;
	touchY = 0;
	constructor() {
		super(), this.pinPrompt = !1, this.end = !0, this.fresh = 0, this.pinned = null;
	}
	static styles = [
		u,
		l,
		d,
		r`
    :host { position: relative; display: flex; flex-direction: column; min-height: 0; min-width: 0; }
    .scroller { flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: var(--bk-message-list-padding, 0); }
    /* A message scrolled to stays clear of the pinned bar. */
    :host([pin-prompt]) .scroller { scroll-padding-block-start: calc(round(up, calc(var(--bk-text-sm) * var(--bk-leading-body)), 1px) + 2 * var(--bk-space-1-5) + var(--bk-border-width)); }
    .scroller:focus { outline: none; }
    .scroller:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .messages {
      display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--bk-message-list-gap, var(--bk-space-flow));
      max-inline-size: var(--bk-message-list-max-width, none); margin-inline: auto;
      /* A message with a header starts a turn: bk-message reads this gap (no :state() inside ::slotted()). */
      --_bk-message-turn-gap: var(--bk-message-list-turn-gap, var(--bk-space-3));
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
    .pinned .row { display: flex; align-items: center; gap: var(--bk-space-2); inline-size: 100%; max-inline-size: var(--bk-message-list-max-width, none); margin-inline: auto; min-width: 0; }
    .pinned bk-icon { flex: none; --bk-icon-size: var(--bk-icon-sm); color: var(--bk-text-faint); }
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
		e && (e.scrollTop = e.scrollHeight, this.left = !1, this.setEnd(!0));
	}
	leave() {
		let e = this.scroller;
		!this.end || !e || e.scrollTop <= 0 || (this.left = !0, this.moved = !1, this.setEnd(!1), clearTimeout(this.leaveTimer), this.leaveTimer = setTimeout(() => {
			this.left && !this.moved && (this.left = !1, this.setEnd(!0));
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
			this.moved = !0;
		},
		passive: !0
	};
	onKeydown(e) {
		(e.key === "ArrowUp" || e.key === "PageUp" || e.key === "Home" || e.key === " " && e.shiftKey) && this.leave();
	}
	setEnd(e) {
		e !== this.end && (this.end = e, e ? this.fresh = 0 : this.countAtLeave = this.messages().length);
	}
	messages() {
		return ((this.renderRoot?.querySelector(".messages slot"))?.assignedElements() ?? []).filter((e) => e.localName === "bk-message");
	}
	onSlotChange = () => {
		this.end || (this.fresh = Math.max(0, this.messages().length - this.countAtLeave)), this.watchPrompts();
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
			}, { root: this.scroller });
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
		e && t && n && !this.io && (this.io = new IntersectionObserver(([e]) => {
			e.isIntersecting && (this.left = !1), this.setEnd(e.isIntersecting);
		}, {
			root: e,
			rootMargin: `0px 0px ${f}px 0px`
		}), this.io.observe(t), this.strictIo = new IntersectionObserver(([e]) => {
			e.isIntersecting && this.left && (this.left = !1, this.setEnd(!0));
		}, { root: e }), this.strictIo.observe(t), this.ro = new ResizeObserver(() => {
			this.end && this.scrollToEnd();
		}), this.ro.observe(n), this.ro.observe(e), this.watchPrompts());
	}
	render() {
		let n = this.i18n.t.bind(this.i18n), r = this.jumpLabel || (this.fresh ? n("newMessages", { count: this.fresh }) : n("jumpToLatest")), a = this.pinned, o = a ? (a.textContent ?? "").replace(/\s+/g, " ").trim() : "", s = a?.getAttribute("time");
		return e`${a ? e`<button class="pinned interactive filled" part="pinned" type="button" @click=${this.jumpToPinned}>
        <span class="row"><bk-icon name="person"></bk-icon><span class="sr-only">${n("pinnedPrompt")}: </span><span class="text">${o}</span>
        ${s ? e`<span class="time">${i(s, {
			timeStyle: "short",
			locale: this.i18n.locale
		})}</span>` : t}</span>
      </button>` : t}
      <div class="scroller" part="scroller" role="log" aria-live="polite" aria-label=${this.label || this.i18n.t("conversation")} tabindex="0"
        @wheel=${this.onWheel} @touchstart=${this.onTouchStart} @touchmove=${this.onTouchMove} @scroll=${this.onScroll} @keydown=${this.onKeydown}>
        <div class="messages" part="messages"><slot @slotchange=${this.onSlotChange}></slot></div>
        <div class="sentinel" aria-hidden="true"></div>
      </div>
      ${this.end ? t : e`<bk-button class="jump" part="jump" floating size="sm" icon="arrow-down" @click=${() => this.scrollToEnd()}>${r}</bk-button>`}`;
	}
};
c("bk-message-list", p);
export { p as BkMessageList };
