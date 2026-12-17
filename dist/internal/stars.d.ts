import "../components/bk-icon.js";
/** Registers the solid star `star-filled` once, when no app registered its own. */
export declare function registerSolidStar(): void;
/** The shape of a star: `<icon>-filled` when it is registered, else `icon`. An empty and a filled star then have one shape. */
export declare function starShape(icon: string): string;
/** The two layers of one star: the empty shape and the filled part (`fill` from 0 to 1) on top of it. */
export declare function starLayers(shape: string, fill: number): import("lit-html").TemplateResult<1>;
/**
 * The styles of the star layers. The component sets `--_bk-stars-empty` and `--_bk-stars-filled` (the colours) from its
 * own tokens. The filled layer shows the share `--_bk-stars-fill` of the star, from the start side.
 */
export declare const starStyles: import("lit").CSSResult;
//# sourceMappingURL=stars.d.ts.map