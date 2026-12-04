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

export const THEME_STORAGE_KEY = "bk-theme";
export const THEME_CHANGE_EVENT = "bk-theme-change";

/** @internal Resets the one-time warning (tests). */
export const resetThemeWarning = () => { warned = false; };

const isTheme = (v: unknown): v is Theme => v === "system" || v === "light" || v === "dark";

/**
 * The schemes the app supports, read from `<meta name="color-scheme">`. The tokens `light` and `dark` count; `only`
 * and other words are ignored. Without the meta the result is `["light", "dark"]`. An app that composes a theme
 * switch hides it when the result has one entry.
 */
export function supportedThemes(): Array<"light" | "dark"> {
  const content = document.querySelector<HTMLMetaElement>('meta[name="color-scheme" i]')?.content ?? "";
  const words = content.toLowerCase().split(/[\s,]+/);
  const light = words.includes("light");
  const dark = words.includes("dark");
  if (light && !dark) return ["light"];
  if (dark && !light) return ["dark"];
  return ["light", "dark"];
}

let warned = false;

/** The current choice ("system" when nothing is forced). */
export function getTheme(root: HTMLElement = document.documentElement): Theme {
  const t = root.dataset.theme;
  return t === "light" || t === "dark" ? t : "system";
}

/** The scheme actually shown right now: the forced one, or what the OS prefers. */
export function resolvedTheme(root: HTMLElement = document.documentElement): "light" | "dark" {
  const only = supportedThemes();
  if (only.length === 1) return only[0];
  const t = getTheme(root);
  if (t !== "system") return t;
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** Applies a theme, stores it (unless `persist: false`) and notifies all switchers. */
export function setTheme(theme: Theme, { persist = true, storageKey = THEME_STORAGE_KEY, root = document.documentElement } = {}) {
  const only = supportedThemes();
  if (only.length === 1 && theme !== only[0]) {
    if (!warned) {
      warned = true;
      console.warn(`bk-ui: the app supports only the ${only[0]} scheme (meta color-scheme). setTheme("${theme}") has no effect.`);
    }
    return;
  }
  if (theme === "system") delete root.dataset.theme;
  else root.dataset.theme = theme;
  if (persist) {
    try {
      theme === "system" ? localStorage.removeItem(storageKey) : localStorage.setItem(storageKey, theme);
    } catch { /* storage blocked: the choice does not persist */ }
  }
  window.dispatchEvent(new CustomEvent<Theme>(THEME_CHANGE_EVENT, { detail: theme }));
}

/** Restores the stored theme. Returns it. With one supported scheme it sets that scheme and ignores the stored choice. */
export function initTheme(storageKey = THEME_STORAGE_KEY): Theme {
  let stored: unknown = null;
  try {
    stored = localStorage.getItem(storageKey);
  } catch { /* ignore */ }
  const only = supportedThemes();
  const theme = only.length === 1 ? only[0] : isTheme(stored) ? stored : "system";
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
export async function applyWithTransition(change: () => void | Promise<void>): Promise<void> {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || typeof document.startViewTransition !== "function") {
    await change();
    return;
  }
  await document.startViewTransition(change).finished.catch(() => { /* skipped: the change ran anyway */ });
}
