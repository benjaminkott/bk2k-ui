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
export declare function imageLevels(image: Pick<ImageData, "data">, bins?: number): ImageLevels;
//# sourceMappingURL=image-levels.d.ts.map