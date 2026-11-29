export const THEME_STORAGE_KEY = "bk-theme";
export const THEME_CHANGE_EVENT = "bk-theme-change";
const isTheme = (v) => v === "system" || v === "light" || v === "dark";
/** The current choice ("system" when nothing is forced). */
export function getTheme(root = document.documentElement) {
    const t = root.dataset.theme;
    return t === "light" || t === "dark" ? t : "system";
}
/** The scheme actually shown right now: the forced one, or what the OS prefers. */
export function resolvedTheme(root = document.documentElement) {
    const t = getTheme(root);
    if (t !== "system")
        return t;
    return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
/** Applies a theme, stores it (unless `persist: false`) and notifies all switchers. */
export function setTheme(theme, { persist = true, storageKey = THEME_STORAGE_KEY, root = document.documentElement } = {}) {
    if (theme === "system")
        delete root.dataset.theme;
    else
        root.dataset.theme = theme;
    if (persist) {
        try {
            theme === "system" ? localStorage.removeItem(storageKey) : localStorage.setItem(storageKey, theme);
        }
        catch { /* storage blocked: the choice just doesn't persist */ }
    }
    window.dispatchEvent(new CustomEvent(THEME_CHANGE_EVENT, { detail: theme }));
}
/** Restores the stored theme. Returns it. */
export function initTheme(storageKey = THEME_STORAGE_KEY) {
    let stored = null;
    try {
        stored = localStorage.getItem(storageKey);
    }
    catch { /* ignore */ }
    const theme = isTheme(stored) ? stored : "system";
    setTheme(theme, { persist: false, storageKey });
    return theme;
}
/**
 * Runs a change of the whole page (a theme switch, a list reorder) inside a view transition, so the old and the new
 * state cross-fade instead of flashing. Without `document.startViewTransition`, or with reduced motion, the change
 * runs at once. Resolves when the change and its transition are done.
 *
 * ```ts
 * applyWithTransition(() => setTheme("dark"));
 * ```
 */
export async function applyWithTransition(change) {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || typeof document.startViewTransition !== "function") {
        await change();
        return;
    }
    await document.startViewTransition(change).finished.catch(() => { });
}
//# sourceMappingURL=theme.js.map