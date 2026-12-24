/**
 * Typefaces: the fonts of an app in a few custom properties. An app chooses two fonts freely: a font for the headings
 * (with the display text and the labels) and a font for the text. The two can be the same font. Each choice sets the
 * font families, the weights, the case and the tracking of its role. It sets no colour and no form: any fonts go with
 * any palette (palettes.ts) and any look, shape or density (looks.ts).
 *
 *   import { applyFonts } from "@bk2k/ui/typefaces.js";
 *   applyFonts({ heading: "serif", text: "inter" });   // whole page (`<html>`)
 *   applyFonts({ heading: "condensed" }, sectionEl);    // one role, one subtree (gets data-bk-scope)
 *
 * The library loads only Inter and JetBrains Mono (fonts.css). The app loads the other fonts, for example with the
 * packages of Fontsource: `@fontsource/ibm-plex-sans`, `@fontsource/ibm-plex-mono`,
 * `@fontsource-variable/figtree`, `@fontsource-variable/source-serif-4`, `@fontsource/bagel-fat-one`, `@fontsource/barlow-condensed`.
 * Apply the fonts after a look: a look can set fonts too, and the last one wins.
 * The tokens are also a plain list of properties: copy them into the CSS of an app.
 */
export type TypefaceTokens = Record<`--bk-${string}`, string>;
/** A font and what it sets in each role that it can have. A font without `text` is for the headings only. */
export interface Font {
    label: string;
    description: string;
    /** The tokens of the role of the headings (on top of the values of the library). */
    heading: TypefaceTokens;
    /** The tokens of the role of the text. */
    text?: TypefaceTokens;
}
/** The fonts for the two roles. */
export declare const fonts: {
    inter: {
        label: string;
        description: string;
        heading: {
            "--bk-font-display": string;
            "--bk-font-heading": string;
        };
        text: {};
    };
    plex: {
        label: string;
        description: string;
        heading: {
            "--bk-font-display": string;
            "--bk-font-heading": string;
            "--bk-tracking-display": string;
            "--bk-tracking-heading": string;
        };
        text: {
            "--bk-font": string;
            "--bk-font-mono": string;
        };
    };
    figtree: {
        label: string;
        description: string;
        heading: {
            "--bk-font-display": string;
            "--bk-font-heading": string;
            "--bk-weight-display": string;
            "--bk-weight-heading": string;
        };
        text: {
            "--bk-font": string;
        };
    };
    serif: {
        label: string;
        description: string;
        heading: {
            "--bk-font-display": string;
            "--bk-font-heading": string;
            "--bk-tracking-display": string;
            "--bk-tracking-heading": string;
        };
        text: {
            "--bk-font": string;
        };
    };
    condensed: {
        label: string;
        description: string;
        heading: {
            "--bk-font-display": string;
            "--bk-font-heading": string;
            "--bk-font-label": string;
            "--bk-weight-display": string;
            "--bk-weight-heading": string;
            "--bk-transform-display": string;
            "--bk-transform-heading": string;
            "--bk-tracking-display": string;
            "--bk-tracking-heading": string;
            "--bk-label-transform": string;
            "--bk-label-tracking": string;
        };
    };
    bagel: {
        label: string;
        description: string;
        heading: {
            "--bk-font-display": string;
            "--bk-font-heading": string;
            "--bk-weight-display": string;
            "--bk-weight-heading": string;
            "--bk-transform-display": string;
            "--bk-transform-heading": string;
            "--bk-tracking-display": string;
            "--bk-tracking-heading": string;
            "--bk-label-transform": string;
            "--bk-label-tracking": string;
        };
    };
    mono: {
        label: string;
        description: string;
        heading: {
            "--bk-font-display": string;
            "--bk-font-heading": string;
            "--bk-tracking-heading": string;
        };
    };
    "plex-mono": {
        label: string;
        description: string;
        heading: {
            "--bk-font-display": string;
            "--bk-font-heading": string;
            "--bk-tracking-heading": string;
        };
    };
};
export type FontName = keyof typeof fonts;
/** The fonts that can be the font of the text. */
export type TextFontName = {
    [K in FontName]: (typeof fonts)[K] extends {
        text: TypefaceTokens;
    } ? K : never;
}[FontName];
/** The tokens of a font in the role of the headings: a complete set for the headings and the labels. */
export declare function headingTokens(font: FontName): TypefaceTokens;
/** The tokens of a font in the role of the text. */
export declare function textTokens(font: TextFontName): TypefaceTokens;
/** The tokens of a choice of fonts. A role without a font keeps the fonts that the app set. */
export declare function fontTokens({ heading, text }: {
    heading?: FontName;
    text?: TextFontName;
}): TypefaceTokens;
/**
 * Sets a font for the headings and a font for the text on an element. The function first removes the properties
 * that it set before on the same element. An element other than `<html>` gets `data-bk-scope`, so the type ramp
 * derives again inside it.
 */
export declare function applyFonts(choice: {
    heading?: FontName;
    text?: TextFontName;
}, el?: HTMLElement): TypefaceTokens;
//# sourceMappingURL=typefaces.d.ts.map