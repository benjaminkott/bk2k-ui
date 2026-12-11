import { type TemplateResult } from "lit";
/**
 * The scroll cue of a box that scrolls: the content fades out at each edge that hides more of it. The fade is a mask on
 * the scroller, so the content fades into the background that it stands on. There is no box and no colour. The fade
 * disappears when the user scrolls to that edge. CSS scroll-driven animations control the fade: there are no scroll
 * listeners. A browser without them shows no fade, and the box still scrolls.
 *
 * Use it in three steps:
 * - The frame around the scroller has `position: relative` and the class `bk-edges` (it names the timelines).
 * - The scroller has the class `bk-edges-viewport` (it is the source of the timelines and gets the mask).
 * - The frame renders `scrollEdges("inline")`, `scrollEdges("block")` or both after the scroller. In forced colours
 *   these marks show a hairline at each edge that hides content, and the mask is off.
 *
 * The scroller fades the inline axis by default. A component that renders the block marks sets `--_bk-scroll-edges-block: 1`
 * on the scroller, and `--_bk-scroll-edges-inline: 0` turns off the inline fades. A scroller without overflow on an axis
 * has no fade on that axis.
 *
 * The component sets the length of the fade from its own token: `--_bk-scroll-edges-size` (default `--bk-space-8`).
 * `--_bk-scroll-edges-start` and `--_bk-scroll-edges-end` move the inline fades away from the edges, for example past a
 * pinned column: the content before that distance stays opaque. The inline fades follow the writing direction.
 */
export declare const scrollEdgeStyles: import("lit").CSSResult;
/** The marks of one axis (`inline` or `block`), for forced colours. Render them in the frame, after the scroller. */
export declare function scrollEdges(axis: "inline" | "block"): TemplateResult;
//# sourceMappingURL=scroll-edges.d.ts.map