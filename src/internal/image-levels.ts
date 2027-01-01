/** How bright the pixels of a picture are, for each colour. */
export interface ImageLevels {
  /** The number of pixels at each brightness, from dark to bright. The three lists have one length. */
  red: number[];
  green: number[];
  blue: number[];
  /** The part of the pixels (0 to 1) that are black in red, green and blue: their detail is lost. */
  low?: readonly [number, number, number];
  /** The part of the pixels (0 to 1) that are at the maximum in red, green and blue. */
  high?: readonly [number, number, number];
}

/**
 * Counts the levels of a picture for `<bk-chart-levels>`. Draw the picture on a small canvas first (480 × 320 is enough)
 * and give its `getImageData()`. `bins` is the number of steps from dark to bright.
 */
export function imageLevels(image: Pick<ImageData, "data">, bins = 64): ImageLevels {
  const { data } = image, n = Math.max(1, data.length / 4);
  const all = [0, 1, 2].map(() => new Array<number>(bins).fill(0)), low = [0, 0, 0], high = [0, 0, 0];
  for (let i = 0; i < data.length; i += 4) {
    for (let c = 0; c < 3; c++) {
      const v = data[i + c];
      if (v >= 254) high[c]++;
      else if (v <= 2) low[c]++;
      all[c][Math.min(bins - 1, Math.floor((v / 256) * bins))]++;
    }
  }
  const share = (list: number[]) => list.map((v) => v / n) as [number, number, number];
  return { red: all[0], green: all[1], blue: all[2], low: share(low), high: share(high) };
}
