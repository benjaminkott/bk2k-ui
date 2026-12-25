/** The lowest lightness (OKLab L) that the viewer draws: the grey of black is #404040. */
export declare const MIN_LIGHTNESS = 0.37;
/** The highest lightness (OKLab L) that the viewer draws: the grey of white is #e4e4e4. */
export declare const MAX_LIGHTNESS = 0.92;
type Rgb = [number, number, number];
/**
 * Limits the lightness of a colour in linear sRGB (0 to 1), as three stores colours. It keeps the hue: it sets the
 * OKLab L to the limit and keeps a and b. A colour outside sRGB then loses chroma until it fits. A colour between the
 * limits stays exactly as it is.
 */
export declare function limitLightness(r: number, g: number, b: number): Rgb;
export {};
//# sourceMappingURL=lightness.d.ts.map