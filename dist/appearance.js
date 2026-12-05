/**
 * The appearance a user chooses: colour scheme (theme.ts), palette and text size. Each setter
 * applies the choice to `<html>`, stores it in localStorage (unless `persist: false`, for example when the
 * app keeps settings on its server and only applies what the server pushes) and fires
 * `bk-appearance-change` on `window`, so every picker on the page follows.
 *
 * With `<meta name="color-scheme" content="light">` (or `dark`) the app has one scheme: `initAppearance()` sets it and
 * ignores the stored choice (see `supportedThemes()` in theme.ts).
 *
 * `initAppearance()` restores all three as early as possible and keeps other windows and tabs of
 * the app in step (the `storage` event): a change in one window shows in all.
 *
 * ```ts
 * import { initAppearance, setPalette, setTextScale } from "@bk2k/ui/appearance.js";
 * initAppearance();
 * setPalette("ocean");
 * setTextScale(1.15);
 * ```
 */
import { THEME_STORAGE_KEY, setTheme, supportedThemes } from "./theme.js";
import { applyPalette, palettes } from "./palettes.js";
export const PALETTE_STORAGE_KEY = "bk-palette";
export const TEXT_SCALE_STORAGE_KEY = "bk-text-scale";
export const APPEARANCE_CHANGE_EVENT = "bk-appearance-change";
let palette = "neutral";
const store = (key, value) => {
    try {
        value === null ? localStorage.removeItem(key) : localStorage.setItem(key, value);
    }
    catch { /* storage blocked: the choice does not persist */ }
};
const read = (key) => {
    try {
        return localStorage.getItem(key);
    }
    catch {
        return null;
    }
};
const notify = (detail) => window.dispatchEvent(new CustomEvent(APPEARANCE_CHANGE_EVENT, { detail }));
const isPaletteName = (v) => typeof v === "string" && v in palettes;
const parsePalette = (raw) => {
    if (!raw)
        return null;
    if (isPaletteName(raw))
        return raw;
    try {
        const colors = JSON.parse(raw);
        return colors && typeof colors === "object" ? colors : null;
    }
    catch {
        return null;
    }
};
/** The palette in use: a palette name, or the base colours set with `setPalette`. */
export function getPalette() {
    return palette;
}
/** Applies a palette to `<html>` (the default `neutral` clears the inline colours), stores it and notifies. */
export function setPalette(choice, { persist = true, storageKey = PALETTE_STORAGE_KEY, root = document.documentElement } = {}) {
    palette = choice;
    applyPalette(choice === "neutral" ? {} : choice, root);
    if (persist)
        store(storageKey, choice === "neutral" ? null : typeof choice === "string" ? choice : JSON.stringify(choice));
    notify({ palette: choice });
}
/** The text size factor in use (1 = default). */
export function getTextScale(root = document.documentElement) {
    const v = parseFloat(root.style.getPropertyValue("--bk-text-scale"));
    return Number.isFinite(v) && v > 0 ? v : 1;
}
/** Scales all text, icons and controls (the `--bk-text-scale` knob on `<html>`), stores it and notifies. */
export function setTextScale(scale, { persist = true, storageKey = TEXT_SCALE_STORAGE_KEY, root = document.documentElement } = {}) {
    const value = Number.isFinite(scale) && scale > 0 ? scale : 1;
    if (value === 1)
        root.style.removeProperty("--bk-text-scale");
    else
        root.style.setProperty("--bk-text-scale", String(value));
    if (persist)
        store(storageKey, value === 1 ? null : String(value));
    notify({ textScale: value });
}
let syncing;
/** Restores theme, palette and text size from localStorage and (by default) keeps other windows in step. */
export function initAppearance({ themeKey = THEME_STORAGE_KEY, paletteKey = PALETTE_STORAGE_KEY, textScaleKey = TEXT_SCALE_STORAGE_KEY, sync = true } = {}) {
    const only = supportedThemes();
    const stored = read(themeKey) ?? "system";
    const theme = only.length === 1 ? only[0] : stored;
    setTheme(theme === "light" || theme === "dark" ? theme : "system", { persist: false, storageKey: themeKey });
    setPalette(parsePalette(read(paletteKey)) ?? "neutral", { persist: false, storageKey: paletteKey });
    setTextScale(parseFloat(read(textScaleKey) ?? "1"), { persist: false, storageKey: textScaleKey });
    if (syncing)
        window.removeEventListener("storage", syncing);
    syncing = undefined;
    if (sync) {
        syncing = (e) => {
            if (e.storageArea !== localStorage)
                return;
            if (e.key === themeKey) {
                if (supportedThemes().length === 1)
                    return;
                setTheme(e.newValue === "light" || e.newValue === "dark" ? e.newValue : "system", { persist: false, storageKey: themeKey });
            }
            else if (e.key === paletteKey)
                setPalette(parsePalette(e.newValue) ?? "neutral", { persist: false, storageKey: paletteKey });
            else if (e.key === textScaleKey)
                setTextScale(parseFloat(e.newValue ?? "1"), { persist: false, storageKey: textScaleKey });
        };
        window.addEventListener("storage", syncing);
    }
    return { theme: theme === "light" || theme === "dark" ? theme : "system", palette: getPalette(), textScale: getTextScale() };
}
//# sourceMappingURL=appearance.js.map