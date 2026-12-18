/**
 * The six base colours and their defaults. More are optional:
 *   --bk-accent-2   a second accent for gradients, highlights and bands (default: the accent)
 *   --bk-accent-3   a third accent (default: the second accent)
 *   --bk-attention  the tone `attention`: something waits for the user (default: the third accent if
 *                   set, else the accent)
 *   --bk-canvas     hue and chroma of the page and its surfaces, in both themes (default: a tint of the
 *                   neutral); the lightness is --bk-bg-light and --bk-bg-dark
 *   --bk-ink        the text and the headings, in both themes (default: a tint of the neutral)
 *   Any base colour can be light-dark(light, dark): a palette names its colours for each theme. The
 *   roles do not change with the theme: the canvas is always the page, the ink always the text.
 *   --bk-ink-lightness  lightness of a dark band (bk-page-section band="ink"): the dark canvas, a step
 *                   above the dark page
 *   --bk-hue-1 … --bk-hue-8  category colours (labels, people, projects: the `hue` attribute)
 * Roles of a palette: the accent fills, marks the current item and colours links; the second accent
 * colours bands, gradients, category colours and chart series; a third accent, when set, is the
 * tone `attention`; the ink colours headings (--bk-text-heading).
 * Every other colour token is derived from them. A palette of five colours sets them at once:
 * applyPalette() in palette.ts.
 */
/** The default category colours (`--bk-hue-1` … `--bk-hue-8`): the hue families of the chart palette. */
export declare const defaultHues: readonly ["#396ed6", "#eb6834", "#00a470", "#c08204", "#d86d96", "#008300", "#6250d6", "#e34948"];
export declare const defaultBaseColors: {
    readonly accent: "oklch(0.55 0.2 264)";
    readonly neutral: "oklch(0.55 0.006 286)";
    readonly success: "oklch(0.58 0.15 150)";
    readonly warning: "oklch(0.78 0.15 75)";
    readonly danger: "oklch(0.58 0.2 25)";
    readonly info: "oklch(0.6 0.13 235)";
};
export declare const tokensCss: string;
/**
 * Puts the tokens into the document once, as the FIRST `<style>` in `<head>`. Called by every
 * component module; safe to call again.
 *
 * Being first matters: it declares `@layer bk.tokens` before any app layer, which makes it the
 * lowest layer of all, and unlayered CSS beats every layer. So whatever an app writes (plain CSS,
 * its own @layer, Tailwind) overrides these defaults. A page that already links dist/tokens.css
 * (marked with `data-bk-tokens`) keeps its own tokens. A page whose bundler put tokens.css into its own
 * stylesheet without the attribute keeps them too: the function finds the marker `--bk-tokens-loaded`
 * on the root and adds nothing.
 */
export declare function adoptTokens(doc?: Document | undefined): void;
//# sourceMappingURL=tokens.d.ts.map