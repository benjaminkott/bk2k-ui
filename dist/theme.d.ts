/**
 * Colour scheme switching: "system" follows the OS, "light"/"dark" force one by setting
 * `data-theme` on `<html>` (see tokens.ts). The choice is stored in localStorage. There is no
 * component for it: offer the three values in a `<bk-segmented>` or a `<bk-menu>` of radio items and
 * call `setTheme()` in its `change`/`select`. `bk-theme-change` on `window` says that it changed.
 *
 * Avoid a flash of the wrong theme: call initTheme() as early as possible, or put this inline in
 * `<head>` before any stylesheet:
 *
 * ```html
 * <script>try{const t=localStorage.getItem("bk-theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch{}</script>
 * ```
 */
export type Theme = "system" | "light" | "dark";
export declare const THEME_STORAGE_KEY = "bk-theme";
export declare const THEME_CHANGE_EVENT = "bk-theme-change";
/** The current choice ("system" when nothing is forced). */
export declare function getTheme(root?: HTMLElement): Theme;
/** The scheme actually shown right now: the forced one, or what the OS prefers. */
export declare function resolvedTheme(root?: HTMLElement): "light" | "dark";
/** Applies a theme, stores it (unless `persist: false`) and notifies all switchers. */
export declare function setTheme(theme: Theme, { persist, storageKey, root }?: {
    persist?: boolean | undefined;
    root?: HTMLElement | undefined;
    storageKey?: string | undefined;
}): void;
/** Restores the stored theme. Returns it. */
export declare function initTheme(storageKey?: string): Theme;
//# sourceMappingURL=theme.d.ts.map