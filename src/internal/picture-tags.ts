import { css } from "lit";

/** The name of a frame or an area on a picture: a button that chooses it. `bk-image-crops` and `bk-image-areas` share it. */
export const pictureTag = css`
  .tag {
    --_bk-picture-tag-row: (max(var(--bk-target-min), var(--bk-line-height-tight) + 2 * var(--bk-space-1)) + var(--bk-space-1));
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

/** The narrowest picture that the distance of two tags is made for, and the width of a tag: its letters and its padding, in px. */
const NARROW = 360, LETTER = 7, PADDING = 16;

/**
 * The top of each tag as a CSS length, so that no tag covers another one. A tag begins at its own place (0 to 1 of the picture). When a tag
 * above it ends lower, it begins there. CSS compares the two at the real height of the picture, so nothing measures the layout.
 */
export function tagTops(places: readonly { x: number; y: number; label: string }[]): string[] {
  const order = places.map((_, i) => i).sort((a, b) => places[a].y - places[b].y || a - b);
  /** For each tag: the places that push it down, with the number of rows below each. */
  const from = new Map<number, Map<number, number>>();
  for (const i of order) {
    const { x, y, label } = places[i], rows = new Map([[y, 0]]);
    for (const [j, above] of from) {
      const near = Math.min(0.6, Math.max(0.25, (Math.max(label.length, places[j].label.length) * LETTER + PADDING) / NARROW));
      if (Math.abs(places[j].x - x) < near) for (const [at, n] of above) rows.set(at, Math.max(rows.get(at) ?? 0, n + 1));
    }
    from.set(i, rows);
  }
  return places.map((_, i) => `max(${[...from.get(i)!].map(([at, n]) => `${at * 100}% + ${n} * var(--_bk-picture-tag-row)`).join(", ")})`);
}
