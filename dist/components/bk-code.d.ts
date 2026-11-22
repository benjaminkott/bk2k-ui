import { LitElement, type PropertyValues } from "lit";
import "./bk-icon-button.js";
/** Removes blank lines at the start and end and the indentation all lines share. */
export declare function dedent(text: string): string;
/**
 * A block of code or terminal output, in the monospace font. The text is the content of the
 * element; blank lines at the start and end and the shared indentation are removed, so the code
 * can be indented with the markup around it. `verbatim` shows the text exactly as it is, for output
 * of a program (a command's result, a file) whose indentation and blank lines are part of it.
 *
 * ```html
 * <bk-code language="bash" copyable>npm install lit</bk-code>
 * <bk-code variant="terminal">$ make check
 * ✓ 412 tests passed</bk-code>
 * ```
 *
 * `variant="block"` (default) sits on the sunken layer like a field; `variant="terminal"` is dark
 * in both themes, like a real terminal. `language` only shows a label. The library has no
 * highlighter: an app that has one sets `html` to its result (see below). Long lines scroll sideways (the block is then reachable with Tab to scroll it by
 * keyboard); `wrap` breaks them instead. `label` is a caption in the same place ("Input", "Result")
 * and takes the place of the language name. `tone="danger"` marks output that failed (an error, a
 * failed command) with the danger border and text. `copyable` adds a button that copies the text and
 * announces "Copied" to screen readers.
 *
 * `live` is for output that grows (a log, a running command): with a `--bk-code-max-height` the block
 * keeps its end in view as text arrives. A reader who scrolls up stops it; back at the end it follows
 * again. It is reachable with Tab, also with `wrap`, to scroll it by keyboard. It announces nothing.
 *
 * Highlighting: set the `html` property to the markup a highlighter gives for the code, with the
 * class names of highlight.js (`hljs-keyword`, `hljs-string`, …). It takes the place of the text
 * content. Only `<span class>` and text are kept, so the markup can not bring anything else into
 * the page. The colours are tokens (`--bk-code-token-*`) that follow the theme; the copy button
 * copies the plain text.
 *
 * ```ts
 * import hljs from "highlight.js/lib/common";
 * html`<bk-code language="ts" copyable .html=${hljs.highlight(source, { language: "ts" }).value}></bk-code>`;
 * ```
 *
 * @slot - The code, as text.
 * @csspart base - The block.
 * @csspart header - The row with the label (only with `label` or `language`).
 * @csspart language - The language label.
 * @csspart copy - The copy button.
 * @csspart pre - The `<pre>` that scrolls.
 * @cssprop --bk-code-token-keyword - Keywords, types and literals of highlighted code (default --bk-accent-text).
 * @cssprop --bk-code-token-string - Strings and added lines (default --bk-success-text).
 * @cssprop --bk-code-token-number - Numbers, symbols and attributes (default --bk-warning-text).
 * @cssprop --bk-code-token-title - Names of functions, classes and sections, built-ins (default --bk-info-text).
 * @cssprop --bk-code-token-name - Tag names, selectors and removed lines (default --bk-danger-text).
 * @cssprop --bk-code-token-comment - Comments and meta lines (default the muted colour of the block).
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
 * @cssprop --bk-code-line-height - Line height (default --bk-leading).
 * @cssprop --bk-code-max-height - Highest the block grows before it scrolls (default none).
 * @cssprop --bk-code-danger-fg - Text colour of `tone="danger"` (default --bk-danger-text).
 * @cssprop --bk-code-danger-border - Border colour of `tone="danger"` (default --bk-danger-solid).
 * @cssprop --bk-code-muted - Language label colour of `block` (default --bk-text-muted).
 *
 * @tag bk-code
 */
export declare class BkCode extends LitElement {
    static properties: {
        variant: {
            reflect: boolean;
        };
        wrap: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        language: {};
        label: {};
        tone: {
            reflect: boolean;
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
        copyLabel: {
            attribute: string;
        };
        copiedLabel: {
            attribute: string;
        };
        html: {
            attribute: boolean;
        };
        text: {
            state: boolean;
        };
    };
    /** `block` (default): on the sunken layer. `terminal`: dark in both themes. */
    variant: "block" | "terminal";
    /** Breaks long lines instead of scrolling sideways. */
    wrap: boolean;
    /** Name of the language, shown as a label above the code (no highlighting). */
    language: string;
    /** A caption above the code ("Input", "Result"), shown instead of the language name. */
    label: string;
    /** `danger`: output that failed. */
    tone: "neutral" | "danger";
    /** Shows a button that copies the code. */
    copyable: boolean;
    /** Growing output: keeps the end in view as text arrives, unless the reader scrolled up. */
    live: boolean;
    /** Shows the text as it is: no trimming of blank lines, no removal of shared indentation. */
    verbatim: boolean;
    /** Name of the copy button (default: i18n `copy`). */
    copyLabel: string | undefined;
    /** Text of the button and the announcement after a copy (default: i18n `copied`). */
    copiedLabel: string | undefined;
    /**
     * Highlighted code: the markup of a highlighter with the class names of highlight.js. It takes the place of the text
     * content; only `<span class>` and text are kept.
     */
    html: string | undefined;
    private text;
    /** The nodes of `html`, built once for each value. */
    private marked;
    private i18n;
    private clip;
    private observer;
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** The code as shown: the text content without the outer blank lines and shared indentation (as it is with `verbatim`). */
    get code(): string;
    private readText;
    /** Whether the reader is at the end of a live block (read before new text renders). */
    private atEnd;
    protected willUpdate(changed: PropertyValues<this>): void;
    protected updated(changed: PropertyValues<this>): void;
    /** Copies the code to the clipboard and announces it. */
    copy(): Promise<void>;
    static styles: import("lit").CSSResult[];
    private renderCopy;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-code": BkCode;
    }
}
//# sourceMappingURL=bk-code.d.ts.map