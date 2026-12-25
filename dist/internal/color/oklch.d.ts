/**
 * Small, dependency-free colour maths: parse a CSS colour (hex, rgb(), oklch(), color(srgb …)),
 * convert between OKLCH and sRGB, composite with alpha and compute WCAG 2 contrast.
 *
 * Used by the palette helpers (hue distance) and by the token contrast tests. Conversions follow
 * Björn Ottosson's OKLab reference; out-of-gamut colours are clipped per channel, like Chromium
 * paints them.
 */
/** sRGB channels, gamma-encoded, 0..1, plus alpha. */
export type Rgba = [r: number, g: number, b: number, alpha: number];
export type Oklch = {
    l: number;
    c: number;
    h: number;
    alpha: number;
};
/** Linear-light sRGB → gamma-encoded. */
export declare const encode: (v: number) => number;
/** Gamma-encoded sRGB → linear-light. */
export declare const decode: (v: number) => number;
/** OKLCH → gamma-encoded sRGB, unclipped (channels outside 0..1 mean out of gamut). */
export declare function oklchToSrgb({ l, c, h, alpha }: Oklch): Rgba;
/** Gamma-encoded sRGB → OKLCH. */
export declare function srgbToOklch([r, g, b, alpha]: Rgba): Oklch;
/**
 * Parses the colour formats a browser's getComputedStyle returns, plus the usual authoring ones:
 * #rgb(a), #rrggbb(aa), rgb()/rgba(), oklch(), color(srgb …). Returns sRGB (clipped) or null.
 */
export declare function parseColor(input: string): Rgba | null;
/** `fg` with its alpha painted over an opaque `bg`, blended in gamma-encoded sRGB like the browser does. */
export declare function over(fg: Rgba, bg: Rgba): Rgba;
/** WCAG 2 relative luminance. */
export declare const luminance: ([r, g, b]: Rgba) => number;
/** WCAG 2 contrast ratio, 1..21. */
export declare function contrast(a: Rgba, b: Rgba): number;
/** Shortest distance between two hues in degrees, 0..180. */
export declare const hueDistance: (a: number, b: number) => number;
//# sourceMappingURL=oklch.d.ts.map