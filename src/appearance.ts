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
import { THEME_STORAGE_KEY, setTheme, supportedThemes, type Theme } from "./theme.js";
import { applyPalette, palettes, type BaseColors, type PaletteName } from "./palettes.js";

export const PALETTE_STORAGE_KEY = "bk-palette";
export const TEXT_SCALE_STORAGE_KEY = "bk-text-scale";
export const APPEARANCE_CHANGE_EVENT = "bk-appearance-change";

/** A palette by name, or base colours of your own. */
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

let palette: PaletteChoice = "neutral";

const store = (key: string, value: string | null) => {
  try {
    value === null ? localStorage.removeItem(key) : localStorage.setItem(key, value);
  } catch { /* storage blocked: the choice does not persist */ }
};
const read = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const notify = (detail: AppearanceDetail) => window.dispatchEvent(new CustomEvent<AppearanceDetail>(APPEARANCE_CHANGE_EVENT, { detail }));

const isPaletteName = (v: unknown): v is PaletteName => typeof v === "string" && v in palettes;
const parsePalette = (raw: string | null): PaletteChoice | null => {
  if (!raw) return null;
  if (isPaletteName(raw)) return raw;
  try {
    const colors = JSON.parse(raw);
    return colors && typeof colors === "object" ? (colors as Partial<BaseColors>) : null;
  } catch {
    return null;
  }
};

/** The palette in use: a palette name, or the base colours set with `setPalette`. */
export function getPalette(): PaletteChoice {
  return palette;
}

/** Applies a palette to `<html>` (the default `neutral` clears the inline colours), stores it and notifies. */
export function setPalette(choice: PaletteChoice, { persist = true, storageKey = PALETTE_STORAGE_KEY, root = document.documentElement }: SetOptions = {}) {
  palette = choice;
  applyPalette(choice === "neutral" ? {} : choice, root);
  if (persist) store(storageKey, choice === "neutral" ? null : typeof choice === "string" ? choice : JSON.stringify(choice));
  notify({ palette: choice });
}

/** The text size factor in use (1 = default). */
export function getTextScale(root: HTMLElement = document.documentElement): number {
  const v = parseFloat(root.style.getPropertyValue("--bk-text-scale"));
  return Number.isFinite(v) && v > 0 ? v : 1;
}

/** Scales all text, icons and controls (the `--bk-text-scale` knob on `<html>`), stores it and notifies. */
export function setTextScale(scale: number, { persist = true, storageKey = TEXT_SCALE_STORAGE_KEY, root = document.documentElement }: SetOptions = {}) {
  const value = Number.isFinite(scale) && scale > 0 ? scale : 1;
  if (value === 1) root.style.removeProperty("--bk-text-scale");
  else root.style.setProperty("--bk-text-scale", String(value));
  if (persist) store(storageKey, value === 1 ? null : String(value));
  notify({ textScale: value });
}

export interface InitAppearanceOptions {
  themeKey?: string;
  paletteKey?: string;
  textScaleKey?: string;
  /** Follow changes made in other windows and tabs (default true). */
  sync?: boolean;
}

let syncing: ((e: StorageEvent) => void) | undefined;

/** Restores theme, palette and text size from localStorage and (by default) keeps other windows in step. */
export function initAppearance({ themeKey = THEME_STORAGE_KEY, paletteKey = PALETTE_STORAGE_KEY, textScaleKey = TEXT_SCALE_STORAGE_KEY, sync = true }: InitAppearanceOptions = {}) {
  const only = supportedThemes();
  const stored = (read(themeKey) as Theme | null) ?? "system";
  const theme = only.length === 1 ? only[0] : stored;
  setTheme(theme === "light" || theme === "dark" ? theme : "system", { persist: false, storageKey: themeKey });
  setPalette(parsePalette(read(paletteKey)) ?? "neutral", { persist: false, storageKey: paletteKey });
  setTextScale(parseFloat(read(textScaleKey) ?? "1"), { persist: false, storageKey: textScaleKey });
  if (syncing) window.removeEventListener("storage", syncing);
  syncing = undefined;
  if (sync) {
    syncing = (e: StorageEvent) => {
      if (e.storageArea !== localStorage) return;
      if (e.key === themeKey) { if (supportedThemes().length === 1) return; setTheme(e.newValue === "light" || e.newValue === "dark" ? e.newValue : "system", { persist: false, storageKey: themeKey }); }
      else if (e.key === paletteKey) setPalette(parsePalette(e.newValue) ?? "neutral", { persist: false, storageKey: paletteKey });
      else if (e.key === textScaleKey) setTextScale(parseFloat(e.newValue ?? "1"), { persist: false, storageKey: textScaleKey });
    };
    window.addEventListener("storage", syncing);
  }
  return { theme: theme === "light" || theme === "dark" ? theme : "system", palette: getPalette(), textScale: getTextScale() };
}
