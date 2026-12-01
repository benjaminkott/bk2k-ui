/**
 * Elevation presets: the depth model of the whole UI in a few values. Every component draws its
 * background, border and shadow from the layer tokens (--bk-layer-*), which derive from these
 * knobs, so one preset restyles everything.
 *
 *   applyElevation("flat");                       // whole page
 *   applyElevation("deep", section);              // one subtree (gets data-bk-scope)
 *   applyElevation({ shadowStrength: 0.5, surfaceLift: 0.06 });
 */
export interface ElevationSettings {
  /** 0 = no shadows, 1.5 = default, 2 = deep. */
  shadowStrength: number;
  /** Dark mode: OKLCH lightness added per layer above the page (default 0.06). */
  surfaceLift: number;
  /** Border of raised/overlay/modal layers; "transparent" for borderless. */
  layerBorder: string;
}

export const elevationPresets = {
  soft: { label: "Soft", description: "Default: soft shadows and hairline borders.", settings: { shadowStrength: 1.5, surfaceLift: 0.06, layerBorder: "var(--bk-line)" } },
  flat: { label: "Flat", description: "No shadows; layers separate by borders and tone.", settings: { shadowStrength: 0, surfaceLift: 0.035, layerBorder: "var(--bk-line-mid)" } },
  crisp: { label: "Crisp", description: "Subtle shadows, clear borders: dense tools and tables.", settings: { shadowStrength: 0.5, surfaceLift: 0.04, layerBorder: "var(--bk-line-mid)" } },
  deep: { label: "Deep", description: "Pronounced shadows, no borders: airy, content-first apps.", settings: { shadowStrength: 2, surfaceLift: 0.05, layerBorder: "transparent" } },
  tonal: { label: "Tonal", description: "Depth by surface tone: strong lift in dark mode, faint shadows.", settings: { shadowStrength: 0.35, surfaceLift: 0.07, layerBorder: "transparent" } },
} satisfies Record<string, { label: string; description: string; settings: ElevationSettings }>;

export type ElevationPreset = keyof typeof elevationPresets;

/** Applies a preset or custom settings; returns what was applied. */
export function applyElevation(preset: ElevationPreset | Partial<ElevationSettings>, el: HTMLElement = document.documentElement) {
  const settings: Partial<ElevationSettings> = typeof preset === "string" ? elevationPresets[preset].settings : preset;
  const set = (name: string, v: string | number | undefined) => (v === undefined ? el.style.removeProperty(name) : el.style.setProperty(name, String(v)));
  set("--bk-shadow-strength", settings.shadowStrength);
  set("--bk-surface-lift", settings.surfaceLift);
  set("--bk-layer-border", settings.layerBorder);
  if (el !== document.documentElement) el.setAttribute("data-bk-scope", "");
  return settings;
}
