// Loaded before every test file (vitest.config.ts).
import { afterEach } from "vitest";
// The German texts, which an app imports itself (`@bk2k/ui/i18n/de.js`), so the tests of German texts find them.
import "./i18n/de.js";

// A component draws only the icons that it imports itself (scripts/icon-imports.mjs): they are there in the first paint.
// An icon of the core set that a test renders without its import loads late (bk-icon), and fails the test, so a
// missing import shows here and not in an app.
import { lateIcons } from "./components/bk-icon.js";
afterEach(() => {
  const late = [...lateIcons];
  lateIcons.clear();
  if (late.length) throw new Error(`icons loaded late: ${late.join(", ")}. Import them where they are drawn (make icons), or in the test.`);
});
