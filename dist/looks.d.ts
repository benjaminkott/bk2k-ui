/**
 * Looks: the form of an app in a few custom properties. A look sets the knobs of form
 * in tokens.ts (corners, spacing, control size, text size, lines, shadows, motion, fonts, label and
 * heading style) and no colour. The colours come from a palette (palettes.ts), so any look goes
 * with any palette. Every component follows; no component CSS changes.
 *
 *   import { applyLook } from "@bk2k/ui/looks.js";
 *   import { applyPalette } from "@bk2k/ui/palettes.js";
 *   applyLook("editorial"); applyPalette("fiery-ocean");   // whole page (`<html>`)
 *   applyLook("soft", sectionEl);                           // one subtree (gets data-bk-scope)
 *   applyLook({ "--bk-radius-scale": "0.5" });
 *
 * A look is also a plain list of properties: copy it into the CSS of an app.
 */
import type { PaletteName } from "./palettes.js";
export type LookTokens = Record<`--bk-${string}`, string>;
export interface Look {
    label: string;
    description: string;
    /** The palette the look was made with (palettes.ts); a suggestion, `applyLook` does not set it. */
    palette?: PaletteName;
    tokens: LookTokens;
}
export declare const looks: {
    default: {
        label: string;
        description: string;
        tokens: {};
    };
    sharp: {
        label: string;
        description: string;
        palette: "sunset";
        tokens: {
            "--bk-radius-scale": string;
            "--bk-radius-chip": string;
            "--bk-line-strength": string;
            "--bk-shadow-strength": string;
            "--bk-label-transform": string;
            "--bk-label-tracking": string;
            "--bk-label-weight": string;
            "--bk-weight-heading": string;
        };
    };
    soft: {
        label: string;
        description: string;
        palette: "indigo";
        tokens: {
            "--bk-radius-chip": string;
            "--bk-radius-control": string;
            "--bk-line-strength": string;
            "--bk-space-scale": string;
            "--bk-control-scale": string;
            "--bk-motion": string;
        };
    };
    dense: {
        label: string;
        description: string;
        palette: "ocean";
        tokens: {
            "--bk-font": string;
            "--bk-font-mono": string;
            "--bk-radius-scale": string;
            "--bk-shadow-strength": string;
            "--bk-line-strength": string;
            "--bk-space-scale": string;
            "--bk-control-scale": string;
            "--bk-text-scale": string;
            "--bk-label-transform": string;
            "--bk-label-tracking": string;
            "--bk-motion": string;
            "--bk-field-fill": string;
        };
    };
    editorial: {
        label: string;
        description: string;
        palette: "fiery-ocean";
        tokens: {
            "--bk-font-display": string;
            "--bk-font-heading": string;
            "--bk-weight-display": string;
            "--bk-weight-heading": string;
            "--bk-tracking-display": string;
            "--bk-radius-scale": string;
            "--bk-shadow-strength": string;
            "--bk-control-shadow-strength": string;
            "--bk-line-strength": string;
            "--bk-label-transform": string;
            "--bk-label-tracking": string;
            "--bk-group-label-transform": string;
        };
    };
    rounded: {
        label: string;
        description: string;
        palette: "summer-fields";
        tokens: {
            "--bk-radius-scale": string;
            "--bk-radius-control": string;
            "--bk-radius-chip": string;
            "--bk-line-strength": string;
            "--bk-shadow-strength": string;
            "--bk-space-scale": string;
            "--bk-weight-heading": string;
            "--bk-motion": string;
        };
    };
    calm: {
        label: string;
        description: string;
        palette: "harbour";
        tokens: {
            "--bk-font": string;
            "--bk-font-mono": string;
            "--bk-radius-scale": string;
            "--bk-control-scale": string;
            "--bk-line-translucent": string;
            "--bk-shadow-strength": string;
            "--bk-field-fill": string;
        };
    };
    poster: {
        label: string;
        description: string;
        palette: "signal";
        tokens: {
            "--bk-weight-display": string;
            "--bk-weight-heading": string;
            "--bk-transform-display": string;
            "--bk-tracking-display": string;
            "--bk-radius-scale": string;
            "--bk-line-strength": string;
            "--bk-control-weight": string;
            "--bk-label-weight": string;
        };
    };
};
export type LookName = keyof typeof looks;
/**
 * Sets a look (by name, or a list of properties) on an element. The function first removes
 * properties of the look that it set before on the same element. An element other than `<html>` gets
 * `data-bk-scope`, so the colours and sizes derive again inside it.
 */
export declare function applyLook(look: LookName | LookTokens, el?: HTMLElement): LookTokens;
//# sourceMappingURL=looks.d.ts.map