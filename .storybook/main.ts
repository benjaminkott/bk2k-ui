import type { StorybookConfig } from "@storybook/web-components-vite";

const config: StorybookConfig = {
  framework: "@storybook/web-components-vite",
  stories: ["../src/**/*.mdx", "../src/**/*.stories.ts"],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y", "storybook-addon-pseudo-states"],
  core: { disableTelemetry: true },
  // `storybook build --test` is what the check scripts run against (scripts/storybook.mjs): no docs
  // pages, and no a11y addon, which would run axe in every page next to scripts/a11y.mjs.
  build: { test: { disabledAddons: ["@storybook/addon-docs", "@storybook/addon-a11y"] } },
  // One Lit instance: without this Vite pre-bundles lit for Storybook and serves it again to our
  // sources, which loads it twice.
  viteFinal: (config) => ({
    ...config,
    resolve: { ...config.resolve, dedupe: ["lit", "lit-html", "lit-element", "@lit/reactive-element"] },
    optimizeDeps: {
      ...config.optimizeDeps,
      include: [...(config.optimizeDeps?.include ?? []), "lit", "lit/directive-helpers.js", "lit/directives/if-defined.js", "lit/directives/unsafe-svg.js", "lit/directives/live.js", "lit/directives/repeat.js"],
    },
  }),
};
export default config;
