// Builds the home page as an app builds its pages: `npx vite build site` (see PLAN.md).
// The page uses the built library in ../dist, as an app uses the package from npm.
import { existsSync, readFileSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { lookCards, lookStyles } from "./looks.mjs";

const dist = fileURLToPath(new URL("../dist/", import.meta.url));
// The example pages render the example stories from the sources (`oneLibrary` below).
const src = fileURLToPath(new URL("../src/", import.meta.url));

/** `#bk/…` in a source module resolves to the sources, as in Storybook. In dist/ the imports of package.json apply. */
const sourceImports = {
  name: "bk-source-imports",
  enforce: "pre",
  resolveId(id, importer) {
    if (!id.startsWith("#bk/") || !importer?.startsWith(src)) return null;
    // The German texts load only with the condition bk-lang-de: without it they are empty, as in an app.
    if (id.startsWith("#bk/i18n/parts/de/")) return `${src}internal/empty.ts`;
    return `${src}${id.slice(4).replace(/\.js$/, ".ts")}`;
  },
};

/**
 * The example stories import the library from the sources. In the build these imports resolve to dist/, as the other
 * pages of the site do. With two copies on one page, the elements of one copy do not find the icons that a story
 * registers in the other copy. The build stops when a library module from the sources is in the bundle.
 */
const oneLibrary = {
  name: "bk-one-library",
  apply: "build",
  enforce: "pre",
  resolveId(id, importer) {
    if (!importer?.startsWith(`${src}stories/`) || !id.endsWith(".js")) return null;
    const file = id.startsWith("#bk/") ? `${src}${id.slice(4)}` : id.startsWith(".") ? resolve(dirname(importer), id) : "";
    if (!file.startsWith(src) || file.startsWith(`${src}stories/`)) return null;
    const built = `${dist}${file.slice(src.length)}`;
    return existsSync(built) ? built : null;
  },
  generateBundle(_, bundle) {
    const copies = Object.values(bundle).flatMap((chunk) => Object.keys(chunk.modules ?? {}))
      .filter((id) => id.startsWith(src) && !id.startsWith(`${src}stories/`) && !id.includes("?raw"));
    if (copies.length) this.error(`The site contains a second copy of the library. These modules come from src/: ${[...new Set(copies)].slice(0, 10).join(", ")}`);
  },
};

/**
 * The parts that each page shares (partials/*.html): `<!-- include:header -->`. The navigation item of the page gets
 * `current`.
 */
const partials = {
  name: "bk-partials",
  transformIndexHtml: {
    order: "pre",
    handler(html, ctx) {
      const page = basename(ctx.filename);
      const title = /<title>(.*?)<\/title>/.exec(html)?.[1];
      const description = /<meta name="description" content="(.*?)">/.exec(html)?.[1];
      return html
        // The card that a chat or a social network shows for a link to the page.
        .replace("</head>", title && description ? `  <meta property="og:type" content="website">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${SITE}${page === "index.html" ? "" : page}">
  <meta property="og:image" content="${SITE}share.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="The home page of bk2k UI">
  <meta name="twitter:card" content="summary_large_image">
</head>` : "</head>")
        .replace("<!-- looks -->", () => `  <style>\n${lookStyles()}\n  </style>`)
        .replace(/<!-- look-cards(:apply)? -->/, (_, apply) => lookCards(!!apply))
        // The poster of an example in each theme (posters.mjs). site.css shows the one of the theme of the page.
        .replace(/<!-- poster:([a-z-]+) -->/g, (_, app) => `<span slot="media" class="poster">${["", "-dark"].map((theme) =>
          `<img class="poster${theme || "-light"}" src="examples/${app}${theme}.webp" alt="" width="800" height="500" loading="lazy" decoding="async">`).join("")}</span>`)
        .replace(/<!-- include:([a-z-]+) -->/g, (_, name) => readFileSync(new URL(`partials/${name}.html`, import.meta.url), "utf8").trimEnd())
        .replace(`<bk-nav-item href="./${page}"`, `<bk-nav-item href="./${page}" current`);
    },
  },
};
/** The address of the published site. */
const SITE = "https://benjaminkott.github.io/bk2k-ui/";
const PAGES = ["index", "examples", "theming", "platform", "start", "example"];

/**
 * The dev server (`make start`) renders the library from the sources, so a change shows without a build. The tokens come
 * from src/tokens.ts then: the file in dist/ has an older state and would win. `storybook/` is the Storybook of this checkout.
 */
const devServer = {
  name: "bk-dev-server",
  enforce: "pre",
  transform: (code, id) => (id.endsWith("/site/site.css") ? code.replace('@import "../dist/tokens.css";', "") : null),
  configureServer(server) {
    server.middlewares.use((request, response, next) => {
      if (!request.url.startsWith("/storybook/")) return next();
      response.writeHead(302, { location: `http://localhost:${process.env.STORYBOOK_PORT ?? 6020}/${request.url.slice("/storybook/".length)}` });
      response.end();
    });
  },
};

export default ({ command, isPreview }) => ({
  base: "./",
  plugins: [partials, oneLibrary, sourceImports, ...(command === "serve" && !isPreview ? [devServer] : [])],
  // The checks copy the sources to .run/, and the build writes dist/: the dev server does not load the page again for them.
  server: { watch: { ignored: ["**/.run/**", "**/dist/**"] } },
  resolve: {
    alias: command === "serve" ? [
      { find: /^@bk2k\/ui\/(bk-[a-z-]+)\.js$/, replacement: `${src}components/$1.ts` },
      { find: /^@bk2k\/ui\/(.+\.css)$/, replacement: `${dist}$1` },
      { find: /^@bk2k\/ui\/([a-z0-9/-]+)\.js$/, replacement: `${src}$1.ts` },
    ] : [
      { find: /^@bk2k\/ui\/(bk-[a-z-]+\.js)$/, replacement: `${dist}components/$1` },
      { find: /^@bk2k\/ui\/(.+\.css)$/, replacement: `${dist}$1` },
      { find: /^@bk2k\/ui\/([a-z-]+\.js)$/, replacement: `${dist}$1` },
    ],
  },
  // Keep light-dark() and relative colours (USAGE.md, "Light/dark"). The assets are next to the pages: a url() in a
  // custom property (a photo backdrop of an example) resolves against the page, not against the stylesheet.
  build: { outDir: "dist", emptyOutDir: true, assetsDir: "", cssTarget: ["chrome123", "edge123", "firefox128", "safari18"], modulePreload: { polyfill: false },
    rollupOptions: {
      // Few files instead of one for each module: the library, the icons and Lit each in one chunk.
      output: { advancedChunks: { groups: [
        { name: "icons", test: /[\\/]dist[\\/]icons[\\/]set[\\/]/ },
        { name: "lit", test: /[\\/]node_modules[\\/](lit|lit-html|lit-element|@lit)[\\/]/ },
        // The example pages use the whole library. The other pages do not load the parts that only the examples use.
        { name: "bk", test: /[\\/]dist[\\/]/, entriesAware: true },
        { name: "fonts", test: /[\\/]node_modules[\\/]@fontsource/ },
      ] } },
      input: Object.fromEntries(PAGES.map((p) => [p, fileURLToPath(new URL(`${p}.html`, import.meta.url))])) } },
});
