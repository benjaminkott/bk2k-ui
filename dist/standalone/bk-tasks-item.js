import "./chunks/tokens-Chigt90c.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { t as e } from "./chunks/define-BakTEp2d.js";
import { c, l, t as s } from "./chunks/i18n-D3y5_9G0.js";
import { i } from "./chunks/events-CslF_ewR.js";
import { t as o } from "./chunks/slots-BZFhndBA.js";
import { C as r, t as d, y as f } from "./chunks/styles-X0gPQvC3.js";
import "./chunks/bk-icon-oxJRSr-w.js";
import "./bk-spinner.js";
import "./chunks/block-pepxl00k.js";
import "./chunks/check-circle-BkiyQkao.js";
import "./chunks/chevron-down-EqO1rUOU.js";
import "./chunks/description-f66FNSjr.js";
import "./chunks/do-not-disturb-on-DvbhTTgM.js";
import "./chunks/error-CTe8j4Kh.js";
import "./chunks/front-hand-4Uq8JwSh.js";
import "./chunks/radio-button-unchecked-BX7SiRnO.js";
// dist/i18n/parts/load/components/bk-tasks-item.js
l("en", "components/bk-tasks-item", {
	content: "Content",
	taskCancelled: "cancelled",
	taskDone: "done",
	taskError: "failed",
	taskPending: "queued",
	taskRunning: "running",
	taskSkipped: "skipped",
	taskWaiting: "waiting for you"
}), c("components/bk-tasks-item", { de: () => import("./chunks/bk-tasks-item-BOsFDpQ7.js") });
// dist/components/bk-tasks-item.js
var p = {
	pending: "radio-button-unchecked",
	running: "",
	waiting: "front-hand",
	done: "check-circle",
	error: "error",
	skipped: "do-not-disturb-on",
	cancelled: "block"
}, m = {
	pending: "taskPending",
	running: "taskRunning",
	waiting: "taskWaiting",
	done: "taskDone",
	error: "taskError",
	skipped: "taskSkipped",
	cancelled: "taskCancelled"
}, h = class extends t {
	static shadowRootOptions = {
		...t.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		state: {
			reflect: !0,
			useDefault: !0
		},
		heading: {},
		description: {},
		level: { type: Number },
		open: {
			type: Boolean,
			reflect: !0
		},
		stateText: { attribute: "state-text" }
	};
	i18n = new s(this);
	slots = new o(this);
	internals = this.attachInternals();
	constructor() {
		super(), this.state = "pending", this.heading = "", this.description = "", this.open = !1, this.stateText = "";
	}
	static styles = [
		d,
		r,
		f,
		u`
    :host {
      display: block;
      --_bk-tasks-item-pad-i: var(--bk-tasks-item-padding-inline, var(--bk-space-2));
      --_bk-tasks-item-gap: var(--bk-tasks-item-gap, var(--bk-space-2-5));
      --_bk-tasks-item-sym: var(--bk-tasks-item-symbol-size, var(--bk-icon-md));
      --_bk-tasks-nest: 0px;
      /* In a divided list the tint of the row keeps off the hairlines: the item has an inset (bk-tasks sets it). */
      padding-block: var(--_bk-tasks-inset, 0px);
    }
    .row {
      display: flex; align-items: flex-start; gap: var(--_bk-tasks-item-gap); inline-size: 100%; margin: 0; border: 0; background: none;
      padding: var(--bk-tasks-item-padding-block, var(--bk-row-pad)) var(--_bk-tasks-item-pad-i);
      border-radius: var(--bk-tasks-item-radius, var(--bk-radius-md));
      font: inherit; text-align: start; color: var(--bk-tasks-item-fg, var(--bk-text));
      --_bk-interactive-hover: var(--bk-tasks-item-hover-bg, var(--bk-hover));
      --_bk-interactive-pressed: var(--bk-tasks-item-pressed-bg, var(--bk-pressed));
      --_bk-interactive-focus-offset: var(--bk-focus-offset-inset);
    }
    :host([open]:state(expandable)) .row { background: var(--bk-tasks-item-open-bg, var(--bk-selected)); }
    .heading { margin: 0; font: inherit; }
    /* The symbol and the chevron stand on the first line of the title. */
    .symbol, .chevron { flex: none; display: grid; place-items: center; block-size: 1lh; line-height: var(--bk-line-height-heading); }
    .symbol { inline-size: var(--_bk-tasks-item-sym); --bk-icon-size: var(--_bk-tasks-item-sym); --bk-spinner-size: var(--_bk-tasks-item-sym); color: var(--bk-tasks-item-muted-fg, var(--bk-text-muted)); }
    :host([state="done"]) .symbol { color: var(--bk-tasks-item-done-fg, var(--bk-success-text)); }
    :host([state="running"]) .symbol { color: var(--bk-tasks-item-running-fg, var(--bk-accent-text)); }
    :host([state="waiting"]) .symbol { color: var(--bk-tasks-item-waiting-fg, var(--bk-attention-text)); }
    :host([state="error"]) .symbol { color: var(--bk-tasks-item-error-fg, var(--bk-danger-text)); }
    .text { flex: 1 1 auto; min-inline-size: 0; display: flex; flex-direction: column; }
    .title {
      overflow-wrap: anywhere; font-size: var(--bk-type-body); line-height: var(--bk-line-height-heading);
      font-weight: var(--bk-tasks-item-title-weight, var(--bk-weight-regular));
    }
    .description {
      color: var(--bk-tasks-item-description-fg, var(--bk-text-muted)); font-size: var(--bk-type-small); line-height: var(--bk-line-height-body);
    }
    .end {
      flex: none; display: inline-flex; align-items: center; gap: var(--bk-space-cluster); block-size: 1lh;
      line-height: var(--bk-line-height-heading); color: var(--bk-tasks-item-end-fg, var(--bk-text-muted));
      font-size: var(--bk-type-small); font-variant-numeric: tabular-nums;
    }
    .chevron { inline-size: var(--bk-icon-md); color: var(--bk-text-muted); --bk-icon-size: var(--bk-icon-md); }
    .chevron bk-icon { transition: rotate var(--bk-duration-fast) var(--bk-ease); }
    :host([open]) .chevron bk-icon { rotate: 180deg; }
    .content {
      display: block; min-inline-size: 0;
      padding-block: var(--bk-tasks-item-content-gap, var(--bk-space-2));
      padding-inline: calc(var(--_bk-tasks-item-pad-i) + var(--_bk-tasks-item-sym) + var(--_bk-tasks-item-gap)) var(--_bk-tasks-item-pad-i);
    }
    /* A list of steps in the content, also inside a wrapper: its symbols stand under the title, its ends and chevrons
       under the row's. The list reads this inset (bk-tasks); the rest of the item has none. */
    .content { --_bk-tasks-nest: var(--_bk-tasks-item-pad-i); }
    @media (prefers-reduced-motion: reduce) { .chevron bk-icon { transition: none; } }
    @media (forced-colors: active) {
      .row:focus-visible { outline-color: Highlight; }
      :host([open]:state(expandable)) .row { border: var(--bk-border-width) solid CanvasText; }
    }
  `
	];
	willUpdate(a) {
		super.willUpdate(a), this.internals.role = this.parentElement?.localName === "bk-tasks" ? "listitem" : null, this.slots.has() ? this.internals.states.add("expandable") : this.internals.states.delete("expandable");
	}
	toggle(a = !this.open) {
		a !== this.open && (this.open = a, i(this, a));
	}
	symbol() {
		return this.state === "running" ? a`<bk-spinner></bk-spinner>` : a`<bk-icon name=${p[this.state] ?? p.pending}></bk-icon>`;
	}
	render() {
		let t = this.slots.has(), u = this.stateText || this.i18n.t(m[this.state] ?? m.pending), e = !!this.description || this.slots.has("description"), c = a`<span class="symbol" part="symbol" aria-hidden="true">${this.symbol()}</span>
      <span class="text">
        <span class="title" part="title">${this.heading}<span class="sr-only">, ${u}</span></span>
        <span class="description" part="description" ?hidden=${!e}><slot name="description">${this.description}</slot></span>
      </span>
      <span class="end" part="end" ?hidden=${!this.slots.has("end")}><slot name="end"></slot></span>
      <span class="chevron" aria-hidden="true">${t ? a`<bk-icon name="chevron-down"></bk-icon>` : n}</span>`, l = t ? a`<button class="row interactive" part="row" type="button" aria-expanded=${String(this.open)} aria-controls="content"
          @click=${() => this.toggle()}>${c}</button>` : a`<div class="row" part="row">${c}</div>`;
		return a`${this.level ? a`<div class="heading" role="heading" aria-level=${this.level}>${l}</div>` : l}
      <div class="content" part="content" id="content" role=${t ? "region" : n} aria-label=${t ? this.heading : n}
        ?hidden=${!t || !this.open}><slot></slot></div>`;
	}
};
e("bk-tasks-item", h);
export { h as BkTasksItem };
