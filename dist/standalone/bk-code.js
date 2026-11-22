import { a as e, f as t, l as n, o as r, t as i } from "./chunks/define-DuHOzgPA.js";
import { t as a } from "./chunks/i18n-1ETkcsDi.js";
import { t as o } from "./chunks/clipboard-DIUVmUts.js";
import { p as s, t as c } from "./chunks/styles-DGcyDZbc.js";
import "./bk-icon-button.js";
// dist/components/bk-code.js
function l(e) {
	let t = e.replace(/\r\n?/g, "\n").replace(/^\s*\n/, "").replace(/\s+$/, "").split("\n"), n = t.filter((e) => e.trim()).map((e) => /^[ \t]*/.exec(e)[0].length), r = n.length ? Math.min(...n) : 0;
	return t.map((e) => e.slice(r)).join("\n");
}
function u(e) {
	let t = new DOMParser().parseFromString(`<body><div>${e}</div>`, "text/html"), n = document.createDocumentFragment(), r = (e, t) => {
		for (let n of e.childNodes) if (n.nodeType === Node.TEXT_NODE) t.appendChild(document.createTextNode(n.nodeValue ?? ""));
		else if (n.nodeType === Node.ELEMENT_NODE) {
			let e = n;
			if (e.localName !== "span") {
				r(e, t);
				continue;
			}
			let i = document.createElement("span"), a = (e.getAttribute("class") ?? "").split(/\s+/).filter((e) => /^[\w-]+$/.test(e));
			a.length && (i.className = a.join(" ")), r(e, i), t.appendChild(i);
		}
	}, i = t.body.firstElementChild;
	return i && r(i, n), [...n.childNodes];
}
var d = class extends e {
	static properties = {
		variant: { reflect: !0 },
		wrap: {
			type: Boolean,
			reflect: !0
		},
		language: {},
		label: {},
		tone: { reflect: !0 },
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
		copyLabel: { attribute: "copy-label" },
		copiedLabel: { attribute: "copied-label" },
		html: { attribute: !1 },
		text: { state: !0 }
	};
	marked;
	i18n = new a(this);
	clip = new o(this);
	observer = new MutationObserver(() => this.readText());
	constructor() {
		super(), this.variant = "block", this.wrap = !1, this.language = "", this.label = "", this.tone = "neutral", this.copyable = !1, this.live = !1, this.verbatim = !1, this.text = "";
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
	readText() {
		if (this.html !== void 0) return;
		let e = this.textContent ?? "", t = this.verbatim ? e : l(e);
		t !== this.text && (this.text = t);
	}
	atEnd = !0;
	willUpdate(e) {
		if (e.has("html") && (this.marked = this.html === void 0 ? void 0 : u(this.html), this.marked ? this.text = this.marked.map((e) => e.textContent ?? "").join("") : this.isConnected && this.readText()), e.has("verbatim") && this.isConnected && this.readText(), !this.live || !e.has("text")) return;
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
		c,
		s,
		t`
    :host {
      display: block; min-width: 0;
      --_bg: var(--bk-code-bg, var(--bk-layer-sunken-bg));
      --_fg: var(--bk-code-fg, var(--bk-text));
      --_border: var(--bk-code-border, var(--bk-line));
      --_muted: var(--bk-code-muted, var(--bk-text-muted));
      --_pad-b: var(--bk-code-padding-block, var(--bk-space-3));
      --_pad-i: var(--bk-code-padding-inline, var(--bk-space-4));
    }
    :host([variant="terminal"]) {
      --_bg: var(--bk-code-terminal-bg, var(--bk-media-backdrop));
      --_fg: var(--bk-code-terminal-fg, var(--bk-on-media));
      --_border: var(--bk-code-terminal-border, var(--bk-media-line));
      --_muted: var(--bk-code-terminal-muted, var(--bk-on-media-muted));
      /* The copy button sits on the dark backdrop in both themes. */
      --bk-button-neutral-text: var(--_fg);
      color-scheme: dark;
    }
    :host([tone="danger"]) {
      --_fg: var(--bk-code-danger-fg, var(--bk-danger-text));
      --_border: var(--bk-code-danger-border, var(--bk-danger-solid));
    }
    .base {
      position: relative; display: flex; flex-direction: column; min-width: 0;
      background: var(--_bg); color: var(--_fg);
      border: var(--bk-border-width) solid var(--_border);
      border-radius: var(--bk-code-radius, var(--bk-radius-md));
      font-family: var(--bk-font-mono); font-size: var(--bk-code-font-size, var(--bk-text-sm));
    }
    /* Highlighted code (html): the class names of highlight.js, in the text colours of the tones. */
    .hljs-keyword, .hljs-selector-tag, .hljs-literal, .hljs-type { color: var(--bk-code-token-keyword, var(--bk-accent-text)); }
    .hljs-string, .hljs-regexp, .hljs-addition { color: var(--bk-code-token-string, var(--bk-success-text)); }
    .hljs-number, .hljs-symbol, .hljs-bullet, .hljs-attr, .hljs-attribute, .hljs-property { color: var(--bk-code-token-number, var(--bk-warning-text)); }
    .hljs-title, .hljs-section, .hljs-built_in, .hljs-variable, .hljs-template-variable { color: var(--bk-code-token-title, var(--bk-info-text)); }
    .hljs-name, .hljs-selector-id, .hljs-selector-class, .hljs-deletion { color: var(--bk-code-token-name, var(--bk-danger-text)); }
    .hljs-comment, .hljs-quote, .hljs-meta, .hljs-doctag { color: var(--bk-code-token-comment, var(--_muted)); }
    .hljs-emphasis { font-style: italic; }
    .hljs-strong { font-weight: var(--bk-weight-semibold); }
    .header {
      display: flex; align-items: center; gap: var(--bk-space-2);
      padding: var(--_pad-b) var(--_pad-i) 0;
    }
    /* With the copy button the row is as high as the button, which sits near the corner. */
    :host([copyable]) .header {
      padding: var(--bk-space-1) var(--bk-space-1) 0 var(--_pad-i);
      min-block-size: calc(var(--bk-control-sm) + var(--bk-space-1));
    }
    .language { flex: 1; min-width: 0; color: var(--_muted); font-size: var(--bk-text-xs); }
    pre {
      margin: 0; padding: var(--_pad-b) var(--_pad-i); overflow: auto; max-block-size: var(--bk-code-max-height, none);
      font: inherit; line-height: var(--bk-code-line-height, var(--bk-leading)); tab-size: 2; white-space: pre;
      border-radius: inherit;
    }
    .header + pre { padding-block-start: var(--bk-space-1); }
    :host([wrap]) pre { white-space: pre-wrap; overflow-wrap: anywhere; }
    pre:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    /* Without a header the copy button floats in the top end corner; the text keeps clear of it. */
    .float { position: absolute; inset-block-start: var(--bk-space-1); inset-inline-end: var(--bk-space-1); }
    .float ~ pre { padding-inline-end: calc(var(--bk-control-sm) + var(--bk-space-2)); min-block-size: calc(var(--bk-control-sm) + 2 * var(--bk-space-1)); }
    code { font: inherit; }
    @media (forced-colors: active) { .base { border-color: CanvasText; } }
  `
	];
	renderCopy(e) {
		let t = this.clip.copied ? this.copiedLabel || this.i18n.t("copied") : this.copyLabel || this.i18n.t("copy");
		return n`<bk-icon-button class=${e} part="copy" size="sm" icon=${this.clip.copied ? "check" : "copy"} label=${t}
      @click=${() => this.copy()}></bk-icon-button>`;
	}
	render() {
		let e = this.label || this.language;
		return n`<div class="base" part="base">
      ${e ? n`<div class="header" part="header">
        <span class="language" part="language">${e}</span>
        ${this.copyable ? this.renderCopy("") : r}
      </div>` : this.copyable ? this.renderCopy("float") : r}
      <pre part="pre" tabindex=${this.wrap && !this.live ? r : "0"}><code>${this.marked ?? this.text}</code></pre>
      <slot hidden></slot>
      <span class="sr-only" aria-live="polite">${this.clip.copied ? this.copiedLabel || this.i18n.t("copied") : ""}</span>
    </div>`;
	}
};
i("bk-code", d);
export { d as BkCode, l as dedent };
