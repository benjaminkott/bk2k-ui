import { a as e, f as t, l as n, o as r, t as i } from "./chunks/define-DuHOzgPA.js";
import { t as a } from "./chunks/i18n-1ETkcsDi.js";
import { t as o } from "./chunks/slots-CS9tU4ID.js";
import { p as s, t as c } from "./chunks/styles-DGcyDZbc.js";
import "./chunks/bk-icon-BAW6f1lK.js";
import "./bk-spinner.js";
// dist/components/bk-step.js
var l = {
	done: "stepDone",
	current: "stepCurrent",
	pending: "stepPending",
	error: "stepError"
}, u = class extends e {
	static properties = {
		state: { reflect: !0 },
		heading: {},
		description: {},
		level: { type: Number }
	};
	i18n = new a(this);
	slots = new o(this);
	hadDescription = !1;
	nudge = !1;
	internals = this.attachInternals();
	position = 1;
	constructor() {
		super(), this.state = "pending", this.heading = "", this.description = "";
	}
	static styles = [
		c,
		s,
		t`
    :host {
      display: block;
      --_m: var(--bk-step-marker-size, var(--_bk-steps-m, var(--bk-icon-lg)));
      --_lw: var(--bk-step-line-width, var(--bk-indicator-width));
      --_line: var(--bk-step-line-color, var(--bk-line));
      --_rp: var(--bk-step-row-padding-block, 0px);
      --_sp: var(--bk-step-spacing, var(--_bk-steps-sp, var(--bk-space-flow)));
      --_lg: var(--bk-step-line-gap, var(--bk-space-1));
    }
    .step {
      display: flex; gap: var(--bk-step-gap, var(--bk-space-3));
      padding: var(--_rp) var(--bk-step-row-padding-inline, 0px); margin-block-end: var(--_sp);
      border-radius: var(--bk-step-row-radius, var(--bk-radius-sm));
    }
    :host(:last-child) .step { margin-block-end: 0; }
    :host([state="current"]) .step { background: var(--bk-step-current-row-bg, transparent); }
    .rail { flex: none; display: flex; flex-direction: column; align-items: center; }
    .marker {
      flex: none; display: grid; place-items: center; inline-size: var(--_m); block-size: var(--_m);
      border-radius: var(--bk-radius-full); border: var(--bk-indicator-width) solid var(--bk-step-pending-border, var(--bk-line-strong));
      color: var(--bk-step-pending-fg, var(--bk-text-muted));
      font-size: var(--bk-text-xs); font-weight: var(--bk-weight-semibold); font-variant-numeric: tabular-nums; line-height: 1;
      --bk-icon-size: var(--bk-step-icon-size, var(--_bk-steps-icon, var(--bk-icon-sm)));
      --bk-spinner-size: var(--bk-step-spinner-size, var(--bk-step-icon-size, var(--_bk-steps-icon, var(--bk-icon-sm))));
    }
    :host([state="done"]) .marker {
      background: var(--bk-step-done-bg, var(--bk-success-solid)); border-color: var(--bk-step-done-bg, var(--bk-success-solid));
      color: var(--bk-step-done-fg, var(--bk-on-success)); box-shadow: var(--bk-step-done-shadow, none);
    }
    :host([state="current"]) .marker {
      background: var(--bk-step-current-bg, var(--bk-accent-soft)); border-color: var(--bk-step-current-border, var(--bk-accent-solid));
      color: var(--bk-step-current-fg, var(--bk-accent-text));
    }
    :host([state="error"]) .marker {
      background: var(--bk-step-error-bg, var(--bk-danger-solid)); border-color: var(--bk-step-error-bg, var(--bk-danger-solid));
      color: var(--bk-step-error-fg, var(--bk-on-danger));
    }
    .line {
      flex: 1 1 auto; inline-size: var(--_lw); min-block-size: var(--_bk-steps-line-min, var(--bk-space-2));
      border-radius: var(--bk-radius-full); background: var(--_line);
      /* The line runs on through the spacing and the row padding to the next marker. */
      margin-block: var(--_lg) calc(var(--_lg) - var(--_sp) - 2 * var(--_rp));
    }
    :host([state="done"]) .line { background: var(--bk-step-line-done, var(--bk-success-solid)); }
    :host(:last-child) .line { display: none; }

    .body { display: block; flex: 1 1 auto; min-inline-size: 0; }
    .head { display: flex; flex-wrap: wrap; align-items: center; column-gap: var(--bk-space-inline); min-block-size: var(--_m); }
    .title {
      flex: 1 1 auto; min-inline-size: 0; overflow-wrap: anywhere;
      color: var(--bk-step-title-fg, var(--bk-text)); font-size: var(--bk-step-title-size, var(--_bk-steps-title, var(--bk-type-body)));
      font-weight: var(--bk-step-title-weight, var(--bk-weight-medium)); line-height: var(--bk-leading-heading);
    }
    :host([state="pending"]) .title { color: var(--bk-step-title-pending-fg, var(--bk-text-muted)); }
    :host([state="done"]) .title { color: var(--bk-step-done-title-fg, var(--bk-step-title-fg, var(--bk-text))); }
    .end { flex: none; display: inline-flex; align-items: center; gap: var(--bk-space-cluster); color: var(--bk-text-muted); font-size: var(--bk-type-small); }
    .desc {
      display: block; color: var(--bk-step-description-fg, var(--bk-text-muted)); font-size: var(--bk-step-description-size, var(--bk-type-small));
      line-height: var(--bk-leading-body);
    }

    /* Horizontal (set by the parent bk-steps): marker and line in a row, the text below. */
    :host(:state(horizontal)) { flex: 1 1 0; min-inline-size: 0; }
    /*
     * Titles only (a wizard): the last step has no line after it. It is as wide as its text, but never wider than one
     * share of the row. With descriptions (state described) every step is a column of the same width, the last one too.
     */
    :host(:state(horizontal):last-child:not(:state(described))) { flex: 0 1 auto; max-inline-size: calc(100% / var(--_bk-steps-count, 1)); }
    :host(:state(horizontal)) .step { flex-direction: column; gap: var(--bk-space-2); margin-block-end: 0; }
    :host(:state(horizontal)) .rail { flex-direction: row; }
    :host(:state(horizontal)) .line {
      inline-size: auto; block-size: var(--_lw); min-block-size: 0; min-inline-size: var(--bk-space-2);
      margin-block: 0; margin-inline: var(--bk-step-line-gap, var(--bk-space-1));
    }
    :host(:state(horizontal)) .body { padding-inline-end: var(--bk-step-spacing, var(--bk-space-3)); }
    :host(:state(horizontal)) .head { min-block-size: 0; }
    /* Titles only: the last step sits at the end. Its marker closes the row, its text lines up under it at the end. */
    :host(:state(horizontal):last-child:not(:state(described))) .step { align-items: flex-end; text-align: end; }
    :host(:state(horizontal):last-child:not(:state(described))) .body { padding-inline-end: 0; }
    :host(:state(horizontal):last-child:not(:state(described))) .head { justify-content: flex-end; }

    @media (forced-colors: active) {
      .marker { border-color: CanvasText; }
      :host([state="current"]) .marker { border-color: Highlight; }
      .line { background: CanvasText; }
    }
  `
	];
	connectedCallback() {
		super.connectedCallback(), this.internals.role = this.parentElement?.localName === "bk-steps" ? "listitem" : null;
	}
	willUpdate(e) {
		super.willUpdate(e);
		let t = this.parentElement, n = t?.localName === "bk-steps";
		this.position = n ? [...t.children].filter((e) => e.localName === "bk-step").indexOf(this) + 1 : 1;
		let r = n && t.getAttribute("orientation") === "horizontal";
		r ? this.internals.states.add("horizontal") : this.internals.states.delete("horizontal");
		let i = (e) => e.localName === "bk-step" && (!!e.description || !!e.querySelector(":scope > [slot=\"description\"]"));
		r && [...t.children].some(i) ? this.internals.states.add("described") : this.internals.states.delete("described"), this.nudge = i(this) !== this.hadDescription, this.hadDescription = i(this), this.internals.ariaCurrent = this.state === "current" ? "step" : null;
	}
	updated(e) {
		if (super.updated(e), this.nudge) {
			this.nudge = !1;
			for (let e of this.parentElement?.children ?? []) e !== this && e.localName === "bk-step" && e.requestUpdate();
		}
	}
	symbol() {
		switch (this.state) {
			case "done": return n`<bk-icon name="check"></bk-icon>`;
			case "current": return n`<bk-spinner></bk-spinner>`;
			case "error": return n`<bk-icon name="close"></bk-icon>`;
			default: return new Intl.NumberFormat(this.i18n.locale).format(this.position);
		}
	}
	render() {
		let e = l[this.state] ?? l.pending, t = !!this.description || this.slots.has("description");
		return n`<div class="step" part="base">
      <span class="rail"><span class="marker" part="marker" aria-hidden="true"><slot name="marker">${this.symbol()}</slot></span><span class="line" part="line"></span></span>
      <span class="body">
        <span class="head">
          <span class="title" part="title" role=${this.level ? "heading" : r} aria-level=${this.level || r}>${this.heading}<slot></slot><span class="sr-only">, ${this.i18n.t(e)}</span></span>
          <span class="end" part="end" ?hidden=${!this.slots.has("end")}><slot name="end"></slot></span>
        </span>
        <span class="desc" part="description" ?hidden=${!t}><slot name="description">${this.description}</slot></span>
      </span>
    </div>`;
	}
};
i("bk-step", u);
export { u as BkStep };
