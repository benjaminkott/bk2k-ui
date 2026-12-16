import { THEME_STORAGE_KEY, setTheme, supportedThemes } from "./theme.js";
import { applyPalette, palettes } from "./palettes.js";
const PALETTE_STORAGE_KEY = "bk-palette";
const TEXT_SCALE_STORAGE_KEY = "bk-text-scale";
const APPEARANCE_CHANGE_EVENT = "bk-appearance-change";
let palette = "neutral";
const store = (key, value) => {
  try {
    value === null ? localStorage.removeItem(key) : localStorage.setItem(key, value);
  } catch {
  }
};
const read = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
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
  } catch {
    return null;
  }
};
function getPalette() {
  return palette;
}
function setPalette(choice, { persist = true, storageKey = PALETTE_STORAGE_KEY, root = document.documentElement } = {}) {
  palette = choice;
  applyPalette(choice === "neutral" ? {} : choice, root);
  if (persist)
    store(storageKey, choice === "neutral" ? null : typeof choice === "string" ? choice : JSON.stringify(choice));
  notify({ palette: choice });
}
function getTextScale(root = document.documentElement) {
  const v = parseFloat(root.style.getPropertyValue("--bk-text-scale"));
  return Number.isFinite(v) && v > 0 ? v : 1;
}
function setTextScale(scale, { persist = true, storageKey = TEXT_SCALE_STORAGE_KEY, root = document.documentElement } = {}) {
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
function initAppearance({ themeKey = THEME_STORAGE_KEY, paletteKey = PALETTE_STORAGE_KEY, textScaleKey = TEXT_SCALE_STORAGE_KEY, sync = true } = {}) {
  const only = supportedThemes();
  const stored = read(themeKey) ?? "system";
  const theme = only.length === 1 ? only[0] : stored;
  setTheme(theme === "light" || theme === "dark" ? theme : "system", { persist: false, storageKey: themeKey });
  setPalette(parsePalette(read(paletteKey)) ?? "neutral", { persist: false, storageKey: paletteKey });
  setTextScale(parseFloat(read(textScaleKey) ?? "1"), { persist: false, storageKey: textScaleKey });
  if (syncing)
    window.removeEventListener("storage", syncing);
  syncing = void 0;
  if (sync) {
    syncing = (e) => {
      if (e.storageArea !== localStorage)
        return;
      if (e.key === themeKey) {
        if (supportedThemes().length === 1)
          return;
        setTheme(e.newValue === "light" || e.newValue === "dark" ? e.newValue : "system", { persist: false, storageKey: themeKey });
      } else if (e.key === paletteKey)
        setPalette(parsePalette(e.newValue) ?? "neutral", { persist: false, storageKey: paletteKey });
      else if (e.key === textScaleKey)
        setTextScale(parseFloat(e.newValue ?? "1"), { persist: false, storageKey: textScaleKey });
    };
    window.addEventListener("storage", syncing);
  }
  return { theme: theme === "light" || theme === "dark" ? theme : "system", palette: getPalette(), textScale: getTextScale() };
}
export {
  APPEARANCE_CHANGE_EVENT,
  PALETTE_STORAGE_KEY,
  TEXT_SCALE_STORAGE_KEY,
  getPalette,
  getTextScale,
  initAppearance,
  setPalette,
  setTextScale
};
//# sourceMappingURL=appearance.js.map
