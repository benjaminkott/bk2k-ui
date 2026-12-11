import { css, html, type TemplateResult } from "lit";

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
export const scrollEdgeStyles = css`
  .bk-edges { timeline-scope: --bk-edges-block, --bk-edges-inline; }
  .bk-edges-viewport {
    --_bk-scroll-edges-s: var(--_bk-scroll-edges-size, var(--bk-space-8));
    --_bk-scroll-edges-si: calc(var(--_bk-scroll-edges-s) * var(--_bk-scroll-edges-inline, 1));
    --_bk-scroll-edges-sb: calc(var(--_bk-scroll-edges-s) * var(--_bk-scroll-edges-block, 0));
    --_bk-scroll-edges-p0: var(--_bk-scroll-edges-start, 0px);
    --_bk-scroll-edges-p1: var(--_bk-scroll-edges-end, 0px);
    scroll-timeline: --bk-edges-block block, --bk-edges-inline inline;
    /* A focused item that the row scrolls into view stops outside the fade. */
    scroll-padding-inline: calc(var(--_bk-scroll-edges-p0) + var(--_bk-scroll-edges-si)) calc(var(--_bk-scroll-edges-p1) + var(--_bk-scroll-edges-si));
    scroll-padding-block: var(--_bk-scroll-edges-sb);
  }
  .bk-edge { position: absolute; pointer-events: none; opacity: 0; z-index: 3; }
  .bk-edge.b { inset-inline: 0; block-size: 0; }
  .bk-edge.i { inset-block: 0; inline-size: 0; }
  .bk-edge.b.start { inset-block-start: 0; }
  .bk-edge.b.end { inset-block-end: 0; }
  .bk-edge.i.start { inset-inline-start: var(--_bk-scroll-edges-start, 0px); }
  .bk-edge.i.end { inset-inline-end: var(--_bk-scroll-edges-end, 0px); }
  @keyframes bk-edge-show { to { opacity: 1; } }
  @keyframes bk-edge-hide { from { opacity: 1; } to { opacity: 0; } }
  @keyframes bk-edges-is { from { --_bk-scroll-edges-is: 0px; } to { --_bk-scroll-edges-is: var(--_bk-scroll-edges-si); } }
  @keyframes bk-edges-ie { from { --_bk-scroll-edges-ie: var(--_bk-scroll-edges-si); } to { --_bk-scroll-edges-ie: 0px; } }
  @keyframes bk-edges-bs { from { --_bk-scroll-edges-bs: 0px; } to { --_bk-scroll-edges-bs: var(--_bk-scroll-edges-sb); } }
  @keyframes bk-edges-be { from { --_bk-scroll-edges-be: var(--_bk-scroll-edges-sb); } to { --_bk-scroll-edges-be: 0px; } }
  @supports (animation-timeline: scroll()) {
    .bk-edge.start { animation: bk-edge-show linear both; animation-range: 0px var(--_bk-scroll-edges-s, var(--bk-space-8)); }
    .bk-edge.end { animation: bk-edge-hide linear both; animation-range: calc(100% - var(--_bk-scroll-edges-s, var(--bk-space-8))) 100%; }
    .bk-edge.b { animation-timeline: --bk-edges-block; }
    .bk-edge.i { animation-timeline: --bk-edges-inline; }
    .bk-edge { --_bk-scroll-edges-s: var(--_bk-scroll-edges-size, var(--bk-space-8)); }
    /* The fade lengths (registered lengths, 0px without a scroll range) follow the scroll position. Each gradient is
       opaque between the fades, and transparent at an edge that hides content. */
    .bk-edges-viewport {
      animation: bk-edges-is linear both, bk-edges-ie linear both, bk-edges-bs linear both, bk-edges-be linear both;
      animation-timeline: --bk-edges-inline, --bk-edges-inline, --bk-edges-block, --bk-edges-block;
      animation-range: 0px var(--_bk-scroll-edges-s), calc(100% - var(--_bk-scroll-edges-s)) 100%, 0px var(--_bk-scroll-edges-s), calc(100% - var(--_bk-scroll-edges-s)) 100%;
      --_bk-scroll-edges-dir: to right;
      mask-image:
        linear-gradient(var(--_bk-scroll-edges-dir),
          #000 var(--_bk-scroll-edges-p0), transparent var(--_bk-scroll-edges-p0),
          #000 calc(var(--_bk-scroll-edges-p0) + var(--_bk-scroll-edges-is)),
          #000 calc(100% - var(--_bk-scroll-edges-p1) - var(--_bk-scroll-edges-ie)),
          transparent calc(100% - var(--_bk-scroll-edges-p1)), #000 calc(100% - var(--_bk-scroll-edges-p1))),
        linear-gradient(to bottom, transparent, #000 var(--_bk-scroll-edges-bs), #000 calc(100% - var(--_bk-scroll-edges-be)), transparent);
      mask-composite: intersect;
    }
    .bk-edges-viewport:dir(rtl) { --_bk-scroll-edges-dir: to left; }
  }
  @media (forced-colors: active) {
    .bk-edges-viewport { mask-image: none; }
    .bk-edge.b.start { border-block-start: var(--bk-border-width) solid CanvasText; }
    .bk-edge.b.end { border-block-end: var(--bk-border-width) solid CanvasText; }
    .bk-edge.i.start { border-inline-start: var(--bk-border-width) solid CanvasText; }
    .bk-edge.i.end { border-inline-end: var(--bk-border-width) solid CanvasText; }
  }
`;

/**
 * Registers the fade lengths as lengths: only a registered custom property can animate. A registration is global, so
 * the shadow roots of all components share it. The server has no `CSS`, and a second registration throws.
 */
function registerFades() {
  if (typeof CSS === "undefined" || !("registerProperty" in CSS)) return;
  for (const name of ["is", "ie", "bs", "be"]) {
    try {
      CSS.registerProperty({ name: `--_bk-scroll-edges-${name}`, syntax: "<length>", inherits: false, initialValue: "0px" });
    } catch { /* registered before (a second copy of the library) */ }
  }
}
registerFades();

/** The marks of one axis (`inline` or `block`), for forced colours. Render them in the frame, after the scroller. */
export function scrollEdges(axis: "inline" | "block"): TemplateResult {
  return axis === "inline"
    ? html`<span class="bk-edge i start"></span><span class="bk-edge i end"></span>`
    : html`<span class="bk-edge b start"></span><span class="bk-edge b end"></span>`;
}
