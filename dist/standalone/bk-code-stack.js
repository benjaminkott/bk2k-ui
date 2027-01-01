import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/parts-QQiPdDw7.js";
import { K as e, Y as o, _ as n, c, ct as i, it as a, t, tt as s, z as r } from "./chunks/base-DaKMC_vQ.js";
import { t as l } from "./chunks/clipboard-Dodbn7FM.js";
import { _ as u } from "./chunks/state-C5jUTwtS.js";
import "./chunks/common-YuB8hGS8.js";
import "./bk-disclosure.js";
import "./chunks/icons-shared-BTLH2kHh.js";
// dist/i18n/parts/en/components/bk-code-stack.js
c("en", "components/bk-code-stack", {
	copied: "Copied",
	copy: "Copy",
	stackInternalFrames: {
		one: "{count} internal frame",
		other: "{count} internal frames"
	}
});
// dist/components/bk-code-stack.js
var d = String.raw`node_modules|node:internal|\(native\)|<anonymous>|site-packages|/usr/lib/|internal/`, f = /^\s*(at\s|File\s"|#\d+\s)|^\s+\S+\.\w+:\d+/;
function p(e) {
	let o = e.replace(/\r\n?/g, "\n").replace(/\s+$/, "").split("\n"), n = [], c = [];
	for (let e of o) f.test(e) ? c.push({ text: e.trim() }) : c.length && /^\s/.test(e) ? c[c.length - 1].text += `
${e.trim()}` : n.push(e);
	return {
		error: n.join("\n"),
		frames: c
	};
}
var m = class extends o {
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
	i18n = new t(this);
	clip = new l(this, void 0, (e, o) => u(this, "copyfailed", {
		error: e,
		text: o
	}, !0));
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
			let e = p(this.trace);
			this.error = e.error, this.frames = e.frames;
		}
		if (e.has("internal") || !this.pattern) try {
			this.pattern = new RegExp(this.internal || d);
		} catch {
			this.pattern = new RegExp(d);
		}
	}
	static styles = [
		n,
		r,
		i`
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
	renderFrame(e, o) {
		let n = /^(.*?)(\(?[^\s()"]+:\d+(?::\d+)?\)?)(.*)$/s.exec(e.text) ?? /^(.*?)("[^"]+", line \d+)(.*)$/s.exec(e.text), c = n ? a`<span class="fn">${n[1]}</span><span class="loc">${n[2]}</span>${n[3]}` : e.text;
		return a`<li class="frame ${o ? "internal" : ""}" part="frame">${c}</li>`;
	}
	render() {
		let e = [];
		for (let o of this.frames) {
			let n = this.isInternal(o), c = e[e.length - 1];
			c && c.internal === n ? c.frames.push(o) : e.push({
				internal: n,
				frames: [o]
			});
		}
		let o = this.copiedLabel || this.i18n.t("copied");
		return a`<div class="base" part="base">
      ${this.copyable ? a`<bk-button class="copy" part="copy" variant="ghost" size="sm" icon=${this.clip.copied ? "check" : "copy"}
        label=${this.clip.copied ? o : this.copyLabel || this.i18n.t("copy")} @click=${() => this.copy()}></bk-button>` : s}
      ${this.error ? a`<p class="error" part="error">${this.error}</p>` : s}
      ${e.length ? a`<ol part="frames">${e.map((e) => e.internal && e.frames.length > 1 ? a`<li><bk-disclosure part="internal" size="sm" label=${this.i18n.t("stackInternalFrames", { count: e.frames.length })}>
            <ol>${e.frames.map((e) => this.renderFrame(e, !0))}</ol></bk-disclosure></li>` : e.frames.map((o) => this.renderFrame(o, e.internal)))}</ol>` : s}
      <span class="sr-only" aria-live="polite">${this.clip.copied ? o : ""}</span>
    </div>`;
	}
};
e("bk-code-stack", m);
export { m as BkCodeStack, d as INTERNAL_FRAMES, p as parseStack };
