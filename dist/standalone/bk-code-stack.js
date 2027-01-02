import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/parts-wdcVs4U-.js";
import { B as e, X as i, _ as n, at as r, c, lt as a, nt as o, q as s, t } from "./chunks/base-BHYrK8c5.js";
import { t as l } from "./chunks/clipboard-CZ3R4Kgl.js";
import { _ as u } from "./chunks/state-C5jUTwtS.js";
import "./chunks/common-DByvcmBg.js";
import "./bk-disclosure.js";
import "./chunks/icons-shared-D12Y9uf9.js";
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
	let i = e.replace(/\r\n?/g, "\n").replace(/\s+$/, "").split("\n"), n = [], r = [];
	for (let e of i) f.test(e) ? r.push({ text: e.trim() }) : r.length && /^\s/.test(e) ? r[r.length - 1].text += `
${e.trim()}` : n.push(e);
	return {
		error: n.join("\n"),
		frames: r
	};
}
var m = class extends i {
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
	clip = new l(this, void 0, (e, i) => u(this, "copyfailed", {
		error: e,
		text: i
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
		e,
		a`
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
	renderFrame(e, i) {
		let n = /^(.*?)(\(?[^\s()"]+:\d+(?::\d+)?\)?)(.*)$/s.exec(e.text) ?? /^(.*?)("[^"]+", line \d+)(.*)$/s.exec(e.text), c = n ? r`<span class="fn">${n[1]}</span><span class="loc">${n[2]}</span>${n[3]}` : e.text;
		return r`<li class="frame ${i ? "internal" : ""}" part="frame">${c}</li>`;
	}
	render() {
		let e = [];
		for (let i of this.frames) {
			let n = this.isInternal(i), r = e[e.length - 1];
			r && r.internal === n ? r.frames.push(i) : e.push({
				internal: n,
				frames: [i]
			});
		}
		let i = this.copiedLabel || this.i18n.t("copied");
		return r`<div class="base" part="base">
      ${this.copyable ? r`<bk-button class="copy" part="copy" variant="ghost" size="sm" icon=${this.clip.copied ? "check" : "copy"}
        label=${this.clip.copied ? i : this.copyLabel || this.i18n.t("copy")} @click=${() => this.copy()}></bk-button>` : o}
      ${this.error ? r`<p class="error" part="error">${this.error}</p>` : o}
      ${e.length ? r`<ol part="frames">${e.map((e) => e.internal && e.frames.length > 1 ? r`<li><bk-disclosure part="internal" size="sm" label=${this.i18n.t("stackInternalFrames", { count: e.frames.length })}>
            <ol>${e.frames.map((e) => this.renderFrame(e, !0))}</ol></bk-disclosure></li>` : e.frames.map((i) => this.renderFrame(i, e.internal)))}</ol>` : o}
      <span class="sr-only" aria-live="polite">${this.clip.copied ? i : ""}</span>
    </div>`;
	}
};
s("bk-code-stack", m);
export { m as BkCodeStack, d as INTERNAL_FRAMES, p as parseStack };
