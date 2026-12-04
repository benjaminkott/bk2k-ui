import { g as e, l as t, p as n, t as r, u as i } from "./chunks/define-ck1XlDEh.js";
import { t as a } from "./chunks/i18n-CW5us3ys.js";
import { t as o } from "./chunks/clipboard-D_VANyBj.js";
import { t as s, x as c } from "./chunks/styles-BeN4emrq.js";
import "./bk-button.js";
import "./bk-disclosure.js";
// dist/components/bk-code-stack.js
var l = String.raw`node_modules|node:internal|\(native\)|<anonymous>|site-packages|/usr/lib/|internal/`, u = /^\s*(at\s|File\s"|#\d+\s)|^\s+\S+\.\w+:\d+/;
function d(e) {
	let t = e.replace(/\r\n?/g, "\n").replace(/\s+$/, "").split("\n"), n = [], r = [];
	for (let e of t) u.test(e) ? r.push({ text: e.trim() }) : r.length && /^\s/.test(e) ? r[r.length - 1].text += `\n${e.trim()}` : n.push(e);
	return {
		error: n.join("\n"),
		frames: r
	};
}
var f = class extends t {
	static properties = {
		trace: {},
		error: {},
		frames: { attribute: !1 },
		internal: {},
		copyable: {
			type: Boolean,
			reflect: !0
		},
		copyLabel: { attribute: "copy-label" },
		copiedLabel: { attribute: "copied-label" }
	};
	i18n = new a(this);
	clip = new o(this);
	pattern = null;
	constructor() {
		super(), this.error = "", this.frames = [], this.copyable = !1;
	}
	get text() {
		return this.trace === void 0 ? [this.error, ...this.frames.map((e) => e.text.split("\n").map((e) => `    ${e}`).join("\n"))].filter(Boolean).join("\n") : this.trace;
	}
	async copy() {
		await this.clip.copy(this.text);
	}
	willUpdate(e) {
		if (e.has("trace") && this.trace !== void 0) {
			let e = d(this.trace);
			this.error = e.error, this.frames = e.frames;
		}
		if (e.has("internal") || !this.pattern) try {
			this.pattern = new RegExp(this.internal || l);
		} catch {
			this.pattern = new RegExp(l);
		}
	}
	static styles = [
		s,
		c,
		e`
    :host { display: block; min-width: 0; }
    .base {
      position: relative; display: grid; gap: var(--bk-space-1); min-width: 0;
      padding: var(--bk-code-stack-padding-block, var(--bk-code-padding-block, var(--bk-space-3))) var(--bk-code-stack-padding-inline, var(--bk-code-padding-inline, var(--bk-space-4)));
      background: var(--bk-code-stack-bg, var(--bk-code-bg, var(--bk-layer-sunken-bg))); color: var(--bk-code-stack-fg, var(--bk-code-fg, var(--bk-text)));
      border: var(--bk-border-width) solid var(--bk-code-stack-border, var(--bk-code-border, var(--bk-line)));
      border-radius: var(--bk-code-stack-radius, var(--bk-code-radius, var(--bk-radius-md)));
      font-family: var(--bk-font-mono); font-size: var(--bk-code-stack-font-size, var(--bk-code-font-size, var(--bk-text-sm))); line-height: var(--bk-line-height-body);
    }
    :host([copyable]) .base { padding-inline-end: calc(var(--bk-control-sm) + var(--bk-space-2)); }
    .copy { position: absolute; inset-block-start: max(var(--bk-space-1), calc(var(--bk-code-stack-padding-block, var(--bk-code-padding-block, var(--bk-space-3))) + round(calc((var(--bk-line-height-body) - var(--bk-control-sm)) / 2), 1px))); inset-inline-end: var(--bk-space-1); }
    .error { margin: 0; color: var(--bk-code-stack-error-fg, var(--bk-danger-text)); font-weight: var(--bk-weight-medium); white-space: pre-wrap; overflow-wrap: anywhere; }
    ol { margin: 0; padding: 0 0 0 var(--bk-code-stack-indent, var(--bk-space-4)); list-style: none; display: grid; }
    li { min-width: 0; }
    li.frame { white-space: pre-wrap; overflow-wrap: anywhere; }
    .loc { color: var(--bk-code-stack-location-fg, var(--bk-text)); font-weight: var(--bk-weight-medium); }
    .fn { color: var(--bk-text-muted); }
    .internal, .internal .fn, .internal .loc { color: var(--bk-code-stack-internal-fg, var(--bk-text-faint)); font-weight: inherit; }
    bk-disclosure { --bk-disclosure-fg: var(--bk-code-stack-internal-fg, var(--bk-text-faint)); --bk-disclosure-hover-fg: var(--bk-text-muted); font-family: var(--bk-font); }
    bk-disclosure ol { padding: 0; }
    @media (forced-colors: active) { .base { border-color: CanvasText; } }
  `
	];
	isInternal(e) {
		return e.internal ?? !!this.pattern?.test(e.text);
	}
	renderFrame(e, t) {
		let r = /^(.*?)(\(?[^\s()"]+:\d+(?::\d+)?\)?)(.*)$/s.exec(e.text) ?? /^(.*?)("[^"]+", line \d+)(.*)$/s.exec(e.text), i = r ? n`<span class="fn">${r[1]}</span><span class="loc">${r[2]}</span>${r[3]}` : e.text;
		return n`<li class="frame ${t ? "internal" : ""}" part="frame">${i}</li>`;
	}
	render() {
		let e = [];
		for (let t of this.frames) {
			let n = this.isInternal(t), r = e[e.length - 1];
			r && r.internal === n ? r.frames.push(t) : e.push({
				internal: n,
				frames: [t]
			});
		}
		let t = this.copiedLabel || this.i18n.t("copied");
		return n`<div class="base" part="base">
      ${this.copyable ? n`<bk-button class="copy" part="copy" variant="ghost" size="sm" icon=${this.clip.copied ? "check" : "copy"}
        label=${this.clip.copied ? t : this.copyLabel || this.i18n.t("copy")} @click=${() => this.copy()}></bk-button>` : i}
      ${this.error ? n`<p class="error" part="error">${this.error}</p>` : i}
      ${e.length ? n`<ol part="frames">${e.map((e) => e.internal && e.frames.length > 1 ? n`<li><bk-disclosure part="internal" size="sm" label=${this.i18n.t("stackInternalFrames", { count: e.frames.length })}>
            <ol>${e.frames.map((e) => this.renderFrame(e, !0))}</ol></bk-disclosure></li>` : e.frames.map((t) => this.renderFrame(t, e.internal)))}</ol>` : i}
      <span class="sr-only" aria-live="polite">${this.clip.copied ? t : ""}</span>
    </div>`;
	}
};
r("bk-code-stack", f);
export { f as BkCodeStack, l as INTERNAL_FRAMES, d as parseStack };
