import { LitElement, type PropertyValues } from "lit";
import { type DiagramSpec } from "../diagram/draw.js";
import "./bk-button.js";
import "./bk-dialog.js";
import "../icons/set/open-in-full.js";
import "#bk/i18n/parts/en/components/bk-diagram.js";
import "#bk/i18n/parts/de/components/bk-diagram.js";
import "#bk/i18n/parts/load/components/bk-diagram.js";
/**
 * The font measures of an app, for the drawings on the server (the browser measures the fonts of the page
 * itself). Write them with `npx bk-diagram --font <sans.woff2> --mono-font <mono.woff2> --metrics fonts.json` and pass
 * the JSON here once, before the server renders. Without them (or with `undefined`) the server measures Inter and
 * JetBrains Mono.
 */
export declare const registerDiagramFonts: (metrics: Record<string, readonly number[]> | undefined) => void;
/** A spec of a diagram: what `parse()` makes of the text. */
export type { DiagramSpec };
/** The detail of the `error` event: the reason why the text cannot be drawn. */
export interface DiagramErrorDetail {
    message: string;
}
/**
 * A diagram from the text that describes it: a flow, a sequence, a matrix, tiles, columns, bars and more. The engine is
 * the one of the Soul design system (@typo3/soul-frontend 0.13, MIT); in bk2k-ui it draws in the styles of the package.
 *
 * ```html
 * <bk-diagram>
 *   flow
 *   title "A salary round"
 *   description "The team asks, the budget answers."
 *   team "Team" -> retention "Value retention" -> bonus "Bonus"
 * </bk-diagram>
 * ```
 *
 * - **The text** is between the tags, as a `.diagram` file contains it, or in `source` from a script, or in a file
 *   (`src`). An app can write the text from its own numbers.
 * - **The styles of the package.** Every colour is a token (`--bk-diagram-*` over the global tokens: text, lines, the
 *   layers, the accent, the meaning tones), so the drawing follows the theme, dark mode, the contrast knob and a band.
 *   The corners follow the radius scale of the app (`--bk-radius-scale`): a rounder or a more angular look gives rounder
 *   or more angular boxes. The padding of the boxes and the gaps of a flow follow the spacing scale (`--bk-space-scale`).
 *   A node uses a colour of the package with `slot=1`…`8` (the chart palette, so a node and a series of a chart of the
 *   same thing look the same) or `tone=success|warning|danger|info|attention|accent|neutral`. The text uses the fonts of the app (`--bk-font`, `--bk-font-mono`), and the layout measures
 *   the text in those fonts. A new font or a new scale draws the diagram again.
 * - **The drawing fits its column.** A drawing without a `canvas` lays out at the width of its element, so
 *   its type keeps its size (up to 1200 units; a wider element scales it up). A layout that needs more space lays out
 *   at 13/9 of that width and scales down to it (the smallest type is then 9px). A layout that needs even more space
 *   uses 1200 units, and the column scrolls it.
 * - **A text that the grammar refuses** shows the refusal instead of the drawing, with the part that it names, and
 *   fires `error`.
 *
 * i18n keys: `diagramError`, `diagramZoom` (the name of a `zoomable` drawing), the meanings of the signs in a legend (`diagramSignYes`, `diagramSignPartly`, … `diagramSignAny`), the marks `diagramNew` and `diagramChanged`.
 *
 * @tag bk-diagram
 * @slot - The text of the diagram (read once, when the element connects).
 * @csspart drawing - The box of the drawing (it scrolls when the column is too narrow).
 * @csspart error - The message of a text that the grammar refuses.
 * @csspart open - The button of a `zoomable` drawing that opens it large.
 * @cssprop --bk-diagram-ink - Colour of the text and of the strong lines (default --bk-text).
 * @cssprop --bk-diagram-muted - Colour of quiet text and of the arrows (default --bk-text-muted).
 * @cssprop --bk-diagram-secondary - Colour of the secondary text (default --bk-text-muted).
 * @cssprop --bk-diagram-bg - The ground under a text halo (default --bk-ground: the background of the card, panel, dialog or band that contains the drawing).
 * @cssprop --bk-diagram-tint - The tint over the ground, the halos and the nodes (default --bk-ground-tint: the tint of a card with `tone`, else transparent).
 * @cssprop --bk-diagram-canvas - The ground of the whole drawing (default transparent; a file of the CLI: --bk-diagram-bg).
 * @cssprop --bk-diagram-raised - Background of a box (default --bk-layer-raised-bg).
 * @cssprop --bk-diagram-sunken - Background of a group (default --bk-layer-sunken-bg).
 * @cssprop --bk-diagram-inset - Background of an inset part (default --bk-surface-2).
 * @cssprop --bk-diagram-line - A subtle line (default --bk-line).
 * @cssprop --bk-diagram-line-strong - A strong line (default --bk-line-strong).
 * @cssprop --bk-diagram-accent - The colour of the one emphasis (default --bk-accent-solid).
 * @cssprop --bk-diagram-success - Colour of an ok state (default --bk-success-solid).
 * @cssprop --bk-diagram-warning - Colour of a warning state (default --bk-warning-solid).
 * @cssprop --bk-diagram-danger - Colour of an error state (default --bk-danger-solid).
 * @cssprop --bk-diagram-success-soft - Wash under an ok band (default --bk-success-soft); also `-warning-soft`, `-danger-soft`.
 * @cssprop --bk-diagram-error-color - Colour of the message of a refused text (default --bk-danger-text).
 * @keyboard Escape - Close the dialog of a `zoomable` drawing.
 * @fires {CustomEvent<DiagramErrorDetail>} error - The element fires this event when it cannot draw the text (`detail.message`). The event does not bubble.
 * @a11y The drawing is an `img` with the name from its `title` and the description from its `description`. A refused text is an `alert`.
 */
export declare class BkDiagram extends LitElement {
    static properties: {
        source: {};
        src: {};
        name: {};
        canvas: {};
        margin: {};
        zoomable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        large: {
            state: boolean;
        };
        drawn: {
            state: boolean;
        };
        failure: {
            state: boolean;
        };
    };
    /** The text of the diagram, for a script. In markup, write the text between the tags. */
    source: string;
    /** Address of a `.diagram` file. */
    src: string | undefined;
    /** The prefix of the ids inside the drawing (default: from the text). Two drawings of one text on a page need two different prefixes. */
    name: string;
    /** The size of the drawing, `width` or `width,height` in units. It has priority over the size in the text. */
    canvas: string;
    /** The free space on every side, in units. It has priority over the space in the text. */
    margin: string;
    /** A press on the drawing, or on its button "Enlarge the diagram", opens the drawing in a dialog at the width of the window. Use it for a dense drawing in a narrow column. */
    zoomable: boolean;
    /** The drawing for the dialog of `zoomable`, with its own ids. */
    private large;
    private drawn;
    private failure;
    private i18n;
    /** The text between the tags, read when the element connects. */
    private written;
    /** The text of the file of `src`. */
    private fetched;
    private canvasCtx?;
    constructor();
    static styles: import("lit").CSSResult[];
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** The width of the element in px, in steps of 40, where it is narrower than a drawing of the full width; otherwise 0. */
    private narrow;
    private sizes;
    /** A font loaded: the component measured the text in the fallback font, so it lays out the drawing again. */
    private redraw;
    /** The text to draw: `source`, otherwise the file of `src`, otherwise the text between the tags. */
    get text(): string;
    protected willUpdate(changed: PropertyValues<this>): void;
    private load;
    private fail;
    /** Reads the styles that change the geometry: the fonts and the semibold weight (a canvas measures in them, in the
        same tokens that draw the text) and the radius and spacing scales. */
    private takeStyles;
    /** Draws the text: parse, size, lay out in the styles of the page. A refusal becomes the message. */
    private paint;
    /** Opens the drawing in the dialog. It draws the drawing again, with its own ids, so the page has no id twice. */
    private openLarge;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-diagram": BkDiagram;
    }
}
//# sourceMappingURL=bk-diagram.d.ts.map