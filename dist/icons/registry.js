import { brandIcons } from "#bk/icons/brands.js";
const icons = new Map(Object.entries(brandIcons));
const listeners = /* @__PURE__ */ new Set();
function registerIcons(map) {
  for (const [name, svg] of Object.entries(map))
    icons.set(name, svg);
  for (const fn of listeners)
    fn();
}
function getIcon(name) {
  return icons.get(name);
}
function iconNames() {
  return [...icons.keys()].sort();
}
function onIconsChanged(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
export {
  getIcon,
  iconNames,
  onIconsChanged,
  registerIcons
};
//# sourceMappingURL=registry.js.map
