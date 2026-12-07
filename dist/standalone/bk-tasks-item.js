import "./chunks/tokens-bv_cwaDR.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/define-BvAAyfAu.js";
import { c as a, l as o, t as s } from "./chunks/i18n-D71puL-b.js";
import { i as c } from "./chunks/events-CslF_ewR.js";
import { t as l } from "./chunks/slots-KrBbC9yh.js";
import { t as u, v as d, x as f } from "./chunks/styles-DasXxGNe.js";
import "./chunks/bk-icon-CzXq7ZGL.js";
import "./bk-spinner.js";
import "./chunks/block-BnkC6tdx.js";
import "./chunks/check-circle-DYcaKS5n.js";
import "./chunks/chevron-down-CpVEjEyi.js";
import "./chunks/description-DXoJ8atg.js";
import "./chunks/do-not-disturb-on-BTVzpQ16.js";
import "./chunks/error-BWRRZUg8.js";
import "./chunks/front-hand-DK5FZLl4.js";
import "./chunks/radio-button-unchecked-foezL01z.js";
// dist/i18n/parts/load/components/bk-tasks-item.js
o("en", "components/bk-tasks-item", {
	content: "Content",
	taskCancelled: "cancelled",
	taskDone: "done",
	taskError: "failed",
	taskPending: "queued",
	taskRunning: "running",
	taskSkipped: "skipped",
	taskWaiting: "waiting for you"
}), a("components/bk-tasks-item", { de: () => import("./chunks/bk-tasks-item-BQb3jtr9.js") });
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
}, h = class extends n {
	static shadowRootOptions = {
		...n.shadowRootOptions,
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
	slots = new l(this);
	internals = this.attachInternals();
	constructor() {
		super(), this.state = "pending", this.heading = "", this.description = "", this.open = !1, this.stateText = "";
	}
	static styles = [
		u,
		f,
		d,
		r`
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
	willUpdate(e) {
		super.willUpdate(e), this.internals.role = this.parentElement?.localName === "bk-tasks" ? "listitem" : null, this.slots.has() ? this.internals.states.add("expandable") : this.internals.states.delete("expandable");
	}
	toggle(e = !this.open) {
		e !== this.open && (this.open = e, c(this, e));
	}
	symbol() {
		return this.state === "running" ? e`<bk-spinner></bk-spinner>` : e`<bk-icon name=${p[this.state] ?? p.pending}></bk-icon>`;
	}
	render() {
		let n = this.slots.has(), r = this.stateText || this.i18n.t(m[this.state] ?? m.pending), i = !!this.description || this.slots.has("description"), a = e`<span class="symbol" part="symbol" aria-hidden="true">${this.symbol()}</span>
      <span class="text">
        <span class="title" part="title">${this.heading}<span class="sr-only">, ${r}</span></span>
        <span class="description" part="description" ?hidden=${!i}><slot name="description">${this.description}</slot></span>
      </span>
      <span class="end" part="end" ?hidden=${!this.slots.has("end")}><slot name="end"></slot></span>
      <span class="chevron" aria-hidden="true">${n ? e`<bk-icon name="chevron-down"></bk-icon>` : t}</span>`, o = n ? e`<button class="row interactive" part="row" type="button" aria-expanded=${String(this.open)} aria-controls="content"
          @click=${() => this.toggle()}>${a}</button>` : e`<div class="row" part="row">${a}</div>`;
		return e`${this.level ? e`<div class="heading" role="heading" aria-level=${this.level}>${o}</div>` : o}
      <div class="content" part="content" id="content" role=${n ? "region" : t} aria-label=${n ? this.heading : t}
        ?hidden=${!n || !this.open}><slot></slot></div>`;
	}
};
i("bk-tasks-item", h);
export { h as BkTasksItem };
