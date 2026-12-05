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
export const looks = {
    default: {
        label: "Default",
        description: "Round corners, soft shadows, quiet lines, Inter.",
        tokens: {},
    },
    sharp: {
        label: "Sharp",
        description: "Sharp corners, strong lines, few shadows, small capital labels, bold headings.",
        palette: "sunset",
        tokens: {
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
        label: "Soft",
        description: "The default with more room: airy spacing, larger controls, rounder controls and chips, quiet lines, slower motion.",
        palette: "indigo",
        tokens: {
            "--bk-radius-chip": "var(--bk-radius-full)",
            "--bk-radius-control": "var(--bk-radius-lg)",
            "--bk-line-strength": "0.6",
            "--bk-space-scale": "1.1",
            "--bk-control-scale": "1.08",
            "--bk-motion": "1.3",
        },
    },
    dense: {
        label: "Dense",
        description: "Technical and dense: small corners, flat, compact controls, filled fields, IBM Plex.",
        palette: "ocean",
        tokens: {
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
        description: "A newspaper: a serif for display and headings, almost square corners, no shadows, small capital labels.",
        palette: "fiery-ocean",
        tokens: {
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
    rounded: {
        label: "Rounded",
        description: "Friendly: pill controls, round corners, soft shadows, airy spacing, slower motion.",
        palette: "summer-fields",
        tokens: {
            "--bk-radius-scale": "1.6",
            "--bk-radius-control": "var(--bk-radius-full)",
            "--bk-radius-chip": "var(--bk-radius-full)",
            "--bk-line-strength": "0.6",
            "--bk-shadow-strength": "1.3",
            "--bk-space-scale": "1.15",
            "--bk-weight-heading": "var(--bk-weight-bold)",
            "--bk-motion": "1.3",
        },
    },
    calm: {
        label: "Calm",
        description: "A calm tool: IBM Plex, compact controls, translucent lines, filled fields.",
        palette: "harbour",
        tokens: {
            "--bk-font": '"IBM Plex Sans", system-ui, sans-serif',
            "--bk-font-mono": '"IBM Plex Mono", ui-monospace, monospace',
            "--bk-radius-scale": "0.7",
            "--bk-control-scale": "0.94",
            "--bk-line-translucent": "1",
            "--bk-shadow-strength": "0.6",
            "--bk-field-fill": "1",
        },
    },
    poster: {
        label: "Poster",
        description: "Loud: heavy upper-case display type, square corners, strong lines, bold controls.",
        palette: "signal",
        tokens: {
            "--bk-weight-display": "var(--bk-weight-extrabold)",
            "--bk-weight-heading": "var(--bk-weight-bold)",
            "--bk-transform-display": "uppercase",
            "--bk-tracking-display": "-0.03em",
            "--bk-radius-scale": "0",
            "--bk-line-strength": "1.8",
            "--bk-control-weight": "var(--bk-weight-semibold)",
            "--bk-label-weight": "var(--bk-weight-semibold)",
        },
    },
};
const applied = new WeakMap();
/**
 * Sets a look (by name, or a list of properties) on an element. The function first removes
 * properties of the look that it set before on the same element. An element other than `<html>` gets
 * `data-bk-scope`, so the colours and sizes derive again inside it.
 */
export function applyLook(look, el = document.documentElement) {
    const tokens = typeof look === "string" ? looks[look].tokens : look;
    for (const name of applied.get(el) ?? [])
        el.style.removeProperty(name);
    for (const [name, value] of Object.entries(tokens))
        el.style.setProperty(name, value);
    applied.set(el, Object.keys(tokens));
    if (el !== el.ownerDocument.documentElement && !el.hasAttribute("data-theme"))
        el.setAttribute("data-bk-scope", "");
    return tokens;
}
//# sourceMappingURL=looks.js.map