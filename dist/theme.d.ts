/**
 * Colour scheme switching: "system" follows the OS, "light"/"dark" force one by setting
 * `data-theme` on `<html>` (see tokens.ts). The module stores the choice in localStorage. There is no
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
/**
 * An app that supports one scheme only declares it with `<meta name="color-scheme" content="light">` (or `dark`) and
 * writes the same value in `data-theme` on `<html>`. Without the meta, or with `light dark`, both schemes work.
 */
export declare const THEME_STORAGE_KEY = "bk-theme";
export declare const THEME_CHANGE_EVENT = "bk-theme-change";
/** @internal Resets the one-time warning (tests). */
export declare const resetThemeWarning: () => void;
/**
 * The schemes the app supports, read from `<meta name="color-scheme">`. The tokens `light` and `dark` count; `only`
 * and other words are ignored. Without the meta the result is `["light", "dark"]`. An app that composes a theme
 * switch hides it when the result has one entry.
 */
export declare function supportedThemes(): Array<"light" | "dark">;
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
/** Restores the stored theme. Returns it. With one supported scheme it sets that scheme and ignores the stored choice. */
export declare function initTheme(storageKey?: string): Theme;
/**
 * Runs a change of the whole page (a theme switch, a list reorder) inside a view transition, so the old and the new
 * state cross-fade instead of flashing. Without `document.startViewTransition`, or with reduced motion, the change
 * runs at once. Resolves when the change and its transition are done.
 *
 * ```ts
 * applyWithTransition(() => setTheme("dark"));
 * ```
 */
export declare function applyWithTransition(change: () => void | Promise<void>): Promise<void>;
//# sourceMappingURL=theme.d.ts.map