import "./chunks/tokens-DG-CTQUZ.js";
import "./chunks/late-DpoFpsLI.js";
import "./chunks/shortcuts-D7-yA44n.js";
import "./chunks/if-defined-z_20pBRr.js";
import "./chunks/link-B4wBIz9J.js";
import "./chunks/loading-B37QBUkv.js";
import "./chunks/slots-CLoswN9g.js";
import "./chunks/anchor-CNX3nt2F.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/bk-icon-DBf1QKd6.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-CoBb_GtV.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-cokyRPHN.js";
import "./chunks/state-D6tbJjnn.js";
import "./chunks/arrow-right-BpHbedfW.js";
import "./chunks/chevron-down-CpVEjEyi.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { c as i, l as a, t as o } from "./chunks/i18n-C25ICsGB.js";
import { t as s } from "./chunks/clipboard-DoMv0yGb.js";
import { t as c } from "./chunks/define-CYHCtjnB.js";
import { n as l } from "./chunks/events-CslF_ewR.js";
import { C as u, t as d } from "./chunks/styles-R5Ao6OjN.js";
import "./bk-button.js";
import "./bk-disclosure.js";
import "./chunks/check-BkWcIJJJ.js";
import "./chunks/copy-CJUeLP2K.js";
import "./chunks/error-BWRRZUg8.js";
// dist/i18n/parts/load/components/bk-code-stack.js
a("en", "components/bk-code-stack", {
	copied: "Copied",
	copy: "Copy",
	stackInternalFrames: {
		one: "{count} internal frame",
		other: "{count} internal frames"
	}
}), i("components/bk-code-stack", { de: () => import("./chunks/bk-code-stack-Cj47AAim.js") });
// dist/components/bk-code-stack.js
var f = String.raw`node_modules|node:internal|\(native\)|<anonymous>|site-packages|/usr/lib/|internal/`, p = /^\s*(at\s|File\s"|#\d+\s)|^\s+\S+\.\w+:\d+/;
function m(e) {
	let t = e.replace(/\r\n?/g, "\n").replace(/\s+$/, "").split("\n"), n = [], r = [];
	for (let e of t) p.test(e) ? r.push({ text: e.trim() }) : r.length && /^\s/.test(e) ? r[r.length - 1].text += `\n${e.trim()}` : n.push(e);
	return {
		error: n.join("\n"),
		frames: r
	};
}
var h = class extends n {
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
	clip = new s(this, void 0, (e, t) => l(this, "copyfailed", {
		error: e,
		text: t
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
		u,
		r`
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
	renderFrame(t, n) {
		let r = /^(.*?)(\(?[^\s()"]+:\d+(?::\d+)?\)?)(.*)$/s.exec(t.text) ?? /^(.*?)("[^"]+", line \d+)(.*)$/s.exec(t.text), i = r ? e`<span class="fn">${r[1]}</span><span class="loc">${r[2]}</span>${r[3]}` : t.text;
		return e`<li class="frame ${n ? "internal" : ""}" part="frame">${i}</li>`;
	}
	render() {
		let n = [];
		for (let e of this.frames) {
			let t = this.isInternal(e), r = n[n.length - 1];
			r && r.internal === t ? r.frames.push(e) : n.push({
				internal: t,
				frames: [e]
			});
		}
		let r = this.copiedLabel || this.i18n.t("copied");
		return e`<div class="base" part="base">
      ${this.copyable ? e`<bk-button class="copy" part="copy" variant="ghost" size="sm" icon=${this.clip.copied ? "check" : "copy"}
        label=${this.clip.copied ? r : this.copyLabel || this.i18n.t("copy")} @click=${() => this.copy()}></bk-button>` : t}
      ${this.error ? e`<p class="error" part="error">${this.error}</p>` : t}
      ${n.length ? e`<ol part="frames">${n.map((t) => t.internal && t.frames.length > 1 ? e`<li><bk-disclosure part="internal" size="sm" label=${this.i18n.t("stackInternalFrames", { count: t.frames.length })}>
            <ol>${t.frames.map((e) => this.renderFrame(e, !0))}</ol></bk-disclosure></li>` : t.frames.map((e) => this.renderFrame(e, t.internal)))}</ol>` : t}
      <span class="sr-only" aria-live="polite">${this.clip.copied ? r : ""}</span>
    </div>`;
	}
};
c("bk-code-stack", h);
export { h as BkCodeStack, f as INTERNAL_FRAMES, m as parseStack };
