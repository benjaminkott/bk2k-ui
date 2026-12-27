/** The pictures over the length of a clip: which one shows where, when each has its own ratio of width and height. */

/** Pictures side by side that are the same one: its index, and how many times it repeats. */
export interface PictureRun {
  index: number;
  times: number;
}

/**
 * The runs of a row. `tiles` is the number of pictures that the box has room for (the last one can be cut). Each place shows
 * the picture of its middle: `from` and `to` are the ends of the box as parts of the length of the pictures, 0 to 1. Outside of it, the first or
 * the last picture goes on.
 */
export function pictureRuns(count: number, tiles: number, from = 0, to = 1): PictureRun[] {
  const runs: PictureRun[] = [];
  if (count < 1 || !(tiles > 0)) return runs;
  if (count === 1) return [{ index: 0, times: Math.ceil(tiles) }];
  for (let i = 0; i < tiles; i++) {
    const middle = (i + Math.min(i + 1, tiles)) / 2 / tiles;
    const index = Math.min(count - 1, Math.max(0, Math.floor((from + (to - from) * middle) * count)));
    const last = runs.at(-1);
    if (last?.index === index) last.times++;
    else runs.push({ index, times: 1 });
  }
  return runs;
}

/** An address as a CSS value. */
export const cssUrl = (src: string) => `url("${src.replace(/["\\\n\r\f]/g, (c) => `\\${c.charCodeAt(0).toString(16)} `)}")`;
