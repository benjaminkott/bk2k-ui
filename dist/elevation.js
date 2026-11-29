export const elevationPresets = {
    soft: { label: "Soft", description: "Default: light shadows and hairline borders.", settings: { shadowStrength: 1, surfaceLift: 0.045, layerBorder: "var(--bk-line)" } },
    flat: { label: "Flat", description: "No shadows; layers separate by borders and tone.", settings: { shadowStrength: 0, surfaceLift: 0.035, layerBorder: "var(--bk-line-mid)" } },
    crisp: { label: "Crisp", description: "Subtle shadows, clear borders: dense tools and tables.", settings: { shadowStrength: 0.5, surfaceLift: 0.04, layerBorder: "var(--bk-line-mid)" } },
    deep: { label: "Deep", description: "Pronounced shadows, no borders: airy, content-first apps.", settings: { shadowStrength: 2, surfaceLift: 0.05, layerBorder: "transparent" } },
    tonal: { label: "Tonal", description: "Depth by surface tone: strong lift in dark mode, faint shadows.", settings: { shadowStrength: 0.35, surfaceLift: 0.07, layerBorder: "transparent" } },
};
/** Applies a preset or custom settings; returns what was applied. */
export function applyElevation(preset, el = document.documentElement) {
    const settings = typeof preset === "string" ? elevationPresets[preset].settings : preset;
    const set = (name, v) => (v === undefined ? el.style.removeProperty(name) : el.style.setProperty(name, String(v)));
    set("--bk-shadow-strength", settings.shadowStrength);
    set("--bk-surface-lift", settings.surfaceLift);
    set("--bk-layer-border", settings.layerBorder);
    if (el !== document.documentElement)
        el.setAttribute("data-bk-scope", "");
    return settings;
}
//# sourceMappingURL=elevation.js.map