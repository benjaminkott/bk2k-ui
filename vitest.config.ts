import { defineConfig } from "vitest/config";
import { playwright } from "@vitest/browser-playwright";

export default defineConfig({
  // The subpath imports of package.json (`#bk/…`) point to dist/. The tests use the sources.
  resolve: { alias: [{ find: /^#bk\/(.*)\.js$/, replacement: `${decodeURIComponent(new URL("./src/", import.meta.url).pathname)}$1.ts` }] },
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
      instances: [{ browser: "chromium" }],
    },
  },
});
