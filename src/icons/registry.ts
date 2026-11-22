import { brandIcons } from "./brands.js";
import { coreIcons } from "./core.js";

/**
 * Icon registry. Icons are SVG strings keyed by name; <bk-icon name="..."> looks them up here.
 * The core set (src/icons/core.ts) and the brand marks (src/icons/brands.ts: `windows`, `linux`) are always
 * registered. Apps add their own, for example straight
 * from Material Symbols:
 *
 *   import rocket from "@material-symbols/svg-400/rounded/rocket_launch.svg?raw";
 *   registerIcons({ rocket });
 *
 * Any SVG works; it should draw with `currentColor` or leave fill unset.
 */
const icons = new Map<string, string>(Object.entries({ ...coreIcons, ...brandIcons }));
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
