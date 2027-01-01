import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import "#bk/i18n/parts/en/components/bk-code.js";
import "#bk/i18n/parts/de/components/bk-code.js";
export type { CopyFailedDetail } from "../clipboard.js";
import "./bk-button.js";
import "../icons/set/check.js";
import "../icons/set/copy.js";
import "../icons/set/error.js";
/** Removes blank lines at the start and end, and the indentation that all lines share. */
export declare function dedent(text: string): string;
/** A piece of a line: its text and the class names around it, outermost first. */
export interface CodeSegment {
    cls: string[];
    text: string;
}
/**
 * The segments of terminal output with ANSI escape codes: SGR codes (colours, bold, dim, italic, underline) become
 * class names, and the component removes every other escape sequence. `text` of the segments is the plain output.
 */
export declare function ansiSegments(raw: string): CodeSegment[];
/** The line numbers of a list such as "3, 12-14": a set of numbers. */
export declare function lineSet(spec: string | undefined): Set<number>;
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
export declare class BkCode extends BkElement {
    static properties: {
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        wrap: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        language: {};
        heading: {};
        level: {
            type: NumberConstructor;
        };
        tone: {
            reflect: boolean;
            useDefault: boolean;
        };
        copyable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        live: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        verbatim: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        lineNumbers: {
            type: BooleanConstructor;
            attribute: string;
            reflect: boolean;
        };
        startLine: {
            type: NumberConstructor;
            attribute: string;
        };
        highlight: {};
        ansi: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        copyLabel: {
            attribute: string;
        };
        copiedLabel: {
            attribute: string;
        };
        failedLabel: {
            attribute: string;
        };
        html: {
            attribute: boolean;
        };
        text: {
            state: boolean;
        };
    };
    /** `block` (default): on the sunken layer. `terminal`: dark in both themes. `plain`: no background, no border. */
    variant: "block" | "terminal" | "plain";
    /** Breaks long lines instead of scrolling sideways. */
    wrap: boolean;
    /** Name of the language, shown as a label above the code (no highlighting). */
    language: string;
    /** Caption in the header: the name of a file, or "Input" and "Result". Cut at its start so the end stays. */
    heading: string;
    /** Makes `heading` a real heading of this level (1–6). Unset (default): plain text. */
    level: number | undefined;
    /** `danger`: output that failed. */
    tone: "neutral" | "danger";
    /** Shows a button that copies the code. */
    copyable: boolean;
    /** Growing output: keeps the end in view when new text arrives, unless the reader scrolled up. */
    live: boolean;
    /** Shows the text without changes: no trimming of blank lines, no removal of shared indentation. */
    verbatim: boolean;
    /** Numbers the lines. The numbers are not part of the selection or of the copied text. */
    lineNumbers: boolean;
    /** Number of the first line (default 1). */
    startLine: number;
    /** Lines to mark, as shown numbers: "12-13, 20". */
    highlight: string | undefined;
    /** Reads ANSI escape codes of terminal output: colours and styles use the tones, and the component removes other codes. */
    ansi: boolean;
    /** Name of the copy button (default: i18n `copy`). */
    copyLabel: string | undefined;
    /** Text of the button and the announcement after a copy (default: i18n `copied`). */
    copiedLabel: string | undefined;
    /** Text of the button and the announcement after a failed copy (default: i18n `copyFailed`). */
    failedLabel: string | undefined;
    /**
     * Highlighted code: the markup of a highlighter with the class names of highlight.js. It replaces the text
     * content. The component keeps only `<span class>` and text.
     */
    html: string | undefined;
    private text;
    /** The segments of `html` or of the ANSI text, built once for each value. */
    private marked;
    /** The lines of the code, when the block shows lines (line numbers, marks, ANSI). */
    private lines;
    private marks;
    private i18n;
    private clip;
    private slots;
    private observer;
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** The code as shown: the text content without the outer blank lines and shared indentation (unchanged with `verbatim`), without ANSI codes. */
    get code(): string;
    /** The text of the content, without the elements of named slots (actions). */
    private rawText;
    private readText;
    /** Whether the reader is at the end of a live block. Only a scroll changes it: new text moves the end, not the reader. */
    private atEnd;
    private onScroll;
    protected willUpdate(changed: PropertyValues<this>): void;
    private toEnd;
    protected updated(changed: PropertyValues<this>): void;
    /** Copies the code to the clipboard and announces it. A failed copy fires `copyfailed`, then opens the copy by hand (see `copyfailed`). */
    copy(): Promise<void>;
    static styles: import("lit").CSSResult[];
    private renderCopy;
    private renderSegment;
    private renderHeading;
    /** "Marked lines: 12 to 13, 20" for screen readers, or "". */
    private marksText;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-code": BkCode;
    }
}
//# sourceMappingURL=bk-code.d.ts.map