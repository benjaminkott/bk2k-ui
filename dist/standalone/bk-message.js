import "./chunks/tokens-bv_cwaDR.js";
import "./chunks/link-B4wBIz9J.js";
import "./chunks/loading-B37QBUkv.js";
import "./chunks/anchor-CNX3nt2F.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/shortcuts-v5VSF5Se.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-cokyRPHN.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/if-defined-z_20pBRr.js";
import { r as a, s as o } from "./chunks/format-Dj4SzErj.js";
import { c as s, l as c, t as l } from "./chunks/i18n-D71puL-b.js";
import { t as u } from "./chunks/define-BvAAyfAu.js";
import { t as d } from "./chunks/events-CslF_ewR.js";
import { t as f } from "./chunks/slots-KrBbC9yh.js";
import { t as p } from "./chunks/styles-DasXxGNe.js";
import "./bk-button.js";
import "./chunks/bk-icon-CzXq7ZGL.js";
import "./bk-spinner.js";
import "./chunks/error-BWRRZUg8.js";
import "./chunks/refresh-BeOCgDeL.js";
// dist/i18n/parts/load/components/bk-message.js
c("en", "components/bk-message", {
	content: "Content",
	messageFromAssistant: "Assistant",
	messageFromSystem: "System",
	messageFromUser: "You",
	messageLabel: "{author}, {time}",
	messageNotSent: "Not sent",
	messageRetry: "Retry",
	messageSending: "Sending…",
	messageWriting: "Writing…"
}), s("components/bk-message", { de: () => import("./chunks/bk-message-mrHglxdl.js") });
// dist/components/bk-message.js
var m = class extends n {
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
	i18n = new l(this);
	slots = new f(this);
	internals = this.attachInternals();
	constructor() {
		super(), this.from = "assistant", this.variant = "auto", this.author = "", this.time = "";
	}
	static styles = [p, r`
    /* In a bk-message-list, a message with a header starts a turn: it gets more room above it. */
    :host(:state(headed):not(:first-child)) { margin-block-start: var(--_bk-message-turn-gap, 0px); }
    :host {
      display: block; min-width: 0;
      --_bk-message-bubble-bg: var(--bk-message-bubble-bg, var(--bk-layer-sunken-bg));
      --_bk-message-gap: var(--bk-message-gap, var(--bk-space-1));
    }
    :host([from="user"]) { --_bk-message-bubble-bg: var(--bk-message-user-bubble-bg, var(--bk-accent-soft)); }
    .message { display: flex; align-items: flex-start; gap: var(--bk-message-start-gap, var(--bk-space-3)); min-width: 0; }
    .start { flex: none; display: flex; }
    .main { flex: 1; min-width: 0; display: grid; gap: var(--_bk-message-gap); justify-items: start; grid-template-columns: minmax(0, 1fr); }
    .main > * { max-inline-size: 100%; }

    .header {
      display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-message-header-gap, var(--bk-space-1));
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
    :host([from="user"]:not([variant="plain"])) .message { flex-direction: row-reverse; }
    :host([from="user"]:not([variant="plain"])) .main { justify-items: end; }
    :host([from="user"]:not([variant="plain"])) .header { justify-content: flex-end; }
    :host([variant="bubble"][from="user"]) .content, :host([from="user"]:is([variant="auto"], :not([variant]))) .content {
      border-start-start-radius: var(--bk-message-bubble-radius, var(--bk-radius-xl));
      border-start-end-radius: var(--bk-message-bubble-corner-radius, var(--bk-radius-xs));
    }
    /* The :is() matches every variant and keeps the weight of the bubble rules above. */
    :host([status="error"]:is([variant], :not([variant]))) .content { border-color: var(--bk-message-error-border, var(--bk-danger-solid)); }

    /* System: a centred note of the app. */
    :host([from="system"]) .message { justify-content: center; }
    :host([from="system"]) .main { flex: 0 1 auto; justify-items: center; text-align: center; }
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
    .actions ::slotted(*) { transition: opacity var(--bk-duration-fast) var(--bk-ease); }
    /* Hidden until the message is hovered or holds focus; touch screens always show them. The row keeps its
       space, so nothing moves on hover. The actions stay focusable: Tab shows the row. */
    @media (hover: hover) {
      .actions ::slotted(:not([data-reveal="false"])) { opacity: 0; }
      :host(:hover) .actions ::slotted(*), :host(:focus-within) .actions ::slotted(*) { opacity: 1; }
    }
    @media (forced-colors: active) {
      :host([variant="bubble"]) .content, :host([from="user"]:is([variant="auto"], :not([variant]))) .content { border-color: CanvasText; }
      .typing i { background: CanvasText; }
    }
  `];
	get authorName() {
		return this.author ? this.author : this.i18n.t(this.from === "user" ? "messageFromUser" : this.from === "system" ? "messageFromSystem" : "messageFromAssistant");
	}
	shortTime(e) {
		let t = this.i18n.locale, n = /* @__PURE__ */ new Date();
		return e.toDateString() === n.toDateString() ? a(e, {
			locale: t,
			timeStyle: "short"
		}) : a(e, {
			locale: t,
			dateStyle: "medium",
			timeStyle: "short"
		});
	}
	onRetry() {
		d(this, "retry");
	}
	renderStatus() {
		return this.status === "sending" ? e`<bk-spinner></bk-spinner><span>${this.statusText || this.i18n.t("messageSending")}</span>` : this.status === "error" ? e`<bk-icon name="error"></bk-icon><span>${this.statusText || this.i18n.t("messageNotSent")}</span>
        <bk-button part="retry-button" class="retry" size="sm" variant="ghost" tone="danger" icon="refresh" @click=${this.onRetry}>${this.retryLabel || this.i18n.t("messageRetry")}</bk-button>` : t;
	}
	updated() {
		let e = this.slots, t = !!this.author || !!(this.time && o(this.time)) || e.has("header") || e.has("meta");
		try {
			t ? this.internals.states.add("headed") : this.internals.states.delete("headed");
		} catch {}
	}
	render() {
		let n = this.slots, r = this.time ? o(this.time) : void 0, s = r ? this.i18n.t("messageLabel", {
			author: this.authorName,
			time: a(r, {
				locale: this.i18n.locale,
				dateStyle: "medium",
				timeStyle: "short"
			})
		}) : this.authorName, c = !!this.author || n.has("header"), l = !!r || n.has("meta"), u = this.status === "sending" || this.status === "error", d = this.status === "streaming";
		return e`<div class="message" part="base" role="article" aria-label=${s} aria-busy=${i(d ? "true" : void 0)}>
      <div class="start" part="start" ?hidden=${!n.has("start")}><slot name="start"></slot></div>
      <div class="main" part="main">
        <div class="header" part="header" ?hidden=${!c && !l}>
          <slot name="header">${this.author}</slot>
          ${c && l ? e`<span aria-hidden="true">·</span>` : t}
          <slot name="meta">${r ? e`<time part="time" datetime=${this.time}>${this.shortTime(r)}</time>` : t}</slot>
        </div>
        <div class=${n.has("") ? "content has-text" : "content"} part="content" ?hidden=${!n.has("") && !d}><slot></slot>${d ? e`<span class="typing" role="img" aria-label=${this.i18n.t("messageWriting")}><i></i><i></i><i></i></span>` : t}</div>
        <div class="status" part="status" ?hidden=${!n.has("status") && !u}><slot name="status">${this.renderStatus()}</slot></div>
        <div class="actions" part="actions" ?hidden=${!n.has("actions")}><slot name="actions"></slot></div>
      </div>
    </div>`;
	}
};
u("bk-message", m);
export { m as BkMessage };
