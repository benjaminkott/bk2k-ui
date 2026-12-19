# bk2k UI: site plan and status

Status: the site is implemented on `main`. The shared home-page story and its automated checks remain open.
This file records the repository state, not the status of the latest deployment.

## Goal

The site introduces the library and gives visitors a path to a working screen. Storybook provides the component reference.
The site answers these questions:

1. What is it? Composable Lit web components with a token-based theme.
2. How does it work? Visitors change the look, try controls and open complete examples.
3. How do I start? Visitors copy the setup, composition, translation and form examples.

The audience includes developers who build apps or server-rendered pages, and designers who evaluate the token system.
The site uses library elements and a bridge stylesheet, as an app does.

## Completed

- [x] Add Home, Examples, Theming, Platform and Get started pages.
- [x] Share the header, footer, head and customizer through HTML partials.
- [x] Open example screens as real pages, with posters and links to their stories.
- [x] Add a customizer for palettes, shape, spacing, fonts and generated CSS.
- [x] Keep the site look and theme across page navigation.
- [x] Configure Pages to publish the site at the root and Storybook under `storybook/`.
- [x] Forward old Storybook links through `index.html` and `public/iframe.html`.
- [x] Link the site and Storybook from README.md.
- [x] Document Vite setup and the standalone files, with a complete HTML example.
- [x] Document language selection, catalogs, overrides, fallbacks and plural messages.
- [x] Add copyable form markup and a submit handler beside the live FormData demo.
- [x] Remove fixed example totals from the site text and README.md.

## Remaining work

The manual browser review does not replace the planned automated coverage of the site.
The following tasks remain, in dependency order:

1. [ ] Create a shared source for the home-page sections and a story named `Examples/Home`.
   Use that source in `site/index.html` and the story. If markup must remain duplicated, add a test that detects differences.
   The story must represent the actual page, including its look and interactions.
2. [ ] Include the home-page story in the existing accessibility, spacing and visual checks.
   Check at 390, 768, 1280 and 1920 px, in light and dark. Confirm that headings, labels and controls remain fully visible.
   Measure the alignment of the header, bands and footer. Get the owner's visual confirmation before committing.

Completion requires the shared source or comparison test, the story, and passing checks of the page and its interactions.

## Shared floating placement

- [x] Add `bk-float`, a generic placement wrapper with logical corners and edge centres, viewport safe areas and contained placement.
- [x] Use it for the site customizer with a normal button. Surfaces are composed separately when needed.

## Current structure

| File | Purpose |
|---|---|
| `index.html` | Introduction, the looks as a picture, selected examples and features. It explains only; the visitor tries the controls on the other pages |
| `examples.html` | Example cards with posters; no fixed total in the text |
| `example.html`, `example.js`, `example.css` | An example screen with a toolbar at the bottom centre |
| `theming.html` | Live compositions, token guidance and the bridge stylesheet |
| `platform.html` | Forms, FormData, keyboard guidance and platform features |
| `start.html` | Setup, a complete screen, its stylesheet and translations |
| `partials/*.html` | Shared head, navigation, footer and customizer |
| `main.js`, `page.js` | Component imports and site interactions |
| `bk.css` | The site colours, knobs and frame settings |
| `site.css` | Bundles tokens, standard fonts and `bk.css` into the initial stylesheet |
| `customize.js`, `customizer.css` | Preset controls, token changes, CSS output and customizer layout |
| `vite.config.js` | Page entries, partial expansion, import resolution and bundle grouping |
| `looks.mjs`, `fonts.css` | The cards of the looks in the hero of the home page and the theming page, and the fonts of the looks |
| `posters.mjs` | The light and the dark poster of each example and the share picture, from a running site; requires Playwright and ffmpeg |
| `package.json` | Marks site modules as having side effects so the build keeps them |
| `../.github/workflows/pages.yml` | Builds and deploys the site with Storybook |

The site is in English. A German site version remains outside the current work.
Library translations are a separate feature, documented on Get started.

The regular pages use `bk-shell-app` and shared navigation. Example pages render the existing example stories from `src/stories/examples/`.
They omit phone and tablet story variants because the real page responds to its available width.
The toolbar selects a screen, links to Storybook and contains Customize.

The customizer has Colour, Shape, Density, Fonts and CSS tabs. Each part offers its presets and controls.
Long content can scroll within the panel. On narrow screens the popover becomes a bottom sheet.
The regular pages apply changes to `:root` and persist them in localStorage.
Example pages start with the example's look, apply changes to its scope and do not persist them.

## Build and deployment

Build the library before the site:

```sh
npm run build
npm run build-site
npx vite preview site --port 6032
```

Vite writes the site to `site/dist/`, which is not tracked by Git.
The regular pages import the built library from `dist/`. Example pages load their stories from the sources.
The bundle configuration groups shared library code, icons and Lit. The site does not prerender its pages.
Regular pages load one initial stylesheet. The customizer module brings its own CSS when it loads;
the first click waits for that CSS before it opens the panel.

The Pages workflow runs on a push to `main` or a manual dispatch. It builds the library and site, then generates example posters.
It builds the site again with those posters, builds Storybook and copies Storybook into `site/dist/storybook/`.
The deployment uses these addresses:

| Address | Content |
|---|---|
| `https://benjaminkott.github.io/bk2k-ui/` | Site |
| `https://benjaminkott.github.io/bk2k-ui/storybook/` | Storybook |

The source links `tokens.css` before the page scripts to hide undefined components during loading.
The shared head restores the saved look and theme before the first paint.

The original draft included performance comparisons for earlier builds. They are not current measurements or acceptance criteria.
Measure the current production build when investigating load performance.
