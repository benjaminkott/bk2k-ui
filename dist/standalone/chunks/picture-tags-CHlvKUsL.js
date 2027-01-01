import "./look-DOEVNJBy.js";
import { ct as e } from "./base-s3v2ML2a.js";
// dist/internal/picture-tags.js
var t = e`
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
function n(e) {
	return e.map((t, n) => e.slice(0, n).filter((e) => Math.abs(e.x - t.x) < .25 && Math.abs(e.y - t.y) < .1).length);
}
export { n, t };
