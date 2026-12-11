import { css, html } from "lit";
const scrollEdgeStyles = css`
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
function scrollEdges(axis) {
  return axis === "inline" ? html`<span class="bk-edge i start"></span><span class="bk-edge i end"></span>` : html`<span class="bk-edge b start"></span><span class="bk-edge b end"></span>`;
}
export {
  scrollEdgeStyles,
  scrollEdges
};
//# sourceMappingURL=scroll-edges.js.map
