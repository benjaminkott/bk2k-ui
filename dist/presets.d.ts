/**
 * Presets: the character of an app in a few custom properties. A preset sets base colours and the
 * knobs of tokens.ts (page lightness, corners, density, control size, lines, shadows, motion,
 * label and heading style). Every component follows; no component CSS changes.
 *
 *   import { applyPreset } from "@bk2k/ui/presets.js";
 *   applyPreset("ink");                              // whole page (`<html>`)
 *   applyPreset("soft", sectionEl);                  // one subtree (gets data-bk-scope)
 *   applyPreset({ "--bk-accent": "#e8590c", "--bk-radius-scale": "0.5" });
 *
 * A preset is also a plain list of properties: copy it into the CSS of an app.
 */
export type PresetTokens = Record<`--bk-${string}`, string>;
export interface Preset {
    label: string;
    description: string;
    tokens: PresetTokens;
}
export declare const presets: {
    neutral: {
        label: string;
        description: string;
        tokens: {};
    };
    ink: {
        label: string;
        description: string;
        tokens: {
            "--bk-accent": string;
            "--bk-neutral": string;
            "--bk-bg-light": string;
            "--bk-bg-dark": string;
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
        tokens: {
            "--bk-accent": string;
            "--bk-accent-2": string;
            "--bk-gradient": string;
            "--bk-neutral": string;
            "--bk-bg-light": string;
            "--bk-bg-dark": string;
            "--bk-surface-lift": string;
            "--bk-radius-scale": string;
            "--bk-radius-chip": string;
            "--bk-radius-control": string;
            "--bk-line-strength": string;
            "--bk-shadow-strength": string;
            "--bk-space-scale": string;
            "--bk-control-scale": string;
            "--bk-motion": string;
            "--bk-current-tint": string;
            "--bk-glow-strength": string;
        };
    };
    graphite: {
        label: string;
        description: string;
        tokens: {
            "--bk-accent": string;
            "--bk-neutral": string;
            "--bk-bg-light": string;
            "--bk-bg-dark": string;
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
};
export type PresetName = keyof typeof presets;
/**
 * Sets a preset (by name, or a list of properties) on an element. Properties of the preset set
 * before on the same element are removed first. An element other than `<html>` gets
 * `data-bk-scope`, so the colours and sizes are derived again inside it.
 */
export declare function applyPreset(preset: PresetName | PresetTokens, el?: HTMLElement): PresetTokens;
//# sourceMappingURL=presets.d.ts.map