import { LitElement, type PropertyValues } from "lit";
import "#bk/i18n/parts/en/components/bk-columns.js";
import "#bk/i18n/parts/de/components/bk-columns.js";
import "#bk/i18n/parts/load/components/bk-columns.js";
export type ColumnsMode = "split" | "stack" | "flow";
/**
 * A page of independently scrolling columns: an options or form column (`slot="start"`), the
 * content (default slot) and a details column (`slot="end"`). Empty columns take no space.
 *
 * ```html
 * <bk-columns start-width="xl" scroll-key=${location.key}>
 *   <form slot="start">…</form>
 *   <section>…results…</section>
 *   <aside slot="end">…details…</aside>
 * </bk-columns>
 * ```
 *
 * The layout follows the width of the element, not the viewport:
 * - from `split-above` (default `--bk-columns-split-above`, 1024px) every column fills the height of the element and scrolls on its own
 *   (`mode="split"`). Give the element a height: it fills its container with
 *   `block-size: 100%` (for example the main area of a workspace `<bk-shell-app>`);
 * - from `stack-above` (default `--bk-columns-stack-above`, 768px) the columns stack and scroll together in one area of the
 *   height of the element (`mode="stack"`);
 * - below that they stack in the normal document flow, and the page scrolls (`mode="flow"`).
 *
 * Directly in a `<bk-shell-app>`, the columns also flow while the shell is narrow (`:state(narrow)`, the shell shows
 * its navigation in a drawer). So the columns and the drawer change at the same width. While the columns flow, the
 * shell is a page, not a workspace: the document scrolls, the header stays in view, and `scroll-key` restores the
 * position of the document.
 *
 * With `scroll-key` the element saves the scroll position of every column per key in the app state (entry
 * `columns:<key>`, session scope, see `<bk-app-state>`; for example the history key of the router).
 * A key that the element saw before restores its positions. A new key starts at the top.
 *
 * A `<bk-panel>` as start or end column fills it edge to edge (no column padding) and scrolls its own
 * body; when it collapses, its column shrinks to the strip.
 *
 * A `<bk-pane>` as the only child of a column fills the height of that column while the columns scroll on their own
 * (`mode="split"`). Its header and its footer stay in view, and its body scrolls. The column keeps its padding. In the other modes
 * the pane is as high as its content.
 *
 * The columns are `<section>` elements (so a `<header>` inside one is not the page banner). While a
 * column (or the shared area in `stack`) overflows, it is focusable and named (a region) so
 * keyboard users can scroll it. i18n keys for their names: `options` (start), `content` (main),
 * `details` (end). Override them per instance with `start-label`, `main-label`, `end-label`.
 *
 * @slot - The content column.
 * @slot start - The options / form column (left in LTR).
 * @slot end - The details column (right in LTR).
 * @csspart frame - The grid around the columns (the shared scroll area in `stack` mode).
 * @csspart start - The start column.
 * @csspart main - The content column.
 * @csspart content - The max-width box inside the content column.
 * @csspart end - The end column.
 * @cssprop --bk-columns-split-above - Element width from which every column scrolls on its own (default 1024px). The `split-above` attribute has priority.
 * @cssprop --bk-columns-stack-above - Element width from which the columns stack in one scroll area (default 768px). The `stack-above` attribute has priority.
 * @cssprop --bk-columns-start-width - Width of the start column (default 360px; the `start-width` attribute has priority).
 * @cssprop --bk-columns-end-width - Width of the end column (default 320px; the `end-width` attribute has priority).
 * @cssprop --bk-columns-padding - Padding inside every column (default --bk-space-6; --bk-space-4 in `flow`).
 * @cssprop --bk-columns-gap - Space between the blocks inside a column and between stacked columns (default --bk-space-6).
 * @cssprop --bk-columns-divider - Line between split columns (default 1px solid --bk-line).
 * @cssprop --bk-columns-side-bg - Background of the start and end columns (default transparent).
 * @cssprop --bk-columns-content-max-width - Max width of the content, centred (default none).
 * @fires {Event} scroll - A column scrolled. The element fires it again on itself (it does not bubble), so window capture listeners such as popover anchoring receive it.
 *
 * @tag bk-columns
 * @a11y Each column is a `section`, so a `header` inside it is not the page banner. While a column overflows, it is a focusable region with a name (i18n `options`, `content`, `details`; `start-label`, `main-label` and `end-label` override them).
 */
export declare class BkColumns extends LitElement {
    static properties: {
        startWidth: {
            attribute: string;
        };
        endWidth: {
            attribute: string;
        };
        splitAbove: {
            attribute: string;
        };
        stackAbove: {
            attribute: string;
        };
        scrollKey: {
            attribute: string;
        };
        startLabel: {
            attribute: string;
        };
        mainLabel: {
            attribute: string;
        };
        endLabel: {
            attribute: string;
        };
        mode: {
            reflect: boolean;
            useDefault: boolean;
        };
        narrow: {
            type: BooleanConstructor;
            attribute: boolean;
        };
        scrolling: {
            state: boolean;
        };
        collapsedSides: {
            state: boolean;
        };
        panelSides: {
            state: boolean;
        };
        paneCols: {
            state: boolean;
        };
    };
    /** Width of the start column, a step of the width scale: `2xs`, `xs`, `sm`, `md`, `lg`, `xl` (`--bk-width-*`). Unset: --bk-columns-start-width. */
    startWidth: "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | undefined;
    /** Width of the end column, a step of the width scale. Unset: --bk-columns-end-width. */
    endWidth: "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | undefined;
    /** Element width from which every column scrolls on its own, a step of the breakpoint scale: `sm`, `md`, `lg`, `xl` (`--bk-breakpoint-*`). Unset: --bk-columns-split-above (1024px). */
    splitAbove: "sm" | "md" | "lg" | "xl" | undefined;
    /** Element width from which the columns stack in one scroll area, a step of the breakpoint scale. Unset: --bk-columns-stack-above (768px). Below: document flow. */
    stackAbove: "sm" | "md" | "lg" | "xl" | undefined;
    /** Key for the scroll positions; when it changes, the component saves the positions of the old key and restores those of the new key. */
    scrollKey: string | undefined;
    /** Name of the start column while it is a scrollable region (default: i18n `options`). */
    startLabel: string | undefined;
    /** Name of the content column / shared scroll area while it scrolls (default: i18n `content`). */
    mainLabel: string | undefined;
    /** Name of the end column while it is a scrollable region (default: i18n `details`). */
    endLabel: string | undefined;
    /** The current layout, set from the element's width (read-only; reflected for styling). */
    mode: ColumnsMode;
    /** Set by `<bk-shell-app>` while the shell around the element is narrow: the columns flow in the document. */
    narrow: boolean;
    private collapsedSides;
    private panelSides;
    /** Columns with a `<bk-pane>` as their only child: the pane has the height of the column. */
    private paneCols;
    /** Scroll containers whose content overflows right now (they become focusable regions). */
    private scrolling;
    private i18n;
    private slots;
    private overflow;
    private width;
    private sizer;
    private watch;
    constructor();
    static styles: import("lit").CSSResult[];
    connectedCallback(): void;
    disconnectedCallback(): void;
    protected firstUpdated(): void;
    /** Watches a zero-height probe, so height changes from a mode switch don't notify (no RO loop). */
    private observeWidth;
    /** Columns that overflow get tabindex and a name, so the keyboard can scroll them. */
    private measureOverflow;
    private t;
    /** `split-above` and `stack-above` in px, resolved from the tokens. */
    private splitPx;
    private stackPx;
    private readScale;
    private updateMode;
    /**
     * A `<bk-panel>` as a side column fills it edge to edge (no column padding); a collapsed one
     * (any child with `collapsed`) makes its column fit it. A `<bk-pane>` alone in a column takes its height.
     */
    private readCollapsed;
    /**
     * The element that scrolls the content right now: the content column (`split`), the shared
     * scroll area (`stack`), or null in `flow`, where the document scrolls.
     */
    get scroller(): HTMLElement | null;
    protected willUpdate(changed: PropertyValues<this>): void;
    protected updated(changed: PropertyValues<this>): void;
    private saveFrame;
    private restoring;
    private stopRestore;
    /** Positions read while scrolling (written once per frame); kept because a detached element reads 0. */
    private pos;
    private heights;
    private restored;
    private lastInput;
    private pointerHeld;
    private cols;
    private onScroll;
    private onWindowScroll;
    private onInput;
    private queueSave;
    private write;
    /**
     * Back to the stored positions of `key`, or the top. Re-applied every frame until positions and
     * content heights held still for a few frames (late images), at most 2 s; user input ends it.
     */
    private restore;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-columns": BkColumns;
    }
}
//# sourceMappingURL=bk-columns.d.ts.map