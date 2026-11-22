import { defineConfig } from "vitest/config";
import { playwright } from "@vitest/browser-playwright";

export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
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
