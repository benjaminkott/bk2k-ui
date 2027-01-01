/** The name of a frame or an area on a picture: a button that chooses it. `bk-image-crops` and `bk-image-areas` share it. */
export declare const pictureTag: import("lit").CSSResult;
/**
 * The top of each tag as a CSS length, so that no tag covers another one. A tag begins at its own place (0 to 1 of the picture). When a tag
 * above it ends lower, it begins there. CSS compares the two at the real height of the picture, so nothing measures the layout.
 */
export declare function tagTops(places: readonly {
    x: number;
    y: number;
    label: string;
}[]): string[];
//# sourceMappingURL=picture-tags.d.ts.map