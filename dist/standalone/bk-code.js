import "./chunks/directive-CwRgozUW.js";
import "./chunks/tokens-bv_cwaDR.js";
import "./chunks/late-DJv4GdOO.js";
import "./chunks/shortcuts-v5VSF5Se.js";
import "./chunks/if-defined-z_20pBRr.js";
import "./chunks/link-B4wBIz9J.js";
import "./chunks/loading-B37QBUkv.js";
import "./chunks/anchor-CNX3nt2F.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/bk-icon-CzXq7ZGL.js";
import "./bk-spinner.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-cokyRPHN.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/style-map-BMvn17E7.js";
import { c as a, l as o, t as s } from "./chunks/i18n-D71puL-b.js";
import { t as c } from "./chunks/clipboard-cpx4AFcG.js";
import { a as l, t as u } from "./chunks/define-BvAAyfAu.js";
import { n as d } from "./chunks/events-CslF_ewR.js";
import { t as f } from "./chunks/slots-KrBbC9yh.js";
import { t as p, x as m } from "./chunks/styles-DasXxGNe.js";
import "./bk-button.js";
import "./chunks/check-BkWcIJJJ.js";
import "./chunks/copy-CJUeLP2K.js";
import "./chunks/error-BWRRZUg8.js";
// dist/i18n/parts/load/components/bk-code.js
o("en", "components/bk-code", {
	codeLineRange: "{from} to {to}",
	codeMarkedLines: "Marked lines: {lines}",
	copied: "Copied",
	copy: "Copy",
	copyFailed: "Cannot copy."
}), a("components/bk-code", { de: () => import("./chunks/bk-code-p9zd1dHx.js") });
// dist/components/bk-code.js
function h(e) {
	let t = e.replace(/\r\n?/g, "\n").replace(/^\s*\n/, "").replace(/\s+$/, "").split("\n"), n = t.filter((e) => e.trim()).map((e) => /^[ \t]*/.exec(e)[0].length), r = n.length ? Math.min(...n) : 0;
	return t.map((e) => e.slice(r)).join("\n");
}
function g(e) {
	let t = [[]];
	for (let n of e) n.text.split("\n").forEach((e, r) => {
		r && t.push([]), e && t[t.length - 1].push({
			cls: n.cls,
			text: e
		});
	});
	return t;
}
function _(e) {
	let t = new DOMParser().parseFromString(`<body><div>${e}</div>`, "text/html"), n = [], r = (e, t) => {
		for (let i of e.childNodes) if (i.nodeType === Node.TEXT_NODE) n.push({
			cls: t,
			text: i.nodeValue ?? ""
		});
		else if (i.nodeType === Node.ELEMENT_NODE) {
			let e = i, n = e.localName === "span" ? (e.getAttribute("class") ?? "").split(/\s+/).filter((e) => /^[\w-]+$/.test(e)) : [];
			r(e, n.length ? [...t, n.join(" ")] : t);
		}
	}, i = t.body.firstElementChild;
	return i && r(i, []), n;
}
var v = [
	"black",
	"red",
	"green",
	"yellow",
	"blue",
	"magenta",
	"cyan",
	"white"
];
function y(e) {
	let t = [], n = "", r = "", i = !1, a = !1, o = !1, s = !1, c = /\x1b\[([\d;?]*)([A-Za-z])|\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)|\x1b[@-Z\\-_]/g, l = 0, u = (e) => {
		if (!e) return;
		let c = [
			n && `ansi-fg-${n}`,
			r && `ansi-bg-${r}`,
			i && "ansi-bold",
			a && "ansi-dim",
			o && "ansi-italic",
			s && "ansi-underline"
		].filter(Boolean).join(" ");
		t.push({
			cls: c ? [c] : [],
			text: e
		});
	};
	for (let t of e.matchAll(c)) {
		if (u(e.slice(l, t.index)), l = t.index + t[0].length, t[2] !== "m") continue;
		let c = (t[1] || "0").split(";").map((e) => Number(e || 0));
		for (let e = 0; e < c.length; e++) {
			let t = c[e];
			t === 0 ? (n = r = "", i = a = o = s = !1) : t === 1 ? i = !0 : t === 2 ? a = !0 : t === 3 ? o = !0 : t === 4 ? s = !0 : t === 22 ? i = a = !1 : t === 23 ? o = !1 : t === 24 ? s = !1 : t >= 30 && t <= 37 ? n = v[t - 30] : t >= 90 && t <= 97 ? n = v[t - 90] : t === 39 ? n = "" : t >= 40 && t <= 47 ? r = v[t - 40] : t >= 100 && t <= 107 ? r = v[t - 100] : t === 49 ? r = "" : (t === 38 || t === 48) && (e += c[e + 1] === 5 ? 2 : c[e + 1] === 2 ? 4 : 0);
		}
	}
	return u(e.slice(l)), t;
}
function b(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of (e ?? "").split(/[\s,]+/)) {
		let e = /^(\d+)(?:[-–](\d+))?$/.exec(n);
		if (!e) continue;
		let r = Number(e[1]), i = Number(e[2] ?? e[1]);
		for (let e = Math.min(r, i); e <= Math.max(r, i) && t.size < 1e5; e++) t.add(e);
	}
	return t;
}
function x(e) {
	let t = [];
	for (let n of [...e].sort((e, t) => e - t)) {
		let e = t[t.length - 1];
		e && n === e[1] + 1 ? e[1] = n : t.push([n, n]);
	}
	return t;
}
var S = class extends n {
	static properties = {
		variant: {
			reflect: !0,
			useDefault: !0
		},
		wrap: {
			type: Boolean,
			reflect: !0
		},
		language: {},
		heading: {},
		level: { type: Number },
		tone: {
			reflect: !0,
			useDefault: !0
		},
		copyable: {
			type: Boolean,
			reflect: !0
		},
		live: {
			type: Boolean,
			reflect: !0
		},
		verbatim: {
			type: Boolean,
			reflect: !0
		},
		lineNumbers: {
			type: Boolean,
			attribute: "line-numbers",
			reflect: !0
		},
		startLine: {
			type: Number,
			attribute: "start-line"
		},
		highlight: {},
		ansi: {
			type: Boolean,
			reflect: !0
		},
		copyLabel: { attribute: "copy-label" },
		copiedLabel: { attribute: "copied-label" },
		failedLabel: { attribute: "failed-label" },
		html: { attribute: !1 },
		text: { state: !0 }
	};
	marked;
	lines;
	marks = /* @__PURE__ */ new Set();
	i18n = new s(this);
	clip = new c(this, void 0, (e, t) => d(this, "copyfailed", {
		error: e,
		text: t
	}, !0));
	slots = new f(this);
	observer = l(() => this.readText());
	constructor() {
		super(), this.variant = "block", this.wrap = !1, this.language = "", this.heading = "", this.tone = "neutral", this.copyable = !1, this.live = !1, this.verbatim = !1, this.lineNumbers = !1, this.startLine = 1, this.ansi = !1, this.text = "";
	}
	connectedCallback() {
		super.connectedCallback(), this.observer.observe(this, {
			childList: !0,
			characterData: !0,
			subtree: !0
		}), this.readText();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer.disconnect();
	}
	get code() {
		return this.text;
	}
	rawText() {
		let e = "";
		for (let t of this.childNodes) (t.nodeType === Node.TEXT_NODE || t instanceof Element && !t.slot) && (e += t.textContent ?? "");
		return e;
	}
	readText() {
		if (this.html !== void 0) return;
		let e = this.verbatim ? this.rawText() : h(this.rawText());
		this.marked = this.ansi ? y(e) : void 0;
		let t = this.marked ? this.marked.map((e) => e.text).join("") : e;
		t === this.text ? this.requestUpdate() : this.text = t;
	}
	atEnd = !0;
	willUpdate(e) {
		if (e.has("html") && (this.marked = this.html === void 0 ? void 0 : _(this.html), this.marked ? this.text = this.marked.map((e) => e.text).join("") : this.isConnected && this.readText()), (e.has("verbatim") || e.has("ansi")) && this.isConnected && this.html === void 0 && this.readText(), e.has("highlight") && (this.marks = b(this.highlight)), this.lines = this.lineNumbers || this.marks.size || this.ansi ? g(this.marked ?? [{
			cls: [],
			text: this.text
		}]) : void 0, !this.live || !e.has("text")) return;
		let t = this.renderRoot?.querySelector("pre");
		t && (this.atEnd = t.scrollHeight - t.scrollTop - t.clientHeight < 2);
	}
	updated(e) {
		if (!this.live || !(e.has("text") || e.has("live")) || !this.atEnd) return;
		let t = this.renderRoot.querySelector("pre");
		t && (t.scrollTop = t.scrollHeight);
	}
	async copy() {
		await this.clip.copy(this.text);
	}
	static styles = [
		p,
		m,
		r`
    :host {
      display: block; min-width: 0;
      --_bk-code-bg: var(--bk-code-bg, var(--bk-layer-sunken-bg));
      --_bk-code-fg: var(--bk-code-fg, var(--bk-text));
      --_bk-code-border: var(--bk-code-border, var(--bk-line));
      --_bk-code-muted: var(--bk-code-muted, var(--bk-text-muted));
      --_bk-code-pad-b: var(--bk-code-padding-block, var(--bk-space-3));
      --_bk-code-pad-i: var(--bk-code-padding-inline, var(--bk-space-4));
      --_bk-code-mark: var(--bk-code-highlight-bg, var(--bk-selected));
    }
    :host([variant="terminal"]) {
      --_bk-code-bg: var(--bk-code-terminal-bg, var(--bk-media-backdrop));
      --_bk-code-fg: var(--bk-code-terminal-fg, var(--bk-on-media));
      --_bk-code-border: var(--bk-code-terminal-border, var(--bk-media-line));
      --_bk-code-muted: var(--bk-code-terminal-muted, var(--bk-on-media-muted));
      --_bk-code-mark: var(--bk-code-highlight-bg, color-mix(in oklch, var(--bk-on-media) 15%, transparent));
      /* The copy button sits on the dark backdrop in both themes. */
      --bk-button-neutral-text: var(--_bk-code-fg);
      color-scheme: dark;
    }
    :host([variant="plain"]) {
      --_bk-code-bg: transparent; --_bk-code-border: transparent;
      --_bk-code-pad-i: var(--bk-code-padding-inline, 0px); --_bk-code-pad-b: var(--bk-code-padding-block, 0px);
    }
    :host([tone="danger"]) {
      --_bk-code-fg: var(--bk-code-danger-fg, var(--bk-danger-text));
      --_bk-code-border: var(--bk-code-danger-border, var(--bk-danger-solid));
    }
    :host([variant="plain"][tone="danger"]) { --_bk-code-border: transparent; }
    .base {
      position: relative; display: flex; flex-direction: column; min-width: 0;
      background: var(--_bk-code-bg); color: var(--_bk-code-fg);
      border: var(--bk-border-width) solid var(--_bk-code-border);
      border-radius: var(--bk-code-radius, var(--bk-radius-md));
      font-family: var(--bk-font-mono); font-size: var(--bk-code-font-size, var(--bk-text-sm));
    }
    /* Highlighted code (html): the class names of highlight.js, in the text colours of the tones. */
    .hljs-keyword, .hljs-selector-tag, .hljs-literal, .hljs-type { color: var(--bk-code-token-keyword, var(--bk-accent-text)); }
    .hljs-string, .hljs-regexp, .hljs-addition { color: var(--bk-code-token-string, var(--bk-success-text)); }
    .hljs-number, .hljs-symbol, .hljs-bullet, .hljs-attr, .hljs-attribute, .hljs-property { color: var(--bk-code-token-number, var(--bk-warning-text)); }
    .hljs-title, .hljs-section, .hljs-built_in, .hljs-variable, .hljs-template-variable { color: var(--bk-code-token-title, var(--bk-info-text)); }
    .hljs-name, .hljs-selector-id, .hljs-selector-class, .hljs-deletion { color: var(--bk-code-token-name, var(--bk-danger-text)); }
    .hljs-comment, .hljs-quote, .hljs-meta, .hljs-doctag { color: var(--bk-code-token-comment, var(--_bk-code-muted)); }
    .hljs-emphasis { font-style: italic; }
    .hljs-strong { font-weight: var(--bk-weight-semibold); }
    /* ANSI: the colours of a terminal in the text colours of the tones, so they keep their contrast. */
    .ansi-fg-black { color: var(--bk-code-ansi-black, var(--_bk-code-muted)); }
    .ansi-fg-red { color: var(--bk-code-ansi-red, var(--bk-danger-text)); }
    .ansi-fg-green { color: var(--bk-code-ansi-green, var(--bk-success-text)); }
    .ansi-fg-yellow { color: var(--bk-code-ansi-yellow, var(--bk-warning-text)); }
    .ansi-fg-blue { color: var(--bk-code-ansi-blue, var(--bk-info-text)); }
    .ansi-fg-magenta { color: var(--bk-code-ansi-magenta, var(--bk-accent-2-text)); }
    .ansi-fg-cyan { color: var(--bk-code-ansi-cyan, var(--bk-accent-text)); }
    .ansi-fg-white { color: var(--bk-code-ansi-white, var(--_bk-code-fg)); }
    [class*="ansi-bg-"] { background: color-mix(in oklch, var(--_bk-code-ansi-bg) var(--bk-code-ansi-bg-mix, 25%), transparent); }
    .ansi-bg-black { --_bk-code-ansi-bg: var(--bk-code-ansi-black, var(--_bk-code-muted)); }
    .ansi-bg-red { --_bk-code-ansi-bg: var(--bk-code-ansi-red, var(--bk-danger-text)); }
    .ansi-bg-green { --_bk-code-ansi-bg: var(--bk-code-ansi-green, var(--bk-success-text)); }
    .ansi-bg-yellow { --_bk-code-ansi-bg: var(--bk-code-ansi-yellow, var(--bk-warning-text)); }
    .ansi-bg-blue { --_bk-code-ansi-bg: var(--bk-code-ansi-blue, var(--bk-info-text)); }
    .ansi-bg-magenta { --_bk-code-ansi-bg: var(--bk-code-ansi-magenta, var(--bk-accent-2-text)); }
    .ansi-bg-cyan { --_bk-code-ansi-bg: var(--bk-code-ansi-cyan, var(--bk-accent-text)); }
    .ansi-bg-white { --_bk-code-ansi-bg: var(--bk-code-ansi-white, var(--_bk-code-fg)); }
    .ansi-bold { font-weight: var(--bk-weight-semibold); }
    .ansi-dim { color: var(--_bk-code-muted); }
    .ansi-italic { font-style: italic; }
    .ansi-underline { text-decoration: underline; }
    .header {
      display: flex; align-items: center; gap: var(--bk-space-2); min-width: 0;
      padding: var(--_bk-code-pad-b) var(--_bk-code-pad-i) 0;
    }
    /* With a button the row is as high as the button, which sits near the corner. */
    .header.buttons {
      padding: var(--bk-space-1) var(--bk-space-1) 0 var(--_bk-code-pad-i);
      min-block-size: calc(var(--bk-control-sm) + var(--bk-space-1));
    }
    /* A file header: a row of its own, parted from the code by a line. */
    .header.file { padding-block-end: var(--bk-space-1); border-block-end: var(--bk-border-width) solid var(--bk-code-header-border, var(--_bk-code-border)); }
    .header.file:not(.buttons) { padding-block: var(--bk-space-2); }
    .language { flex: 1; min-width: 0; color: var(--_bk-code-muted); font-size: var(--bk-text-xs); }
    .header.file .language { flex: none; }
    /* The heading is cut at its start: the file name at its end stays. */
    .heading {
      flex: 1; min-width: 0; margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; direction: rtl; text-align: end;
      font: inherit; font-size: var(--bk-text-xs); font-weight: var(--bk-weight-medium); color: var(--bk-code-heading-fg, var(--_bk-code-fg));
    }
    :host(:dir(rtl)) .heading { direction: ltr; }
    .actions { display: flex; align-items: center; gap: var(--bk-space-0); flex: none; }
    pre {
      margin: 0; padding: var(--_bk-code-pad-b) var(--_bk-code-pad-i); overflow: auto; max-block-size: var(--bk-code-max-height, none);
      font: inherit; line-height: var(--bk-code-line-height, var(--bk-line-height-body)); tab-size: 2; white-space: pre;
      border-radius: inherit;
    }
    .header:not([hidden]) + pre { padding-block-start: var(--bk-space-1); }
    .header.file:not([hidden]) + pre { padding-block-start: var(--_bk-code-pad-b); }
    :host([wrap]) pre { white-space: pre-wrap; overflow-wrap: anywhere; }
    pre:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    /* Without a header the copy button floats in the top end corner; the text keeps clear of it. */
    .float { position: absolute; inset-block-start: max(var(--bk-space-1), calc(var(--_bk-code-pad-b) + round(calc((var(--bk-code-line-height, var(--bk-line-height-body)) - var(--bk-control-sm)) / 2), 1px))); inset-inline-end: var(--bk-space-1); }
    .float ~ pre { --_bk-code-float: calc(var(--bk-control-sm) + var(--bk-space-2)); min-block-size: calc(var(--bk-control-sm) + 2 * var(--bk-space-1)); }
    /* A block that scrolls ends before the button, so a long line scrolls beside it and not under it. A block that wraps keeps the
       space as padding: the text breaks before the button. */
    :host(:not([wrap])) .float ~ pre { margin-inline-end: var(--_bk-code-float); }
    :host([wrap]) .float ~ pre { padding-inline-end: var(--_bk-code-float); }
    code { font: inherit; }
    /* Lines: each line is a block as wide as the longest line, so a mark reaches the end of a line that scrolls. The
       pre gives its inline padding to the lines, so a mark fills the block from edge to edge. */
    pre.lines { padding-inline: 0; }
    code.lines { display: grid; min-inline-size: 100%; inline-size: max-content; counter-reset: bk-code-line var(--_bk-code-first); }
    :host([wrap]) code.lines { inline-size: auto; }
    .line { display: block; min-block-size: 1lh; padding-inline: var(--_bk-code-pad-i); }
    :host([wrap]) .float ~ pre .line { padding-inline-end: var(--_bk-code-float); }
    .line.mark { background: var(--_bk-code-mark); }
    /* The numbers are generated content: no part of a selection, of the copied text or of what screen readers read. */
    code.numbered .line { counter-increment: bk-code-line; padding-inline-start: calc(var(--_bk-code-pad-i) + var(--_bk-code-digits) * 1ch + var(--bk-code-line-number-gap, var(--bk-space-3))); text-indent: 0; position: relative; }
    code.numbered .line::before {
      content: counter(bk-code-line) / ""; position: absolute; inset-inline-start: var(--_bk-code-pad-i); inline-size: calc(var(--_bk-code-digits) * 1ch);
      text-align: end; color: var(--bk-code-line-number-fg, var(--_bk-code-muted)); user-select: none; font-variant-numeric: tabular-nums;
    }
    @media (forced-colors: active) {
      .base { border-color: CanvasText; }
      .line.mark { background: Mark; color: MarkText; forced-color-adjust: none; }
    }
  `
	];
	renderCopy(t) {
		let n = this.clip.failed, r = n ? this.failedLabel || this.i18n.t("copyFailed") : this.clip.copied ? this.copiedLabel || this.i18n.t("copied") : this.copyLabel || this.i18n.t("copy");
		return e`<bk-button variant="ghost" tone=${n ? "danger" : "neutral"} class=${t} part="copy" size="sm" icon=${n ? "error" : this.clip.copied ? "check" : "copy"} label=${r}
      @click=${() => this.copy()}></bk-button>`;
	}
	renderSegment(t) {
		return t.cls.reduceRight((t, n) => e`<span class=${n}>${t}</span>`, t.text);
	}
	renderHeading() {
		let t = e`<bdi>${this.heading}</bdi>`;
		return this.level ? e`<div class="heading" part="heading" role="heading" aria-level=${this.level} title=${this.heading}>${t}</div>` : e`<span class="heading" part="heading" title=${this.heading}>${t}</span>`;
	}
	marksText() {
		if (!this.marks.size) return "";
		let e = x(this.marks).map(([e, t]) => e === t ? String(e) : this.i18n.t("codeLineRange", {
			from: e,
			to: t
		}));
		return this.i18n.t("codeMarkedLines", { lines: new Intl.ListFormat(this.i18n.locale, { type: "unit" }).format(e) });
	}
	render() {
		let n = this.language, r = this.slots.has("actions"), a = !!n || !!this.heading || r, o = this.copyable || r, s = this.startLine || 1, c = this.lines, l = c ? s + c.length - 1 : 0, u = this.marksText(), d = c ? c.map((t, n) => e`<span class="line ${this.marks.has(s + n) ? "mark" : ""}" part="line">${t.map((e) => this.renderSegment(e))}</span>`) : this.marked ? this.marked.map((e) => this.renderSegment(e)) : this.text;
		return e`<div class="base" part="base">
      <div class="header ${o ? "buttons" : ""} ${this.heading ? "file" : ""}" part="header" ?hidden=${!a}>
        ${this.heading ? this.renderHeading() : t}
        ${n || !this.heading ? e`<span class="language" part="language">${n}</span>` : t}
        <span class="actions" ?hidden=${!r}><slot name="actions"></slot></span>
        ${this.copyable && a ? this.renderCopy("") : t}
      </div>
      ${this.copyable && !a ? this.renderCopy("float") : t}
      <pre part="pre" class=${c ? "lines" : ""} translate="no" tabindex=${this.wrap && !this.live ? t : "0"}
        aria-describedby=${u ? "marks" : t}><code class="${c ? "lines" : ""} ${c && this.lineNumbers ? "numbered" : ""}"
        style=${i(c ? {
			"--_bk-code-first": String(s - 1),
			"--_bk-code-digits": String(String(Math.max(l, 1)).length)
		} : {})}>${d}</code></pre>
      <slot hidden></slot>
      <span class="sr-only" id="marks">${u}</span>
      <span class="sr-only" aria-live="polite">${this.clip.failed ? this.failedLabel || this.i18n.t("copyFailed") : this.clip.copied ? this.copiedLabel || this.i18n.t("copied") : ""}</span>
    </div>`;
	}
};
u("bk-code", S);
export { S as BkCode, y as ansiSegments, h as dedent, b as lineSet };
