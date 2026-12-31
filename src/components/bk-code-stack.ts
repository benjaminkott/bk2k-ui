import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { LocalizeController } from "../i18n.js";
import { CopyController } from "../internal/clipboard.js";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import type { CopyFailedDetail } from "../clipboard.js";
export type { CopyFailedDetail } from "../clipboard.js";
import { base, srOnly } from "../internal/styles.js";
import "./bk-button.js";
import "./bk-disclosure.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/check.js";
import "../icons/set/copy.js";
import "../icons/set/error.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-code-stack.js";
import "#bk/i18n/parts/de/components/bk-code-stack.js";
import "#bk/i18n/parts/load/components/bk-code-stack.js";
// end of texts

/** One frame of a stack trace. */
export interface StackFrame {
  /** The line of the frame as it is in the trace ("at save (src/app.ts:12:5)"). */
  text: string;
  /** A frame of a library or the runtime, not of the own code of the app. Default: `internal` decides. */
  internal?: boolean;
}

export interface ParsedStack {
  /** The lines before the first frame: the error and its message. */
  error: string;
  frames: StackFrame[];
}

/** The default pattern of frames that are not the own code of the app: dependencies and the runtime. */
export const INTERNAL_FRAMES = String.raw`node_modules|node:internal|\(native\)|<anonymous>|site-packages|/usr/lib/|internal/`;

/** A frame line: "at …" (JavaScript, Java, C#), "File "…", line n" (Python), "#0 …" (PHP) or "file.ext:12" (Go, Rust). */
const FRAME = /^\s*(at\s|File\s"|#\d+\s)|^\s+\S+\.\w+:\d+/;

/**
 * Splits a stack trace into the error lines and the frames. An indented line under a frame that is not a frame (the Python
 * code line) belongs to that frame. A line that is not indented is part of the error.
 */
export function parseStack(trace: string): ParsedStack {
  const lines = trace.replace(/\r\n?/g, "\n").replace(/\s+$/, "").split("\n");
  const error: string[] = [];
  const frames: StackFrame[] = [];
  for (const line of lines) {
    if (FRAME.test(line)) frames.push({ text: line.trim() });
    else if (frames.length && /^\s/.test(line)) frames[frames.length - 1].text += `\n${line.trim()}`;
    // Lines out of the frames are the error: before them (JavaScript) or after them (Python).
    else error.push(line);
  }
  return { error: error.join("\n"), frames };
}

/**
 * A stack trace: the error, the frames of the own code of the app, and the frames of libraries and the
 * runtime. The frames of libraries and the runtime are folded, so the important line is in view.
 *
 * ```html
 * <bk-message-tool name="run_tests" state="error">
 *   <bk-code-stack slot="output" copyable .trace=${error.stack}></bk-code-stack>
 * </bk-message-tool>
 * ```
 *
 * - `trace` is the trace as text (`error.stack`, the output of a test run). The lines before the
 *   first frame are the error. They use the danger text colour. Or set `error` and `frames`
 *   (`{ text, internal? }`) yourself.
 * - `internal` is a regular expression for frames that are not the own code of the app (default:
 *   `node_modules`, `node:internal`, …). A run of such frames folds into one line "6 internal
 *   frames" (i18n `stackInternalFrames`). The line opens on Enter, Space or a click (a disclosure).
 * - The location of a frame (`file:line:column`) has a different colour from the function name.
 * - `copyable` adds a button that copies the whole trace and announces "Copied", as in `bk-code`.
 *
 * The frames are a list. It is content in a code box like `bk-code`, on the sunken layer.
 *
 * @csspart base - The box.
 * @csspart error - The error lines.
 * @csspart frames - The list of frames.
 * @csspart frame - One frame.
 * @csspart internal - The disclosure of a run of internal frames.
 * @csspart copy - The copy button.
 * @cssprop --bk-code-stack-bg - Background (default --bk-code-bg, else --bk-layer-sunken-bg).
 * @cssprop --bk-code-stack-fg - Text colour of the frames (default --bk-code-fg, else --bk-text).
 * @cssprop --bk-code-stack-border - Border colour (default --bk-code-border, else --bk-line).
 * @cssprop --bk-code-stack-radius - Corner radius (default --bk-code-radius, else --bk-radius-md).
 * @cssprop --bk-code-stack-padding-block - Space above and below (default --bk-code-padding-block, else --bk-space-3).
 * @cssprop --bk-code-stack-padding-inline - Space before and after (default --bk-code-padding-inline, else --bk-space-4).
 * @cssprop --bk-code-stack-font-size - Text size (default --bk-code-font-size, else --bk-text-sm).
 * @cssprop --bk-code-stack-error-fg - Colour of the error lines (default --bk-danger-text).
 * @cssprop --bk-code-stack-internal-fg - Colour of internal frames (default --bk-text-faint).
 * @cssprop --bk-code-stack-location-fg - Colour of the location of an own frame (default --bk-text).
 * @cssprop --bk-code-stack-indent - Indentation of the frames under the error (default --bk-space-4).
 *
 * @tag bk-code-stack
 * @fires {CustomEvent<CopyFailedDetail>} copyfailed - The copy failed. The event bubbles, is composed and is cancelable. Unless a listener cancels it, a dialog shows the trace for a copy by hand (`copyByHand()`). `detail.error` is the reason, `detail.text` the trace.
 * @a11y After a copy, a polite live region announces "Copied".
 */
export class BkCodeStack extends BkElement {
  static properties = {
    trace: {},
    error: {},
    frames: { attribute: false },
    internal: {},
    copyable: { type: Boolean, reflect: true },
    copyLabel: { attribute: "copy-label" },
    copiedLabel: { attribute: "copied-label" },
  };

  /** The stack trace as text. Sets `error` and `frames`. */
  declare trace: string | undefined;
  /** The error lines before the frames. */
  declare error: string;
  /** The frames, in order. */
  declare frames: StackFrame[];
  /** Regular expression (source text) for frames of libraries and the runtime (default: `INTERNAL_FRAMES`). */
  declare internal: string | undefined;
  /** Shows a button that copies the whole trace. */
  declare copyable: boolean;
  /** Name of the copy button (default: i18n `copy`). */
  declare copyLabel: string | undefined;
  /** Text of the button and the announcement after a copy (default: i18n `copied`). */
  declare copiedLabel: string | undefined;

  private i18n = new LocalizeController(this);
  private clip = new CopyController(this, undefined, (error, text) => emitDetail<CopyFailedDetail>(this, "copyfailed", { error, text }, true));
  private pattern: RegExp | null = null;

  constructor() {
    super();
    this.error = "";
    this.frames = [];
    this.copyable = false;
  }

  /** The whole trace as text: `trace` without changes, otherwise the error and every frame. */
  get text() {
    if (this.trace !== undefined) return this.trace;
    return [this.error, ...this.frames.map((f) => f.text.split("\n").map((l) => `    ${l}`).join("\n"))].filter(Boolean).join("\n");
  }

  /** Copies the whole trace and announces it. */
  async copy() {
    await this.clip.copy(this.text);
  }

  protected willUpdate(changed: PropertyValues<this>) {
    if (changed.has("trace") && this.trace !== undefined) {
      const parsed = parseStack(this.trace);
      this.error = parsed.error;
      this.frames = parsed.frames;
    }
    if (changed.has("internal") || !this.pattern) {
      try { this.pattern = new RegExp(this.internal || INTERNAL_FRAMES); } catch { this.pattern = new RegExp(INTERNAL_FRAMES); }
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

  private isInternal(f: StackFrame) {
    return f.internal ?? !!this.pattern?.test(f.text);
  }

  /** A frame: the function name, then its location in a stronger colour. */
  private renderFrame(f: StackFrame, internal: boolean) {
    // "at fn (file:12:5)", "file.go:12", or Python's "File "app.py", line 12, in fn".
    const m = /^(.*?)(\(?[^\s()"]+:\d+(?::\d+)?\)?)(.*)$/s.exec(f.text) ?? /^(.*?)("[^"]+", line \d+)(.*)$/s.exec(f.text);
    const body = m ? html`<span class="fn">${m[1]}</span><span class="loc">${m[2]}</span>${m[3]}` : f.text;
    return html`<li class="frame ${internal ? "internal" : ""}" part="frame">${body}</li>`;
  }

  render() {
    // Runs of internal frames fold into one disclosure; a single internal frame stays a line.
    const groups: { internal: boolean; frames: StackFrame[] }[] = [];
    for (const f of this.frames) {
      const internal = this.isInternal(f);
      const last = groups[groups.length - 1];
      if (last && last.internal === internal) last.frames.push(f);
      else groups.push({ internal, frames: [f] });
    }
    const copied = this.copiedLabel || this.i18n.t("copied");
    return html`<div class="base" part="base">
      ${this.copyable ? html`<bk-button class="copy" part="copy" variant="ghost" size="sm" icon=${this.clip.copied ? "check" : "copy"}
        label=${this.clip.copied ? copied : this.copyLabel || this.i18n.t("copy")} @click=${() => this.copy()}></bk-button>` : nothing}
      ${this.error ? html`<p class="error" part="error">${this.error}</p>` : nothing}
      ${groups.length ? html`<ol part="frames">${groups.map((g) => g.internal && g.frames.length > 1
        ? html`<li><bk-disclosure part="internal" size="sm" label=${this.i18n.t("stackInternalFrames", { count: g.frames.length })}>
            <ol>${g.frames.map((f) => this.renderFrame(f, true))}</ol></bk-disclosure></li>`
        : g.frames.map((f) => this.renderFrame(f, g.internal)))}</ol>` : nothing}
      <span class="sr-only" aria-live="polite">${this.clip.copied ? copied : ""}</span>
    </div>`;
  }
}

define("bk-code-stack", BkCodeStack);

declare global {
  interface HTMLElementTagNameMap { "bk-code-stack": BkCodeStack; }
}
