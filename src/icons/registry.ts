import { brandIcons } from "#bk/icons/brands.js";

/**
 * Icon registry. Icons are SVG strings keyed by name; <bk-icon name="..."> looks them up here.
 * Each icon of the core set is a module of its own (`@bk2k/ui/icons/<name>.js`) that registers it: a component
 * imports the icons that it draws, an app the icons that its markup names, or `@bk2k/ui/icons/core.js` for all of
 * them. The brand marks (src/icons/brands.ts: `windows`, `linux`, `macos`) are always registered, except in a bundle with the
 * condition `bk-static` (USAGE.md): there an app registers the marks that it uses. Apps add their own icons, for
 * example straight from Material Symbols:
 *
 *   import rocket from "@material-symbols/svg-400/rounded/rocket_launch.svg?raw";
 *   registerIcons({ rocket });
 *
 * Any SVG works; draw it with `currentColor` or leave fill unset.
 */
const icons = new Map<string, string>(Object.entries(brandIcons));
const listeners = new Set<() => void>();

export function registerIcons(map: Record<string, string>) {
  for (const [name, svg] of Object.entries(map)) icons.set(name, svg);
  for (const fn of listeners) fn();
}

export function getIcon(name: string) {
  return icons.get(name);
}

export function iconNames() {
  return [...icons.keys()].sort();
}

/** Called after registerIcons(), so icons rendered before their registration update. */
export function onIconsChanged(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
