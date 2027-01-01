import { defineConfig } from "vitest/config";
import { playwright } from "@vitest/browser-playwright";
import type { BrowserCommand } from "vitest/node";

/** Moves the real pointer out of the page (src/test-setup.ts calls it before each test file). */
const parkPointer: BrowserCommand<[]> = ({ page }) => page.mouse.move(-10, -10);

/**
 * A trace (`Tracing.start`) belongs to the whole browser, and the test files that run at the same time share it.
 * A test takes this lock for its trace. A lock of a test that stopped ends after 20 s.
 */
let lastTrace: Promise<void> = Promise.resolve();
let endTrace = () => {};
const lockTrace: BrowserCommand<[]> = async () => {
  const before = lastTrace;
  let end!: () => void;
  lastTrace = new Promise((done) => { end = done; });
  await before;
  const limit = setTimeout(end, 20_000);
  endTrace = () => { clearTimeout(limit); end(); };
};
const unlockTrace: BrowserCommand<[]> = () => endTrace();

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
      // The scroll bars take their room, as for a user: Playwright hides them without this.
      provider: playwright({ launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] } }),
      commands: { parkPointer, lockTrace, unlockTrace },
      instances: [{ browser: "chromium" }],
    },
  },
});
