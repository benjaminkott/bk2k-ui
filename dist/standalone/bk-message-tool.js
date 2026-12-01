import { o as e, p as t, s as n, t as r, u as i } from "./chunks/define-D5nfJz_H.js";
import { t as a } from "./chunks/i18n-CzvfUhTl.js";
import { t as o } from "./chunks/announcer-haFcvqbe.js";
import { i as s } from "./chunks/events-DQ4e9cPN.js";
import { t as c } from "./chunks/slots-CS9tU4ID.js";
import { t as l } from "./chunks/styles-DK6FAWjz.js";
import "./bk-disclosure.js";
import "./chunks/bk-icon-DOI0g00X.js";
import "./bk-spinner.js";
// dist/components/bk-message-tool.js
var u = {
	pending: "schedule",
	running: "",
	waiting: "front-hand",
	done: "check-circle",
	error: "error",
	denied: "block"
}, d = {
	pending: "toolPending",
	running: "toolRunning",
	waiting: "toolWaiting",
	done: "toolDone",
	error: "toolError",
	denied: "toolDenied"
}, f = class extends e {
	static shadowRootOptions = {
		...e.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		name: {},
		state: { reflect: !0 },
		open: {
			type: Boolean,
			reflect: !0
		},
		size: { reflect: !0 },
		stateText: { attribute: "state-text" },
		inputLabel: { attribute: "input-label" },
		outputLabel: { attribute: "output-label" }
	};
	i18n = new a(this);
	slots = new c(this);
	constructor() {
		super(), this.name = "", this.state = "done", this.open = !1, this.size = "md";
	}
	static styles = [l, t`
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
    :host([state="done"]) { --_bk-tool-icon: var(--bk-message-tool-done-fg, var(--bk-success-text)); }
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
    @media (forced-colors: active) { .icon { color: CanvasText; } }
  `];
	willUpdate(e) {
		e.has("state") && this.state === "error" && (this.open = !0);
	}
	updated(e) {
		e.has("state") && e.get("state") !== void 0 && o(`${this.name}: ${this.statusText}`, { assertive: this.state === "error" });
	}
	get statusText() {
		return this.stateText || this.i18n.t(d[this.state] ?? "toolDone");
	}
	onToggle(e) {
		e.stopPropagation(), this.open = e.newState === "open", s(this, this.open);
	}
	render() {
		let e = u[this.state] ?? u.done;
		return i`<bk-disclosure part="disclosure" variant="row" size=${this.size} label=${this.name} ?open=${this.open} @toggle=${this.onToggle}>
      ${this.state === "running" ? i`<bk-spinner slot="start" class="icon" variant="pulse" size="sm"></bk-spinner>` : i`<bk-icon slot="start" class="icon" name=${e}></bk-icon>`}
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
    </bk-disclosure>${n}`;
	}
};
r("bk-message-tool", f);
export { f as BkMessageTool };
