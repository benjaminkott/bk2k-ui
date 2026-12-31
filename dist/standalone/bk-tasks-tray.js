import "./chunks/tokens-B-dk20vn.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/i18n-CZhU98gG.js";
import "./chunks/scroll-edges-Dpcgj097.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { i, t as e } from "./chunks/define-DhPnT8na.js";
import { i as o } from "./chunks/events-CslF_ewR.js";
import { n as s } from "./chunks/slots-C2tjcZWf.js";
import { t as c } from "./chunks/state-C-udOcvX.js";
import { C as l, t as r, y as d } from "./chunks/styles-BzahBZEO.js";
import "./chunks/bk-icon-B8wE5OBX.js";
import "./bk-scroll.js";
import "./bk-surface.js";
import "./chunks/chevron-down-EqO1rUOU.js";
// dist/components/bk-tasks-tray.js
var f = class extends i {
	static shadowRootOptions = {
		...t.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		heading: {},
		summary: {},
		open: {
			type: Boolean,
			reflect: !0
		},
		tone: {
			reflect: !0,
			useDefault: !0
		},
		variant: {
			reflect: !0,
			useDefault: !0
		},
		persistKey: { attribute: "persist-key" }
	};
	slots = new s(this);
	authored;
	stored = new c(this, () => this.persistKey && `tasks-tray:${this.persistKey}`, { onChange: (a) => {
		this.authored ??= this.open, this.open = typeof a == "boolean" ? a : this.authored;
	} });
	constructor() {
		super(), this.heading = "", this.summary = "", this.open = !1, this.tone = "neutral", this.variant = "box";
	}
	static styles = [
		r,
		l,
		d,
		u`
    :host { display: block; inline-size: var(--bk-tasks-tray-width, var(--bk-popup-width-md)); max-inline-size: 100%; --_bk-tasks-tray-pad: var(--bk-tasks-tray-padding, var(--bk-space-3)); }
    .surface { display: block; overflow: clip; --bk-surface-padding: 0; --bk-surface-tone-bg: var(--bk-layer-overlay-bg); }
    .head { display: flex; align-items: center; gap: var(--bk-space-1); padding-inline-end: var(--bk-space-1-5); }
    .head.alone { padding-inline-end: 0; }
    .button {
      display: flex; align-items: center; gap: var(--bk-space-2); flex: 1; min-inline-size: 0; min-block-size: var(--bk-control-lg);
      margin: 0; padding: var(--bk-space-2) var(--_bk-tasks-tray-pad); border: 0; background: none; color: var(--bk-text); font: inherit; text-align: start;
      --_bk-interactive-focus-offset: var(--bk-focus-offset-inset);
    }
    .start { display: inline-flex; flex: none; --bk-icon-size: var(--bk-icon-md); }
    .start { --bk-progress-accent: var(--bk-accent-text); }
    :host([tone="success"]) .start { color: var(--bk-success-text); }
    /* A picture of the job that runs. */
    .start ::slotted(:is(img, bk-picture)) { --bk-picture-ratio: 1; inline-size: var(--bk-control-md); block-size: var(--bk-control-md); object-fit: cover; border-radius: var(--bk-radius-md); }
    .text { display: grid; flex: 1; min-inline-size: 0; }
    .heading, .summary { overflow-wrap: anywhere; hyphens: auto; hyphenate-limit-chars: 14 5 5; }
    .heading { font-size: var(--bk-type-small); line-height: var(--bk-line-height-body); font-weight: var(--bk-weight-semibold); }
    .summary { font-size: var(--bk-text-xs); color: var(--bk-text-muted); font-variant-numeric: tabular-nums; }
    :host([tone="success"]) .summary { color: var(--bk-success-text); }
    :host([tone="warning"]) .summary { color: var(--bk-warning-text); }
    :host([tone="danger"]) .summary { color: var(--bk-danger-text); }
    :host([tone="attention"]) .summary { color: var(--bk-attention-text); }
    /* The list opens above the header, where the tray has its room: the chevron points there. */
    .caret { flex: none; --bk-icon-size: var(--bk-icon-md); color: var(--bk-text-faint); rotate: 180deg; transition: rotate var(--bk-duration-fast) var(--bk-ease); }
    :host([open]) .caret { rotate: 0deg; }
    .actions { display: flex; align-items: center; gap: var(--bk-space-1); flex: none; }
    /* The bar is the bottom edge of the tray. */
    .progress { --bk-progress-radius: 0px; --bk-progress-height: var(--bk-space-1); --bk-progress-segment-gap: var(--bk-space-0); }
    /* The list grows out of the header. */
    .body {
      border-block-end: var(--bk-border-width) solid var(--bk-line); overflow: clip; interpolate-size: allow-keywords;
      transition: block-size var(--bk-duration) var(--bk-ease), opacity var(--bk-duration) var(--bk-ease), display var(--bk-duration) allow-discrete;
      @starting-style { block-size: 0; opacity: 0; }
    }
    .body[hidden] { block-size: 0; opacity: 0; }
    @media (prefers-reduced-motion: reduce) { .body { transition: none; } }
    .list { max-block-size: var(--bk-tasks-tray-max-height, 50dvh); }
    /* The text of the rows is in line with the heading. The tint of a row goes over the padding, so it keeps off the symbol. A long line does not widen the list. */
    .jobs {
      --_bk-tasks-tray-tint: min(var(--_bk-tasks-tray-pad), var(--bk-space-2)); --bk-tasks-item-padding-inline: var(--_bk-tasks-tray-tint);
      display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--bk-space-3); padding: var(--bk-space-1) var(--_bk-tasks-tray-pad);
    }
    .jobs ::slotted(bk-tasks) { margin-inline: calc(-1 * var(--_bk-tasks-tray-tint)); }
    /* Pill: a small button while it is closed. The heading stays in its name. */
    :host([variant="pill"]) { --_bk-tasks-tray-pad: var(--bk-tasks-tray-padding, var(--bk-space-2-5)); --bk-tasks-item-media-size: var(--bk-control-sm); --bk-tasks-item-padding-block: var(--bk-space-1-5); }
    :host([variant="pill"]) .button { min-block-size: var(--bk-control-md); padding-block: var(--bk-space-1-5); }
    :host([variant="pill"]) .start ::slotted(:is(img, bk-picture)) { inline-size: var(--bk-control-sm); block-size: var(--bk-control-sm); }
    :host([variant="pill"]) .start { --bk-progress-ring-size: var(--bk-icon-lg); }
    :host([variant="pill"]:not([open])) { inline-size: fit-content; }
    :host([variant="pill"]:not([open])) .surface { --bk-surface-radius: var(--bk-radius-full); }
    :host([variant="pill"]:not([open])) .summary { font-size: var(--bk-type-small); font-weight: var(--bk-weight-medium); }
    :host([variant="pill"][tone="neutral"]:not([open])) .summary, :host([variant="pill"]:not([open], [tone])) .summary { color: var(--bk-text); }
    :host([variant="pill"]:not([open])) .progress { display: none; }
    .footer { font-size: var(--bk-type-small); padding: var(--bk-space-2) var(--_bk-tasks-tray-pad); border-block-start: var(--bk-border-width) solid var(--bk-line); }
  `
	];
	toggle(a = !this.open) {
		a !== this.open && (this.open = a, this.stored.set(a), o(this, a));
	}
	render() {
		let t = this.slots.has("actions"), u = this.slots.has("footer"), i = this.slots.has() || u, e = a`<span class="start" ?hidden=${!this.slots.has("start")}><slot name="start"></slot></span>
          <span class="text"><span class="heading ${this.variant === "pill" && !this.open ? "sr-only" : ""}">${this.heading}</span> ${this.summary ? a`<span class="summary" part="summary">${this.summary}</span>` : n}</span>`;
		return a`<bk-surface class="surface" part="base" layer="overlay" padding="none" tone=${this.tone === "neutral" ? n : this.tone}>
      <div class="body" id="list" ?hidden=${!this.open || !i}>
        <bk-scroll class="list" part="list" axis="block" label=${this.heading}><div class="jobs"><slot></slot></div></bk-scroll>
        <div class="footer" ?hidden=${!u}><slot name="footer"></slot></div>
      </div>
      <div class="head ${t ? "" : "alone"}">
        ${i ? a`<button class="button interactive" part="button" type="button" aria-expanded=${String(this.open)} aria-controls="list" @click=${() => this.toggle()}>
          ${e}
          <bk-icon class="caret" name="chevron-down"></bk-icon>
        </button>` : a`<div class="button">${e}</div>`}
        <span class="actions" ?hidden=${!t}><slot name="actions"></slot></span>
      </div>
      <div class="progress" ?hidden=${!this.slots.has("progress")}><slot name="progress"></slot></div>
    </bk-surface>`;
	}
};
e("bk-tasks-tray", f);
export { f as BkTasksTray };
