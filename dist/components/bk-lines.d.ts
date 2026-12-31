import { BkElement } from "../internal/element.js";
/**
 * Vertical layout for lines that belong together: a caption over its content, an eyebrow over a
 * text, the notes under a report. The lines are close together, closer than the parts of a `<bk-stack>`.
 *
 * ```html
 * <bk-lines>
 *   <bk-text variant="eyebrow" faint>Last reply · 2 min ago</bk-text>
 *   <bk-text overflow="lines" lines="2">The tests pass. I pushed the branch.</bk-text>
 * </bk-lines>
 * ```
 *
 * Use a `<bk-stack>` for the parts of a page or a form. Use `<bk-lines>` inside one part.
 *
 * Native headings and paragraphs need no margin reset: the layout supplies their spacing.
 *
 * @slot - The lines.
 * @cssprop --bk-lines-gap - Gap between the lines (default --bk-space-lines). Spacing is global: there is no gap for one element. Change the role token or this token in CSS.
 *
 * @tag bk-lines
 */
export declare class BkLines extends BkElement {
    static properties: {
        align: {
            reflect: boolean;
        };
    };
    /** Cross-axis alignment: `stretch` (default), `start`, `center`, `end`. */
    align: "stretch" | "start" | "center" | "end" | undefined;
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-lines": BkLines;
    }
}
//# sourceMappingURL=bk-lines.d.ts.map