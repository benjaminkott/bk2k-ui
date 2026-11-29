import { type BaseColors, type PaletteName } from "./palettes.js";
export declare const PALETTE_STORAGE_KEY = "bk-palette";
export declare const TEXT_SCALE_STORAGE_KEY = "bk-text-scale";
export declare const APPEARANCE_CHANGE_EVENT = "bk-appearance-change";
/** A palette preset by name, or base colours of your own. */
export type PaletteChoice = PaletteName | Partial<BaseColors>;
export interface AppearanceDetail {
    palette?: PaletteChoice;
    textScale?: number;
}
interface SetOptions {
    /** Store the choice in localStorage (default true). */
    persist?: boolean;
    storageKey?: string;
    root?: HTMLElement;
}
/** The palette in use: a preset name, or the base colours set with `setPalette`. */
export declare function getPalette(): PaletteChoice;
/** Applies a palette to `<html>` (the default `neutral` clears the inline colours), stores it and notifies. */
export declare function setPalette(choice: PaletteChoice, { persist, storageKey, root }?: SetOptions): void;
/** The text size factor in use (1 = default). */
export declare function getTextScale(root?: HTMLElement): number;
/** Scales all text, icons and controls (the `--bk-text-scale` knob on `<html>`), stores it and notifies. */
export declare function setTextScale(scale: number, { persist, storageKey, root }?: SetOptions): void;
export interface InitAppearanceOptions {
    themeKey?: string;
    paletteKey?: string;
    textScaleKey?: string;
    /** Follow changes made in other windows and tabs (default true). */
    sync?: boolean;
}
/** Restores theme, palette and text size from localStorage and (by default) keeps other windows in step. */
export declare function initAppearance({ themeKey, paletteKey, textScaleKey, sync }?: InitAppearanceOptions): {
    theme: string;
    palette: PaletteChoice;
    textScale: number;
};
export {};
//# sourceMappingURL=appearance.d.ts.map