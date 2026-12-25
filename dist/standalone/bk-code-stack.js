import "./chunks/tokens-ddP0ebZQ.js";
import "./chunks/late-DEhj91CR.js";
import "./chunks/shortcuts-YgZS8YMW.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./chunks/slots-BVo3O-Mr.js";
import "./chunks/anchor-C2IuVVOp.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-CV9Kr1gS.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-HQYLQhYW.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import "./chunks/state-CaskPMOf.js";
import "./chunks/arrow-right-D7mIa3R6.js";
import "./chunks/chevron-down-EqO1rUOU.js";
import { a as e, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { c, l, t as o } from "./chunks/i18n-PfFKELlG.js";
import { t as s } from "./chunks/clipboard-C1puzBGv.js";
import { t as i } from "./chunks/define-WfZfIn-y.js";
import { n as a } from "./chunks/events-CslF_ewR.js";
import { C as r, t as d } from "./chunks/styles-BFPFCrrC.js";
import "./bk-button.js";
import "./bk-disclosure.js";
import "./chunks/check-CGQetfNS.js";
import "./chunks/copy-BSHL7J1P.js";
import "./chunks/error-CTe8j4Kh.js";
// dist/i18n/parts/load/components/bk-code-stack.js
l("en", "components/bk-code-stack", {
	copied: "Copied",
	copy: "Copy",
	stackInternalFrames: {
		one: "{count} internal frame",
		other: "{count} internal frames"
	}
}), c("components/bk-code-stack", { de: () => import("./chunks/bk-code-stack-DCFGo0kq.js") });
// dist/components/bk-code-stack.js
var f = String.raw`node_modules|node:internal|\(native\)|<anonymous>|site-packages|/usr/lib/|internal/`, p = /^\s*(at\s|File\s"|#\d+\s)|^\s+\S+\.\w+:\d+/;
function m(e) {
	let n = e.replace(/\r\n?/g, "\n").replace(/\s+$/, "").split("\n"), t = [], u = [];
	for (let e of n) p.test(e) ? u.push({ text: e.trim() }) : u.length && /^\s/.test(e) ? u[u.length - 1].text += `
${e.trim()}` : t.push(e);
	return {
		error: t.join("\n"),
		frames: u
	};
}
var h = class extends t {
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
			let e = m(this.trace);
			this.error = e.error, this.frames = e.frames;
		}
		if (e.has("internal") || !this.pattern) try {
			this.pattern = new RegExp(this.internal || f);
		} catch {
			this.pattern = new RegExp(f);
		}
	}
	static styles = [
		d,
		r,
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
	renderFrame(n, t) {
		let u = /^(.*?)(\(?[^\s()"]+:\d+(?::\d+)?\)?)(.*)$/s.exec(n.text) ?? /^(.*?)("[^"]+", line \d+)(.*)$/s.exec(n.text), c = u ? e`<span class="fn">${u[1]}</span><span class="loc">${u[2]}</span>${u[3]}` : n.text;
		return e`<li class="frame ${t ? "internal" : ""}" part="frame">${c}</li>`;
	}
	render() {
		let t = [];
		for (let e of this.frames) {
			let n = this.isInternal(e), u = t[t.length - 1];
			u && u.internal === n ? u.frames.push(e) : t.push({
				internal: n,
				frames: [e]
			});
		}
		let u = this.copiedLabel || this.i18n.t("copied");
		return e`<div class="base" part="base">
      ${this.copyable ? e`<bk-button class="copy" part="copy" variant="ghost" size="sm" icon=${this.clip.copied ? "check" : "copy"}
        label=${this.clip.copied ? u : this.copyLabel || this.i18n.t("copy")} @click=${() => this.copy()}></bk-button>` : n}
      ${this.error ? e`<p class="error" part="error">${this.error}</p>` : n}
      ${t.length ? e`<ol part="frames">${t.map((n) => n.internal && n.frames.length > 1 ? e`<li><bk-disclosure part="internal" size="sm" label=${this.i18n.t("stackInternalFrames", { count: n.frames.length })}>
            <ol>${n.frames.map((e) => this.renderFrame(e, !0))}</ol></bk-disclosure></li>` : n.frames.map((e) => this.renderFrame(e, n.internal)))}</ol>` : n}
      <span class="sr-only" aria-live="polite">${this.clip.copied ? u : ""}</span>
    </div>`;
	}
};
i("bk-code-stack", h);
export { h as BkCodeStack, f as INTERNAL_FRAMES, m as parseStack };
