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
    /** 0 = no shadows, 1 = default, 2 = deep. */
    shadowStrength: number;
    /** Dark mode: OKLCH lightness added per layer above the page (default 0.045). */
    surfaceLift: number;
    /** Border of raised/overlay/modal layers; "transparent" for borderless. */
    layerBorder: string;
}
export declare const elevationPresets: {
    soft: {
        label: string;
        description: string;
        settings: {
            shadowStrength: number;
            surfaceLift: number;
            layerBorder: string;
        };
    };
    flat: {
        label: string;
        description: string;
        settings: {
            shadowStrength: number;
            surfaceLift: number;
            layerBorder: string;
        };
    };
    crisp: {
        label: string;
        description: string;
        settings: {
            shadowStrength: number;
            surfaceLift: number;
            layerBorder: string;
        };
    };
    deep: {
        label: string;
        description: string;
        settings: {
            shadowStrength: number;
            surfaceLift: number;
            layerBorder: string;
        };
    };
    tonal: {
        label: string;
        description: string;
        settings: {
            shadowStrength: number;
            surfaceLift: number;
            layerBorder: string;
        };
    };
};
export type ElevationPreset = keyof typeof elevationPresets;
/** Applies a preset or custom settings; returns what was applied. */
export declare function applyElevation(preset: ElevationPreset | Partial<ElevationSettings>, el?: HTMLElement): Partial<ElevationSettings>;
//# sourceMappingURL=elevation.d.ts.map