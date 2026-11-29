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
import { palettes, paletteTokens } from "./palettes.js";
/** The colours of a palette as custom properties, for a preset. */
const colours = (name) => paletteTokens(palettes[name].colors);
export const presets = {
    neutral: {
        label: "Neutral",
        description: "The default: near-black accent on zinc greys, quiet lines, medium corners.",
        tokens: {},
    },
    ink: {
        label: "Ink & Signal",
        description: "Warm paper and ink, one bright signal colour, sharp corners, strong lines, small capital labels.",
        tokens: {
            "--bk-accent": "oklch(0.63 0.21 36)",
            "--bk-neutral": "oklch(0.55 0.012 70)",
            "--bk-bg-light": "0.975",
            "--bk-bg-dark": "0.16",
            "--bk-radius-scale": "0.5",
            "--bk-radius-chip": "var(--bk-radius-xs)",
            "--bk-line-strength": "1.4",
            "--bk-shadow-strength": "0.3",
            "--bk-label-transform": "uppercase",
            "--bk-label-tracking": "0.06em",
            "--bk-label-weight": "var(--bk-weight-semibold)",
            "--bk-weight-heading": "var(--bk-weight-bold)",
        },
    },
    soft: {
        label: "Soft Depth",
        description: "Cool canvas, raised surfaces with soft shadows, round corners, airy spacing, slower motion, a flat indigo accent.",
        tokens: {
            "--bk-accent": "oklch(0.55 0.2 278)",
            "--bk-neutral": "oklch(0.55 0.02 270)",
            "--bk-bg-light": "0.962",
            "--bk-bg-dark": "0.17",
            "--bk-surface-lift": "0.06",
            "--bk-radius-scale": "1.4",
            "--bk-radius-chip": "var(--bk-radius-full)",
            "--bk-radius-control": "var(--bk-radius-lg)",
            "--bk-line-strength": "0.6",
            "--bk-shadow-strength": "1.5",
            "--bk-space-scale": "1.1",
            "--bk-control-scale": "1.08",
            "--bk-motion": "1.3",
            "--bk-current-tint": "1",
        },
    },
    graphite: {
        label: "Graphite",
        description: "Technical and dense: graphite greys, small corners, flat, compact controls, a teal signal, IBM Plex.",
        tokens: {
            "--bk-accent": "oklch(0.58 0.11 200)",
            "--bk-neutral": "oklch(0.55 0.008 240)",
            "--bk-bg-light": "0.98",
            "--bk-bg-dark": "0.14",
            "--bk-font": '"IBM Plex Sans", system-ui, sans-serif',
            "--bk-font-mono": '"IBM Plex Mono", ui-monospace, monospace',
            "--bk-radius-scale": "0.35",
            "--bk-shadow-strength": "0",
            "--bk-line-strength": "1.2",
            "--bk-space-scale": "0.85",
            "--bk-control-scale": "0.9",
            "--bk-text-scale": "0.95",
            "--bk-label-transform": "uppercase",
            "--bk-label-tracking": "0.04em",
            "--bk-motion": "0.6",
            "--bk-field-fill": "1",
        },
    },
    editorial: {
        label: "Editorial",
        description: "A newspaper: red and navy on cream, a serif for display and headings, almost square corners, no shadows, small capital labels.",
        tokens: {
            ...colours("fiery-ocean"),
            "--bk-font-display": '"Source Serif 4 Variable", Georgia, serif',
            "--bk-font-heading": '"Source Serif 4 Variable", Georgia, serif',
            "--bk-weight-display": "var(--bk-weight-semibold)",
            "--bk-weight-heading": "var(--bk-weight-semibold)",
            "--bk-tracking-display": "-0.01em",
            "--bk-radius-scale": "0.25",
            "--bk-shadow-strength": "0",
            "--bk-control-shadow-strength": "0",
            "--bk-line-strength": "1.3",
            "--bk-label-transform": "uppercase",
            "--bk-label-tracking": "0.08em",
            "--bk-group-label-transform": "uppercase",
        },
    },
    meadow: {
        label: "Meadow",
        description: "Pastel and friendly: sage, straw and caramel, pill controls, vivid soft tints, soft shadows, airy spacing.",
        tokens: {
            ...colours("summer-fields"),
            "--bk-radius-scale": "1.6",
            "--bk-radius-control": "var(--bk-radius-full)",
            "--bk-radius-chip": "var(--bk-radius-full)",
            "--bk-tint": "1",
            "--bk-current-tint": "1",
            "--bk-line-strength": "0.6",
            "--bk-shadow-strength": "1.3",
            "--bk-space-scale": "1.15",
            "--bk-weight-heading": "var(--bk-weight-bold)",
            "--bk-motion": "1.3",
        },
    },
    harbour: {
        label: "Harbour",
        description: "A calm tool: harbour blue and petrol on stone, IBM Plex, compact controls, an accent tint on the current item, translucent lines.",
        tokens: {
            ...colours("harbour"),
            "--bk-font": '"IBM Plex Sans", system-ui, sans-serif',
            "--bk-font-mono": '"IBM Plex Mono", ui-monospace, monospace',
            "--bk-radius-scale": "0.7",
            "--bk-control-scale": "0.94",
            "--bk-current-tint": "1",
            "--bk-line-translucent": "1",
            "--bk-shadow-strength": "0.6",
            "--bk-field-fill": "1",
        },
    },
    poster: {
        label: "Poster",
        description: "Loud: a signal red on dusk greys, heavy upper-case display type, square corners, strong lines, a red-to-rose gradient with a glow.",
        tokens: {
            ...colours("signal"),
            "--bk-weight-display": "800",
            "--bk-weight-heading": "var(--bk-weight-bold)",
            "--bk-transform-display": "uppercase",
            "--bk-tracking-display": "-0.03em",
            "--bk-radius-scale": "0",
            "--bk-line-strength": "1.8",
            "--bk-gradient": "1",
            "--bk-glow-strength": "0.6",
            "--bk-control-weight": "var(--bk-weight-semibold)",
            "--bk-label-weight": "var(--bk-weight-semibold)",
        },
    },
};
const applied = new WeakMap();
/**
 * Sets a preset (by name, or a list of properties) on an element. Properties of the preset set
 * before on the same element are removed first. An element other than `<html>` gets
 * `data-bk-scope`, so the colours and sizes are derived again inside it.
 */
export function applyPreset(preset, el = document.documentElement) {
    const tokens = typeof preset === "string" ? presets[preset].tokens : preset;
    for (const name of applied.get(el) ?? [])
        el.style.removeProperty(name);
    for (const [name, value] of Object.entries(tokens))
        el.style.setProperty(name, value);
    applied.set(el, Object.keys(tokens));
    if (el !== el.ownerDocument.documentElement && !el.hasAttribute("data-theme"))
        el.setAttribute("data-bk-scope", "");
    return tokens;
}
//# sourceMappingURL=presets.js.map