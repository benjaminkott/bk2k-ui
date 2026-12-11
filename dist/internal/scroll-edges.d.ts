import { type TemplateResult } from "lit";
/**
 * The scroll cue of a box that scrolls: a soft shadow on each edge that hides content. The shadow disappears when the
 * user scrolls to that edge. CSS scroll-driven animations show the shadows: there are no scroll listeners. A browser
 * without them shows no shadow, and the box still scrolls.
 *
 * Use it in three steps:
 * - The frame around the scroller has `position: relative` and the class `bk-edges` (it names the timelines).
 * - The scroller has the class `bk-edges-viewport` (it is the source of the timelines).
 * - The frame renders `scrollEdges("inline")`, `scrollEdges("block")` or both after the scroller.
 *
 * The component sets the size and the colour from its own tokens: `--_bk-scroll-edges-size` (default `--bk-space-4`)
 * and `--_bk-scroll-edges-color` (default `--bk-shadow-edge`). `--_bk-scroll-edges-start` and `--_bk-scroll-edges-end`
 * move the inline shadows away from the edges, for example past a pinned column. The inline shadows follow the writing direction. In forced
 * colours a hairline replaces each shadow.
 */
export declare const scrollEdgeStyles: import("lit").CSSResult;
/** The two shadows of one axis (`inline` or `block`). Render them in the frame, after the scroller. */
export declare function scrollEdges(axis: "inline" | "block"): TemplateResult;
//# sourceMappingURL=scroll-edges.d.ts.map