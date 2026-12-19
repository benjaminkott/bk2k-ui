import { LitElement, css, html, nothing } from "lit";
import { LocalizeController } from "../i18n.js";
import { CopyController } from "../internal/clipboard.js";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { base, srOnly } from "../internal/styles.js";
import "./bk-button.js";
import "./bk-disclosure.js";
import "../icons/set/check.js";
import "../icons/set/copy.js";
import "../icons/set/error.js";
import "#bk/i18n/parts/en/components/bk-code-stack.js";
import "#bk/i18n/parts/de/components/bk-code-stack.js";
import "#bk/i18n/parts/load/components/bk-code-stack.js";
const INTERNAL_FRAMES = String.raw`node_modules|node:internal|\(native\)|<anonymous>|site-packages|/usr/lib/|internal/`;
const FRAME = /^\s*(at\s|File\s"|#\d+\s)|^\s+\S+\.\w+:\d+/;
function parseStack(trace) {
  const lines = trace.replace(/\r\n?/g, "\n").replace(/\s+$/, "").split("\n");
  const error = [];
  const frames = [];
  for (const line of lines) {
    if (FRAME.test(line))
      frames.push({ text: line.trim() });
    else if (frames.length && /^\s/.test(line))
      frames[frames.length - 1].text += `
${line.trim()}`;
    else
      error.push(line);
  }
  return { error: error.join("\n"), frames };
}
class BkCodeStack extends LitElement {
  static properties = {
    trace: {},
    error: {},
    frames: { attribute: false },
    internal: {},
    copyable: { type: Boolean, reflect: true },
    copyLabel: { attribute: "copy-label" },
    copiedLabel: { attribute: "copied-label" }
  };
  i18n = new LocalizeController(this);
  clip = new CopyController(this, void 0, (error, text) => emitDetail(this, "copyfailed", { error, text }, true));
  pattern = null;
  constructor() {
    super();
    this.error = "";
    this.frames = [];
    this.copyable = false;
  }
  /** The whole trace as text: `trace` without changes, otherwise the error and every frame. */
  get text() {
    if (this.trace !== void 0)
      return this.trace;
    return [this.error, ...this.frames.map((f) => f.text.split("\n").map((l) => `    ${l}`).join("\n"))].filter(Boolean).join("\n");
  }
  /** Copies the whole trace and announces it. */
  async copy() {
    await this.clip.copy(this.text);
  }
  willUpdate(changed) {
    if (changed.has("trace") && this.trace !== void 0) {
      const parsed = parseStack(this.trace);
      this.error = parsed.error;
      this.frames = parsed.frames;
    }
    if (changed.has("internal") || !this.pattern) {
      try {
        this.pattern = new RegExp(this.internal || INTERNAL_FRAMES);
      } catch {
        this.pattern = new RegExp(INTERNAL_FRAMES);
      }
    }
  }
  static styles = [base, srOnly, css`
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
  `];
  isInternal(f) {
    return f.internal ?? !!this.pattern?.test(f.text);
  }
  /** A frame: the function name, then its location in a stronger colour. */
  renderFrame(f, internal) {
    const m = /^(.*?)(\(?[^\s()"]+:\d+(?::\d+)?\)?)(.*)$/s.exec(f.text) ?? /^(.*?)("[^"]+", line \d+)(.*)$/s.exec(f.text);
    const body = m ? html`<span class="fn">${m[1]}</span><span class="loc">${m[2]}</span>${m[3]}` : f.text;
    return html`<li class="frame ${internal ? "internal" : ""}" part="frame">${body}</li>`;
  }
  render() {
    const groups = [];
    for (const f of this.frames) {
      const internal = this.isInternal(f);
      const last = groups[groups.length - 1];
      if (last && last.internal === internal)
        last.frames.push(f);
      else
        groups.push({ internal, frames: [f] });
    }
    const copied = this.copiedLabel || this.i18n.t("copied");
    return html`<div class="base" part="base">
      ${this.copyable ? html`<bk-button class="copy" part="copy" variant="ghost" size="sm" icon=${this.clip.copied ? "check" : "copy"}
        label=${this.clip.copied ? copied : this.copyLabel || this.i18n.t("copy")} @click=${() => this.copy()}></bk-button>` : nothing}
      ${this.error ? html`<p class="error" part="error">${this.error}</p>` : nothing}
      ${groups.length ? html`<ol part="frames">${groups.map((g) => g.internal && g.frames.length > 1 ? html`<li><bk-disclosure part="internal" size="sm" label=${this.i18n.t("stackInternalFrames", { count: g.frames.length })}>
            <ol>${g.frames.map((f) => this.renderFrame(f, true))}</ol></bk-disclosure></li>` : g.frames.map((f) => this.renderFrame(f, g.internal)))}</ol>` : nothing}
      <span class="sr-only" aria-live="polite">${this.clip.copied ? copied : ""}</span>
    </div>`;
  }
}
define("bk-code-stack", BkCodeStack);
export {
  BkCodeStack,
  INTERNAL_FRAMES,
  parseStack
};
//# sourceMappingURL=bk-code-stack.js.map
