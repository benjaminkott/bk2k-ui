import { css, html, type TemplateResult } from "lit";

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
export const scrollEdgeStyles = css`
  .bk-edges { timeline-scope: --bk-edges-block, --bk-edges-inline; }
  .bk-edges-viewport { scroll-timeline: --bk-edges-block block, --bk-edges-inline inline; }
  .bk-edge {
    --_bk-scroll-edges-s: var(--_bk-scroll-edges-size, var(--bk-space-4));
    --_bk-scroll-edges-c: var(--_bk-scroll-edges-color, var(--bk-shadow-edge));
    position: absolute; pointer-events: none; opacity: 0; z-index: 3;
  }
  .bk-edge.b { inset-inline: 0; block-size: var(--_bk-scroll-edges-s); }
  .bk-edge.i { inset-block: 0; inline-size: var(--_bk-scroll-edges-s); }
  .bk-edge.b.start { inset-block-start: 0; background: linear-gradient(to bottom, var(--_bk-scroll-edges-c), transparent); }
  .bk-edge.b.end { inset-block-end: 0; background: linear-gradient(to top, var(--_bk-scroll-edges-c), transparent); }
  .bk-edge.i.start { inset-inline-start: var(--_bk-scroll-edges-start, 0px); background: linear-gradient(to right, var(--_bk-scroll-edges-c), transparent); }
  .bk-edge.i.end { inset-inline-end: var(--_bk-scroll-edges-end, 0px); background: linear-gradient(to left, var(--_bk-scroll-edges-c), transparent); }
  .bk-edge.i.start:dir(rtl) { background: linear-gradient(to left, var(--_bk-scroll-edges-c), transparent); }
  .bk-edge.i.end:dir(rtl) { background: linear-gradient(to right, var(--_bk-scroll-edges-c), transparent); }
  @keyframes bk-edge-show { to { opacity: 1; } }
  @keyframes bk-edge-hide { from { opacity: 1; } to { opacity: 0; } }
  @supports (animation-timeline: scroll()) {
    .bk-edge.start { animation: bk-edge-show linear both; animation-range: 0px var(--_bk-scroll-edges-s); }
    .bk-edge.end { animation: bk-edge-hide linear both; animation-range: calc(100% - var(--_bk-scroll-edges-s)) 100%; }
    .bk-edge.b { animation-timeline: --bk-edges-block; }
    .bk-edge.i { animation-timeline: --bk-edges-inline; }
  }
  @media (forced-colors: active) {
    .bk-edge { background: none !important; }
    .bk-edge.b.start { border-block-start: var(--bk-border-width) solid CanvasText; block-size: 0; }
    .bk-edge.b.end { border-block-end: var(--bk-border-width) solid CanvasText; block-size: 0; }
    .bk-edge.i.start { border-inline-start: var(--bk-border-width) solid CanvasText; inline-size: 0; }
    .bk-edge.i.end { border-inline-end: var(--bk-border-width) solid CanvasText; inline-size: 0; }
  }
`;

/** The two shadows of one axis (`inline` or `block`). Render them in the frame, after the scroller. */
export function scrollEdges(axis: "inline" | "block"): TemplateResult {
  return axis === "inline"
    ? html`<span class="bk-edge i start"></span><span class="bk-edge i end"></span>`
    : html`<span class="bk-edge b start"></span><span class="bk-edge b end"></span>`;
}
