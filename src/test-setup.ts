// Loaded before every test file (vitest.config.ts).
import { afterEach, beforeAll } from "vitest";
import { commands } from "vitest/browser";
// The German texts, which an app imports itself (`@bk2k/ui/i18n/de.js`), so the tests of German texts find them.
import "./i18n/de.js";

// A component draws only the icons that it imports itself (scripts/icon-imports.mjs): they are there in the first paint.
// An icon of the core set that a test renders without its import loads late (bk-icon), and fails the test, so a
// missing import shows here and not in an app.
import { lateIcons } from "./components/bk-icon.js";
// Each module brings the texts that it uses (scripts/text-parts.mjs). A text that no loaded catalog contains fails the
// test, so a missing text shows here and not in an app.
import { missingTexts } from "./i18n.js";

declare module "vitest/browser" {
  interface BrowserCommands { parkPointer(): Promise<void>; lockTrace(): Promise<void>; unlockTrace(): Promise<void> }
}
// The test files of a worker share one browser page, and its pointer stays where the last file left it. An element that
// a test puts under it gets `pointerenter` and `:hover`. So each file starts with the pointer outside the page.
beforeAll(() => commands.parkPointer());

afterEach(() => {
  const missing = [...missingTexts];
  missingTexts.clear();
  if (missing.length) throw new Error(`texts that no loaded catalog contains: ${missing.join(", ")}. Run make texts, or import the module that uses them.`);
});
afterEach(() => {
  const late = [...lateIcons];
  lateIcons.clear();
  if (late.length) throw new Error(`icons loaded late: ${late.join(", ")}. Import them where they are drawn (make icons), or in the test.`);
});
