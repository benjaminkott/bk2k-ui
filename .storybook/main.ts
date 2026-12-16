import type { StorybookConfig } from "@storybook/web-components-vite";
import type { Alias, AliasOptions } from "vite";

/** The aliases of a Vite config as a list (Vite accepts a list or an object). */
const aliasList = (alias: AliasOptions | undefined): Alias[] =>
  !alias ? [] : Array.isArray(alias) ? [...alias] : Object.entries(alias).map(([find, replacement]) => ({ find, replacement: String(replacement) }));

const config: StorybookConfig = {
  framework: "@storybook/web-components-vite",
  stories: ["../src/**/*.mdx", "../src/**/*.stories.ts"],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y", "storybook-addon-pseudo-states"],
  core: { disableTelemetry: true },
  // The order of the sidebar. The groups follow the roles of the composition model (AGENTS.md): arrangement,
  // surfaces, the frame of a page, then content and controls by what they do, then behaviour. Inside a group,
  // the entries sort by the alphabet. Only Foundations keeps an order: its pages build on each other.
  // The stories of a component keep the order of their exports (Playground first).
  storySorts: [{
    method: "alphabetical",
    order: [
      "Foundations", ["Tokens", "Theming", "Presets", "Theme Builder", "Elevation & Surfaces", "Layers", "Chart Colours", "Translations", "Content Guidelines", "Consistency"],
      "Layout", "Containers", "Page", "Navigation", "Actions", "Forms", "Display", "Format", "Conversation", "Feedback", "Overlays",
      "Drag & Drop", "Charts", "Patterns", "Examples",
    ],
  }],
  // `storybook build --test` is what the check scripts run against (scripts/storybook.mjs): no docs
  // pages, and no a11y addon, which would run axe in every page next to scripts/a11y.mjs.
  build: { test: { disabledAddons: ["@storybook/addon-docs", "@storybook/addon-a11y"] } },
  // One Lit instance: without this Vite pre-bundles lit for Storybook and serves it again to our
  // sources, which loads it twice.
  viteFinal: (config) => ({
    ...config,
    resolve: {
      ...config.resolve,
      dedupe: ["lit", "lit-html", "lit-element", "@lit/reactive-element"],
      // The subpath imports of package.json (`#bk/…`) point to dist/. Storybook uses the sources.
      // The German text parts load only with the condition `bk-lang-de`: without it they are empty, as in an app.
      alias: [...aliasList(config.resolve?.alias), { find: /^#bk\/i18n\/parts\/de\/.*\.js$/, replacement: `${decodeURIComponent(new URL("../src/", import.meta.url).pathname)}internal/empty.ts` }, { find: /^#bk\/(.*)\.js$/, replacement: `${decodeURIComponent(new URL("../src/", import.meta.url).pathname)}$1.ts` }],
    },
    // The checks copy the sources to .run/ (with a tsconfig.json), and the build writes dist/. The dev server does
    // not watch them: a change there cleared the cache of Vite and reloaded the open page while it rendered.
    server: {
      ...config.server,
      watch: { ...config.server?.watch, ignored: ["**/.run/**", "**/dist/**"] },
    },
    // The build keeps light-dark() and relative colours. With the default target of Vite, the minifier replaces
    // light-dark() with variables that follow only :root, so a dark scope (a hero on a photo) got the light colours.
    build: { ...config.build, cssTarget: ["chrome123", "edge123", "firefox128", "safari18"] },
    optimizeDeps: {
      ...config.optimizeDeps,
      include: [...(config.optimizeDeps?.include ?? []), "lit", "lit/directive-helpers.js", "lit/directives/if-defined.js", "lit/directives/unsafe-svg.js", "lit/directives/live.js", "lit/directives/repeat.js"],
    },
  }),
};
export default config;
