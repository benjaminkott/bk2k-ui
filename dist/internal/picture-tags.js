import { css } from "lit";
const pictureTag = css`
  .tag {
    position: absolute; z-index: 1; display: inline-flex; align-items: center; min-block-size: calc(var(--bk-line-height-tight) + 2 * var(--bk-space-1));
    margin: 0; padding: 0 var(--bk-space-2); border: 0; border-radius: var(--bk-radius-sm); white-space: nowrap; cursor: pointer; pointer-events: auto;
    background: var(--_bk-picture-tag-bg); color: var(--_bk-picture-tag-fg);
    font: inherit; font-size: var(--bk-text-xs); line-height: var(--bk-line-height-tight); font-weight: var(--bk-weight-medium);
  }
  /* A finger gets a larger area; the tag stays small on the picture. */
  .tag::after { content: ""; position: absolute; inset: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
  .tag[aria-pressed="true"] { background: var(--_bk-picture-tag-chosen-bg); color: var(--_bk-picture-tag-chosen-fg); }
  @media (hover: hover) { .tag:hover { background-image: linear-gradient(var(--bk-hover), var(--bk-hover)); } }
  .tag:active { background-image: linear-gradient(var(--bk-pressed), var(--bk-pressed)); }
  .tag:focus { outline: none; }
  .tag:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
  @media (forced-colors: active) { .tag { border: var(--bk-border-width) solid ButtonText; } .tag[aria-pressed="true"] { forced-color-adjust: none; background: Highlight; color: HighlightText; } }
`;
function tagRows(places) {
  return places.map((p, i) => places.slice(0, i).filter((q) => Math.abs(q.x - p.x) < 0.25 && Math.abs(q.y - p.y) < 0.1).length);
}
export {
  pictureTag,
  tagRows
};
//# sourceMappingURL=picture-tags.js.map
