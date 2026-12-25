import "./chunks/intl-B_XMJ9rF.js";
import "./chunks/tokens-ddP0ebZQ.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./chunks/anchor-C2IuVVOp.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/resolve-length-HQYLQhYW.js";
import "./chunks/shortcuts-YgZS8YMW.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import { a, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { t as e } from "./chunks/if-defined-Jy3ojgpy.js";
import { i, l } from "./chunks/format-BNlDjox6.js";
import { c, l as s, t as o } from "./chunks/i18n-PfFKELlG.js";
import { t as r } from "./chunks/define-WfZfIn-y.js";
import { t as d } from "./chunks/events-CslF_ewR.js";
import { t as f } from "./chunks/slots-BVo3O-Mr.js";
import { t as p } from "./chunks/styles-BFPFCrrC.js";
import "./bk-button.js";
import "./chunks/bk-icon-DaJR7MpX.js";
import "./bk-spinner.js";
import "./chunks/error-CTe8j4Kh.js";
import "./chunks/refresh-CyjxOvYe.js";
// dist/i18n/parts/load/components/bk-message.js
s("en", "components/bk-message", {
	content: "Content",
	messageFromAssistant: "Assistant",
	messageFromSystem: "System",
	messageFromUser: "You",
	messageLabel: "{author}, {time}",
	messageNotSent: "Not sent",
	messageRetry: "Retry",
	messageSending: "Sending…",
	messageWriting: "Writing…"
}), c("components/bk-message", { de: () => import("./chunks/bk-message-CWoW6rlF.js") });
// dist/components/bk-message.js
var m = class extends t {
	static properties = {
		from: {
			reflect: !0,
			useDefault: !0
		},
		variant: {
			reflect: !0,
			useDefault: !0
		},
		author: {},
		time: {},
		status: { reflect: !0 },
		statusText: { attribute: "status-text" },
		retryLabel: { attribute: "retry-label" }
	};
	i18n = new o(this);
	slots = new f(this);
	internals = this.attachInternals();
	constructor() {
		super(), this.from = "assistant", this.variant = "auto", this.author = "", this.time = "";
	}
	static styles = [p, u`
    /* In a bk-message-list, a message with a header starts a turn: it gets more room above it. */
    :host(:state(headed):not(:first-child)) { margin-block-start: var(--_bk-message-turn-gap, 0px); }
    :host {
      display: block; min-width: 0;
      --_bk-message-bubble-bg: var(--bk-message-bubble-bg, var(--bk-layer-sunken-bg));
      --_bk-message-gap: var(--bk-message-gap, var(--bk-space-1));
    }
    :host([from="user"]) { --_bk-message-bubble-bg: var(--bk-message-user-bubble-bg, var(--bk-accent-soft)); }
    /* The start column and the main column share their rows (subgrid): the avatar is in the first row, centred on
       the header row when there is a header, else at the top of the content. */
    .message {
      display: grid; grid-template-columns: minmax(0, 1fr); align-items: start; min-width: 0;
      column-gap: var(--bk-message-start-gap, var(--bk-space-3));
    }
    .message.has-start { grid-template-columns: auto minmax(0, 1fr); }
    .start { grid-row: 1; grid-column: 1; display: flex; }
    .message.headed .start { align-self: center; }
    .main {
      grid-column: -2; grid-row: 1 / span 4; min-width: 0; display: grid; grid-template-rows: subgrid; row-gap: 0;
      justify-items: start; grid-template-columns: minmax(0, 1fr);
    }
    .main > * { max-inline-size: 100%; }
    .main > :not([hidden]) ~ :not([hidden]) { margin-block-start: var(--_bk-message-gap); }

    .header { justify-self: stretch; display: flex; align-items: center; gap: var(--bk-message-header-gap, var(--bk-space-1)); }
    .byline {
      flex: 1; min-inline-size: 0; display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-message-header-gap, var(--bk-space-1));
      font-size: var(--bk-message-header-font-size, var(--bk-text-xs)); line-height: var(--bk-line-height-tight);
      color: var(--bk-message-header-fg, var(--bk-text-muted));
    }
    .header ::slotted(bk-icon), .header ::slotted(svg) { flex: none; }
    time { font-variant-numeric: tabular-nums; white-space: nowrap; }

    .content {
      min-width: 0; color: var(--bk-message-fg, var(--bk-text));
      font-size: var(--bk-message-font-size, var(--bk-type-body)); line-height: var(--bk-message-line-height, var(--bk-line-height-body));
      overflow-wrap: anywhere;
    }
    :host(:not([variant="bubble"]):not([from="user"])) .content,
    :host([variant="plain"]) .content { justify-self: stretch; }
    /* Blocks of the content: no outer margins, one gap between them. The first block is the first child without a
       slot: the elements of the named slots (meta, actions, status) can stand before it in the light DOM. */
    ::slotted(:is(p, ul, ol, dl, pre, blockquote, table, figure, h1, h2, h3, h4, h5, h6, div, bk-code, bk-table, bk-stack, bk-alert, bk-surface, bk-steps, bk-prose, bk-code-stack, bk-message-approval, bk-message-reasoning, bk-disclosure, bk-cluster, bk-lines, bk-tree, bk-card)) { margin-block: 0; }
    ::slotted(:is(p, ul, ol, dl, pre, blockquote, table, figure, h1, h2, h3, h4, h5, h6, div, bk-code, bk-table, bk-stack, bk-alert, bk-surface, bk-steps, bk-prose, bk-code-stack, bk-message-approval, bk-message-reasoning, bk-disclosure, bk-cluster, bk-lines, bk-tree, bk-card):not(:nth-child(1 of :not([slot])))) {
      margin-block-start: var(--bk-message-content-gap, var(--bk-space-3));
    }

    /* Bubble: user messages in auto, every message in bubble. */
    :host([variant="bubble"]) .content, :host([from="user"]:is([variant="auto"], :not([variant]))) .content {
      max-inline-size: var(--bk-message-bubble-max-width, min(var(--bk-measure-prose), 85%));
      padding: var(--bk-message-bubble-padding-block, var(--bk-space-2)) var(--bk-message-bubble-padding-inline, var(--bk-space-4));
      background: var(--_bk-message-bubble-bg); color: var(--bk-message-bubble-fg, var(--bk-message-fg, var(--bk-text)));
      border: var(--bk-border-width) solid var(--bk-message-bubble-border, transparent);
      border-radius: var(--bk-message-bubble-radius, var(--bk-radius-xl));
      border-start-start-radius: var(--bk-message-bubble-corner-radius, var(--bk-radius-xs));
    }
    /* A user bubble sits at the end of the row; its pointed corner is next to the author, at the top end. */
    :host([from="user"]:not([variant="plain"])) .message.has-start { grid-template-columns: minmax(0, 1fr) auto; }
    :host([from="user"]:not([variant="plain"])) .start { grid-column: 2; }
    :host([from="user"]:not([variant="plain"])) .main { grid-column: 1; }
    :host([from="user"]:not([variant="plain"])) .main { justify-items: end; }
    :host([from="user"]:not([variant="plain"])) .byline { justify-content: flex-end; }
    :host([variant="bubble"][from="user"]) .content, :host([from="user"]:is([variant="auto"], :not([variant]))) .content {
      border-start-start-radius: var(--bk-message-bubble-radius, var(--bk-radius-xl));
      border-start-end-radius: var(--bk-message-bubble-corner-radius, var(--bk-radius-xs));
    }
    /* The :is() matches every variant and keeps the weight of the bubble rules above. */
    :host([status="error"]:is([variant], :not([variant]))) .content { border-color: var(--bk-message-error-border, var(--bk-danger-solid)); }

    /* System: a centred note of the app. */
    :host([from="system"]) .message { justify-content: center; grid-template-columns: auto; }
    :host([from="system"]) .message.has-start { grid-template-columns: auto auto; }
    :host([from="system"]) .main { justify-items: center; text-align: center; }
    :host([from="system"]) .content {
      justify-self: center; color: var(--bk-message-system-fg, var(--bk-text-muted)); font-size: var(--bk-message-system-font-size, var(--bk-type-small));
    }
    :host([from="system"][variant="bubble"]) .content { border-radius: var(--bk-message-bubble-radius, var(--bk-radius-xl)); }

    .status {
      display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-space-1);
      font-size: var(--bk-message-status-font-size, var(--bk-text-xs)); color: var(--bk-message-status-fg, var(--bk-text-muted));
    }
    :host([status="error"]) .status { color: var(--bk-message-error-fg, var(--bk-danger-text)); }
    .status bk-icon { --bk-icon-size: var(--bk-icon-sm); }

    .typing { display: inline-flex; gap: var(--bk-space-1); align-items: center; block-size: 1lh; vertical-align: bottom; }
    /* Dots after text keep a word space from it; dots alone start at the edge. */
    .content.has-text > .typing { margin-inline-start: var(--bk-space-1); }
    .typing i {
      inline-size: var(--bk-message-typing-size, var(--bk-space-1-5)); block-size: var(--bk-message-typing-size, var(--bk-space-1-5));
      border-radius: var(--bk-radius-full); background: var(--bk-message-typing-color, var(--bk-text-muted));
      animation: bk-typing 1.2s ease-in-out infinite;
    }
    .typing i:nth-child(2) { animation-delay: 0.15s; }
    .typing i:nth-child(3) { animation-delay: 0.3s; }
    @keyframes bk-typing { 0%, 80%, 100% { opacity: 0.3; } 40% { opacity: 1; } }
    @media (prefers-reduced-motion: reduce) { .typing i { animation: none; opacity: 0.6; } }

    .actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-message-actions-gap, var(--bk-space-0)); }
    /* Small controls at the end of the header are centred on its line and do not make it higher. */
    .end {
      flex: none; display: flex; align-items: center; gap: var(--bk-message-actions-gap, var(--bk-space-0));
      font-size: var(--bk-message-header-font-size, var(--bk-text-xs)); line-height: var(--bk-line-height-tight);
      block-size: 1lh; overflow: visible;
    }
    .actions ::slotted(*), .end ::slotted(*) { transition: opacity var(--bk-duration-fast) var(--bk-ease); }
    /* Hidden until the message is hovered or holds focus; touch screens always show them. The row keeps its
       space, so nothing moves on hover. The actions stay focusable: Tab shows the row. */
    @media (hover: hover) {
      :is(.actions, .end) ::slotted(:not([data-reveal="false"])) { opacity: 0; }
      :host(:hover) :is(.actions, .end) ::slotted(*), :host(:focus-within) :is(.actions, .end) ::slotted(*) { opacity: 1; }
    }
    @media (forced-colors: active) {
      :host([variant="bubble"]) .content, :host([from="user"]:is([variant="auto"], :not([variant]))) .content { border-color: CanvasText; }
      .typing i { background: CanvasText; }
    }
  `];
	get authorName() {
		return this.author ? this.author : this.i18n.t(this.from === "user" ? "messageFromUser" : this.from === "system" ? "messageFromSystem" : "messageFromAssistant");
	}
	shortTime(a) {
		let n = this.i18n.locale, t = /* @__PURE__ */ new Date();
		return a.toDateString() === t.toDateString() ? i(a, {
			locale: n,
			timeStyle: "short"
		}) : i(a, {
			locale: n,
			dateStyle: "medium",
			timeStyle: "short"
		});
	}
	onRetry() {
		d(this, "retry");
	}
	renderStatus() {
		return this.status === "sending" ? a`<bk-spinner></bk-spinner><span>${this.statusText || this.i18n.t("messageSending")}</span>` : this.status === "error" ? a`<bk-icon name="error"></bk-icon><span>${this.statusText || this.i18n.t("messageNotSent")}</span>
        <bk-button part="retry-button" class="retry" size="sm" variant="ghost" tone="danger" icon="refresh" @click=${this.onRetry}>${this.retryLabel || this.i18n.t("messageRetry")}</bk-button>` : n;
	}
	updated() {
		let a = this.slots, n = !!this.author || !!(this.time && l(this.time)) || a.has("header") || a.has("meta");
		try {
			n ? this.internals.states.add("headed") : this.internals.states.delete("headed");
		} catch {}
	}
	render() {
		let t = this.slots, u = this.time ? l(this.time) : void 0, c = u ? this.i18n.t("messageLabel", {
			author: this.authorName,
			time: i(u, {
				locale: this.i18n.locale,
				dateStyle: "medium",
				timeStyle: "short"
			})
		}) : this.authorName, s = !!this.author || t.has("header"), o = !!u || t.has("meta"), r = this.status === "sending" || this.status === "error", d = this.status === "streaming", f = s || o || t.has("end");
		return a`<div class="message ${t.has("start") ? "has-start" : ""} ${f ? "headed" : ""}" part="base" role="article" aria-label=${c} aria-busy=${e(d ? "true" : void 0)}>
      <div class="start" part="start" ?hidden=${!t.has("start")}><slot name="start"></slot></div>
      <div class="main" part="main">
        <div class="header" part="header" ?hidden=${!f}>
          <div class="byline">
            <slot name="header">${this.author}</slot>
            ${s && o ? a`<span aria-hidden="true">·</span>` : n}
            <slot name="meta">${u ? a`<time part="time" datetime=${this.time}>${this.shortTime(u)}</time>` : n}</slot>
          </div>
          <div class="end" part="end" ?hidden=${!t.has("end")}><slot name="end"></slot></div>
        </div>
        <div class=${t.has("") ? "content has-text" : "content"} part="content" ?hidden=${!t.has("") && !d}><slot></slot>${d ? a`<span class="typing" role="img" aria-label=${this.i18n.t("messageWriting")}><i></i><i></i><i></i></span>` : n}</div>
        <div class="status" part="status" ?hidden=${!t.has("status") && !r}><slot name="status">${this.renderStatus()}</slot></div>
        <div class="actions" part="actions" ?hidden=${!t.has("actions")}><slot name="actions"></slot></div>
      </div>
    </div>`;
	}
};
r("bk-message", m);
export { m as BkMessage };
