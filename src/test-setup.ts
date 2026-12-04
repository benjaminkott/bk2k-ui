// Loaded before every test file (vitest.config.ts).
import { afterEach } from "vitest";
// The German texts, which an app imports itself (`@bk2k/ui/i18n/de.js`), so the tests of German texts find them.
import "./i18n/de.js";

// A component draws only the icons that it imports itself (scripts/icon-imports.mjs). An icon that a test renders
// without its import fails the test, so a missing import shows here and not in an app.
const unknownIcons = new Set<string>();
// The names of the core set (the modules are not loaded): a name outside the set was never an icon of the library.
const core = new Set(Object.keys(import.meta.glob("./icons/set/*.ts")).map((p) => p.slice("./icons/set/".length, -3)));
const warn = console.warn.bind(console);
console.warn = (...args: unknown[]) => {
  const m = typeof args[0] === "string" && args[0].match(/^<bk-icon>: unknown icon "([^"]+)"/);
  if (m && core.has(m[1])) unknownIcons.add(m[1]);
  warn(...args);
};
afterEach(() => {
  if (!unknownIcons.size) return;
  const names = [...unknownIcons].join(", ");
  unknownIcons.clear();
  throw new Error(`unknown icons: ${names}. Import them where they are drawn (make icons), or in the test.`);
});
