import { defineConfig } from "vitest/config";
import { playwright } from "@vitest/browser-playwright";
import type { BrowserCommand } from "vitest/node";

/** Moves the real pointer out of the page (src/test-setup.ts calls it before each test file). */
const parkPointer: BrowserCommand<[]> = ({ page }) => page.mouse.move(-10, -10);

export default defineConfig({
  // The subpath imports of package.json (`#bk/…`) point to dist/. The tests use the sources.
  // The German text parts load only with the condition `bk-lang-de`: without it they are empty, as in an app.
  resolve: { alias: [{ find: /^#bk\/i18n\/parts\/de\/.*\.js$/, replacement: `${decodeURIComponent(new URL("./src/", import.meta.url).pathname)}internal/empty.ts` }, { find: /^#bk\/(.*)\.js$/, replacement: `${decodeURIComponent(new URL("./src/", import.meta.url).pathname)}$1.ts` }] },
  test: {
    include: ["src/**/*.test.ts"],
    setupFiles: ["src/test-setup.ts"],
    // Fewer test files at once: many tests wait for timers and pointer events, and a fully loaded
    // machine made them flaky.
    maxWorkers: 4,
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      commands: { parkPointer },
      instances: [{ browser: "chromium" }],
    },
  },
});
