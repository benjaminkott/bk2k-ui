import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { LayoutController } from "../internal/layout.js";
import { styleMap } from "../internal/style-map.js";
import { LocalizeController } from "../i18n.js";
import { CopyController } from "../internal/clipboard.js";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { SlotController } from "../internal/slots.js";
import { base, srOnly } from "../internal/styles.js";
import type { CopyFailedDetail } from "../clipboard.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-code.js";
import "#bk/i18n/parts/de/components/bk-code.js";
import "#bk/i18n/parts/load/components/bk-code.js";
// end of texts
export type { CopyFailedDetail } from "../clipboard.js";
import "./bk-button.js";
import { mutationObserver } from "../internal/server.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/check.js";
import "../icons/set/copy.js";
import "../icons/set/error.js";
// end of icons

/** Removes blank lines at the start and end, and the indentation that all lines share. */
export function dedent(text: string) {
  const lines = text.replace(/\r\n?/g, "\n").replace(/^\s*\n/, "").replace(/\s+$/, "").split("\n");
  const indents = lines.filter((l) => l.trim()).map((l) => /^[ \t]*/.exec(l)![0].length);
  const cut = indents.length ? Math.min(...indents) : 0;
  return lines.map((l) => l.slice(cut)).join("\n");
}

/** A piece of a line: its text and the class names around it, outermost first. */
export interface CodeSegment {
  cls: string[];
  text: string;
}

/** Splits segments at line breaks: one array of segments for each line. */
function toLines(segments: CodeSegment[]): CodeSegment[][] {
  const lines: CodeSegment[][] = [[]];
  for (const seg of segments) {
    seg.text.split("\n").forEach((part, i) => {
      if (i) lines.push([]);
      if (part) lines[lines.length - 1].push({ cls: seg.cls, text: part });
    });
  }
  return lines;
}

/**
 * The segments of highlighted code: the text and the class names of the `<span class>` elements of `html`, and nothing
 * else. The component parses the markup in a separate document. Nothing in it runs or loads.
 */
function highlighted(html: string): CodeSegment[] {
  const parsed = new DOMParser().parseFromString(`<body><div>${html}</div>`, "text/html");
  const out: CodeSegment[] = [];
  const walk = (from: Node, cls: string[]) => {
    for (const node of from.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) out.push({ cls, text: node.nodeValue ?? "" });
      else if (node.nodeType === Node.ELEMENT_NODE) {
        const el = node as Element;
        const names = el.localName === "span" ? (el.getAttribute("class") ?? "").split(/\s+/).filter((name) => /^[\w-]+$/.test(name)) : [];
        walk(el, names.length ? [...cls, names.join(" ")] : cls);
      }
    }
  };
  const root = parsed.body.firstElementChild;
  if (root) walk(root, []);
  return out;
}

const ANSI_COLOURS = ["black", "red", "green", "yellow", "blue", "magenta", "cyan", "white"];

/**
 * The segments of terminal output with ANSI escape codes: SGR codes (colours, bold, dim, italic, underline) become
 * class names, and the component removes every other escape sequence. `text` of the segments is the plain output.
 */
export function ansiSegments(raw: string): CodeSegment[] {
  const out: CodeSegment[] = [];
  let fg = "", bg = "", bold = false, dim = false, italic = false, underline = false;
  const re = /\x1b\[([\d;?]*)([A-Za-z])|\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)|\x1b[@-Z\\-_]/g;
  let last = 0;
  const push = (text: string) => {
    if (!text) return;
    const cls = [fg && `ansi-fg-${fg}`, bg && `ansi-bg-${bg}`, bold && "ansi-bold", dim && "ansi-dim", italic && "ansi-italic", underline && "ansi-underline"].filter(Boolean).join(" ");
    out.push({ cls: cls ? [cls] : [], text });
  };
  for (const m of raw.matchAll(re)) {
    push(raw.slice(last, m.index));
    last = m.index! + m[0].length;
    if (m[2] !== "m") continue;
    const codes = (m[1] || "0").split(";").map((c) => Number(c || 0));
    for (let i = 0; i < codes.length; i++) {
      const c = codes[i];
      if (c === 0) { fg = bg = ""; bold = dim = italic = underline = false; }
      else if (c === 1) bold = true;
      else if (c === 2) dim = true;
      else if (c === 3) italic = true;
      else if (c === 4) underline = true;
      else if (c === 22) bold = dim = false;
      else if (c === 23) italic = false;
      else if (c === 24) underline = false;
      else if (c >= 30 && c <= 37) fg = ANSI_COLOURS[c - 30];
      else if (c >= 90 && c <= 97) fg = ANSI_COLOURS[c - 90];
      else if (c === 39) fg = "";
      else if (c >= 40 && c <= 47) bg = ANSI_COLOURS[c - 40];
      else if (c >= 100 && c <= 107) bg = ANSI_COLOURS[c - 100];
      else if (c === 49) bg = "";
      // 256 colours and true colour have no tone: skip their parameters.
      else if (c === 38 || c === 48) i += codes[i + 1] === 5 ? 2 : codes[i + 1] === 2 ? 4 : 0;
    }
  }
  push(raw.slice(last));
  return out;
}

/** The line numbers of a list such as "3, 12-14": a set of numbers. */
export function lineSet(spec: string | undefined): Set<number> {
  const set = new Set<number>();
  for (const part of (spec ?? "").split(/[\s,]+/)) {
    const m = /^(\d+)(?:[-–](\d+))?$/.exec(part);
    if (!m) continue;
    const a = Number(m[1]), b = Number(m[2] ?? m[1]);
    for (let n = Math.min(a, b); n <= Math.max(a, b) && set.size < 100000; n++) set.add(n);
  }
  return set;
}

/** Ranges of sorted numbers, for a text: [[12, 14], [20, 20]]. */
function ranges(set: Set<number>): [number, number][] {
  const out: [number, number][] = [];
  for (const n of [...set].sort((a, b) => a - b)) {
    const prev = out[out.length - 1];
    if (prev && n === prev[1] + 1) prev[1] = n;
    else out.push([n, n]);
  }
  return out;
}

/**
 * A block of code or terminal output, in the monospace font.
 *
 * The text is the content of the element. The component removes the blank lines at the start and end and the shared
 * indentation, so the code can have the indentation of the markup around it. `verbatim` shows
 * the text without changes, for output of a program (a command result, a file) where the indentation
 * and blank lines are part of the output.
 *
 * ```html
 * <bk-code language="bash" copyable>npm install lit</bk-code>
 * <bk-code variant="terminal">$ make check
 * ✓ 412 tests passed</bk-code>
 * <bk-code language="ts" heading="src/app/main.ts" line-numbers start-line="11" highlight="12-13" copyable>…</bk-code>
 * ```
 *
 * `variant="block"` (default) is on the sunken layer like a field. `variant="terminal"` is dark
 * in both themes, like a real terminal. `variant="plain"` has no background, no border and no inline padding. Use it for the
 * output of a task in a list (`bk-tasks-item`). `language` only shows a label. The library has no
 * highlighter. An app that has one sets `html` to its result (see below). Long lines scroll sideways. Then the block is
 * focusable with Tab, so the user can scroll it by keyboard. `wrap` breaks long lines instead. `tone="danger"` marks output that failed (an error, a
 * failed command) with the danger border and text. `copyable` adds a button that copies the text and
 * announces "Copied" to screen readers.
 *
 * - **Header**: `heading` is the only caption: the name of a file, or "Input" and "Result". Long headings wrap to show their full text.
 *   `level` makes it a real heading. The language shows after it. The `actions` slot
 *   places buttons in the header, before the copy button (open the file, apply the change).
 * - **Lines**: `line-numbers` numbers the lines, from `start-line` (default 1). The numbers are
 *   not part of the text: a selection and the copy button use the code only. `highlight` marks
 *   lines ("12-13, 20", numbers as shown). Marked lines use the selected tint, and screen readers announce
 *   "Marked lines: 12 to 13, 20" as the description of the block.
 * - **ANSI**: `ansi` reads terminal output with escape codes (`\x1b[32m`). Colours, bold, dim,
 *   italic and underline use the text colours of the tones (`--bk-code-ansi-*`), so they have
 *   the same contrast in both themes. The component removes every other escape sequence. The copy button and
 *   `code` return the plain text.
 *
 * `live` is for output that grows (a log, a running command). With a `--bk-code-max-height` the block
 * keeps its end in view when new text arrives. A reader who scrolls up stops this. When the reader scrolls back to the end, the block follows
 * the end again. The block is focusable with Tab, also with `wrap`, so the user can scroll it by keyboard. It announces nothing.
 *
 * Highlighting: set the `html` property to the markup that a highlighter returns for the code, with the
 * class names of highlight.js (`hljs-keyword`, `hljs-string`, …). It replaces the text
 * content. The component keeps only `<span class>` and text, so the markup cannot add anything else to
 * the page. The colours are tokens (`--bk-code-token-*`) that follow the theme. The copy button
 * copies the plain text.
 *
 * ```ts
 * import hljs from "highlight.js/lib/common";
 * html`<bk-code language="ts" copyable .html=${hljs.highlight(source, { language: "ts" }).value}></bk-code>`;
 * ```
 *
 * @slot - The code, as text.
 * @slot actions - Buttons in the header, before the copy button.
 * @csspart base - The block.
 * @csspart header - The row with the heading, the language and the actions (only when one of them is present).
 * @csspart heading - The `heading` (the file name or caption).
 * @csspart language - The language label.
 * @csspart copy - The copy button.
 * @csspart pre - The `<pre>` that scrolls.
 * @csspart line - One line, with `line-numbers`, `highlight` or `ansi`.
 * @cssprop --bk-code-token-keyword - Keywords, types and literals of highlighted code (default --bk-accent-text).
 * @cssprop --bk-code-token-string - Strings and added lines (default --bk-success-text).
 * @cssprop --bk-code-token-number - Numbers, symbols and attributes (default --bk-warning-text).
 * @cssprop --bk-code-token-title - Names of functions, classes and sections, built-ins (default --bk-info-text).
 * @cssprop --bk-code-token-name - Tag names, selectors and removed lines (default --bk-danger-text).
 * @cssprop --bk-code-token-comment - Comments and meta lines (default the muted colour of the block).
 * @cssprop --bk-code-ansi-red - ANSI red (default --bk-danger-text).
 * @cssprop --bk-code-ansi-green - ANSI green (default --bk-success-text).
 * @cssprop --bk-code-ansi-yellow - ANSI yellow (default --bk-warning-text).
 * @cssprop --bk-code-ansi-blue - ANSI blue (default --bk-info-text).
 * @cssprop --bk-code-ansi-magenta - ANSI magenta (default --bk-accent-2-text).
 * @cssprop --bk-code-ansi-cyan - ANSI cyan (default --bk-accent-text).
 * @cssprop --bk-code-ansi-black - ANSI black and bright black, grey (default the muted colour of the block).
 * @cssprop --bk-code-ansi-white - ANSI white (default the text colour of the block).
 * @cssprop --bk-code-ansi-bg-mix - How much an ANSI background colour tints the text background (default 25%).
 * @cssprop --bk-code-bg - Background of `block` (default --bk-layer-sunken-bg).
 * @cssprop --bk-code-fg - Text colour of `block` (default --bk-text).
 * @cssprop --bk-code-border - Border colour of `block` (default --bk-line).
 * @cssprop --bk-code-terminal-bg - Background of `terminal` (default --bk-media-backdrop).
 * @cssprop --bk-code-terminal-fg - Text colour of `terminal` (default --bk-on-media).
 * @cssprop --bk-code-terminal-border - Border colour of `terminal` (default --bk-media-line: none on a light page, a line on a dark page).
 * @cssprop --bk-code-terminal-muted - Language label colour of `terminal` (default --bk-on-media-muted).
 * @cssprop --bk-code-radius - Corner radius (default --bk-radius-md).
 * @cssprop --bk-code-padding-block - Space above and below the code (default --bk-space-3).
 * @cssprop --bk-code-padding-inline - Space before and after the code (default --bk-space-4).
 * @cssprop --bk-code-font-size - Text size (default --bk-text-sm).
 * @cssprop --bk-code-line-height - Line height, a length (default --bk-line-height-body). The copy button is centred on the first line with this value.
 * @cssprop --bk-code-max-height - Maximum height of the block before it scrolls (default none).
 * @cssprop --bk-code-danger-fg - Text colour of `tone="danger"` (default --bk-danger-text).
 * @cssprop --bk-code-danger-border - Border colour of `tone="danger"` (default --bk-danger-solid).
 * @cssprop --bk-code-muted - Language label colour of `block` (default --bk-text-muted).
 * @cssprop --bk-code-heading-fg - Colour of the heading (default the text colour of the block).
 * @cssprop --bk-code-header-border - Line under the header when it has a heading (default the border colour of the block).
 * @cssprop --bk-code-line-number-fg - Colour of the line numbers (default the muted colour of the block).
 * @cssprop --bk-code-line-number-gap - Space between the line numbers and the code (default --bk-space-3).
 * @cssprop --bk-code-highlight-bg - Background of a marked line (default --bk-selected; `terminal`: --bk-on-media at 15 %).
 *
 * @fires {CustomEvent<CopyFailedDetail>} copyfailed - The copy failed. The event bubbles, is composed and is cancelable. Unless a listener cancels it, a dialog shows the code for a copy by hand (`copyByHand()`). `detail.error` is the reason, `detail.text` the code.
 * @tag bk-code
 * @a11y A code block that can scroll is focusable with Tab, so the keyboard can scroll it. The copy button has a name. After a copy, a polite live region announces "Copied". After a failed copy, a dialog shows the code for a copy by hand. When a listener cancels `copyfailed`, the region announces "Cannot copy." (the button shows an error mark). `heading` is a heading of `level`.
 */
export class BkCode extends LitElement {
  static properties = {
    variant: { reflect: true, useDefault: true },
    wrap: { type: Boolean, reflect: true },
    language: {},
    heading: {},
    level: { type: Number },
    tone: { reflect: true, useDefault: true },
    copyable: { type: Boolean, reflect: true },
    live: { type: Boolean, reflect: true },
    verbatim: { type: Boolean, reflect: true },
    lineNumbers: { type: Boolean, attribute: "line-numbers", reflect: true },
    startLine: { type: Number, attribute: "start-line" },
    highlight: {},
    ansi: { type: Boolean, reflect: true },
    copyLabel: { attribute: "copy-label" },
    copiedLabel: { attribute: "copied-label" },
    failedLabel: { attribute: "failed-label" },
    html: { attribute: false },
    text: { state: true },
  };

  /** `block` (default): on the sunken layer. `terminal`: dark in both themes. `plain`: no background, no border. */
  declare variant: "block" | "terminal" | "plain";
  /** Breaks long lines instead of scrolling sideways. */
  declare wrap: boolean;
  /** Name of the language, shown as a label above the code (no highlighting). */
  declare language: string;
  /** Caption in the header: the name of a file, or "Input" and "Result". Cut at its start so the end stays. */
  declare heading: string;
  /** Makes `heading` a real heading of this level (1–6). Unset (default): plain text. */
  declare level: number | undefined;
  /** `danger`: output that failed. */
  declare tone: "neutral" | "danger";
  /** Shows a button that copies the code. */
  declare copyable: boolean;
  /** Growing output: keeps the end in view when new text arrives, unless the reader scrolled up. */
  declare live: boolean;
  /** Shows the text without changes: no trimming of blank lines, no removal of shared indentation. */
  declare verbatim: boolean;
  /** Numbers the lines. The numbers are not part of the selection or of the copied text. */
  declare lineNumbers: boolean;
  /** Number of the first line (default 1). */
  declare startLine: number;
  /** Lines to mark, as shown numbers: "12-13, 20". */
  declare highlight: string | undefined;
  /** Reads ANSI escape codes of terminal output: colours and styles use the tones, and the component removes other codes. */
  declare ansi: boolean;
  /** Name of the copy button (default: i18n `copy`). */
  declare copyLabel: string | undefined;
  /** Text of the button and the announcement after a copy (default: i18n `copied`). */
  declare copiedLabel: string | undefined;
  /** Text of the button and the announcement after a failed copy (default: i18n `copyFailed`). */
  declare failedLabel: string | undefined;
  /**
   * Highlighted code: the markup of a highlighter with the class names of highlight.js. It replaces the text
   * content. The component keeps only `<span class>` and text.
   */
  declare html: string | undefined;
  private declare text: string;
  /** The segments of `html` or of the ANSI text, built once for each value. */
  private marked: CodeSegment[] | undefined;
  /** The lines of the code, when the block shows lines (line numbers, marks, ANSI). */
  private lines: CodeSegment[][] | undefined;
  private marks = new Set<number>();

  private i18n = new LocalizeController(this);
  private clip = new CopyController(this, undefined, (error, text) => emitDetail<CopyFailedDetail>(this, "copyfailed", { error, text }, true));
  private slots = new SlotController(this);
  private observer = mutationObserver(() => this.readText());

  constructor() {
    super();
    this.variant = "block";
    this.wrap = false;
    this.language = "";
    this.heading = "";
    this.tone = "neutral";
    this.copyable = false;
    this.live = false;
    this.verbatim = false;
    this.lineNumbers = false;
    this.startLine = 1;
    this.ansi = false;
    this.text = "";
  }

  connectedCallback() {
    super.connectedCallback();
    this.observer.observe(this, { childList: true, characterData: true, subtree: true });
    this.readText();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
  }

  /** The code as shown: the text content without the outer blank lines and shared indentation (unchanged with `verbatim`), without ANSI codes. */
  get code() {
    return this.text;
  }

  /** The text of the content, without the elements of named slots (actions). */
  private rawText() {
    let raw = "";
    for (const n of this.childNodes) {
      if (n.nodeType === Node.TEXT_NODE || (n instanceof Element && !n.slot)) raw += n.textContent ?? "";
    }
    return raw;
  }

  private readText() {
    if (this.html !== undefined) return;
    const raw = this.verbatim ? this.rawText() : dedent(this.rawText());
    this.marked = this.ansi ? ansiSegments(raw) : undefined;
    const text = this.marked ? this.marked.map((s) => s.text).join("") : raw;
    if (text !== this.text) this.text = text;
    else this.requestUpdate();
  }

  /** Whether the reader is at the end of a live block (read before new text renders). */
  private atEnd = true;
  private ending = false;

  protected willUpdate(changed: PropertyValues<this>) {
    if (changed.has("html")) {
      this.marked = this.html === undefined ? undefined : highlighted(this.html);
      if (this.marked) this.text = this.marked.map((n) => n.text).join("");
      else if (this.isConnected) this.readText();
    }
    if ((changed.has("verbatim") || changed.has("ansi")) && this.isConnected && this.html === undefined) this.readText();
    if (changed.has("highlight")) this.marks = lineSet(this.highlight);
    this.lines = this.lineNumbers || this.marks.size || this.ansi ? toLines(this.marked ?? [{ cls: [], text: this.text }]) : undefined;
    if (!this.live || !changed.has("text" as keyof BkCode)) return;
    const pre = this.renderRoot?.querySelector("pre");
    // A scroll to the end that waits for the frame counts as the end.
    if (pre && !this.ending) this.atEnd = pre.scrollHeight - pre.scrollTop - pre.clientHeight < 2;
  }

  private toEnd = new LayoutController(this, () => {
    const pre = this.renderRoot.querySelector("pre"), end = pre?.scrollHeight ?? 0;
    return () => {
      this.ending = false;
      if (pre) pre.scrollTop = end;
    };
  });

  protected updated(changed: PropertyValues<this>) {
    if (!this.live || !(changed.has("text" as keyof BkCode) || changed.has("live")) || !this.atEnd) return;
    this.ending = true;
    this.toEnd.request();
  }

  /** Copies the code to the clipboard and announces it. A failed copy fires `copyfailed`, then opens the copy by hand (see `copyfailed`). */
  async copy() {
    await this.clip.copy(this.text);
  }

  static styles = [base, srOnly, css`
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
    .heading {
      flex: 1; min-width: 0; margin: 0; overflow-wrap: anywhere;
      font: inherit; font-size: var(--bk-text-xs); font-weight: var(--bk-weight-medium); color: var(--bk-code-heading-fg, var(--_bk-code-fg));
    }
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
  `];

  private renderCopy(cls: string) {
    const failed = this.clip.failed;
    const label = failed ? this.failedLabel || this.i18n.t("copyFailed") : this.clip.copied ? this.copiedLabel || this.i18n.t("copied") : this.copyLabel || this.i18n.t("copy");
    return html`<bk-button variant="ghost" tone=${failed ? "danger" : "neutral"} class=${cls} part="copy" size="sm" icon=${failed ? "error" : this.clip.copied ? "check" : "copy"} label=${label}
      @click=${() => this.copy()}></bk-button>`;
  }

  private renderSegment(seg: CodeSegment) {
    return seg.cls.reduceRight<unknown>((inner, cls) => html`<span class=${cls}>${inner}</span>`, seg.text);
  }

  private renderHeading() {
    const text = html`<bdi>${this.heading}</bdi>`;
    return this.level
      ? html`<div class="heading" part="heading" role="heading" aria-level=${this.level} title=${this.heading}>${text}</div>`
      : html`<span class="heading" part="heading" title=${this.heading}>${text}</span>`;
  }

  /** "Marked lines: 12 to 13, 20" for screen readers, or "". */
  private marksText() {
    if (!this.marks.size) return "";
    const list = ranges(this.marks).map(([a, b]) => (a === b ? String(a) : this.i18n.t("codeLineRange", { from: a, to: b })));
    return this.i18n.t("codeMarkedLines", { lines: new Intl.ListFormat(this.i18n.locale, { type: "unit" }).format(list) });
  }

  render() {
    const caption = this.language;
    const hasActions = this.slots.has("actions");
    const header = !!caption || !!this.heading || hasActions;
    const buttons = this.copyable || hasActions;
    const first = this.startLine || 1;
    const lines = this.lines;
    const last = lines ? first + lines.length - 1 : 0;
    const marks = this.marksText();
    const body = lines
      ? lines.map((line, i) => html`<span class="line ${this.marks.has(first + i) ? "mark" : ""}" part="line">${line.map((s) => this.renderSegment(s))}</span>`)
      : this.marked ? this.marked.map((s) => this.renderSegment(s)) : this.text;
    return html`<div class="base" part="base">
      <div class="header ${buttons ? "buttons" : ""} ${this.heading ? "file" : ""}" part="header" ?hidden=${!header}>
        ${this.heading ? this.renderHeading() : nothing}
        ${caption || !this.heading ? html`<span class="language" part="language">${caption}</span>` : nothing}
        <span class="actions" ?hidden=${!hasActions}><slot name="actions"></slot></span>
        ${this.copyable && header ? this.renderCopy("") : nothing}
      </div>
      ${this.copyable && !header ? this.renderCopy("float") : nothing}
      <pre part="pre" class=${lines ? "lines" : ""} translate="no" tabindex=${this.wrap && !this.live ? nothing : "0"}
        aria-describedby=${marks ? "marks" : nothing}><code class="${lines ? "lines" : ""} ${lines && this.lineNumbers ? "numbered" : ""}"
        style=${styleMap(lines ? { "--_bk-code-first": String(first - 1), "--_bk-code-digits": String(String(Math.max(last, 1)).length) } : {})}>${body}</code></pre>
      <slot hidden></slot>
      <span class="sr-only" id="marks">${marks}</span>
      <span class="sr-only" aria-live="polite">${this.clip.failed ? this.failedLabel || this.i18n.t("copyFailed") : this.clip.copied ? this.copiedLabel || this.i18n.t("copied") : ""}</span>
    </div>`;
  }
}

define("bk-code", BkCode);

declare global {
  interface HTMLElementTagNameMap { "bk-code": BkCode; }
}
