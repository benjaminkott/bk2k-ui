/** The name of a frame or an area on a picture: a button that chooses it. `bk-image-crops` and `bk-image-areas` share it. */
export declare const pictureTag: import("lit").CSSResult;
/** How many tags before this one begin at the same place (0 to 1 of the picture): the tag moves down by so many rows. */
export declare function tagRows(places: readonly {
    x: number;
    y: number;
}[]): number[];
//# sourceMappingURL=picture-tags.d.ts.map