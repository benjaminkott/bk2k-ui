import "./chunks/tokens-B-dk20vn.js";
import "./chunks/late-BS7koCCb.js";
import "./chunks/shortcuts-ZyR_YE_q.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/layout-C9YVmIWa.js";
import "./chunks/loading-DJ3qrupp.js";
import "./chunks/slots-C2tjcZWf.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/anchor-Dv7Zhfv4.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-B8wE5OBX.js";
import "./bk-spinner.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BFiXnMTZ.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import "./chunks/state-C-udOcvX.js";
import "./chunks/arrow-right-D7mIa3R6.js";
import "./chunks/chevron-down-EqO1rUOU.js";
import { a as e, n, u } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DhPnT8na.js";
import { c, t as o } from "./chunks/i18n-CZhU98gG.js";
import { t as s } from "./chunks/clipboard-NelMoJ4b.js";
import { n as a } from "./chunks/events-CslF_ewR.js";
import { C as l, t as r } from "./chunks/styles-BzahBZEO.js";
import "./bk-button.js";
import "./bk-disclosure.js";
import "./chunks/check-CGQetfNS.js";
import "./chunks/copy-BSHL7J1P.js";
import "./chunks/error-CTe8j4Kh.js";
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
	let n = e.replace(/\r\n?/g, "\n").replace(/\s+$/, "").split("\n"), u = [], i = [];
	for (let e of n) f.test(e) ? i.push({ text: e.trim() }) : i.length && /^\s/.test(e) ? i[i.length - 1].text += `
${e.trim()}` : u.push(e);
	return {
		error: u.join("\n"),
		frames: i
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
	i18n = new o(this);
	clip = new s(this, void 0, (e, n) => a(this, "copyfailed", {
		error: e,
		text: n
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
		r,
		l,
		u`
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
	renderFrame(n, u) {
		let i = /^(.*?)(\(?[^\s()"]+:\d+(?::\d+)?\)?)(.*)$/s.exec(n.text) ?? /^(.*?)("[^"]+", line \d+)(.*)$/s.exec(n.text), t = i ? e`<span class="fn">${i[1]}</span><span class="loc">${i[2]}</span>${i[3]}` : n.text;
		return e`<li class="frame ${u ? "internal" : ""}" part="frame">${t}</li>`;
	}
	render() {
		let u = [];
		for (let e of this.frames) {
			let n = this.isInternal(e), i = u[u.length - 1];
			i && i.internal === n ? i.frames.push(e) : u.push({
				internal: n,
				frames: [e]
			});
		}
		let i = this.copiedLabel || this.i18n.t("copied");
		return e`<div class="base" part="base">
      ${this.copyable ? e`<bk-button class="copy" part="copy" variant="ghost" size="sm" icon=${this.clip.copied ? "check" : "copy"}
        label=${this.clip.copied ? i : this.copyLabel || this.i18n.t("copy")} @click=${() => this.copy()}></bk-button>` : n}
      ${this.error ? e`<p class="error" part="error">${this.error}</p>` : n}
      ${u.length ? e`<ol part="frames">${u.map((n) => n.internal && n.frames.length > 1 ? e`<li><bk-disclosure part="internal" size="sm" label=${this.i18n.t("stackInternalFrames", { count: n.frames.length })}>
            <ol>${n.frames.map((e) => this.renderFrame(e, !0))}</ol></bk-disclosure></li>` : n.frames.map((e) => this.renderFrame(e, n.internal)))}</ol>` : n}
      <span class="sr-only" aria-live="polite">${this.clip.copied ? i : ""}</span>
    </div>`;
	}
};
t("bk-code-stack", m);
export { m as BkCodeStack, d as INTERNAL_FRAMES, p as parseStack };
