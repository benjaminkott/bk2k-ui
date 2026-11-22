import { a as e, f as t, l as n, t as r } from "./chunks/define-DuHOzgPA.js";
import { t as i } from "./chunks/styles-DGcyDZbc.js";
// dist/components/bk-text.js
var a = class extends e {
	static properties = {
		variant: { reflect: !0 },
		tone: { reflect: !0 },
		muted: {
			type: Boolean,
			reflect: !0
		},
		faint: {
			type: Boolean,
			reflect: !0
		},
		strong: {
			type: Boolean,
			reflect: !0
		},
		mono: {
			type: Boolean,
			reflect: !0
		},
		tabular: {
			type: Boolean,
			reflect: !0
		},
		gradient: {
			type: Boolean,
			reflect: !0
		},
		shimmer: {
			type: Boolean,
			reflect: !0
		},
		truncate: {
			type: Boolean,
			reflect: !0
		},
		nowrap: {
			type: Boolean,
			reflect: !0
		},
		verbatim: {
			type: Boolean,
			reflect: !0
		},
		ellipsis: { reflect: !0 },
		lines: {
			type: Number,
			reflect: !0
		},
		level: {
			type: Number,
			reflect: !0
		}
	};
	internals;
	constructor() {
		super(), this.variant = "body", this.tone = "neutral", this.muted = !1, this.faint = !1, this.strong = !1, this.mono = !1, this.tabular = !1, this.gradient = !1, this.shimmer = !1, this.truncate = !1, this.nowrap = !1, this.verbatim = !1, this.ellipsis = "end", this.internals = this.attachInternals();
	}
	static styles = [i, t`
    :host {
      --_bk-text-c: var(--bk-text); --_bk-text-w: var(--bk-weight-regular);
      display: inline; min-width: 0;
      font-size: var(--bk-type-body); line-height: var(--bk-leading-body); letter-spacing: var(--bk-tracking-body);
      font-weight: var(--bk-text-font-weight, var(--_bk-text-w)); color: var(--bk-text-color, var(--_bk-text-c));
    }
    :host([level]), :host([truncate]), :host([lines]), :host([verbatim]), :host([variant="eyebrow"]) { display: block; }
    :host([variant="small"]) { font-size: var(--bk-type-small); }
    :host([variant="caption"]) { font-size: var(--bk-text-xs); --_bk-text-c: var(--bk-text-muted); }
    :host([variant="lead"]) { font-size: var(--bk-type-lead); }
    :host([variant="eyebrow"]) {
      font-size: var(--bk-type-eyebrow); letter-spacing: var(--bk-tracking-label); text-transform: uppercase;
      line-height: var(--bk-leading-heading); --_bk-text-w: var(--bk-weight-semibold); --_bk-text-c: var(--bk-text-muted);
    }
    :host([variant="h3"]), :host([variant="h2"]), :host([variant="h1"]), :host([variant="page"]), :host([variant="display"]) {
      line-height: var(--bk-leading-heading); letter-spacing: var(--bk-tracking-heading); --_bk-text-w: var(--bk-weight-heading, var(--bk-weight-semibold));
      font-family: var(--bk-font-heading, inherit);
    }
    :host([variant="h3"]) { font-size: var(--bk-type-h3); }
    :host([variant="h2"]) { font-size: var(--bk-type-h2); }
    :host([variant="h1"]) { font-size: var(--bk-type-h1); }
    :host([variant="page"]) { font-size: var(--bk-type-page); }
    :host([variant="display"]) { font-size: var(--bk-type-display); line-height: var(--bk-leading-display); letter-spacing: var(--bk-tracking-display); }
    /* Private names of their own, and currentColor: a parent's private variables never leak in. */
    :host([variant="inherit"]) { font-size: inherit; line-height: inherit; letter-spacing: inherit; --_bk-text-w: inherit; --_bk-text-c: currentColor; }
    :host([strong]) { --_bk-text-w: var(--bk-weight-semibold); }
    :host([muted]) { --_bk-text-c: var(--bk-text-muted); }
    :host([faint]) { --_bk-text-c: var(--bk-text-faint); }
    :host([tone="accent"]) { --_bk-text-c: var(--bk-accent-text); }
    :host([tone="info"]) { --_bk-text-c: var(--bk-info-text); }
    :host([tone="success"]) { --_bk-text-c: var(--bk-success-text); }
    :host([tone="warning"]) { --_bk-text-c: var(--bk-warning-text); }
    :host([tone="danger"]) { --_bk-text-c: var(--bk-danger-text); }
    :host([tone="attention"]) { --_bk-text-c: var(--bk-attention-text); }
    :host([mono]) { font-family: var(--bk-font-mono); font-variant-numeric: tabular-nums; }
    :host([tabular]) { font-variant-numeric: tabular-nums; }
    :host([gradient]) {
      background: var(--bk-text-gradient, var(--bk-accent-gradient-text)); -webkit-background-clip: text; background-clip: text;
      color: transparent; -webkit-box-decoration-break: clone; box-decoration-break: clone;
    }
    @media (forced-colors: active) { :host([gradient]) { background: none; color: CanvasText; } }
    /* shimmer: the text in its own colour, a band toward the text colour sweeps along it. The fill, not the colour, is
       transparent, so currentColor stays the text's colour. */
    :host([shimmer]) {
      background: linear-gradient(90deg, currentColor 35%, color-mix(in oklch, currentColor 40%, var(--bk-text)) 50%, currentColor 65%) 0 0 / 300% 100%;
      -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent;
      animation: bk-text-shimmer calc(var(--bk-text-shimmer-duration, 2.4s) * var(--bk-motion, 1)) linear infinite;
    }
    @keyframes bk-text-shimmer { from { background-position: 100% 0; } to { background-position: 0 0; } }
    @media (prefers-reduced-motion: reduce) { :host([shimmer]) { animation: none; background: none; -webkit-text-fill-color: currentColor; } }
    @media (forced-colors: active) { :host([shimmer]) { animation: none; background: none; -webkit-text-fill-color: CanvasText; } }
    ::slotted([slot="start"]) { display: inline-flex; vertical-align: middle; margin-inline-end: var(--bk-text-start-gap, var(--bk-space-1-5)); }
    :host([nowrap]) { white-space: nowrap; }
    :host([verbatim]) { white-space: pre-wrap; overflow-wrap: anywhere; }
    :host([truncate]) { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    /* Cut at the start: the line runs right to left, the text inside keeps its own order (bdi). */
    :host([truncate][ellipsis="start"]) { direction: rtl; text-align: end; }
    :host([truncate][ellipsis="start"]:dir(rtl)) { direction: ltr; }
    :host([lines]) { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: var(--_lines); overflow: hidden; }
  `];
	willUpdate(e) {
		e.has("level") && (this.internals.role = this.level ? "heading" : null, this.internals.ariaLevel = this.level ? String(this.level) : null);
	}
	syncHeading() {
		this.level ? (this.setAttribute("role", "heading"), this.setAttribute("aria-level", String(this.level))) : this.getAttribute("role") === "heading" && (this.removeAttribute("role"), this.removeAttribute("aria-level"));
	}
	updated(e) {
		e.has("level") && this.syncHeading(), e.has("lines") && (this.lines ? this.style.setProperty("--_lines", String(this.lines)) : this.style.removeProperty("--_lines"));
	}
	render() {
		let e = n`<slot name="start"></slot><slot></slot>`;
		return this.truncate && this.ellipsis === "start" ? n`<bdi dir=${this.matches(":dir(rtl)") ? "rtl" : "ltr"}>${e}</bdi>` : e;
	}
};
r("bk-text", a);
export { a as BkText };
