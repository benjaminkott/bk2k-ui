/**
 * A QR code encoder (ISO/IEC 18004), byte mode, versions 1 to 40, all four error correction levels. No dependency.
 * `encodeQr(text)` returns the module matrix; `qrPath()` draws it as one SVG path.
 *
 * Steps: UTF-8 bytes → data codewords (mode, count, data, terminator, padding) → Reed-Solomon blocks over GF(256)
 * → interleave → place in the matrix around the function patterns (finders, timing, alignment, format, version) →
 * pick the mask with the lowest penalty.
 */
export type QrErrorCorrection = "L" | "M" | "Q" | "H";
export interface QrCode {
    /** Modules per side (21 for version 1, 177 for version 40). */
    size: number;
    version: number;
    mask: number;
    /** `modules[y][x]` is true for a dark module. */
    modules: boolean[][];
}
/**
 * Encodes text. `ecc` is the level (default `M`: about 15 % of the code can be damaged). `mask` forces one of the 8
 * mask patterns (for tests); by default the function picks the best one. Throws a `RangeError` when the text is too long for
 * version 40 at that level.
 */
export declare function encodeQr(text: string, ecc?: QrErrorCorrection, mask?: number): QrCode;
/** The dark modules as one SVG path (`M x y h w v1 h-w z` per horizontal run), `offset` modules from the edge (the quiet zone). */
export declare function qrPath(code: QrCode, offset?: number): string;
//# sourceMappingURL=qr.d.ts.map