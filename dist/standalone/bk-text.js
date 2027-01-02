import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { $ as e, G as t, N as n, Q as r, X as i, _, at as o, c, et as s, lt as l, nt as u, q as d, t as f, w as p } from "./chunks/base-BHYrK8c5.js";
import { ct as m } from "./chunks/common-DByvcmBg.js";
import { v } from "./chunks/parts-wdcVs4U-.js";
import { y as g } from "./chunks/state-C5jUTwtS.js";
// dist/i18n/parts/en/components/bk-text.js
c("en", "components/bk-text", {
	showLess: "Show less",
	showMore: "Show more"
});
// dist/components/bk-text.js
var a = class extends i {
	static properties = {
		variant: {
			reflect: !0,
			useDefault: !0
		},
		tone: {
			reflect: !0,
			useDefault: !0
		},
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
		overflow: { reflect: !0 },
		ellipsis: {
			reflect: !0,
			useDefault: !0
		},
		lines: {
			type: Number,
			reflect: !0
		},
		expandable: {
			type: Boolean,
			reflect: !0
		},
		expanded: {
			type: Boolean,
			reflect: !0
		},
		highlight: {},
		showMoreLabel: { attribute: "show-more-label" },
		showLessLabel: { attribute: "show-less-label" },
		cut: { state: !0 },
		level: {
			type: Number,
			reflect: !0
		}
	};
	internals;
	i18n = new f(this);
	slots = new t(this);
	hang = !1;
	constructor() {
		super(), this.variant = "body", this.tone = "neutral", this.muted = !1, this.faint = !1, this.strong = !1, this.mono = !1, this.tabular = !1, this.gradient = !1, this.shimmer = !1, this.ellipsis = "end", this.expandable = !1, this.expanded = !1, this.cut = !1, this.internals = this.attachInternals(), this.addEventListener("pointerenter", this.offerFullText);
	}
	autoTitle = !1;
	offerFullText = () => {
		if (this.overflow !== "ellipsis" && this.overflow !== "lines" || this.expandable || this.hasAttribute("title") && !this.autoTitle) return;
		let e = this.overflow === "lines" ? this.scrollHeight > this.clientHeight : this.scrollWidth > this.clientWidth, t = r(this)?.textContent?.replace(/\s+/g, " ").trim();
		e && t ? (this.setAttribute("title", t), this.autoTitle = !0) : this.autoTitle &&= (this.removeAttribute("title"), !1);
	};
	static styles = [_, l`
    :host {
      --_bk-text-c: var(--bk-text); --_bk-text-w: var(--bk-weight-body, var(--bk-weight-regular));
      font-feature-settings: var(--bk-features, normal);
      display: inline; min-width: 0;
      font-size: var(--bk-type-body); line-height: var(--bk-line-height-body); letter-spacing: var(--bk-tracking-body); text-wrap-style: var(--bk-body-wrap);
      font-weight: var(--bk-text-font-weight, var(--_bk-text-w)); color: var(--bk-text-color, var(--_bk-text-c));
    }
    :host([level]), :host([overflow="ellipsis"]), :host([overflow="lines"]), :host([overflow="pre"]), :host([variant="eyebrow"]) { display: block; }
    :host([variant="small"]) { font-size: var(--bk-type-small); }
    :host([variant="caption"]) { font-size: var(--bk-text-xs); --_bk-text-c: var(--bk-text-muted); }
    :host([variant="lead"]) { font-size: var(--bk-type-lead); }
    :host([variant="eyebrow"]) {
      font-size: var(--bk-type-eyebrow); letter-spacing: var(--bk-tracking-label); text-transform: uppercase; font-family: var(--bk-font-label, inherit);
      line-height: var(--bk-line-height-heading); --_bk-text-w: var(--bk-weight-semibold); --_bk-text-c: var(--bk-text-muted);
    }
    :host([variant="h3"]), :host([variant="h2"]), :host([variant="h1"]), :host([variant="page"]), :host([variant="display"]) {
      line-height: var(--bk-line-height-heading); letter-spacing: var(--bk-tracking-heading); --_bk-text-w: var(--bk-weight-heading, var(--bk-weight-semibold));
      ${n} text-wrap-style: var(--bk-heading-wrap);
      /* The colour stays with the colour chain of bk-text (muted, tone, color token): headings start from --bk-text-heading. */
      --_bk-text-c: var(--bk-text-heading); color: var(--bk-text-color, var(--_bk-text-c));
    }
    :host([level]) { text-wrap-style: var(--bk-heading-wrap); }
    :host([variant="h3"]) { font-size: var(--bk-type-h3); }
    :host([variant="h2"]) { font-size: var(--bk-type-h2); }
    :host([variant="h1"]) { font-size: var(--bk-type-h1); }
    :host([variant="page"]) { font-size: var(--bk-type-page); }
    :host([variant="display"]) { ${p} color: var(--bk-text-color, var(--_bk-text-c)); --_bk-text-w: var(--bk-weight-display, var(--bk-weight-heading, var(--bk-weight-semibold))); font-size: var(--bk-type-display); line-height: var(--bk-line-height-display); letter-spacing: var(--bk-tracking-display); }
    /* Private names of their own, and currentColor: a parent's private variables never leak in. */
    :host([variant="inherit"]) { text-wrap-style: inherit; font-family: inherit; font-size: inherit; line-height: inherit; letter-spacing: inherit; font-feature-settings: inherit; --_bk-text-w: inherit; --_bk-text-c: currentColor; }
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
    /* The start content hangs: it stands in a box as high as the first line, and the text column keeps its own edge.
       The box rounds the line down to an even height, so an icon of an even size sits on whole pixels.
       The text alone takes part in the baseline, so the element keeps the baseline of its text in a row. */
    .start { display: contents; }
    :host(:state(hang)) { display: inline-flex; align-items: flex-start; }
    :host(:state(hang):is([level], [variant="eyebrow"], [overflow="pre"])) { display: flex; }
    :host(:state(hang)) .start { display: flex; flex: none; align-items: center; block-size: round(down, 1lh, 2px); }
    :host(:state(hang)) .body { min-inline-size: 0; align-self: baseline; }
    :host([overflow="nowrap"]) { white-space: nowrap; }
    :host([overflow="pre"]) { white-space: pre-wrap; overflow-wrap: anywhere; }
    :host([overflow="ellipsis"]) { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    /* Cut at the start: the line runs right to left, the text inside keeps its own order (bdi). */
    :host([overflow="ellipsis"][ellipsis="start"]) { direction: rtl; text-align: end; }
    :host([overflow="ellipsis"][ellipsis="start"]:dir(rtl)) { direction: ltr; }
    :host([overflow="lines"]) { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: var(--_bk-text-lines, 2); overflow: hidden; }
    /* An expandable text clamps an inner box, so the toggle sits outside the clamp. */
    :host([overflow="lines"][expandable]) { display: block; overflow: visible; }
    .clamp { display: block; }
    :host([overflow="lines"][expandable]:not([expanded])) .clamp { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: var(--_bk-text-lines, 2); overflow: hidden; }
    .toggle {
      display: inline-flex; align-items: center; min-block-size: var(--bk-target-min); margin-block-start: var(--bk-text-expand-gap, var(--bk-space-1));
      padding: 0; border: 0; background: none; cursor: pointer; font: inherit; letter-spacing: inherit;
      color: var(--bk-link-fg, var(--bk-accent-text)); text-decoration: underline; text-underline-offset: var(--bk-link-underline-offset, 0.15em);
      border-radius: var(--bk-link-radius, var(--bk-radius-sm));
    }
    .toggle:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    @media (forced-colors: active) { .toggle { color: LinkText; } }
    mark { background: var(--bk-text-mark-bg, var(--bk-accent-soft)); color: var(--bk-text-mark-fg, var(--bk-accent-text)); border-radius: var(--bk-radius-xs); }
    @media (forced-colors: active) { mark { background: Mark; color: MarkText; forced-color-adjust: none; } }
  `];
	segments;
	text = e(() => this.requestUpdate());
	sizes = s(() => this.measure());
	connectedCallback() {
		super.connectedCallback(), this.highlight && this.text.observe(this, {
			childList: !0,
			characterData: !0,
			subtree: !0
		});
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.text.disconnect(), this.sizes.disconnect();
	}
	willUpdate(e) {
		e.has("level") && (this.internals.role = this.level ? "heading" : null, this.internals.ariaLevel = this.level ? String(this.level) : null), e.has("highlight") && this.isConnected && (this.highlight ? this.text.observe(this, {
			childList: !0,
			characterData: !0,
			subtree: !0
		}) : this.text.disconnect()), this.segments = this.highlight ? this.mark() : void 0, this.hang = this.slots.has("start") && this.overflow !== "ellipsis" && this.overflow !== "lines";
		let t = this.internals.states;
		t && (this.hang ? t.add("hang") : t.delete("hang"));
	}
	plainText() {
		let e = [...this.childNodes].filter((e) => e.nodeType !== Node.COMMENT_NODE && !(e instanceof Element && e.slot === "start"));
		return e.every((e) => e.nodeType === Node.TEXT_NODE) ? e.map((e) => e.textContent).join("") : void 0;
	}
	mark() {
		let e = this.plainText(), t = (Array.isArray(this.highlight) ? this.highlight : [this.highlight ?? ""]).map((e) => h(e, this.i18n.locale).text).filter(Boolean);
		if (e === void 0 || !t.length) return;
		let n = h(e, this.i18n.locale), r = Array(e.length).fill(!1), i = !1;
		for (let e of t) for (let t = n.text.indexOf(e); t !== -1; t = n.text.indexOf(e, t + e.length)) {
			let _ = n.from[t], o = n.to[t + e.length - 1];
			for (let e = _; e < o; e++) r[e] = !0;
			i = !0;
		}
		if (!i) return;
		let _ = [];
		for (let t = 0; t < e.length;) {
			let n = t;
			for (; n < e.length && r[n] === r[t];) n++;
			_.push({
				text: e.slice(t, n),
				mark: r[t]
			}), t = n;
		}
		return _;
	}
	syncHeading() {
		this.level ? (this.setAttribute("role", "heading"), this.setAttribute("aria-level", String(this.level))) : this.getAttribute("role") === "heading" && (this.removeAttribute("role"), this.removeAttribute("aria-level"));
	}
	updated(e) {
		e.has("level") && this.syncHeading(), e.has("lines") && v(this, { "--_bk-text-lines": this.lines ? String(this.lines) : "" }), (e.has("overflow") || e.has("expandable") || e.has("lines") || e.has("highlight")) && this.observeClamp();
	}
	observeClamp() {
		this.sizes.disconnect();
		let e = this.renderRoot.querySelector(".clamp");
		e && this.expandable && this.overflow === "lines" ? (this.sizes.observe(e), this.clamp.request()) : this.cut &&= !1;
	}
	measure() {
		if (this.expanded) return () => {};
		let e = this.renderRoot.querySelector(".clamp");
		if (!e) return () => {};
		let t = e.scrollHeight > e.clientHeight + 1;
		return () => {
			t !== this.cut && (this.cut = t);
		};
	}
	clamp = new m(this, () => this.measure());
	onSlotChange = () => this.clamp.request();
	toggle() {
		this.expanded = !this.expanded, g(this, this.expanded);
	}
	render() {
		let e = this.segments ? this.segments.map((e) => e.mark ? o`<mark part="mark">${e.text}</mark>` : e.text) : o`<slot @slotchange=${this.onSlotChange}></slot>`, t = this.hang ? o`<span class="start"><slot name="start"></slot></span><span class="body">${e}</span>` : o`<span class="start"><slot name="start"></slot></span>${e}`;
		return this.expandable && this.overflow === "lines" ? o`<span class="clamp" part="text" id="text">${t}</span>${this.cut || this.expanded ? o`<button class="toggle" part="toggle" type="button" aria-expanded=${this.expanded ? "true" : "false"} aria-controls="text" @click=${this.toggle}>${this.expanded ? this.showLessLabel || this.i18n.t("showLess") : this.showMoreLabel || this.i18n.t("showMore")}</button>` : u}` : this.overflow === "ellipsis" && this.ellipsis === "start" ? o`<bdi dir=${this.matches(":dir(rtl)") ? "rtl" : "ltr"}>${t}</bdi>` : t;
	}
};
function h(e, t) {
	let n = "", r = [], i = [], _ = 0;
	for (let o of e) {
		let e = _ + o.length, c = o.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase(t);
		for (let t of c) {
			n += t;
			for (let n = 0; n < t.length; n++) r.push(_), i.push(e);
		}
		_ = e;
	}
	return {
		text: n,
		from: r,
		to: i
	};
}
d("bk-text", a);
export { a as BkText };
