import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import "#bk/i18n/parts/en/components/bk-text.js";
import "#bk/i18n/parts/de/components/bk-text.js";
export type TextVariant = "inherit" | "body" | "small" | "caption" | "lead" | "eyebrow" | "h3" | "h2" | "h1" | "page" | "display";
export type TextOverflow = "ellipsis" | "lines" | "nowrap" | "pre";
export type TextTone = "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";
/**
 * Text in one of the type registers. Use it for text that is not in a component: a section
 * title, a caption, a meta line, an eyebrow, a value in monospace.
 *
 * ```html
 * <bk-text variant="eyebrow">How it works</bk-text>
 * <bk-text variant="h3" level="2">Recently added</bk-text>
 * <bk-text variant="small" muted overflow="ellipsis">Updated 12 minutes ago</bk-text>
 * <bk-text overflow="lines" overflow="lines" lines="3" expandable>A long description…</bk-text>
 * <bk-text highlight="inv">Reinvite sent</bk-text>
 * ```
 *
 * `variant` sets the register (size, weight, line height, tracking). `variant="inherit"` uses the
 * size, weight and colour of the text around it. Use it for `mono`, `tone` or `overflow` inside
 * other text, a link or a chip. `strong` makes the text semibold. `tabular` gives all digits the same width, so numbers in a column or a counter stay in line and do not jump.
 * `gradient` paints the text with the accent gradient (`--bk-accent-gradient-text`, from `--bk-accent` to `--bk-accent-2`), for a word in a hero heading.
 * `shimmer` moves a light band along the text in its own colour, for work in progress (a job that runs). With reduced motion the text does not move.
 * `muted` and `tone` set the colour. `faint` is the quietest level (`--bk-text-faint`, still 4.5:1), for a time, a path or a hint beside other secondary text.
 * `overflow` sets what happens with text that does not fit. `ellipsis` keeps the text on one line with an ellipsis (`ellipsis="start"` cuts at the start instead and keeps the end, the file name of a path).
 * `lines` shows at most `lines` lines (default 2) and ends with an ellipsis. `nowrap` keeps a short text on one line without cutting it.
 * `pre` keeps the line breaks and spaces of the text as the author typed them (a message of a person).
 * `expandable` (with `overflow="lines"`) adds a "Show more" button when the text is cut. The button opens and closes the full text (`expanded`, event `toggle`).
 * `highlight` marks every match of a string, or of each string of a list, with a real `<mark>`, ignoring case and accents: the text of a search result.
 * The text must be plain text. The component draws the marks from it, so the text stays copyable. With `level` the element is a heading of that level.
 *
 * A `bk-icon`, `bk-spinner` or `bk-status-dot` in the `start` slot comes before the text. It is at the
 * middle of the first line, with a small gap, in the text colour (`<bk-text muted><bk-icon slot="start"
 * name="sync"></bk-icon>Syncing…</bk-text>`). The icon hangs: when the text wraps, the next lines start
 * where the first line starts, not under the icon. A text with `overflow="ellipsis"` or `"lines"` shows the icon in the line.
 *
 * @slot - The text.
 * @slot start - An icon, spinner or status dot before the text.
 * @cssprop --bk-text-color - Text colour (default from `tone`, `muted` and `faint`).
 * @cssprop --bk-text-font-weight - Font weight (default from `variant`).
 * @cssprop --bk-text-start-gap - Space between the `start` content and the text (default --bk-space-1-5).
 * @cssprop --bk-text-gradient - Background of `gradient` text (default --bk-accent-gradient-text).
 * @cssprop --bk-text-expand-gap - Space between a cut text and its toggle button (default --bk-space-1).
 * @cssprop --bk-text-mark-bg - Background of a highlighted match (default --bk-accent-soft).
 * @cssprop --bk-text-mark-fg - Colour of a highlighted match (default --bk-accent-text).
 * @csspart text - The clamped text of an `expandable` text.
 * @csspart toggle - The "Show more" button of an `expandable` text.
 * @csspart mark - A highlighted match.
 * @fires {ToggleEvent} toggle - Fires after an `expandable` text opens or closes (`ToggleEvent`). Does not bubble.
 * @cssprop --bk-text-shimmer-duration - One pass of the `shimmer` band (default 2.4s, scaled by --bk-motion).
 *
 * @tag bk-text
 * @a11y With `level` the element is a `heading` of that level. Without `level` it has no role. The button of `expandable` is a native button with `aria-expanded`.
 */
export declare class BkText extends BkElement {
    static properties: {
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        tone: {
            reflect: boolean;
            useDefault: boolean;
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
        overflow: {
            reflect: boolean;
        };
        ellipsis: {
            reflect: boolean;
            useDefault: boolean;
        };
        lines: {
            type: NumberConstructor;
            reflect: boolean;
        };
        expandable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        expanded: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        highlight: {};
        showMoreLabel: {
            attribute: string;
        };
        showLessLabel: {
            attribute: string;
        };
        cut: {
            state: boolean;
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
    /** A light band moves along the text (work in progress). With reduced motion it does not move. */
    shimmer: boolean;
    /** What happens with text that does not fit: `ellipsis` (one line, ends with an ellipsis), `lines` (at most `lines` lines), `nowrap` (one line, not cut), `pre` (keeps line breaks and spaces; a block). Unset: the text wraps. */
    overflow: TextOverflow | undefined;
    /** Where `overflow="ellipsis"` cuts: `end` (default) or `start`, which keeps the end (the file name of a path). */
    ellipsis: "end" | "start";
    /** Number of lines of `overflow="lines"` (default 2). */
    lines: number | undefined;
    /** With `overflow="lines"`: a button shows the rest of a cut text and hides it again. It shows only when the text is cut. */
    expandable: boolean;
    /** An `expandable` text shows all its lines. */
    expanded: boolean;
    /** A string, or a list of strings, to mark in the text. Case and accents are ignored. Plain text only. */
    highlight: string | string[] | undefined;
    /** Name of the button that shows the rest (default: i18n `showMore`). */
    showMoreLabel: string | undefined;
    /** Name of the button that hides the rest again (default: i18n `showLess`). */
    showLessLabel: string | undefined;
    private cut;
    /** Makes the element a heading of this level (1 to 6). */
    level: number | undefined;
    private readonly internals;
    private i18n;
    private slots;
    /** Whether the start content hangs: it is there, and the text can wrap. */
    private hang;
    constructor();
    /** Whether the component set the `title` on the host (the full text of a cut text), not the author. */
    private autoTitle;
    /** Text that is cut (`truncate`, `lines`) offers its full text as `title`. The component measures on hover only, never in a hot path. */
    private offerFullText;
    static styles: import("lit").CSSResult[];
    /** The segments of a highlighted text: plain strings and matches. */
    private segments;
    private text;
    private sizes;
    connectedCallback(): void;
    disconnectedCallback(): void;
    protected willUpdate(changed: PropertyValues): void;
    /**
     * The plain text of the default slot: only text nodes count; any element in it turns the highlight off.
     * Comments do not count: Lit marks the place of a text expression (`${title}`) with them.
     */
    private plainText;
    /** Splits the text at the matches. Case and accents are ignored; the text itself does not change. */
    private mark;
    /** The component also sets the heading role as attributes: tools that read only the DOM (axe) then see the heading. */
    private syncHeading;
    protected updated(changed: PropertyValues): void;
    /** An expandable text watches its own width: a text can be cut at one width and not at another. */
    private observeClamp;
    /** Whether the clamp hides text. The component measures when the box changes size, not while it is open (then the toggle stays). */
    private measure;
    private clamp;
    private onSlotChange;
    private toggle;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-text": BkText;
    }
}
//# sourceMappingURL=bk-text.d.ts.map