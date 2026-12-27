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
export declare function pictureRuns(count: number, tiles: number, from?: number, to?: number): PictureRun[];
/** An address as a CSS value. */
export declare const cssUrl: (src: string) => string;
//# sourceMappingURL=picture-row.d.ts.map