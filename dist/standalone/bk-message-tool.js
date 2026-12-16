import "./chunks/tokens-B_UORkn_.js";
import "./chunks/state-Dlor7ZAx.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/arrow-right-BpHbedfW.js";
import "./chunks/chevron-down-CpVEjEyi.js";
import { a as e, t, u as n } from "./chunks/lit-DhzMfPbw.js";
import { c as r, l as i, t as a } from "./chunks/i18n-DfLHF1bm.js";
import { t as o } from "./chunks/announcer-6tMlCOq1.js";
import { t as s } from "./chunks/define-DqLHte68.js";
import { i as c } from "./chunks/events-CslF_ewR.js";
import { t as l } from "./chunks/slots-Bc0p0vp4.js";
import { t as u } from "./chunks/styles-QZza-cKi.js";
import "./bk-disclosure.js";
import "./chunks/bk-icon-DmrhPGwZ.js";
import "./bk-spinner.js";
import "./chunks/block-BnkC6tdx.js";
import "./chunks/check-circle-DYcaKS5n.js";
import "./chunks/error-BWRRZUg8.js";
import "./chunks/front-hand-DK5FZLl4.js";
import "./chunks/label-cokyRPHN.js";
import "./chunks/schedule-DyvwyPft.js";
// dist/i18n/parts/load/components/bk-message-tool.js
i("en", "components/bk-message-tool", {
	toolDenied: "Denied",
	toolDone: "Done",
	toolError: "Failed",
	toolInput: "Input",
	toolOutput: "Result",
	toolPending: "Pending",
	toolRunning: "Running",
	toolWaiting: "Waiting for you"
}), r("components/bk-message-tool", { de: () => import("./chunks/bk-message-tool-C--RWq1S.js") });
// dist/components/bk-message-tool.js
var d = {
	pending: "schedule",
	running: "",
	waiting: "front-hand",
	done: "check-circle",
	error: "error",
	denied: "block"
}, f = {
	pending: "toolPending",
	running: "toolRunning",
	waiting: "toolWaiting",
	done: "toolDone",
	error: "toolError",
	denied: "toolDenied"
}, p = class extends t {
	static shadowRootOptions = {
		...t.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		name: {},
		state: {
			reflect: !0,
			useDefault: !0
		},
		open: {
			type: Boolean,
			reflect: !0
		},
		size: {
			reflect: !0,
			useDefault: !0
		},
		stateText: { attribute: "state-text" },
		inputLabel: { attribute: "input-label" },
		outputLabel: { attribute: "output-label" },
		framed: {
			type: Boolean,
			reflect: !0
		},
		focusRing: { state: !0 }
	};
	i18n = new a(this);
	slots = new l(this);
	constructor() {
		super(), this.name = "", this.state = "done", this.open = !1, this.size = "md", this.framed = !1, this.focusRing = !1;
	}
	static styles = [u, n`
    :host {
      display: block; min-width: 0;
      --_bk-tool-icon: var(--bk-text-muted);
    }
    bk-disclosure {
      --bk-disclosure-fg: var(--bk-message-tool-fg, var(--bk-disclosure-fg, var(--bk-text-muted)));
      --bk-disclosure-padding-inline: var(--bk-message-tool-padding-inline, var(--bk-space-1));
      --bk-disclosure-padding-block: var(--bk-message-tool-padding-block, var(--bk-space-1));
      --bk-disclosure-radius: var(--bk-message-tool-radius, var(--bk-radius-sm));
      /* The icon and the content line up with the text around it; the hover reaches past it by the padding. */
      margin-inline: calc(-1 * var(--bk-message-tool-padding-inline, var(--bk-space-1)));
    }
    :host([state="running"]) { --_bk-tool-icon: var(--bk-accent-text); }
    :host(:is([state="done"], :not([state]))) { --_bk-tool-icon: var(--bk-message-tool-done-fg, var(--bk-success-text)); }
    :host([state="error"]) { --_bk-tool-icon: var(--bk-message-tool-error-fg, var(--bk-danger-text)); }
    :host([state="waiting"]) { --_bk-tool-icon: var(--bk-message-tool-waiting-fg, var(--bk-attention-text)); }
    :host([state="pending"]), :host([state="denied"]) { --_bk-tool-icon: var(--bk-message-tool-muted-fg, var(--bk-text-muted)); }
    .icon { color: var(--_bk-tool-icon); }
    /* The state and a detail after it (a duration) are set alike. */
    .status, slot[name="end"] { white-space: nowrap; font-size: var(--bk-text-xs); }
    :host([state="error"]) .status { color: var(--bk-message-tool-error-fg, var(--bk-danger-text)); }
    .body { display: grid; gap: var(--bk-message-tool-gap, var(--bk-space-2)); }
    /* A long line in the input or the result (a command, a list of steps) is cut or wraps there; it never widens the row. */
    .part { display: grid; gap: var(--bk-space-1); min-width: 0; grid-template-columns: minmax(0, 1fr); }
    .label {
      font-size: var(--bk-message-tool-label-size, var(--bk-text-xs)); color: var(--bk-message-tool-label-fg, var(--bk-text-muted));
      font-weight: var(--bk-weight-medium);
    }
    /* framed: one raised card; the line spans it, its hover and focus show on the card. */
    .frame { display: block; min-width: 0; }
    :host([framed]) .frame {
      background: var(--bk-layer-raised-bg); border: var(--bk-border-width) solid var(--bk-layer-raised-border);
      border-radius: var(--bk-radius-md); box-shadow: var(--bk-layer-raised-shadow);
      transition: border-color var(--bk-duration-fast);
    }
    :host([framed]) bk-disclosure {
      margin-inline: 0;
      --bk-disclosure-padding-inline: var(--bk-message-tool-padding-inline, var(--bk-space-3));
      --bk-disclosure-padding-block: var(--bk-message-tool-padding-block, var(--bk-space-2));
      --bk-disclosure-hover-bg: transparent; --bk-disclosure-focus-ring: none;
      --bk-disclosure-gap: var(--bk-space-2);
    }
    /* Inside the card the content starts on the line of the title, after the icon's column, and keeps
       --bk-space-3 from the line above, the border below and between input and result. */
    :host([framed]) .body {
      gap: var(--bk-message-tool-gap, var(--bk-space-3));
      padding-block: var(--bk-space-1);
      padding-inline-start: calc(var(--bk-disclosure-icon-size, var(--bk-icon-sm)) + var(--bk-space-2));
    }
    @media (hover: hover) { :host([framed]) .frame:hover { border-color: var(--bk-line-hover); } }
    :host([framed]) .frame.focus { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    :host([framed]) .part[part="output"] { padding-block-start: var(--bk-space-3); border-block-start: var(--bk-border-width) solid var(--bk-line); }
    /* An own icon dances while it runs, as the pulse would: lean, hop, land. */
    :host([state="running"]) slot[name="icon"]::slotted(*) {
      animation: bk-message-tool-dance 0.9s ease-in-out infinite; transform-origin: 50% 100%;
    }
    @keyframes bk-message-tool-dance {
      0%, 50%, 100% { transform: none; }
      12%, 62% { transform: scale(1.12, 0.86); }
      25% { transform: translateY(-4px) rotate(-22deg) scale(0.94, 1.08); }
      38% { transform: rotate(-8deg) scale(1.08, 0.9); }
      75% { transform: translateY(-4px) rotate(22deg) scale(0.94, 1.08); }
      88% { transform: rotate(8deg) scale(1.08, 0.9); }
    }
    @media (prefers-reduced-motion: reduce) { :host([state="running"]) slot[name="icon"]::slotted(*) { animation: none; } }
    @media (forced-colors: active) { .icon { color: CanvasText; } :host([framed]) .frame { border-color: CanvasText; } }
  `];
	willUpdate(e) {
		e.has("state") && this.state === "error" && (this.open = !0), e.has("state") && this.hasUpdated && o(`${this.name}: ${this.statusText}`, { assertive: this.state === "error" });
	}
	get statusText() {
		return this.stateText || this.i18n.t(f[this.state] ?? "toolDone");
	}
	onFocusIn(e) {
		let t = e.composedPath()[0];
		this.focusRing = t instanceof HTMLElement && t.matches("[part=\"button\"]:focus-visible");
	}
	onFocusOut() {
		this.focusRing = !1;
	}
	onToggle(e) {
		e.stopPropagation(), this.open = e.newState === "open", c(this, this.open);
	}
	render() {
		let t = d[this.state] ?? d.done;
		return e`<div class="frame ${this.framed && this.focusRing ? "focus" : ""}" @focusin=${this.onFocusIn} @focusout=${this.onFocusOut}><bk-disclosure part="disclosure" variant="row" size=${this.size} label=${this.name} ?open=${this.open} @toggle=${this.onToggle}>
      <slot name="icon" slot="start" class="icon">${this.state === "running" ? e`<bk-spinner class="icon" variant="pulse" size="sm"></bk-spinner>` : e`<bk-icon class="icon" name=${t}></bk-icon>`}</slot>
      <slot name="summary" slot="summary">${this.name}</slot>
      <span slot="end" class="status" part="status" ?hidden=${this.state === "running" && this.slots.has("end")}>${this.statusText}</span>
      <slot name="end" slot="end"></slot>
      <div class="body">
        <div class="part" part="input" ?hidden=${!this.slots.has("input")}>
          <span class="label">${this.inputLabel || this.i18n.t("toolInput")}</span><slot name="input"></slot>
        </div>
        <div class="part" part="output" ?hidden=${!this.slots.has("output")}>
          <span class="label">${this.outputLabel || this.i18n.t("toolOutput")}</span><slot name="output"></slot>
        </div>
        <slot></slot>
      </div>
    </bk-disclosure></div>`;
	}
};
s("bk-message-tool", p);
export { p as BkMessageTool };
