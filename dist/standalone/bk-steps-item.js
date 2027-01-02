import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { B as e, G as u, Q as n, X as r, _ as i, at as a, c, lt as f, nt as o, q as l, t } from "./chunks/base-BHYrK8c5.js";
import { _ as d, s, y as p } from "./chunks/state-C5jUTwtS.js";
import { st as m } from "./chunks/common-DByvcmBg.js";
import "./chunks/icons-shared-D12Y9uf9.js";
// dist/i18n/parts/en/components/bk-steps-item.js
c("en", "components/bk-steps-item", {
	close: "Close",
	remove: "Remove",
	stepCancelled: "cancelled",
	stepCurrent: "current",
	stepDone: "completed",
	stepDoneChange: "completed, can be changed",
	stepError: "failed",
	stepOutput: "Output",
	stepPending: "pending",
	stepProgress: "Step {current} of {total}",
	stepSkipped: "skipped"
});
// dist/components/bk-steps-item.js
var h = {
	done: "stepDone",
	current: "stepCurrent",
	pending: "stepPending",
	error: "stepError",
	skipped: "stepSkipped",
	cancelled: "stepCancelled"
}, g = class extends r {
	static properties = {
		state: {
			reflect: !0,
			useDefault: !0
		},
		heading: {},
		description: {},
		level: { type: Number },
		href: {},
		target: {},
		rel: {},
		download: {},
		selectable: {
			type: Boolean,
			reflect: !0
		},
		disabled: {
			type: Boolean,
			reflect: !0
		},
		open: { type: Boolean }
	};
	i18n = new t(this);
	slots = new u(this);
	hadDescription = !1;
	hadOutput = !1;
	expandable = !1;
	nudge = !1;
	internals = this.attachInternals();
	position = 1;
	total = 0;
	guide = !1;
	links = new s(this);
	constructor() {
		super(), this.state = "pending", this.heading = "", this.description = "", this.selectable = !1, this.disabled = !1;
	}
	static styles = [
		i,
		e,
		f`
    :host {
      display: block;
      --_bk-steps-item-m: var(--bk-steps-item-marker-size, var(--_bk-steps-m, var(--bk-icon-lg)));
      --_bk-steps-item-lw: var(--bk-steps-item-line-width, var(--bk-indicator-width));
      --_bk-steps-item-line: var(--bk-steps-item-line-color, var(--bk-line));
      --_bk-steps-item-rp: var(--bk-steps-item-row-padding-block, 0px);
      --_bk-steps-item-space: var(--bk-steps-item-spacing, var(--_bk-steps-sp, var(--bk-space-flow)));
      --_bk-steps-item-lg: var(--bk-steps-item-line-gap, var(--bk-space-1));
    }
    .step {
      display: flex; gap: var(--bk-steps-item-gap, var(--bk-space-3));
      padding: var(--_bk-steps-item-rp) var(--bk-steps-item-row-padding-inline, 0px); margin-block-end: var(--_bk-steps-item-space);
      border-radius: var(--bk-steps-item-row-radius, var(--bk-radius-sm));
    }
    :host(:last-child) .step { margin-block-end: 0; }
    :host([disabled]) .step { opacity: var(--bk-disabled-opacity); }
    /* A step the user can open: the link covers the row, like bk-item. */
    :host([href]) .step, :host([selectable]) .step { position: relative; }
    :host([href]) .step, :host([selectable]) .step {
      --_bk-steps-item-rpi: var(--bk-steps-item-row-padding-inline, var(--bk-space-2));
      padding-inline: var(--_bk-steps-item-rpi); margin-inline: calc(-1 * var(--_bk-steps-item-rpi));
    }
    .link { color: inherit; text-decoration: none; font: inherit; background: none; border: 0; padding: 0; text-align: start; cursor: pointer; }
    .link::after { content: ""; position: absolute; inset: 0; border-radius: inherit; }
    .link:focus { outline: none; }
    :host(:not(:state(expandable))) .step:has(.link:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    :host(:not(:state(expandable))) .step:has(.link:not([aria-disabled="true"]):active) { background: var(--bk-steps-item-pressed-bg, var(--bk-pressed)); }
    @media (hover: hover) { :host(:not(:state(expandable))) .step:has(.link:not([aria-disabled="true"]):hover) { background: var(--bk-steps-item-hover-bg, var(--bk-hover)); } }
    /*
     * A step whose title opens its output: the title and the description are the hit area, the tint and the focus
     * ring. The marker, the rail and the output stay outside. The tint reaches into the gap before the title, never
     * under the marker, and its end stays inside the column.
     */
    .summary { display: block; }
    :host(:state(expandable)) .summary {
      --_bk-steps-item-sp: var(--bk-steps-item-summary-padding-inline, var(--bk-space-1-5));
      position: relative; padding-inline: var(--_bk-steps-item-sp); margin-inline-start: calc(-1 * var(--_bk-steps-item-sp));
      border-radius: var(--bk-steps-item-row-radius, var(--bk-radius-sm));
    }
    :host(:state(expandable)) .summary:has(.link:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    :host(:state(expandable)) .summary:has(.link:active) { background: var(--bk-steps-item-pressed-bg, var(--bk-pressed)); }
    @media (hover: hover) { :host(:state(expandable)) .summary:has(.link:hover) { background: var(--bk-steps-item-hover-bg, var(--bk-hover)); } }
    .link[aria-disabled="true"] { cursor: not-allowed; }
    :host([state="current"]) .step { background: var(--bk-steps-item-current-row-bg, transparent); }
    .rail { flex: none; display: flex; flex-direction: column; align-items: center; }
    .marker {
      flex: none; display: grid; place-items: center; inline-size: var(--_bk-steps-item-m); block-size: var(--_bk-steps-item-m);
      border-radius: var(--bk-radius-full); border: var(--bk-indicator-width) solid var(--bk-steps-item-pending-border, var(--bk-line-strong));
      color: var(--bk-steps-item-pending-fg, var(--bk-text-muted));
      font-size: var(--bk-text-xs); font-weight: var(--bk-weight-semibold); font-variant-numeric: tabular-nums; line-height: 1;
      --bk-icon-size: var(--bk-steps-item-icon-size, var(--_bk-steps-icon, var(--bk-icon-sm)));
      --bk-spinner-size: var(--bk-steps-item-spinner-size, var(--bk-steps-item-icon-size, var(--_bk-steps-icon, var(--bk-icon-sm))));
    }
    :host([state="done"]) .marker {
      background: var(--bk-steps-item-done-bg, var(--bk-success-solid)); border-color: var(--bk-steps-item-done-bg, var(--bk-success-solid));
      color: var(--bk-steps-item-done-fg, var(--bk-on-success)); box-shadow: var(--bk-steps-item-done-shadow, none);
    }
    :host([state="current"]) .marker {
      background: var(--bk-steps-item-current-bg, var(--bk-accent-soft)); border-color: var(--bk-steps-item-current-border, var(--bk-accent-solid));
      color: var(--bk-steps-item-current-fg, var(--bk-accent-text));
    }
    :host(:is([state="skipped"], [state="cancelled"])) .marker { color: var(--bk-steps-item-ended-fg, var(--bk-text-muted)); }
    :host([state="error"]) .marker {
      background: var(--bk-steps-item-error-bg, var(--bk-danger-solid)); border-color: var(--bk-steps-item-error-bg, var(--bk-danger-solid));
      color: var(--bk-steps-item-error-fg, var(--bk-on-danger));
    }
    .line {
      flex: 1 1 auto; inline-size: var(--_bk-steps-item-lw); min-block-size: var(--_bk-steps-line-min, var(--bk-space-2));
      border-radius: var(--bk-radius-full); background: var(--_bk-steps-item-line);
      /* The line runs on through the spacing and the row padding to the next marker. */
      margin-block: var(--_bk-steps-item-lg) calc(var(--_bk-steps-item-lg) - var(--_bk-steps-item-space) - 2 * var(--_bk-steps-item-rp));
    }
    :host([state="done"]) .line { background: var(--bk-steps-item-line-done, var(--bk-success-solid)); }
    :host(:last-child) .line { display: none; }

    .body { display: block; flex: 1 1 auto; min-inline-size: 0; }
    .head { display: flex; flex-wrap: wrap; align-items: center; column-gap: var(--bk-space-inline); min-block-size: var(--_bk-steps-item-m); }
    .title {
      flex: 1 1 auto; min-inline-size: 0; overflow-wrap: anywhere;
      color: var(--bk-steps-item-title-fg, var(--bk-text)); font-size: var(--bk-steps-item-title-size, var(--_bk-steps-title, var(--bk-type-body)));
      font-weight: var(--bk-steps-item-title-weight, var(--bk-weight-medium)); line-height: var(--bk-line-height-heading);
    }
    :host(:is([state="pending"], [state="skipped"], [state="cancelled"], :not([state]))) .title { color: var(--bk-steps-item-title-pending-fg, var(--bk-text-muted)); }
    :host([state="done"]) .title { color: var(--bk-steps-item-done-title-fg, var(--bk-steps-item-title-fg, var(--bk-text))); }
    .end { position: relative; flex: none; display: inline-flex; align-items: center; gap: var(--bk-space-cluster); color: var(--bk-text-muted); font-size: var(--bk-type-small); }
    .chevron { flex: none; color: var(--bk-text-muted); transition: rotate var(--bk-duration-fast) var(--bk-ease); }
    :host(:state(open)) .chevron { rotate: 180deg; }
    /* A step without output beside steps with output: an empty chevron and the end padding of a title that opens. */
    .chevron.room { visibility: hidden; }
    :host(:state(room)) .summary { padding-inline-end: var(--bk-steps-item-summary-padding-inline, var(--bk-space-1-5)); }
    .toggle {
      position: relative; flex: none; display: inline-grid; place-items: center; inline-size: var(--bk-control-sm); block-size: var(--bk-control-sm);
      border: 0; border-radius: var(--bk-radius-control, var(--bk-radius-sm)); background: none; color: inherit; cursor: pointer; padding: 0;
    }
    .toggle:focus { outline: none; }
    .toggle:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .toggle:active { background: var(--bk-pressed); }
    @media (hover: hover) { .toggle:hover { background: var(--bk-hover); } }
    /* Above the hit area of the title, so a press in the output selects text and does not close it. */
    .output { position: relative; display: block; margin-block-start: var(--bk-steps-item-output-gap, var(--bk-space-2)); min-inline-size: 0; }
    @media (prefers-reduced-motion: reduce) { .chevron { transition: none; } }
    .desc {
      display: block; color: var(--bk-steps-item-description-fg, var(--bk-text-muted)); font-size: var(--bk-steps-item-description-size, var(--bk-type-small));
      line-height: var(--bk-line-height-body);
    }

    /*
     * Horizontal (set by the parent bk-steps): marker and line in a row, the text below. In a container narrower than
     * 32rem the row does not apply and the steps stand in a column, like the vertical list (see bk-steps).
     */
    @container (min-width: 32rem) {
      :host(:state(horizontal)) { flex: 1 1 0; min-inline-size: 0; }
      /*
       * Titles only (a wizard): the last step has no line after it. It is as wide as its text, but never wider than one
       * share of the row. With descriptions (state described) every step is a column of the same width, the last one too.
       */
      :host(:state(horizontal):last-child:not(:state(described))) { flex: 0 1 auto; max-inline-size: calc(100% / var(--_bk-steps-count, 1)); }
      :host(:state(horizontal)) .step { flex-direction: column; gap: var(--bk-space-2); margin-block-end: 0; }
      /* In a row, a link step has no row padding: a step in a column (also a narrow horizontal list) has it. */
      :host(:state(horizontal)[href]) .step, :host(:state(horizontal)[selectable]) .step { padding-inline: var(--bk-steps-item-row-padding-inline, 0px); margin-inline: 0; }
      :host(:state(horizontal)) .rail { flex-direction: row; }
      :host(:state(horizontal)) .line {
        inline-size: auto; block-size: var(--_bk-steps-item-lw); min-block-size: 0; min-inline-size: var(--bk-space-2);
        margin-block: 0; margin-inline: var(--bk-steps-item-line-gap, var(--bk-space-1));
      }
      :host(:state(horizontal)) .body { padding-inline-end: var(--bk-steps-item-spacing, var(--bk-space-3)); }
      :host(:state(horizontal)) .head { min-block-size: 0; }
      /* Titles only: the last step sits at the end. Its marker closes the row, its text lines up under it at the end. */
      :host(:state(horizontal):last-child:not(:state(described))) .step { align-items: flex-end; text-align: end; }
      :host(:state(horizontal):last-child:not(:state(described))) .body { padding-inline-end: 0; }
      :host(:state(horizontal):last-child:not(:state(described))) .head { justify-content: flex-end; }
      /*
       * Its box is as wide as its text, so the line before it would stop where the box starts. The line runs on through
       * the box to its marker: the step before ends its line at its edge, the last step draws the rest in the same colour.
       */
      :host(:state(before-end)) .line { margin-inline-end: 0; border-start-end-radius: 0; border-end-end-radius: 0; }
      :host(:state(end)) .rail { align-self: stretch; }
      :host(:state(end)) .line {
        display: block; order: -1; min-inline-size: 0; background: var(--_bk-steps-item-line);
        margin-inline: 0 var(--_bk-steps-item-lg); border-start-start-radius: 0; border-end-start-radius: 0;
      }
      :host(:state(end):state(after-done)) .line { background: var(--bk-steps-item-line-done, var(--bk-success-solid)); }
    }

    /* narrow="line" of the list: one step in one line, "Step 2 of 4 · Payment". */
    .count { display: none; }
    @container not (min-width: 32rem) {
      :host(:state(line):not(:state(shown))) { display: none; }
      :host(:state(line)) .step { margin-block-end: 0; }
      :host(:state(line)) .line { display: none; }
      /* The text says the number of the step. The marker stays when it says more: a spinner, a check mark, a cross. */
      :host(:state(line):state(numbered)) .rail { display: none; }
      :host(:state(line)) .count { display: inline; font-weight: var(--bk-weight-regular); color: var(--bk-steps-item-description-fg, var(--bk-text-muted)); }
    }

    @media (forced-colors: active) {
      .marker { border-color: CanvasText; }
      :host([state="current"]) .marker { border-color: Highlight; }
      .line { background: CanvasText; }
      .step:has(.link:focus-visible), .summary:has(.link:focus-visible) { outline-color: Highlight; }
      .toggle:focus-visible { outline-color: Highlight; }
    }
  `
	];
	connectedCallback() {
		super.connectedCallback(), this.internals.role = this.parentElement?.localName === "bk-steps" ? "listitem" : null;
	}
	willUpdate(e) {
		super.willUpdate(e);
		let u = n(this) ? this.parentElement : null, r = u?.localName === "bk-steps", i = r ? [...u.children].filter((e) => e.localName === "bk-steps-item" && !e.hidden) : [], a = i.indexOf(this);
		this.position = r ? a + 1 : 1;
		let c = r && u.getAttribute("orientation") === "horizontal";
		this.toggleState("horizontal", c), this.guide = r && u.getAttribute("variant") === "guide";
		let f = c && u.getAttribute("narrow") === "line";
		this.toggleState("line", f), this.total = f ? i.length : 0, this.toggleState("shown", f && this === (i.find((e) => e.state === "current") ?? i.find((e) => e.state === "error") ?? i.find((e) => e.state === "pending") ?? i.at(-1))), this.toggleState("numbered", f && !this.slots.has("marker") && (this.state === "pending" || this.guide && this.state === "current"));
		let o = (e) => e.localName === "bk-steps-item" && (!!e.description || !!n(e)?.querySelector(":scope > [slot=\"description\"]")), l = c && [...u.children].some(o);
		this.toggleState("described", l);
		let t = c && !l && i.length > 1 && u.lastElementChild === i.at(-1);
		this.toggleState("end", t && a === i.length - 1), this.toggleState("before-end", t && a === i.length - 2), this.toggleState("after-done", t && a === i.length - 1 && i[a - 1].state === "done"), this.expandable = !c && this.slots.has("output"), this.nudge = o(this) !== this.hadDescription || this.expandable !== this.hadOutput, this.hadDescription = o(this), this.hadOutput = this.expandable;
		let d = (e) => e.localName === "bk-steps-item" && !!n(e)?.querySelector(":scope > [slot=\"output\"]");
		this.toggleState("room", r && !c && !this.expandable && [...u.children].some(d)), this.toggleState("expandable", this.expandable && !this.href && !this.selectable), this.toggleState("open", this.expandable && this.isOpen), this.internals.ariaCurrent = this.state === "current" ? "step" : null, this.internals.ariaDisabled = this.disabled ? "true" : null;
	}
	get isOpen() {
		return this.open ?? this.state !== "done";
	}
	onToggle() {
		this.open = !this.isOpen, p(this, this.open);
	}
	onLinkClick(e) {
		this.onSelect(e), this.links.click(e);
	}
	onSelect(e) {
		this.disabled ? e.preventDefault() : d(this, "select", { position: this.position }, !0) || e.preventDefault();
	}
	toggleState(e, u) {
		u ? this.internals.states.add(e) : this.internals.states.delete(e);
	}
	updated(e) {
		super.updated(e);
		let u = this.nextElementSibling;
		if (e.has("state") && u?.localName === "bk-steps-item" && u.requestUpdate(), this.total && e.has("state") && e.get("state") !== void 0 && (this.nudge = !0), this.nudge) {
			this.nudge = !1;
			for (let e of this.parentElement?.children ?? []) e !== this && e.localName === "bk-steps-item" && e.requestUpdate();
		}
	}
	symbol() {
		switch (this.state) {
			case "done": return a`<bk-icon name="check"></bk-icon>`;
			case "current": return this.guide ? this.number() : a`<bk-spinner></bk-spinner>`;
			case "error": return a`<bk-icon name="close"></bk-icon>`;
			case "skipped": return a`<bk-icon name="remove"></bk-icon>`;
			case "cancelled": return a`<bk-icon name="block"></bk-icon>`;
			default: return this.number();
		}
	}
	number() {
		return new Intl.NumberFormat(this.i18n.locale).format(this.position);
	}
	render() {
		let e = this.guide && this.state === "done" && !this.disabled && (this.href || this.selectable) ? "stepDoneChange" : h[this.state] ?? h.pending, u = !!this.description || this.slots.has("description"), n = a`${this.heading}<slot></slot><span class="sr-only">, ${this.i18n.t(e)}</span>`, r = this.expandable && this.isOpen, i = a`<bk-icon class="chevron" name="chevron-down" aria-hidden="true"></bk-icon>`, c = this.expandable && !this.href && !this.selectable ? a`<button class="link" part="link" type="button" aria-expanded=${r ? "true" : "false"} aria-controls="output" @click=${this.onToggle}>${n}</button>` : this.href ? a`<a class="link" part="link" href=${m(this.disabled ? void 0 : this.links.href(this.href))} role=${m(this.disabled ? "link" : void 0)}
          aria-disabled=${m(this.disabled ? "true" : void 0)} target=${m(this.target)} rel=${m(this.rel)}
          download=${m(this.download)} @click=${this.onLinkClick}>${n}</a>` : this.selectable ? a`<button class="link" part="link" type="button" ?disabled=${this.disabled} @click=${this.onSelect}>${n}</button>` : n, f = this.total ? a`<span class="count" part="count">${this.i18n.t("stepProgress", {
			current: this.number(),
			total: new Intl.NumberFormat(this.i18n.locale).format(this.total)
		})} · </span>` : o;
		return a`<div class="step" part="base">
      <span class="rail"><span class="marker" part="marker" aria-hidden="true"><slot name="marker">${this.symbol()}</slot></span><span class="line" part="line"></span></span>
      <span class="body">
        <span class="summary">
        <span class="head">
          <span class="title" part="title" role=${this.level ? "heading" : o} aria-level=${this.level || o}>${f}${c}</span>
          <span class="end" part="end" ?hidden=${!this.slots.has("end")}><slot name="end"></slot></span>
          ${this.expandable ? this.href || this.selectable ? a`<button class="toggle" part="toggle" type="button" aria-label=${this.i18n.t("stepOutput")} aria-expanded=${r ? "true" : "false"}
                aria-controls="output" @click=${this.onToggle}>${i}</button>` : i : o}
          ${!this.expandable && this.internals.states.has("room") ? a`<bk-icon class="chevron room" name="chevron-down" aria-hidden="true"></bk-icon>` : o}
        </span>
        <span class="desc" part="description" ?hidden=${!u}><slot name="description">${this.description}</slot></span>
        </span>
        <span class="output" id="output" part="output" ?hidden=${!r}><slot name="output"></slot></span>
      </span>
    </div>`;
	}
};
l("bk-steps-item", g);
export { g as BkStepsItem };
