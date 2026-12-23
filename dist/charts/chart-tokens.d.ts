/** The categorical palette, light and dark steps per slot (validated hex values). */
export declare const CHART_PALETTE: readonly [{
    readonly slot: 1;
    readonly hue: "blue";
    readonly light: "#396ed6";
    readonly dark: "#4e83e7";
}, {
    readonly slot: 2;
    readonly hue: "orange";
    readonly light: "#eb6834";
    readonly dark: "#d95926";
}, {
    readonly slot: 3;
    readonly hue: "aqua";
    readonly light: "#00a470";
    readonly dark: "#199e70";
}, {
    readonly slot: 4;
    readonly hue: "ochre";
    readonly light: "#c08204";
    readonly dark: "#c98500";
}, {
    readonly slot: 5;
    readonly hue: "magenta";
    readonly light: "#d86d96";
    readonly dark: "#d55181";
}, {
    readonly slot: 6;
    readonly hue: "green";
    readonly light: "#008300";
    readonly dark: "#008300";
}, {
    readonly slot: 7;
    readonly hue: "violet";
    readonly light: "#6250d6";
    readonly dark: "#9085e9";
}, {
    readonly slot: 8;
    readonly hue: "red";
    readonly light: "#e34948";
    readonly dark: "#e66767";
}];
/** Output of validate_palette.js for CHART_PALETTE (adjacent pairs), per mode and surface. */
export declare const CHART_PALETTE_VALIDATION: readonly [{
    readonly mode: "light";
    readonly surface: "--bk-surface";
    readonly hex: "#ffffff";
    readonly band: "PASS · all 8 inside L 0.43–0.77";
    readonly chroma: "PASS · all 8 ≥ 0.1";
    readonly cvd: "PASS · worst adjacent ochre↔aqua ΔE 9.0 (protan)";
    readonly normal: "PASS · worst adjacent magenta↔ochre ΔE 17.5";
    readonly contrast: "PASS · all 8 ≥ 3:1";
}, {
    readonly mode: "light";
    readonly surface: "--bk-bg";
    readonly hex: "#f9fafb";
    readonly band: "PASS · all 8 inside L 0.43–0.77";
    readonly chroma: "PASS · all 8 ≥ 0.1";
    readonly cvd: "PASS · worst adjacent ochre↔aqua ΔE 9.0 (protan)";
    readonly normal: "PASS · worst adjacent magenta↔ochre ΔE 17.5";
    readonly contrast: "PASS · all 8 ≥ 3:1";
}, {
    readonly mode: "dark";
    readonly surface: "--bk-surface";
    readonly hex: "#18191d";
    readonly band: "PASS · all 8 inside L 0.48–0.67";
    readonly chroma: "PASS · all 8 ≥ 0.1";
    readonly cvd: "PASS · worst adjacent ochre↔aqua ΔE 8.4 (protan)";
    readonly normal: "PASS · worst adjacent magenta↔ochre ΔE 19.3";
    readonly contrast: "PASS · all 8 ≥ 3:1";
}, {
    readonly mode: "dark";
    readonly surface: "--bk-bg";
    readonly hex: "#0e0f12";
    readonly band: "PASS · all 8 inside L 0.48–0.67";
    readonly chroma: "PASS · all 8 ≥ 0.1";
    readonly cvd: "PASS · worst adjacent ochre↔aqua ΔE 8.4 (protan)";
    readonly normal: "PASS · worst adjacent magenta↔ochre ΔE 19.3";
    readonly contrast: "PASS · all 8 ≥ 3:1";
}];
/** Number of categorical slots. The chart draws series past it in --bk-chart-other: fold them into "Other". */
export declare const CHART_SLOTS: 8;
/** The CSS colour of categorical slot `index` (0-based); past the eighth, the de-emphasis grey. */
export declare const slotColor: (index: number) => string;
export declare const chartTokensCss: string;
/**
 * Puts the chart tokens into the document once, as a constructed sheet in `adoptedStyleSheets`. A strict
 * Content Security Policy (`style-src 'self'`) blocks a `<style>` element, but not a constructed sheet.
 * The function adopts the global tokens first, so the layer `bk.tokens` stays the first layer of the page.
 * It adds nothing when the page links `tokens.css` (which holds the chart tokens) or already has them.
 * You can call it again. On a server (no document) it does nothing.
 */
export declare function adoptChartTokens(doc?: Document | undefined): void;
//# sourceMappingURL=chart-tokens.d.ts.map