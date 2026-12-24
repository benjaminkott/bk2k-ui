const THEME_STORAGE_KEY = "bk-theme";
const THEME_CHANGE_EVENT = "bk-theme-change";
const resetThemeWarning = () => {
  warned = false;
};
const isTheme = (v) => v === "system" || v === "light" || v === "dark";
function supportedThemes() {
  const content = document.querySelector('meta[name="color-scheme" i]')?.content ?? "";
  const words = content.toLowerCase().split(/[\s,]+/);
  const light = words.includes("light");
  const dark = words.includes("dark");
  if (light && !dark)
    return ["light"];
  if (dark && !light)
    return ["dark"];
  return ["light", "dark"];
}
let warned = false;
function getTheme(root = document.documentElement) {
  const t = root.dataset.theme;
  return t === "light" || t === "dark" ? t : "system";
}
function resolvedTheme(root = document.documentElement) {
  const only = supportedThemes();
  if (only.length === 1)
    return only[0];
  const t = getTheme(root);
  if (t !== "system")
    return t;
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
function setTheme(theme, { persist = true, storageKey = THEME_STORAGE_KEY, root = document.documentElement } = {}) {
  const only = supportedThemes();
  if (only.length === 1 && theme !== only[0]) {
    if (!warned) {
      warned = true;
      console.warn(`bk-ui: the app supports only the ${only[0]} scheme (meta color-scheme). setTheme("${theme}") has no effect.`);
    }
    return;
  }
  if (theme === "system")
    delete root.dataset.theme;
  else
    root.dataset.theme = theme;
  if (persist) {
    try {
      theme === "system" ? localStorage.removeItem(storageKey) : localStorage.setItem(storageKey, theme);
    } catch {
    }
  }
  window.dispatchEvent(new CustomEvent(THEME_CHANGE_EVENT, { detail: theme }));
}
function initTheme(storageKey = THEME_STORAGE_KEY) {
  let stored = null;
  try {
    stored = localStorage.getItem(storageKey);
  } catch {
  }
  const only = supportedThemes();
  const theme = only.length === 1 ? only[0] : isTheme(stored) ? stored : "system";
  setTheme(theme, { persist: false, storageKey });
  return theme;
}
async function applyWithTransition(change) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || typeof document.startViewTransition !== "function") {
    await change();
    return;
  }
  await document.startViewTransition(change).finished.catch(() => {
  });
}
export {
  THEME_CHANGE_EVENT,
  THEME_STORAGE_KEY,
  applyWithTransition,
  getTheme,
  initTheme,
  resetThemeWarning,
  resolvedTheme,
  setTheme,
  supportedThemes
};
//# sourceMappingURL=theme.js.map
