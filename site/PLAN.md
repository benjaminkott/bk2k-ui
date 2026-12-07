# bk2k UI: a home page for the library

Status: plan with a first draft (`site/index.html`). Nothing is on `main` yet.

## Goal

The library has no home page. The GitHub Pages address opens Storybook directly. Storybook is a good reference, but
a new visitor does not see in 30 seconds what the library is and why it is good.

The home page answers three questions, in this order:

1. What is it? Lit web components with a token-based theme, for any page and any framework.
2. Is it good? The visitor tries it: the visitor changes the look, fills in a form, uses the keyboard.
3. How do I start? One install line, one link to Storybook, one link to USAGE.md.

The page is the proof: it uses only library elements and one bridge file, as an app does.

## Audience

- A developer who looks for a component library for a new app or a page that a server renders.
- A designer who wants to know how far the tokens go.
- The owner, as a place to show the library to other people.

## Address and structure of the deployment

| Address | Content |
|---|---|
| `https://benjaminkott.github.io/bk2k-ui/` | the home page (new) |
| `https://benjaminkott.github.io/bk2k-ui/storybook/` | Storybook (moves from the root) |

- The workflow `storybook.yml` builds Storybook into `storybook-static/` as now. New steps run `npm run build`
  (the library) and `npx vite build site` (the page). The Pages artifact contains `site/dist/` at the root and
  Storybook in `storybook/`. So the page always shows the code of `main`.
- Old Storybook links (`/?path=/story/…`) must keep working. The home page reads `?path=` and forwards to
  `storybook/?path=…`. This is one small inline script.
- The page is built as an app builds its pages: `site/main.js` imports each element that the page uses, and Vite
  bundles them (`site/vite.config.js`). The first draft used `auto.js`. That loaded 154 files one after the other
  and was too slow:

  | Measured (1440 px, no compression) | `auto.js` | Vite bundle |
  |---|---|---|
  | Requests | 160 | 13 |
  | All elements defined, no throttling | 333 ms | 247 ms |
  | All elements defined, Fast 4G | 4581 ms | 1636 ms |
  | Layout shift (CLS), Fast 4G | 0.215 | 0.019 |

  GitHub Pages compresses the files. The main bundle is 744 kB, 194 kB with gzip.
- `tokens.css`, `fonts.css` and `bk.css` are links in the `<head>`. Vite puts them into one stylesheet before the
  script. The cloak of `tokens.css` hides the elements until they are defined: the page never shows plain text.
- No prerendering. A test rendered the page at build time with `@lit-labs/ssr`. The HTML then had 1.6 MB (199 kB
  with gzip), because each of the 168 shadow roots contains its styles. The hero showed at the same time as
  without it (HTTP/2 with gzip, 1 MB/s: 1.31 s against 1.30 s at 400 ms latency, 0.72 s against 0.69 s at 150 ms).

- Few files: `advancedChunks` puts the library (`dist/`), its icons and Lit each into one chunk. A site page loads
  5 scripts (231 kB with gzip for the library) instead of 95. An example page loads 11 instead of 262: the library from
  the sources in one chunk, each example in its own. With 150 ms latency and 8 Mbit/s the home page paints after 0.86 s.
- Preview: `npx vite preview site --port 6032` (keep-alive). The Python server of before served one file after the
  other and made the load look slow.

## Pages of the site

The site has five pages and the example pages. Each page is a `bk-shell-app` with a top navigation (Examples, Theming,
Platform), "GitHub", "Components" (Storybook) and "Get started". The header, the footer, the head and the customizer are
shared parts (`site/partials/*.html`, `<!-- include:… -->`); the build marks the navigation item of the page `current`.

| Page | Content |
|---|---|
| Home (`index.html`) | hero with a live card; "Make it yours" (cards that follow the knobs); selected examples and "All examples"; the features; cards to Forms, Keyboard and Get started; the call to action on the band of the second accent |
| Examples (`examples.html`) | a hero; one mixed list of examples (apps and websites in turn): `bk-card` links with a poster (`site/public/examples/<app>.webp`, `loading="lazy"`) and a chip "App" or "Website" over it |
| Example (`example.html?app=…&screen=…`) | the example as a real page. A floating `bk-toolbar` in the start corner: "bk2k UI", a `bk-select` of the screens, a link to the story. The customizer is there too: the knobs start with the look of the example (a probe resolves `light-dark()`) and write only the changed tokens on its root |
| Theming (`theming.html`) | a hero with "Customize"; six cards that follow the knobs (a form, a release, stats with a chart and a meter, a team table, alerts in three tones, preferences); the groups of knobs (`bk-feature`); the bridge file |
| Platform (`platform.html`) | a hero; the form with its `FormData`; the keyboard (a card of controls and a `bk-kbd-shortcuts`); six features (server rendering, right to left, contrast, translations, touch, motion) |
| Get started (`start.html`) | a hero; install (Vite files or standalone folder); a complete HTML page; the stylesheet and start command; translations, language switching and plurals; cards to Usage, Building a screen, Components and Changelog |

The customizer (a `bk-popover` above a floating button in the end corner) is on every page. It has the tab Presets (a palette and a look of the library, `palettes.js` and `looks.js`, as in Storybook)
and 20 knobs in the tabs Colour, Gradient, Shape, Depth, Type, then CSS. A palette sets the knobs of colour and
gradient, a look the others; a knob that the preset does not set goes back to the default of the library. The visitor can
change each knob after a preset; each tab has the height of the highest one, so the panel keeps its size and
does not scroll. On the site the knobs write on `:root`, and the look and the theme stay in `localStorage` for every page
(a script in the head applies them before the first paint).

## Open points

1. **The root address.** Home page at the root, Storybook under `/storybook/`. Proposal: yes, with the forward for old
   links.
2. **The examples.** Done: posters on the home page, and each example as a page of its own (`example.html`). Storybook is
   the reference of the components, not the place of the examples.
3. **Language.** The page is in English. A German version is possible later with `i18n-de.js` and a second page.
   Proposal: English only for now.
4. **Library changes.** Proposal: no new component for the page. If a section needs a part that is missing, it is a
   gap of the library and goes into the gap list, not into CSS of the page.
5. **A place in the corner.** The page puts the customizer in the corner with three lines of CSS (`position: fixed`,
   the safe areas). Proposal: a library option for a floating control in a corner, as `bk-button-top` has it.
6. **Checks.** The page is not a story, so the checks of the stories do not cover it. Proposal: one story
   `Examples/Home` that renders the same sections, so a11y, spacing and visual cover it. `site/index.html` then
   uses the same markup.

## Steps

1. Agree on this plan and on the draft (this branch, `wt/marketing-page`).
2. Make the sections in the story `Examples/Home` (checked by the usual checks).
3. Generate `site/index.html` from the same markup, or keep it as a copy with a test that compares both.
4. Done: `.github/workflows/pages.yml` (was `storybook.yml`) builds the library, the site and its posters (Playwright and
   ffmpeg), then Storybook into `storybook/`. `index.html` forwards `?path=…`, `iframe.html` forwards `?id=…`.
5. Done: README.md links to the site and to Storybook in `storybook/`.

## The draft in this branch

- `site/index.html`, `examples.html`, `theming.html`, `platform.html`, `start.html`: the pages; `site/partials/`: the shared parts.
- `site/customize.js`, `site/customizer.css`: the knobs, on the site pages and on the example pages.
- `site/example.html`, `site/example.js`, `site/example.css`: the page of one example. It renders the stories of
  `src/stories/examples/` from the sources (each example is its own chunk), in the order of the source file. A story for a
  tablet or a phone is left out: the real page is responsive.
- `site/posters.mjs`: makes the posters from the built page (`node site/posters.mjs http://localhost:6032/`, needs ffmpeg).
- `site/bk.css`: the bridge file of the page.
- `site/page.js`: the behaviour of the site pages (theme, knobs, demo form, the list of keys).
- `site/package.json`: marks the files of the page as files with side effects. Without it, the `sideEffects` list of
  the library applies, and Vite drops `page.js`.
- `site/main.js`, `site/vite.config.js`: the build of the pages. `#bk/…` in a source module resolves to `src/` (as in
  Storybook), in `dist/` to the imports of package.json. The assets are next to the pages: a `url()` in a custom property
  resolves against the page. Run `npm run build`, then `npx vite build site`.
  The result is in `site/dist/` (not in git).
