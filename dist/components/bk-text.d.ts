import { LitElement, type PropertyValues } from "lit";
export type TextVariant = "inherit" | "body" | "small" | "caption" | "lead" | "eyebrow" | "h3" | "h2" | "h1" | "page" | "display";
export type TextTone = "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";
/**
 * Text in one of the type registers. Use it for text that is not in a component: a section
 * title, a caption, a meta line, an eyebrow, a value in monospace.
 *
 * ```html
 * <bk-text variant="eyebrow">How it works</bk-text>
 * <bk-text variant="h3" level="2">Recently added</bk-text>
 * <bk-text variant="small" muted truncate>Updated 12 minutes ago</bk-text>
 * ```
 *
 * `variant` sets the register (size, weight, line height, tracking). `variant="inherit"` keeps the
 * size, weight and colour of the text around it: use it for `mono`, `tone` or `truncate` inside
 * other text, a link or a chip. `strong` makes the text semibold. `tabular` gives all digits the same width, so numbers in a column or a counter line up and do not jump. `gradient` paints the text with the accent gradient (`--bk-accent-gradient-text`, from `--bk-accent` to `--bk-accent-2`), for a word in a hero heading. `shimmer` lets a light band sweep along the text in its own colour, for work in progress (a job that runs); with reduced motion the text stands still. `muted` and `tone` set the colour; `faint` is the quietest level (`--bk-text-faint`, still 4.5:1), for a time, a path or a hint beside other secondary text. `truncate` keeps the text on one line with an ellipsis; `ellipsis="start"` cuts at the start instead and keeps the end (a path's file name). `nowrap` keeps a short text on one line without cutting it. `verbatim` keeps the line breaks and spaces of the text as they were typed (a message of a person). `lines` shows that number of
 * lines at most. With `level` the element is a heading of that level.
 *
 * A `bk-icon`, `bk-spinner` or `bk-status-dot` in the `start` slot leads the text: it sits on the
 * text's middle with a small gap, in the text colour (`<bk-text muted><bk-icon slot="start"
 * name="sync"></bk-icon>Syncing…</bk-text>`).
 *
 * @slot - The text.
 * @slot start - An icon, spinner or status dot before the text.
 * @cssprop --bk-text-color - Text colour (default from `tone`, `muted` and `faint`).
 * @cssprop --bk-text-font-weight - Font weight (default from `variant`).
 * @cssprop --bk-text-start-gap - Space between the `start` content and the text (default --bk-space-1-5).
 * @cssprop --bk-text-gradient - Background of `gradient` text (default --bk-accent-gradient-text).
 * @cssprop --bk-text-shimmer-duration - One pass of the `shimmer` band (default 2.4s, scaled by --bk-motion).
 *
 * @tag bk-text
 */
export declare class BkText extends LitElement {
    static properties: {
        variant: {
            reflect: boolean;
        };
        tone: {
            reflect: boolean;
        };
        muted: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        faint: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        strong: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        mono: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        tabular: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        gradient: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        shimmer: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        truncate: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        nowrap: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        verbatim: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        ellipsis: {
            reflect: boolean;
        };
        lines: {
            type: NumberConstructor;
            reflect: boolean;
        };
        level: {
            type: NumberConstructor;
            reflect: boolean;
        };
    };
    /** The type register: `inherit` (as the text around it), `body` (default), `small`, `caption`, `lead`, `eyebrow`, `h3`, `h2`, `h1`, `page`, `display`. */
    variant: TextVariant;
    /** Colour by meaning: `neutral` (default), `accent`, `info`, `success`, `warning`, `danger`, `attention`. */
    tone: TextTone;
    /** Secondary text colour. */
    muted: boolean;
    /** The quietest text level (--bk-text-faint). */
    faint: boolean;
    /** Semibold. */
    strong: boolean;
    /** Monospace font, with tabular numbers. */
    mono: boolean;
    /** Digits of equal width (tabular numbers), in the normal font. */
    tabular: boolean;
    /** Text in the accent gradient (both ends are readable text colours). */
    gradient: boolean;
    /** A light band sweeps along the text (work in progress); still with reduced motion. */
    shimmer: boolean;
    /** One line. Text that does not fit ends with an ellipsis. */
    truncate: boolean;
    /** Stays on one line and is not cut: a short label that must not break between its words. */
    nowrap: boolean;
    /** Keeps the line breaks and spaces of its text (text a person typed); long words still break. A block. */
    verbatim: boolean;
    /** Where `truncate` cuts: `end` (default) or `start`, which keeps the end (the file name of a path). */
    ellipsis: "end" | "start";
    /** Maximum number of lines. Text that does not fit ends with an ellipsis. */
    lines: number | undefined;
    /** Makes the element a heading of this level (1 to 6). */
    level: number | undefined;
    private readonly internals;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    /** The heading role is also set as attributes: tools that read only the DOM (axe) then see the heading. */
    private syncHeading;
    protected updated(changed: PropertyValues): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-text": BkText;
    }
}
//# sourceMappingURL=bk-text.d.ts.map