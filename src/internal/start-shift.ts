import { currentLengths } from "./resolve-length.js";

/**
 * How far the lead visual of a navigation row moves into the padding of the row, in px (0 or below). A visual wider than
 * the icon column (an avatar, a logo, a picture) moves half its extra width, so its centre is the centre of the icons. It
 * keeps a distance of `--bk-space-1` from the edge of the row: the tint of the row has an edge there. Call it where the layout is read.
 */
export function startShift(visual: HTMLElement, row: Element | null): number {
  const column = parseFloat(getComputedStyle(visual).minInlineSize) || 0, half = (visual.getBoundingClientRect().width - column) / 2;
  if (half <= 0 || !row) return 0;
  const room = (parseFloat(getComputedStyle(row).paddingInlineStart) || 0) - currentLengths(visual, { "--bk-space-1": 4 })["--bk-space-1"];
  return -Math.max(0, Math.round(Math.min(half, room)));
}
