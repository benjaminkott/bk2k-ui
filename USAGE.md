# @bk2k/ui: usage guide

Generic, composable Lit web components with a token-based theme. This file ships with the package
(`node_modules/@bk2k/ui/USAGE.md`). The full API of every element is in `node_modules/@bk2k/ui/custom-elements.json`
and in Storybook: attributes, slots, events, CSS parts and CSS tokens.

**Before you build a screen, read `node_modules/@bk2k/ui/BUILDING.md`.** It tells you which frame,
container and recipe to use, and it has the rules for the look of an app. This file is the reference.
Complete apps to start from, with their code, are in its section "Start from an example".

## Upgrading to 0.6: icons and German load where an app names them

An app loads less. Each element loads only the icons that it draws itself. An icon that the markup names loads when
the page shows it. English is the only built-in language. An app in German adds one line:

```ts
import "@bk2k/ui/i18n/de.js";    // the German texts, for an app in German
```

- **Icons.** `<bk-button icon="home">` in your markup needs no import: `bk-icon` loads `home` when the page first
  shows it, and a bundler writes each icon to a chunk of its own. To draw an icon in the first paint (and on the
  server), import it (`import "@bk2k/ui/icons/home.js"`) or the whole set (`@bk2k/ui/icons/core.js`). The icons that
  an element draws itself (a chevron, a close button) load with it. A name outside the core set logs a warning.
  `import "@bk2k/ui"` (the whole library) still contains every icon.
- **Flags.** A flag is the icon `flag-<code>`, with the code of the country in lower case: `<bk-icon name="flag-de">`,
  `<option data-icon="flag-gb">`, `<bk-chip icon="flag-fr">`. `flagCodes` lists the codes (ISO 3166-1 alpha-2, and for
  example `eu`, `un`, `gb-sct`). A flag keeps its own colours and is 4:3 in the square of the icon. The flags are not
  in the core set and not in `import "@bk2k/ui"`: `bk-icon` loads a flag when the page first shows it, one small chunk
  for each flag. To draw the flags in the first paint, import the ones that the app shows
  (`import "@bk2k/ui/icons/flags/de.js"`). A flag shows a country, not a language: the app decides which country
  stands for a language (`en` → `gb`), and it always writes the name next to the flag.
- **German.** A page in German loads the German texts by itself. Import `@bk2k/ui/i18n/de.js` to have them in the bundle. With the condition
  `bk-static`, the import is necessary: without it the page shows English texts and logs a warning with the line to add.
- **A bundle without code splitting** (one file for each page, for example an embedded web UI on a device with little
  storage, or a single HTML file from `vite-plugin-singlefile`). Such a bundler puts each late load into the file: every icon, the elements of all optional features, and
  the English texts. Build with the condition `bk-static` to remove them:

  ```sh
  esbuild page.js --bundle --minify --format=esm --conditions=bk-static
  ```

  Vite: `resolve: { conditions: ["bk-static", ...defaultClientConditions] }` (import `defaultClientConditions` from
  `vite`). Rollup: `nodeResolve({ exportConditions: ["bk-static"] })`. webpack: `resolve.conditionNames`. The condition
  selects other modules in the `imports` of the package. Without the condition, nothing changes. With it, the app
  imports what the package does not load:

  ```ts
  import "@bk2k/ui/icons/home.js";     // each icon that the markup names
  import "@bk2k/ui/bk-checkbox.js";    // each element of a feature in use (here: <bk-table selection="multiple">)
  import "@bk2k/ui/i18n/de.js";        // each language of the app, English too ("@bk2k/ui/i18n/en.js")
  ```

  - A name without an icon import logs a warning and shows no icon. The icons that an element draws itself stay.
  - A feature whose element no code defines logs a warning with the line to add, and the feature does not show. For
    example, `bk-table` needs `bk-checkbox` for `selection`. `bk-shell-app` needs `bk-drawer` on a narrow screen.
    `bk-tabs` needs `bk-menu` and `bk-menu-item` when its tabs do not fit in the row.
  - English is not built in. A text that no loaded catalog contains shows its key and logs a warning.
  - The brand marks (`github`, `linux`, …) are not registered. Register the marks that the page uses:
    `registerIcons({ github: brandIcons.github })`, with `brandIcons` from `@bk2k/ui/icons/brands.js`.
- **Texts by element** (0.7.5). Each element brings its English texts. A page in another language (`<html lang="de">`) loads the catalog of that
  language in one request, and the elements show when it is there (after 1 s at most, then in English). To save this request, import
  `@bk2k/ui/i18n/de.js`. With the condition `bk-lang-de`, each element brings its German texts with its code. Add it
  next to `bk-static`: `--conditions=bk-static,bk-lang-de`. The import of `de.js` still works.
- **The first screen.** An element loads the parts of an optional feature when the feature is in use, one request after the start. Import the parts that
  the first screen shows, then they come with the bundle: `bk-checkbox` for `<bk-table selection>` and `<bk-card selectable>`, `bk-chip` for
  `<bk-combobox multiple>`, `bk-drawer` for a phone.
- **Pages without a bundler** load `icons.js` and `i18n-de.js` from `dist/standalone/` the same way.
- **Use 0.6.1 or later.** In 0.6.0 a bundler (Vite, Rollup, webpack) removes the icons of the elements and the German
  texts.
- **Vite after a new version.** The dev server still uses its pre-bundle of the old version, and the page then runs
  the old code. Delete `node_modules/.vite`, or start the dev server once with `vite --force`.
- **Install from npm.** From 0.6.7 on, `@bk2k/ui` is on npm. Change a `git+https` dependency to `"^<version>"`.
  The `EALLOWGIT` errors of npm 12 with git packages then stop.

## Upgrading: the default accent is indigo; presets are looks without colour

The default corners and depth are those of the old `soft` look: `--bk-radius-scale` is 1.4 (was 1),
`--bk-shadow-strength` is 1.5 (was 1), and `--bk-surface-lift` is 0.06 (was 0.05). An app that needs the old
form sets the three knobs to the old values in its bridge file.

The presets are looks now: `@bk2k/ui/presets.js` is `@bk2k/ui/looks.js`, `applyPreset` is
`applyLook`, `presets` is `looks`, and `Preset`/`PresetName`/`PresetTokens` are `Look`/`LookName`/`LookTokens`.
The script renames the import path, `applyPreset` and the two types. Rename `presets` and `Preset` by hand.
A look is only the form of an app. A palette (`palettes.js`) sets the colours.
`applyLook("editorial")` sets no colours. Add `applyPalette(looks.editorial.palette)`, or set the
colours in the bridge file. The looks are named after their form: `neutral` → `default`, `ink` →
`sharp`, `graphite` → `dense`, `meadow` → `rounded`, `harbour` → `calm`. The names `soft`, `editorial` and
`poster` do not change. The colours of the old `ink`, `soft` and `graphite` are close to the palettes
`sunset`, `indigo` and `ocean`. `--bk-tint`, `--bk-current-tint`, `--bk-gradient` and
`--bk-glow-strength` moved from the looks into the palettes `summer-fields`, `harbour` and `signal`.


The default `--bk-accent` is an indigo (`oklch(0.55 0.2 264)`) instead of a near black, so the
accents of a page show at a glance. An app that sets `--bk-accent` sees no change. For the old
neutral look, set `--bk-accent: oklch(0.205 0 0)` in the bridge file (the palette `neutral`).

## Upgrading: `bk-tiles` is `bk-split-grid`

`<bk-tiles>` is now `<bk-split-grid>`: panes that fill the element side by side, with resizable
columns and rows (the two-dimensional sibling of `<bk-split>`). `resize` and `change` have `detail.rowSizes` beside
`detail.sizes`. The script renames the tag, the class, the type `TilesResizeDetail` and the `--bk-tiles-*` tokens.
Change these by hand:

- The `tiles` property is `panes`.
- The element no longer moves panes or changes their span: `data-tiles-handle`, `data-tiles-label`,
  `data-tiles-span`, the handle menu, the `reorder` event and `reset()` are gone. To offer layouts, set
  `areas` or `cols` from a `bk-segmented`.
- The tokens `--bk-tiles-drop-*` and `--bk-tiles-dragging-opacity` are gone.
- The stored widths move to a new entry (`split-grid:<persist-key>:…`): the user sees the default widths once.
- A dashboard of cards that the user arranges is `<bk-sortable orientation="grid">` with `<bk-card>`s (see
  `Patterns/Dashboard`).

## Upgrading to 0.4: new element names

0.4 renames elements so that the family comes first (`bk-input-text`, `bk-input-number`,
`bk-chart-line`, `bk-tabs-item`). The old names are gone. `bk-button` is gone too: a
`<bk-button>` with `icon` + `label` and no text is the icon button. The second line of `<bk-checkbox>` and
`<bk-switch>` is `description` now (as on `<bk-radio>`). `hint` stays the help text of a field or a group.

The second line of an option is `description` too. The script does not change this, because it cannot
find keys in app data. Rename them by hand:

- option data of `bk-listbox`, `bk-select`, `bk-combobox` and `bk-composer` completions: `{ label, hint }` → `{ label, description }`;
- items of `bk-command-menu` and `bk-command-palette` (`CommandItem`, also the saved recent items): `{ label, hint }` → `{ label, description }`; the part of the second text: `::part(hint)` → `::part(description)`;
- `<option data-hint="…">` → `<option data-description="…">`;
- the part of the second line: `::part(hint)` → `::part(description)` (`part="hint"` stays the help text under a field);
- the token `--bk-listbox-option-hint-color` → `--bk-listbox-option-description-color`.

`<bk-text>` has one `overflow` attribute instead of the four booleans `truncate`, `nowrap`, `verbatim` and `lines`:
`truncate` → `overflow="ellipsis"`, `nowrap` → `overflow="nowrap"`, `verbatim` → `overflow="pre"`, `lines="3"` →
`overflow="lines" lines="3"`. The script changes these attributes on `<bk-text>` tags. It does not change a binding
such as `?truncate=${x}`: change it by hand. `<bk-chip>` and `<bk-item>` use the same `overflow="ellipsis"` instead
of `truncate` (the script changes the attribute). `<bk-code>` has no `label` any more: `heading` is its only caption
(the script renames the attribute). `<bk-chart-line>` has no `area` boolean: use `variant="area"` (the script changes
it). It has no `reference` and `reference-label` either: put
`<bk-chart-mark value="250" label="Target"></bk-chart-mark>` inside the chart (by hand). `<bk-calendar>`,
`<bk-input-date>` and `<bk-input-date-range>` have no `first-day-of-week` alias: `first-day` is the only name (the
script renames the attribute). `<bk-toast-group>` has no public `items` property any more: use `toast()` or `show()`.
`toast()` and `<bk-button loading>` show their spinner after `--bk-loading-delay` (200ms) and show it for at least
`--bk-loading-min` (400ms). Set both tokens to `0` to show it at once as before.

The resize events are one event now. `<bk-split>`, `<bk-tiles>` (now `<bk-split-grid>`) and `<bk-shell-app>` fire
`resize` (bubbles, composed) with `detail: { sizes: number[] }`. The values are fractions of the available space, and
they add up to 1. By hand:

- `<bk-shell-app>`: `detail.width` (px of the aside) → `detail.sizes`, which is `[main, aside]`. These are the shares
  of the room that the main area and the aside use together (the shell without its sidebar). For a width in px,
  multiply `sizes[1]` with that room;
- `<bk-tiles>`: `detail.fit` is gone from `resize` and `change` (read the `fit` property of the element); `detail.sizes` stays;
- `<bk-split>`: no change.

Run the migration script of the release on your sources. It replaces tags, class names, exported
types, component tokens and import paths:

```sh
node node_modules/@bk2k/ui/scripts/rename-elements.mjs src
```

`--dry-run` lists the files that it would change. The full table is in `RENAMES` in the script.

## Install

```bash
npm install lit @bk2k/ui
```

`lit` is a peer dependency. `three` is an optional peer dependency: only `bk-model-viewer` uses it (see "3D models").
An app without `three` needs nothing. An app that has `three` for its own code needs the version that the library
requires (`three@>=0.188.0`): npm also checks the version of an optional peer and stops with `ERESOLVE` when it does
not match. Each release is on npm, with provenance from the GitHub workflow that published it.
You make a release in bk2k-ui with `make release` (see AGENTS.md there).

An app that installed a tag from git (`git+https://github.com/benjaminkott/bk2k-ui.git#v<version>`) changes the
dependency to `"@bk2k/ui": "^<version>"`. It can then remove `allow-git=root` from its `.npmrc`. The tags stay
installable from git.

To change the library and the app together, link the working copy while you work:
`npm link ../bk2k-ui` (build it first: `make build` in bk2k-ui, so `dist/` exists). A link is a
symlink, so tell Vite to use the single Lit copy of the app:

```js
// vite.config.js
export default { resolve: { dedupe: ["lit", "lit-html", "lit-element", "@lit/reactive-element"] } };
```

## Use

```ts
import "@bk2k/ui";                 // everything
// or only what a view needs:
import "@bk2k/ui/bk-button.js";
import "@bk2k/ui/bk-dialog.js";
import "@bk2k/ui/icons/home.js";   // optional: an icon in the first paint (an icon without import loads when shown)
import "@bk2k/ui/i18n/de.js";      // optional: the German texts in the bundle (else the page loads them with one more request)
import { toast } from "@bk2k/ui/bk-toast-group.js";
import { chooseDialog, confirmDialog, promptDialog } from "@bk2k/ui/confirm.js";
import { copyByHand, copyText, copyTextOrByHand } from "@bk2k/ui/clipboard.js";
import { registerIcons } from "@bk2k/ui/icons.js";
import { registerTranslations } from "@bk2k/ui/i18n.js";
import { openLightbox } from "@bk2k/ui/bk-lightbox.js";
```

Do not use the native `window.confirm()`, `alert()` and `prompt()`. They have no styles, block the page and ignore
the locale of the app. Use `confirmDialog()`, `chooseDialog()` and `promptDialog()` instead. Show a message without
a question with `toast()`.

Importing any component also adds the design tokens to the page. You set up nothing else.

Import each element that a view uses. Without its import, an element stays unknown and its content can disappear.
When the page is idle, about 2 s after the last import, the library logs a warning for each such element:
`@bk2k/ui: <bk-fieldset> is in the page, but no code defines it. Add: import "@bk2k/ui/bk-fieldset.js";`

### Load each element when the page shows it

An app with a bundler that splits code (Vite, Rollup, webpack) can import one loader instead of each element:

```ts
import "@bk2k/ui/autoload.js";
import "@bk2k/ui/i18n/de.js";      // optional: the German texts in the bundle (else the page loads them with one more request)
```

- The bundler makes one chunk for each element. The first load contains the loader and the tokens (about 9 kB after
  gzip). An element loads when it is first in the document or in a shadow root of a component of the app.
- An element shows when its chunk is there. Until then `tokens.css` hides it. In a shadow root of the app, add `cloak`
  from `@bk2k/ui/base.js` to the styles of the component.
- Import the elements of the first screen too: they are then in the first load and show without a wait.
- Functions (`toast()`, `confirmDialog()`, `openLightbox()`) need their import.
- A bundle without code splitting (the condition `bk-static`) gets nothing from the loader: import each element there.

A bundled app loads its scripts after the HTML. Link `@bk2k/ui/tokens.css` in the `<head>` of the page, so the page
does not show the elements as plain text until their scripts run: `tokens.css` hides each element of the library until
it is defined. Do not import it from the JavaScript of the app: in development (Vite) that CSS loads only after the
elements. Print hides the frame of `bk-shell-app` (header, sidebar, aside, status
bar). `data-print="hide"` shows any other element on screen only.

A page with an app frame (`bk-shell-app`, `bk-shell-centered`, `bk-shell-sites`) uses the page base from the tokens.
`body` has no margin and uses the text colour and the font of the library. `html` uses the background
`--bk-bg`, also where the page scrolls beyond the frame. A page that only embeds some elements keeps its own body.
The base is in the layer `bk.tokens`, so the CSS of the app has priority over it.

**Fonts.** `--bk-font` and `--bk-font-mono` name Inter Variable and JetBrains Mono Variable. The package contains both
(latin and latin-ext, upright and italic, SIL Open Font License). Load them with one line:
`import "@bk2k/ui/fonts.css"` in the app, or `<link rel="stylesheet" href="…/fonts.css">` in the `<head>`. The
browser loads a file only when the page draws a character of its range. Without the fonts, the page uses the font
of the system. An app with its own fonts sets `--bk-font` and `--bk-font-mono` and loads them itself.

The own Lit components of an app start their styles with `base` from `@bk2k/ui/base.js`
(`static styles = [base, css\`…\`]`). In their shadow roots, `base` sets the same box sizing, font, `hidden`, thin
scroll bars and focus ring on native links and buttons as in the components of the library. A plain `<a href>` has the
look of `bk-link` there too.
Do not style scroll bars with `::-webkit-scrollbar`.

The cloak of `tokens.css` works only in the light DOM. Its rule does not enter a shadow root. An
element of the library in the shadow root of an own component of the app shows as plain text until its module
runs. Add `cloak` from `@bk2k/ui/base.js` to the styles of each component that renders elements of the
library: `static styles = [base, cloak, css\`…\`]`. It has the same timeout. `--bk-cloak-timeout: 0s`
switches it off. `data-bk-cloak="off"` works only inside the same shadow root.

An own control of an app that no composition provides (a field for a special value, a picker of the domain) uses
building blocks from `@bk2k/ui/kit.js`. It then behaves and looks like the controls of the library. BUILDING.md,
"Own controls", shows how.

| Export | Use |
|---|---|
| `FormControl` | base class of a form field: value, validity, reset, a disabled `<fieldset>`, state restore, `<label for>` |
| `fieldTemplate`, `describedBy`, `requiredMarker`, `optionalMarker` | the label, hint, error and required marker of a field |
| `SlotController`, `slotHasContent` | a slot without content uses no space |
| `LocalizeController` | the locale of the element and the texts of the library |
| `nameHue`, `nameColors` | the hue (0–359) and the colours `{ bg, fg }` that `bk-avatar` and `bk-logo` give a name. Paint another surface of the same person with them (a cover without an image) |
| `resolveColor`, `observeColors` | `resolveColor(el, "--bk-accent-solid")` gives the computed colour of a token or a CSS colour in the scope of `el`, for a canvas (`getPropertyValue` returns the unresolved expression). `observeColors(el, callback)` calls `callback` once per frame when the theme, the scope or the contrast changes; it returns the stop function |
| `Typeahead` | type the first letters to move to an item |
| `emit`, `emitDetail`, `emitLifecycle`, `emitToggle` | fire events with the flags of the conventions |
| `anchorPopover`, `setTriggerAria` | place a `[popover]` at its trigger; the ARIA of the trigger |
| `base`, `cloak`, `interactive`, `focusRing`, `fieldStyles`, `controlBox`, `controlIcon`, `countBadge`, `srOnly`, `grip`, `popupSurface`, `popupMotion` | the shared styles |

**Vite.** Vite puts a `<link>` to `node_modules/@bk2k/ui/dist/tokens.css` in `index.html` into its own CSS
bundle, and the bundle has no `data-bk-tokens`. The elements then find the tokens by the marker
`--bk-tokens-loaded` on the root and do not add a second copy. A strict Content Security Policy
(`style-src` without `'unsafe-inline'`) then sees no inline `<style>` of the library. Keep `data-bk-tokens`
on the link for the dev server, which leaves the link as it is. Put the link before the script of the app, so
the browser loads the CSS (with the cloak) first:

```html
<!-- index.html -->
<link rel="stylesheet" href="/node_modules/@bk2k/ui/dist/tokens.css" data-bk-tokens>
<script type="module" src="/src/main.ts"></script>
```

**Document scroll.** `bk-shell-app` in page mode (the default, and a page of sections) lets the document
scroll: its header and sidebar stay in view while the page moves. Print needs the document scroll too, to
put the whole page on paper. Do not set `html, body { overflow: hidden; height: 100% }` in the CSS of the
app: the page then cannot scroll and its end is cut off. An app that must not scroll the document puts its
content into a workspace. A `bk-pane` (or a `bk-split`, `bk-columns`) as the main content fills the viewport
and scrolls inside. A `bk-columns` that flows (a narrow shell, or columns narrower than `stack-above`) makes the
shell a page again: the document scrolls (`:state(flow)`).

## Pages without a bundler

A page that a server renders can use the elements without a build step. The package contains a second build for that
in `dist/standalone/`. Every element is one file that contains all it needs, `lit` too
(the files in `dist/` import `lit` by its name, which only a bundler resolves).

Serve the folder (`node_modules/@bk2k/ui/dist/standalone`) and add the loader to the page:

```html
<link rel="stylesheet" href="/assets/bk/tokens.css" data-bk-tokens>
<link rel="stylesheet" href="/assets/bk/fonts.css">
<script type="module" src="/assets/bk/auto.js"></script>

<bk-shell-centered>
  <bk-card heading="Sign in">
    <form method="post">
      <bk-input-text name="email" type="email" label="Email" required></bk-input-text>
      <bk-button type="submit" variant="solid" tone="accent">Send the link</bk-button>
    </form>
  </bk-card>
</bk-shell-centered>
```

- A page without a server of its own loads the folder from a CDN that mirrors npm. Use the exact version:

  ```html
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@bk2k/ui@0.7.5/dist/standalone/tokens.css" data-bk-tokens>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@bk2k/ui@0.7.5/dist/standalone/fonts.css">
  <script type="module" src="https://cdn.jsdelivr.net/npm/@bk2k/ui@0.7.5/dist/standalone/auto.js"></script>
  ```

- The standalone build does not contain three.js. Only `bk-model-viewer` needs it, and a page without the viewer
  needs no import map. A page with the viewer maps `three` and `three/addons/` in an import map, before the first
  module script (see "3D models"):

  ```html
  <script type="importmap">
    { "imports": {
      "three": "https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.module.js",
      "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.188.0/examples/jsm/"
    } }
  </script>
  ```

- `auto.js` loads the file of each `bk-*` element that is in the page, and of those that the page adds later. A page
  can also load single files itself (`bk-button.js`). `all.js` is the whole library with its functions.
- Small files contain the functions of the library, each with the elements that it renders. Load one of them
  instead of `all.js` (about 3.7 MB). `lit.js` contains the parts of Lit that a page needs to render its own regions:

  | File | Exports | With its imports, before compression |
  |---|---|---|
  | `toast.js` | `toast()` | about 350 kB |
  | `confirm.js` | `confirmDialog()`, `chooseDialog()`, `promptDialog()` | about 400 kB |
  | `appearance.js` | `initAppearance()`, `setTheme()`, `setPalette()`, `setTextScale()`, the getters (the modules `theme.js` and `appearance.js` of the package in one file) | about 50 kB |
  | `links.js` | `setLinkResolver()`, `resolveHref()`, `installLinkDelegation()` (see "Routers and localised links") | about 1 kB |
  | `modal.js` | `isModalOpen()`, `onModalChange()` (see "Open modals") | about 1 kB |
  | `image-edits.js` | `renderImageEdits()`: the edits of `bk-image-editor` on a picture, without the editor | about 2 kB |
  | `shortcuts.js` | `registerShortcuts()`, `onShortcut()`, `pressOnShortcut()` (see "Shortcuts") | about 2 kB |
  | `progress.js` | `trackProgress()` | about 2 kB |
  | `lit.js` | `html`, `svg`, `render`, `nothing`, `noChange`, `repeat`, `live`, `ifDefined`, `classMap`: the Lit of the elements, to render the regions of the page (recipe "Live data" in BUILDING.md) | a few kB; Lit itself is in a chunk that each element loads |

  ```html
  <script type="module">
    import { confirmDialog } from "/assets/bk/confirm.js";
    import { toast } from "/assets/bk/toast.js";
  </script>
  ```
- The link to `tokens.css` prevents unstyled content while the files load: it hides each
  element of the library until its file defines it (the cloak). After `--bk-cloak-timeout` (default `3s`) the
  elements show again, also when a file does not load. Without the link the elements add the tokens to the page.
- The elements need JavaScript: a form of `bk-input-text` and `bk-button` does not send without it.
- The page above loads 19 files, about 375 kB before the server compresses them (about 90 kB with Brotli). The elements
  share most of this code: a page with more elements loads little more.
- Let the server compress the files and keep its connections open. A server that opens a connection for each file
  makes the page slow.
- An app with a bundler does not use this build: it imports from `@bk2k/ui`.

## Server rendering

The elements render on a server with `@lit-labs/ssr`. The page then contains their shadow roots as
Declarative Shadow DOM. It shows before a script runs, and search engines can read it.

```js
// On the server. Import @lit-labs/ssr first: it gives Node the DOM that the elements need.
import { render } from "@lit-labs/ssr";
import { collectResult } from "@lit-labs/ssr/lib/render-result.js";
import { html } from "lit";
import "@bk2k/ui/bk-card.js";
import "@bk2k/ui/bk-button.js";

const body = await collectResult(render(html`<bk-card heading="Sign in">…</bk-card>`));
```

```html
<!doctype html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <link rel="stylesheet" href="/assets/bk/tokens.css" data-bk-tokens>
  <script type="module" src="/assets/app.js"></script>
</head>
<body>…the body from the server…</body>
</html>
```

- Link `tokens.css` in the head. The elements add the tokens to the page only when their scripts run.
- In the browser, each element renders its shadow root again when it upgrades. It does not hydrate the
  HTML of the server. The elements do not need the hydrate support of `@lit-labs/ssr-client`. An app
  can load it for its own elements: the elements of the library still render again.
- The server does not see the children of an element, its parent or the page. It renders each element
  as if it were alone. For example, a region that shows the content of a slot stays hidden, and a chart
  has no size. The render in the browser corrects this.
- The server writes the texts of the elements in the language of their own `lang` attribute, else in
  English. In the browser they use the language of the page.
- `make ssr` checks every element: it renders on the server and renders again over that HTML in Chromium.

## Frameworks with their own server rendering

React (`renderToString`) and other frameworks without Declarative Shadow DOM send each element as its tag with
its light DOM: `<bk-card heading="Sign in"><form>…</form></bk-card>`. The page has no shadow root until the
script of the element runs.

- Before the scripts load, the cloak of `tokens.css` hides each element of the library. The page is blank
  where the elements are.
- After `--bk-cloak-timeout` (default `3s`) the elements show again, as unstyled light DOM. A page whose
  scripts fail does not stay blank.
- `<html data-bk-cloak="off">` switches the cloak off. The page then shows the light DOM at once, and the elements
  apply their look when their scripts run. Set the attribute on any element to switch the cloak off in it.
  `--bk-cloak-timeout: 0s` has the same effect.
- `@lit-labs/ssr` renders the shadow roots instead (see [Server rendering](#server-rendering)): the page shows the
  elements as they look before a script runs. The library supports it: `make ssr` checks every element.

The route for React 19:

1. Link `tokens.css` as the first stylesheet of the `<head>`, then `fonts.css`.
2. Load the scripts of the elements early in the `<head>` as a module: `<script type="module" src="…">`. A
   module does not block the parser, and the elements upgrade as soon as it runs.
3. Choose the first paint: keep the cloak for a short blank page, or set `data-bk-cloak="off"` for the light DOM.
4. Load the JSX types (see [React / JSX](#react--jsx)).
5. Set properties and `on<event>` listeners through a ref with `bind()` (see [Hydration](#hydration)).

### Hydration

`hydrateRoot` of React 19 (measured with react-dom 19.3.1 in Chromium) does not set the properties and the
`on<event>` listeners of a custom element. It leaves the attributes of the server HTML as they are.

- After hydration, `search={fn}`, `rows={rows}` and `data={points}` are `undefined` on the element. The server
  HTML has no place for them.
- `onchange={fn}` and `onsort={fn}` receive no event. `onChange` and `onInput` work: React listens for them at the root.
- A later render sets only the props whose value changed. A prop with the same value (a function outside the
  component, an array from `useMemo`) stays unset.
- The order does not change this: the elements can upgrade before or after hydration.
- A render on the client only (`createRoot`) sets all of them.

`bind()` from `@bk2k/ui/bind.js` sets them in a callback ref. React calls the ref after hydration and after each
render on the client. The ref returns a cleanup that removes the listeners.

```tsx
import { bind } from "@bk2k/ui/bind.js";
import type { BkCombobox } from "@bk2k/ui/bk-combobox.js";

<bk-combobox
  name="city"
  debounce="300"
  ref={bind<BkCombobox>({ search, filter }, { change: onCity })}
/>
```

- Write attributes as JSX props (`name`, `debounce`). The server writes them into the HTML.
- Write properties in the first argument and listeners in the second. Use the exact name of the event (`change`, `sort`).
- A new ref on each render sets the values again. Use `useMemo` for the result of `bind()` when the values seldom change.
- Without a framework: `const off = bind<BkTable>({ rows }, { sort: onSort })(table);` and later `off?.()`.

### Attributes that change the server HTML

React warns in hydration when an element changed the HTML of the server before. Most elements do not change the
attributes of their hosts or of the children of the app. A state that the element finds itself is a custom state
(`bk-shell-app:state(sections)`, `bk-table:state(cards)`, `bk-segmented-item:state(checked)`), not an attribute.
BUILDING.md ("Server rendering and hydration") lists the elements that still write attributes, and when.

- `bk-shell-app` measures its width and its content. It shows the result as the custom states `:state(narrow)`,
  `:state(aside-overlay)`, `:state(workspace)`, `:state(sections)` and `:state(flow)`. Select `bk-shell-app:state(narrow)` in the CSS
  of the app, not `bk-shell-app[narrow]`.
- The shell sets the properties `collapsed` and `drawer` on the navs and brands in its sidebar and drawer. A `bk-nav`
  shows them as `:state(collapsed)` and `:state(drawer)`. The shell writes no attribute on them.
- The shell changes the light DOM only for these features:
  - `hidden` on a `data-header-priority` item that the shell hides when it does not fit;
  - `hidden` on a `data-sidebar-toggle` in `sidebar-footer` on a narrow screen;
  - `aria-expanded` and `aria-haspopup` on a `data-sidebar-toggle` or `data-aside-toggle` that is not a `bk-button` or
    a `bk-nav-item` (these two have the ARIA in their shadow root).

  A header that fits and the toggles of the library leave the server HTML as it is. If the header of the server does
  not fit a phone, put `suppressHydrationWarning` on such an item.
- The app restores `sidebar-collapsed`, `aside-open` and `aside-width` from its state with `persist-key`. The shell then
  writes the stored value on its host.

`bk-table` writes into its light DOM only for a feature that the app turns on. A plain table stays as the server sent
it. Render these parts in the markup, then the element changes nothing when it connects:

- `sortable`: the sort button in each `th[data-sort]`, and `aria-sort` on the sorted column only. Write
  `<th scope="col" data-sort="name" aria-sort="ascending"><button type="button" class="bk-table-sort">Name<bk-icon class="bk-table-sort-icon" name="arrow-up"></bk-icon></button></th>`.
  The icon of a column that is not sorted is `unfold-more`, of a descending column `arrow-down`.
- A link resolver (`@bk2k/ui/links.js`): the resolved `href` of each `a[data-row-link]`. Resolve the links on the
  server too.
- Expandable rows (`tr[data-expandable]` + `tr[data-detail]`): the disclosure button at the start of the first cell,
  and an `id` on each detail row, with `hidden` while the row is closed. Write
  `<td><button type="button" class="bk-table-disclosure" aria-controls="detail-7" aria-expanded="false" aria-label="Expand INV-7"><bk-icon name="chevron-right"></bk-icon></button>…</td>`
  and `<tr data-detail id="detail-7" hidden>`. Take the id from the key of the row (`useId` in React): an id of the
  element differs between the server and the client. The label contains the text of the `th scope="row"`, else of the first cell with text. The label of an open row is "Collapse INV-7" (i18n
  `tableExpandRow`, `tableCollapseRow`). The element also sets the `colspan` of a detail row with one cell to the
  number of columns: write that number, the checkbox and handle columns included.
- Expandable row groups (`tbody[data-expandable]`): the disclosure button at the start of the `th scope="rowgroup"`
  (`aria-controls` with the `id` of the `tbody`, `aria-expanded`, `aria-label` "Expand March" or "Collapse March", i18n
  `tableExpandGroup`, `tableCollapseGroup`), and `hidden` on the rows of a closed group, except the subtotal rows.

The element writes these parts itself. They are not in the server HTML:

- Card mode (`responsive="cards"` while the table is narrower than `--bk-table-cards-below`): `data-bk-label`,
  `data-bk-number` and `data-bk-card` on the cells, and the roles `table`, `rowgroup`, `row`, `cell`,
  `columnheader` and `rowheader` with `data-bk-role`. A wide table has none of them.
- The features that add controls or marks: `selection`, `reorderable`, `navigation="cell"`, tree rows
  (`data-level`, `data-group`), `data-filter`, `column-menu`, `data-resizable`, `data-pin`,
  `data-highlight`, `data-type="check"`, `hiddenColumns`, `busy` with `skeleton-rows`, and `virtual`.

When the app uses one of these features in a page from the server, put `suppressHydrationWarning` on the `table`,
`thead`, `tbody`, `tr`, `th` and `td` elements of the table. It covers only attributes. A feature that adds an element
(a checkbox, a handle, a mark) makes React render the tree again: render such a table on the client only.

## React / JSX

A React 19 app uses the elements directly. The package has their JSX types in `jsx.d.ts` (made from
`custom-elements.json`). Load the file once, in a global `.d.ts` of the app:

```ts
/// <reference types="@bk2k/ui/jsx.d.ts" />
```

- Write an attribute with its name and its values (`variant="solid"`, `sticky-header`). React 19 sets a
  property when the element has a property of that name. Set data with the property (`rows={rows}`,
  `data={points}`, `renderRow={fn}`). A `ref` has the type of the element class.
- Write `prefix` text with the property `prefixText` (`prefixText="€"`). `prefix` is a read-only member of every
  element: React sets it as a property, and the browser throws an error. The types do not have `prefix`.
- Listen to an event with `on` and its exact name: `onchange`, `onselect`, `ontoggle`, `onsort`. The handler receives
  the native event (`event.detail`), also for an event that does not bubble.
- `onChange` and `onInput` work too, but they receive a synthetic event without `detail`. `onSelect`,
  `onToggle`, `onClose`, `onCancel`, `onLoad` and `onError` do not work on an element of the library, and the
  types do not have them. React shows no warning for these forms.
- These props work only in a render on the client. When React hydrates a page from the server, it sets no
  property and adds no `on<event>` listener. Set them through a ref with `bind()` (see [Hydration](#hydration)).

## Elements

| Tag | For |
|---|---|
| `bk-app-state` | root of an app; contains the central state store (the UI state of the components below and the app data); one adapter persists it (`localStorage` by default); see [State](#state); `persist-scope="url"` on an element with `persist-key` stores its entry in the query string; `urlAdapter({ keys })` does this for chosen keys |
| `bk-shell-app` | app frame; slots `header`/`header-end`/`nav`/`sidebar`/`sidebar-header`/`sidebar-footer`/`aside`/`nav-panel`/`statusbar`/`banner` (a `bk-alert banner` or a `bk-shell-sites`)/`footer`; `sidebar-header` is one brand row (a search goes into `sidebar`, before the `bk-nav`); one flat surface with a line between the regions and no frame around the page; with a top nav and no sidebar it is also the frame of a public site (recipe "Site frame" in BUILDING.md); the global `--bk-app-*` tokens style it. Header: in a page without a sidebar, the content of the header has the page width, in line with the content (`--bk-app-header-width`, default `--bk-width-page`; `100%` makes it as wide as the window); in a workspace and beside a sidebar it has the full width; the top `nav` starts `--bk-app-nav-offset` after the brand; the header is `--bk-height-header` high; below the breakpoint it is the optional `--bk-height-header-narrow` high (a site sets a higher header on wide screens); a shell without header content shows no header; any `data-sidebar-toggle` element is the toggle. When the header does not fit: first a header search becomes narrower, down to `--bk-measure-min`; then header items with `data-header-priority="N"` are hidden (lowest first); then the `nav` moves into the drawer; hidden header items do not move into the drawer, so add a copy in the `drawer` slot if a narrow screen needs them; the shell measures again when the content of the header changes. Page modes: page mode needs the document to scroll (no `overflow: hidden` on `html`/`body`); the default is a page; it is a page of sections when the main content is only `bk-page-section`s and `bk-page-hero`s (no page padding, because the sections have it; custom state `:state(sections)`); it is a workspace (fills the viewport) when the main content is a `bk-pane`/`bk-split`/`bk-columns`; a `bk-columns` that flows (a narrow shell) makes it a page again (`:state(flow)`). Features: collapsible rail (`sidebar-collapsed`, `persist-key`), or a sidebar that never collapses (`sidebar-fixed`); mobile drawer; `aside-open` (+ `data-aside-toggle`); `aside-resizable` (drag, arrow keys, or a click on the inner edge for a menu of Wider/Narrower/Reset, between `--bk-app-aside-min` and `--bk-app-aside-max`; `aside-width`; persisted; fires `resize` with `detail.region` `"aside"` and `detail.sizes` `[main, aside]`); a navigation panel: the `nav-panel` slot (for example a `bk-panel` with a tree) is a column between the sidebar and the content, independent of the rail; `nav-panel-collapsed` (+ `data-nav-panel-toggle`, hidden while the slot is empty; persisted); a drawer below the breakpoint; the user resizes it as the aside (`nav-panel-width`, `--bk-app-nav-panel-min`/`-max`; `resize` with `detail.region` `"nav-panel"` and `[panel, main]`); the knob `--bk-app-frame-scheme: dark` gives the header and the sidebar their own colour scheme (a dark frame around a light content). Search: a `data-header-search` field in `header` (after the brand) or in `header-end` (before the end controls) collapses to an icon below the breakpoint (open: a full header row, Cancel, `search-scopes` slot); `search-shortcut` (default `Mod+K`, `none` turns it off) sets the focus in the field and opens it on a narrow screen; `<bk-kbd slot="end" shortcut="header-search">` in the field shows the keys. `header-placement="sidebar"` puts the `header` and `header-end` content at the top of the sidebar on a wide screen (no header row; the search is a row in the full width of the sidebar); in the rail the shell hides the field and `header-end` and shows a search icon, and the icon or the shortcut expands the sidebar and focuses the field; below the breakpoint the content forms the header as with `top`. Other: `<bk-page-header snap>` shows its heading in the header when it scrolls out of view; `transitions` + `transition()` cross-fade the content; safe areas (`--bk-safe-*`, `viewport-fit=cover`) keep the regions out of the notch and the home bar; `nav-placement="bottom"` shows the `nav` items as a bar at the bottom of a phone (icon above label, 3–5 items; the drawer contains the other items); `nav-placement="below"` shows the `nav` in a second row of the header (`--bk-height-header-nav`; if unset, it is as high as the header band; `--bk-shell-app-sticky-top` includes it); `--bk-shell-app-sticky-top` and `--bk-shell-app-sticky-bottom` are the heights of the header and of the bars at the bottom (`0px` without them), for sticky content of the app; the knob `--bk-app-nav-align: center` centres the `nav` in the header; `busy` while the app loads the next page: `<main>` is `aria-busy` at once, and a thin bar moves along the top edge after `--bk-loading-delay` (it stays at least `--bk-loading-min`; `busy-label` is the announcement, default i18n `loading`) |
| `bk-shell-sites` | a dark row of links to the other sites of an organisation, in the `banner` slot of `bk-shell-app`; the links are plain `<a>` elements, the current site has `aria-current="page"`, tools and the account are in the `end` slot; one line as wide as the header; it scrolls sideways when the links do not fit; `label` (default i18n `sites`) |
| `bk-shell-centered` | frame of a page with one task (sign in, onboarding, error page): `header`, centred content, `footer`, and an optional `media` slot beside the content from 900px up; the global `--bk-app-*` tokens style it |
| `bk-nav` + `bk-nav-item` + `bk-nav-group` + `bk-nav-divider` | app navigation; an item with `href` is a link, an item without `href` is a button for an action. `count` is something new (a badge, a dot in the rail); with `stacked` on the nav, the label is below the icon (a rail for the sections of an editor, or with `orientation="horizontal"` a bar at the bottom of a phone), and an item with `panel` (an id) and `expanded` opens and closes a panel; `total` is how many things an item contains (a quiet number in the locale format, not in the rail). A `bk-nav-group` can have a picture (slot `start`) and a second line (`description`), and looks like an item with two lines then. A nested collapsible group is a plain menu group (`--bk-nav-group-bg`, `-shadow`, `-padding`, `-inset`, `-spacing` set a surface for it). A row sets the colour under it for its content (`--bk-ground-tint`, read by `bk-badge`). Layout: vertical (sidebar, or rail with tooltips and flyouts) or `orientation="horizontal"` (tab row, groups as dropdowns; `variant` marks the current item: `underline`, `pills`, `solid`, `text`; a row wider than its container scrolls sideways, and the items fade out on the side that hides more items, and the current item is in view on load). Items: `current`, `count`, `icon`; the `description` of an item is a second line; `hint` is a tooltip on hover and keyboard focus and the accessible description (in the rail under the label; never on touch, so put needed information into `description`); a link with `target="_blank"` shows the `external` icon and says "(opens in a new tab)", like `bk-link` and `bk-menu-item`; its `actions` slot shows on hover and focus. Groups: groups nest (a sub-tree; in a rail one button with the whole tree in its flyout); a group has `href`/`current` (the name is a link, a separate chevron opens it), `count`, an `end` slot (a summary of what a closed group contains) and `actions`. `bk-nav-divider` is a decorative hairline between zones. In a horizontal nav, a group with a `panel` slot is a mega menu (a wide panel that opens on hover, one open at a time; a sub-tree in the drawer) |
| `bk-text` | text in a type register: `variant` (body, small, caption, lead, eyebrow, h3 … display), `muted`, `tone`, `mono`, `tabular`; `overflow` (`ellipsis` shows one line with an ellipsis, `ellipsis="start"` shows the end of a path; `lines` with `lines="3"`; `nowrap`; `pre` shows typed line breaks); `expandable` (a "Show more" button for text cut at `lines`; `expanded`, `toggle`); `highlight` (marks matches in `<mark>`, case and accent insensitive). `variant="inherit"` uses the type of the parent: `<bk-text variant="inherit" muted>` is the muted second half of a two-tone heading (in the `heading` slot of `bk-page-hero` or `bk-page-section`). With `level` it is a heading. An icon, spinner or status dot in `start` is before the text |
| `bk-icon-tile` | icon on a small filled square (page header, card header, stat, row): `icon`, `tone`, `variant` soft/solid/outline (`outline` has a `--bk-line` hairline, no fill, and the icon in the colour of the tone), `size` |
| `bk-facts` + `bk-facts-item` | list of label and value pairs in columns (`min`); `wide` makes an item use a full row; `layout="rows"` shows the label, the value and the `actions` slot of each item on one line, with one label column as wide as the widest label up to `--bk-facts-label-width` (a summary list; name each action with its row); `data-type="number"` on an item aligns its value at the end |
| `bk-footnote` + `bk-footnotes` + `bk-footnotes-item` | footnotes and source references: `<bk-footnote note="cpi">` is a raised, numbered link in the text ("up to 155 €¹"); `<bk-footnotes-item id="cpi">` is the note (the source text, `href` for a link that shows the host, `date` as `YYYY`, `YYYY-MM` or `YYYY-MM-DD` for "As of Nov 2026") in a `<bk-footnotes>` list at the end of the content or in the footer. Each list numbers its notes in the order of their first marker on the screen, also markers in slots and shadow roots (`bk-stat` `label`/`value` slots, `bk-facts-item`, `bk-table` cells). Several markers can refer to one note: the note shows an arrow and a back link to each (↑ a b). A click moves the focus to the target and marks it (`:state(target)`). The browser sets the numbers: the HTML of a server has none. A marker without a note shows nothing |
| `bk-page-section` | a band of a page: edge to edge, with background and line, and the content in a shared width (`narrow`/`default`/`wide`/`full`). `prose` is a reading column of `--bk-measure-prose` at the body font size, as long as the lines of `bk-prose`; use it for a legal page or an article, where the head, a notice and the text share one column. Head: a head above the content with `heading` + `level`, `description` (lead), the `eyebrow` slot and `actions` at the end of the row. Space: `size="sm\|md\|lg"` sets the space above and below (`sm`: a short band, for example a legal row, a row of logos or results under a filter bar; `lg`: a larger band); a section after a section or a `bk-page-hero` on the same background has no space above; a section with a head starts a new topic and has its full space above the head (`--bk-page-section-joined-space` sets a smaller space). Aside: an `aside` slot beside the content with `aside-position="start\|end"` (`end`: a table of contents beside an article; the aside is wider than the content width; `--bk-page-section-aside-outset: 0px` sets it inside the content width, so a tool page has the same edges as the other bands; the app sets the aside size of a page with component tokens in a class of its bridge file, for example a tool page class with `--bk-page-section-aside-outset: 0px`, so tool pages and reading pages with a table of contents can both exist). Alignment: `align="start\|center"` (default `start`); `center` centres the head, the text, the wrapped rows of a `bk-cluster`, the items of a `bk-stack`, all rows of a `bk-stat`, and the quote mark, the quote and the person of a `bk-testimonial` (a block outside a stack, for example a table or a grid of cards, has the full width); centred rows come from a centred band or from the containers that centre (`bk-page-hero`, `bk-empty-state`, `bk-shell-centered`); an end-aligned sum or footnote is the `end` slot of a `bk-bar`. Other: `sticky` (directly after a band on the same background it is the toolbar of that band: `--bk-page-section-toolbar-space` between them) fixes a band (tabs, toolbar) below the header; `divider` draws a hairline below the band (`--bk-page-section-divider` sets the colour; a sticky band also has it). Backdrop: `--bk-page-section-backdrop` puts background layers over the band (a pattern or a gradient in the colours `--bk-backdrop-line\|tint\|veil`, see "Backdrops"); content on the band keeps the colour of the band as its ground. `layout="split"` shows the head in a start column (`--bk-page-section-split-head-width`, about one third) and the content in the end column; below `--bk-page-section-split-breakpoint` (default `--bk-width-narrow`) the head is above the content; an `aside` is beside the content in the end column. The footer of the app shell is a `bk-page-footer` or sections |
| `bk-page-hero` | the opening band of a page: `width="narrow\|default\|wide\|prose\|full"` as on `bk-page-section` (`prose`: a reading column); slots `eyebrow`, `heading` (or `heading` + `level`, default 1), lead text, `actions`, `proof` (small proof points under the actions, each a short text with a small icon, in a row that wraps) and `media`; `align="center\|start"` (without `align`, a hero with `media` is `start` and a hero without media is centred; centred: the media is below the actions and has the content width, at most `--bk-page-hero-media-max-width`; a block such as a `bk-card` preview uses this width, and an image with its own width is centred); `--bk-page-hero-bg` sets the glow; the `background` slot puts a photo (an `<img>`) behind the band: it covers the band, `--bk-page-hero-scrim` darkens it (default `--bk-scrim` of the dark theme), `--bk-page-hero-position` sets its `object-position`, and the hero is a dark scope (text and buttons use the dark theme, in both themes); give it a height with `--bk-page-hero-min-height`, and the content is in the vertical centre |
| `bk-page-footer` + `bk-page-footer-column` | the footer of a site, in the `footer` slot of `bk-shell-app`: a band in the widths of `bk-page-section` (`width`; its edges are the same as the edges of the sections), `layer` for a background. Slots: `brand` (the start column: brand, a short text, a form); the default slot for `bk-page-footer-column`s (a `heading`, `level`, and quiet links; each column is a navigation named by its heading); the legal row under a hairline: `legal` (copyright, at the start), `notes` (short quiet notes after it), `legal-end` (legal links at the end, a navigation, `legal-label`, i18n `footerLegal`). The gaps separate the items; there are no separator characters. Below 40rem the brand uses the full width, the columns form rows with as many columns as fit `--bk-page-footer-column-min` (two on a phone), and the legal row stacks: copyright, notes, legal links |
| `bk-page-cta` | narrow centred call-to-action box: `heading`, text, `actions` slot; `variant="card"` (default; a surface from the raised layer, `--bk-page-cta-bg`) or `variant="plain"` (no background, border or shadow; on the canvas or in a tinted `bk-page-section` band) |
| `bk-brand` | app name with its mark (`start` slot), a link with `href`; in a narrow row only the name shrinks, and the brand keeps the width of its mark; in the rail of a collapsed `bk-shell-app` only the mark shows; add `translate="no"` to stop a page translator from changing the name |
| `bk-panel` | pane frame for workspaces: heading, actions, toolbar, a body that scrolls on its own, footer, collapsible strip; expanded headings and descriptions wrap, and header actions move below the titles when they no longer fit; the header ends in line with the content; in a `bk-split`, a collapsible panel collapses automatically while the `data-min` of the open panes do not fit, and opens again when they fit; `busy` shows a veil over the panel and blocks it while it reloads |
| `bk-columns` | page of independently scrolling columns (`start` / default / `end` slots); a `bk-pane` alone in a column has its height, so its footer stays in view; the columns stack on narrow screens; directly in `bk-shell-app` they flow in the document while the shell is narrow, and the shell is then a page |
| `bk-pane` | uses the full size of its container: the `header`/`footer` regions stay in view. Content that scrolls has them in its scroll area, sticky at its edges (a swipe on the header scrolls too; `--bk-pane-header-bg`); content that fills the rest (`bk-split`, `bk-tabs`, another pane, a child with `flex: 1`) has them outside; in a workspace `bk-shell-app` it is the page; `busy` shows a veil over the pane and blocks it while it reloads |
| `bk-split` | resizable panes (`sizes`, `data-min`, `data-max`, `data-collapsible` (`="toggle"`: opens only through `toggle()`, no divider while closed), `data-min`/`data-max`/`data-size` take a step of the width scale (`2xs`–`xl`) or a percent; `data-keep-size` (keeps its size while the split resizes), `persist-key`); dividers that resize by keyboard (a click opens a menu of 25/50/75 %, collapse and reset, so no drag is needed); `orientation="auto"`; `float-below` (a step of the breakpoint scale, `sm`–`xl`): an end pane floats and closes on Escape or a press beside it; `toggle(pane)`, `release(pane)`; `stack-below` (a breakpoint step) + `show="list\|detail"`: one pane at a time on a compact width, with a Back button (fires `change` with `detail.show`) |
| `bk-split-grid` | panes of equal rank that fill it side by side, as a tiling window manager (conversations, documents, logs); each pane scrolls inside. Layout: as many columns as fit at `min`; `cols`/`rows`; an `areas` template ("a b, a c"; the app switches layouts by setting it). Resize: resizable columns and rows (`sizes`, `default-sizes`, `row-sizes`, `default-row-sizes`, `min-row`, `persist-key`); a divider runs only where two panes meet. Move: a `data-split-grid-handle` in a pane (a header) drags the pane; a drop on another pane fires the cancelable `reorder` (`detail` `{ pane, from, to, order }`, the app renders the order); outside the grid `dragoutside` (each frame, `inside: true` at the end) and `dropoutside`; Escape cancels; a focusable handle moves with Space and the arrow keys. A pane with `data-zoomed` fills the split; `leave(panes)` fades out; `stack-below`. For cards on a scrolling page, use `bk-grid` or `bk-sortable orientation="grid"` |
| `bk-stage` | a frame with a fixed `ratio` (`16/9`, `1`, `1080/1920`), as large as the free space allows, in the middle and never squeezed: the preview in an editor; the default slot is the picture, the video or the canvas; each child in the slot `overlay` is a layer over the frame; `pointAt(clientX, clientY)` gives the place in the frame as fractions from 0 to 1; fills a `bk-panel`, a `bk-pane` or a box with a height |
| `bk-transform` | a frame with grips over the things in a picture, in the slot `overlay` of a `bk-stage`: the user chooses, moves, resizes and turns them, with the pointer, one or two fingers or the keys; `width` and `height` are the pixels of the picture, and `items` has `{ value, label, x, y, width, height, rotation }` in these pixels, with `x` and `y` as the centre; per item `corners` (`free`, `ratio`, `none`), `sides` (`all`, `x`, `none`), `turn`, `locked` and `invalid` (a frame in the danger colour, chosen or not, and a sentence in the description; the app says the reason); `value` is the chosen one; events `select`, `edit` (double click), `input` for each step and `change` once at the end, with the new box, the `type` and the `handle`; two fingers on the chosen item change its place, size and rotation together (`type: "pinch"`, no `handle`: use the box as it is); the app sets `items` again, also with other values; `snap="off"` without guides |
| `bk-sortable` | reorders its children by pointer drag or keyboard (Space, arrows, Space; announced); handles (`data-sortable-handle`; a click on one opens a menu of moves, so no drag is needed); `orientation` vertical/horizontal/grid; `group` moves items between lists; items with `data-sortable-disabled` do not move; `swap` for fixed places (a keypad): two items change places, and an item with `data-sortable-empty` is an empty place; cancelable `reorder` `{ item, from, to, fromList, toList }`; the app renders again (or uses `move` for static markup) |
| `bk-stack` | vertical layout, spaced by the global `--bk-space-flow`; a stack of cards, surfaces or panels (also mixed) uses `--bk-space-components`, like containers in a grid. Only direct children without `hidden` count; wrappers form their own structure (no gap per element) |
| `bk-lines` | lines that belong together (a caption over its content), spaced by `--bk-space-lines` |
| `bk-float` | Places a normal button, toolbar or surface over content. `placement="bottom-end\|bottom-center\|bottom-start\|top-end\|top-center\|top-start\|center-start\|center-end"` (default `bottom-end`), logical start/end with RTL. Fixed to the viewport with safe-area clearance; `contained` positions within the nearest positioned ancestor without safe-area clearance. No surface or extra focus stop. Tokens: `--bk-float-inset`, `--bk-float-z-index`. |
| `bk-cluster` | wrapping row from the start, spaced by `--bk-space-cluster`; for button groups and chip lists. With `nowrap`, visible direct texts with `overflow="ellipsis"` give way first (`data-bar-uncut`: last); changing `overflow` or `hidden` updates the distribution without replacing the row |
| `bk-form-row` | a row of form controls that fills its container: the fields of a filter, a toggle and the submit button. The fields share the free room, each at least `--bk-form-row-field-min` wide (default half `--bk-width-panel`); a button, a `bk-button-group`, a `bk-checkbox`, a `bk-switch`, a `bk-radio` and a `bk-segmented` keep their width. The row wraps without CSS of the app: in a narrow container each field has a line of its own. The controls stand on one bottom line, and a checkbox, a switch and a radio are on the middle line of a field of their size, so give all controls of a row the same `size`. Spaced by `--bk-space-flow` (`--bk-form-row-gap`). Fields with hints or errors are a `bk-grid` |
| `bk-bar` | row with a start, an `end` slot and a `start` slot (leading content with its own width; the default content then fills the space between `start` and `end`, for example previous button, field, next button): section headers, toolbars, split action rows; `sticky` keeps the bar at the bottom of the visible area while its parent is there: the main action of a long form, last in the same `bk-stack`, above the bottom bars of `bk-shell-app` and the on-screen keyboard, with a background and a line (`--bk-bar-sticky-*`), and in the flow at the end; the bar hides `data-bar-priority` items before it wraps; refits dynamic content and priorities without a resize; app-hidden items stay hidden, and `updateComplete` includes the scheduled fit |
| `bk-grid` | responsive grid (no attributes needed: items fill the row and wrap at the default minimum of 240px; `cols="3"` is the maximum number of columns, fewer when a column would be narrower than `min` (a step of the width scale, `2xs`–`xl`, or `none`); a grid of text-box fields chooses its smaller minimum automatically (half `--bk-width-panel`, override `--bk-grid-field-min`) and shares label, control and message rows; field rows and columns use `--bk-space-flow`; one column keeps the natural field heights; a default stretch grid of direct cards with header, body and footer shares those region tracks per row (without media, eyebrow, spans or `padding="none"`); single-column cards keep natural heights; a grid of only cards uses `--bk-grid-card-min` (18rem), of only `bk-feature` items `--bk-grid-feature-min` (14rem), only `bk-stat` items `--bk-grid-stat-min` (12.5rem); a `ratio` row of one picture beside text is a media row (narrowest column `--bk-grid-media-min`, default `--bk-width-panel`; the text is centred on the picture unless `align` is set); an explicit `min` or `--bk-grid-min` still has priority); `variant="masonry"` arranges items of different heights (`grid-lanes`, else CSS columns); `variant="divided"` shows the cells in one frame with one hairline between two cells (`--bk-grid-line`, `--bk-grid-cell-padding`, `--bk-grid-radius`, `--bk-grid-bg`), and an incomplete last row stays blank; a grid in a `bk-stack` has the full width, also in a centred band; an item with `data-sticky` stays in view beside a long neighbour; `data-sticky="always"` stays in view also in one column, directly below the header (the live preview of a form: first in the markup, with `reversed`; `--bk-grid-sticky-room` is the room that it leaves for the fields) |
| `bk-scroll` | a box that scrolls and shows edge shadows where more content exists (CSS scroll-driven, no listeners); `axis` block/inline/both; a named, focusable region while it overflows |
| `bk-page-header` | page title with `eyebrow`, `description`, and slots `breadcrumbs`/`badges`/`meta`/`actions`; `snap` sets `collapsed` and fires `toggle` when the header scrolls out of view (a shell shows the heading in its header) |
| `bk-breadcrumbs` | `<a>` children make a breadcrumb nav, and the last item is the current page; `<button>` children make a trail inside the page (a folder browser); `nowrap` keeps the trail on one row (the crumbs before the current one end with an ellipsis, `--bk-breadcrumbs-current-max`) |
| `bk-folder-browser` | browses a folder tree: one header row with a trail of buttons on one row (a deep path puts its middle steps in a menu; a tooltip shows the full path of each step); with `places`, the first step opens a "Go to" menu of the root and the places; the `folders` of `path` as a menu list; the app controls the tree (cancelable `navigate` `{ path }`, then the app sets `path` and `folders`); `filter` shows the matching subfolders and marks the match; the first row opens the parent folder (Alt+↑, ⌘+↑ on a Mac); `pickable` adds a check on each row (Mod+Enter), cancelable `pick` `{ path }` (for the current folder, the app reads `path` in its own button); `creatable` adds "New folder" (a name row; with a `filter`, a "Create folder" row) and fires `create` `{ name, parent, path, done(error?) }`; the element rejects empty names, `.`, `..`, `/` and `\`; `/` and `C:\` paths (`pathSteps()`, `joinPath()`); `empty` slot |
| `bk-tabs` + `bk-tabs-item` + `bk-tabs-panel` | tabs paired by `value`; tabs that do not fit move into a "More" menu (`overflow="menu"`, the default; the entries of link tabs are links), or the row scrolls sideways with `overflow="scroll"` (a narrow screen; the selected tab scrolls into view; the tabs fade out on the side that hides more tabs); `removable` on an item shows a close button and fires `remove` (Delete too); `addable` shows a plus button that fires `add` (saved views: the app asks for a name and appends an item); `variant="pills"`; `orientation="vertical"` (the tabs fill the width, a `dot` is before the label, the `count` is at the end of the row, so the counts have the same end edge); tabs with `href` become a link nav; the tabs write no attributes on the items (the items render their ARIA state; `:state(selected)` and `:state(overflow)` are for CSS); a user switch first fires a cancelable `select` (cancel it to stay on the tab), then `change` (not cancelable) |
| `bk-button` | button or link (`href`); `variant` (solid/soft/outline/ghost/quiet) × `tone` (neutral/accent/info/success/warning/danger/attention); `type="submit"` works in forms, and the first submit button of a form is its default button (Enter in a field clicks it; a disabled one blocks Enter); a disabled `<fieldset>` disables it; `pressed` makes a toggle (`pressed="false"` is an unpressed toggle; the pressed look follows `tone`); `type="file"` (+ `accept`, `multiple`) opens the file dialog, then sets `files` and fires `change`; `disabled-reason` disables the button, keeps it focusable and shows the reason (tooltip). Icon-only: `icon` + `label` and no text makes a square button (`label` is the name and the tooltip). A `<bk-avatar>` alone in the slot makes the round trigger of an account menu, named by the avatar. A `<bk-avatar-group>` alone in the slot makes the faces one control (a link with `href`, or a button with `aria-expanded` or `pressed`); `label` names it. An icon-only button can have `count` (badge, `99+`) or `dot` (new activity). Hover tokens: `--bk-button-lift-hover` (moves the button up), `--bk-button-shadow` and `--bk-button-shadow-hover`. While a popup that the button controls is open (`aria-expanded`), the host has `:state(expanded)`. The end icon is `::part(icon-end)`: `bk-button:state(expanded)::part(icon-end) { rotate: 180deg; }` turns a chevron |
| `bk-button-group` | combines `bk-button`s and `bk-menu` triggers into one shape (no gap, shared borders); `orientation="vertical"`; a split button is a button + a menu with an icon trigger; `selection="single\|multiple"` makes a toggle group (`aria-pressed`, arrow keys, `name`, `value`/`values`) |
| `bk-button-value` | a button that shows a setting and its value ("Shutter 1/125"), for a row of settings: `label`, `value`, `note`, `pressed` for the one that the user changes now, `readonly`, `size`, `align`. With `steppable`, the mouse wheel on the button fires `step` (`detail.steps`, positive is forward): set the new value and `pressed`. A longer value does not move the others. For a device that answers later: `pending` puts a dotted line under the new value, and `refused="f/2.8"` says "f/2.8 refused" in place of the name |
| `bk-button-shutter` | the round button that takes a picture, or with `variant="video"` starts and stops a recording (`recording`, set by the app). `delay="10"` is a self-timer: the button counts down, `click` comes at the end, a second press or Escape cancels (`cancel`), and `tick` gives the seconds for a large number. `busy` while the camera works (it keeps the focus and ignores clicks), `disabled`, `size`, `label` |
| `bk-icon` | registry icon (`name`), 1em, `currentColor`; `flag-<code>` is the flag of a country in its own colours (see "Flags" above); `size` xs/sm/md/lg/xl; `spin` rotates it (busy); `tone` (the text colour of a meaning) or `muted`; the core set (Material Symbols) plus the brand marks `windows`, `linux`, `github`, `linkedin`, `mastodon`, `bluesky`, `youtube` and `rss` (a row of social links: icon buttons with `href` and `label` in a `bk-cluster` with `role="navigation"`) |
| `bk-input-text` | text field with `label`, `hint` (attribute or slot) and `error`; `label-position="start"`; `type` allows only the text types (`text`, `email`, `password`, `search`, `url`, `tel`): other types render as text with a warning, so use the component for the value (`bk-input-number`, `bk-input-date`, `bk-input-time`, `bk-input-color`, `bk-input-slider`, `bk-input-file`, `bk-checkbox`, `bk-radio-group`); `multiline` makes a textarea (`autogrow`, `max-rows`); `mono` for codes and keys (the spell checker is off with `mono`; the `spellcheck` attribute of the host overrides it, also without `mono`); `clearable`; `mask` (`9` digit, `a` letter, `*` any) with a raw value and `formattedValue`; `enterkeyhint` (also on `bk-input-number`); a reveal toggle for passwords; `prefix`/`suffix` text; `counter` with `maxlength`; `dictation` (`ready`, `starting`, `recording`, `finishing`) adds a microphone button in the box that fires `dictate` with `{ active }`: the app records, writes the text to `value` and the loudness to `levels` (0 to 1 for each line), and the field shows the text in italics with a waveform and a stop button (`dictate-label`, `dictate-stop-label`; with `multiline autogrow rows="1"` it is a field of one line that grows, and the button stays on the first line; `bk-composer` has the same option); slots `start`/`end`; `shortcut` (a shortcut id of the registry or keys, for example `/`) moves the focus into the field on a press (not while the user types in another field) and sets `aria-keyshortcuts` on the input; show the keys with `<bk-kbd slot="end" shortcut="…">`; `results` with the `id` of the results of a search: ↓ moves the focus from the field to the first result (a radio, a link, a card or an item with `href`), ↑ in the first row moves it back; a large search for a start page is `size="lg"` with `--bk-field-height-lg`, `--bk-field-icon-size` and `--bk-input-font-size` (BUILDING.md, "Start search") |
| `bk-input-rich` | light editor for formatted text: bold, italic, inline code, links, headings 2 and 3, quotes, lists. `value` is clean HTML (only these formats, safe links; show it with `bk-prose`); the editor cleans pasted and dropped text. Toolbar: a built-in `bk-toolbar` (a block type select for paragraph, heading 2 and heading 3, and toggle buttons for the rest) or your own in the `toolbar` slot (`data-command="bold\|italic\|code\|link\|p\|h2\|h3\|quote\|ul\|ol"` runs a command and receives `pressed`; a `bk-select` with `data-command="block"` and options `p`/`h2`/`h3` is the block type select). Shortcuts: Ctrl/⌘+B, I, K, Shift+7, Shift+8; Markdown at the start of a line (`## `, `- `, `1. `, `> `). `format="markdown"` makes `value` and the form value Markdown (`markdownToRichHtml` returns the HTML for `bk-prose`). Also: `execCommand()`/`queryCommandState()`; `placeholder`, `readonly`, `size`; form-associated (`input` on each edit, `change` on blur) |
| `bk-select` | styled select; `<option>`/`<optgroup>` children or `.options`; `label-position="start"`; each option row has `data-value`; `placeholder`; `multiple` (`values`; the box lists the chosen labels); `clearable` (with `multiple`: empties all values); `prefix`/`suffix`; slots `start`/`end`; `collapse` (`sm`/`md`/`lg`) folds the box to its icon in a narrow size container, as `bk-button collapse` does; `select-all` with `multiple` (a tri-state row on top). Long lists render only the rows in view (above 100). Cancelable `loadmore` at the end of the list; `loading` (skeleton row). `.renderOption` renders the label part of each row, as in `bk-listbox`; `.renderValue = (option) => …` renders the chosen option in the closed box (for example a font in its own face). `open` (reflected) shows and sets the open state of the list; `toggle` fires after a change; `highlight` `{ value }` fires while the user moves through the open list (pointer, keys, typing), and once with `undefined` when it closes or no option is highlighted: for a live preview, show `detail.value ?? el.value`. A value that matches no option reads as `""`, as on a native select; if the app adds an option with that value later, the select chooses it |
| `bk-select-tree` | a select whose popup is a `bk-tree`: nested `<bk-tree-item value label>` children as data; single (any node, also a branch) or `multiple` (check boxes, tri-state branches; the value is the checked leaves); `search` filters the rows; the focus moves into the popup (Escape returns it); form-associated, as `bk-select` is |
| `bk-select-cascade` | a select whose popup is `bk-listbox-columns`: nested `<bk-listbox-item>` children or `.items`; the value is the chosen leaf, and `path`/`pathLabels` are the way down (the box shows "Germany / Bavaria / Munich"); form-associated, as `bk-select` is |
| `bk-combobox` | searchable select (APG combobox): typing filters `<option>` children or `.options` (`Intl.Collator` in the locale: case and accents are ignored by the rules of the language, matches are marked; `matchRanges(label, query, locale)`). Options: `multiple` (tags, `max`); `allow-custom` (free text; with `multiple` a tag input); `clearable` (value, text and tags); `type="search"` (the look of a search field: a magnifier, no chevron, a clear button; the role stays combobox); `prefix`/`suffix` (the prefix is before the tags); slots `start`/`end`; async `.search(query, signal)` with `loading` (the list is busy from the keystroke until the newest search ends; in search mode, `options` and `<option>` children give the labels of the current value, and the list shows only the results). Long lists render only the rows in view; cancelable `loadmore` at the end (`loading` with options: a skeleton row). A pasted list makes one tag for each part. Before free text becomes a value, a cancelable `add` `{ value }` fires: cancel it to refuse the text (it stays in the field, also on blur; set `error`). `separators` (for example `", ;"`, a space is any white space) sets the typed keys that end a tag and the split of a paste. Tab takes the highlighted option, then the focus moves on. With `allow-custom`, a text that is the value of an option picks that option. `data-avatar` on an option shows the picture of a person (empty: initials). `.renderOption = (option, label) => …` renders the label part of each row (`label` has the match marked), as in `bk-listbox`. `open` (reflected) shows and sets the open state of the list; `toggle` fires after a change; `highlight` `{ value }` fires while the user moves through the open list (pointer, keys, typing), and once with `undefined` when it closes or no option is highlighted: for a live preview, show `detail.value ?? el.value`. `layout="grid"` shows the options as tiles with the icon (`data-icon`) above the label: a field to choose an icon from the list of the app. All arrow keys move between the tiles, and the box shows the icon of the choice |
| `bk-input-tags` | a list of short values as chips in one text box (the tags of a record), form-associated: `values` (one form entry for each value), `required`, `max` (more values are not valid, the field keeps them), `counter` (the count below the box, `3 / 10` with `max`), `readonly`, `placeholder`; Enter or a comma adds the typed text (`separators` sets other characters, a space is any white space), Backspace in the empty text removes the last tag, a pasted list adds one tag for each part, a value is not added twice (case-sensitive); cancelable `add` `{ value }` and `remove` `{ value, chip }`, then `input` and `change`. Slotted `<bk-chip>` elements replace the chips of the field: the app controls them in `add` and `remove` (for example a diff: `tone="success"` for an added tag, `removed` with `restore`), and the value is the text of the chips that are not `removed`. The shared text box: `label`/`hint`/`error`, `size`, `start`/`end`, `prefix`/`suffix`, `clearable` |
| `bk-input-number` | number field with − / + buttons (APG spinbutton; `steppers="none"` hides the buttons, the keys and `scrub` stay); `label-position="start"`; `min`/`max`/`step`; typing in the format of the locale; the value is a plain number string; units and currency with `prefix`/`suffix` (`€`, `mm`); `clearable`; `scrub` changes the value when the user drags the label |
| `bk-input-dial` | one value of an ordered list that turns under a mark, as on the dial of a camera: `options` (`{ value, label?, major?, color? }`), `value`, `label`, `hint`, `size`. Drag, flick, press, use the arrow keys, or turn the wheel over it; `input` while it turns, `change` at the end. `pending` and `refused` (the refused `value`) as on `bk-button-value` |
| `bk-input-slider` | range slider (APG slider); `min`/`max`/`step`; `show-value` (`Intl`, `formatOptions`; `.valueFormatter = (value) => text` for a text that is not the value); `editable` adds a synced number field for exact entry (`input-position="start\|end"`, width `--bk-input-slider-input-width`); slots `start`/`end`; `input` fires while dragging, `change` on release; `marks` (`true` = every `step`, or `[{ value, label }]`) shows ticks on the track and labels under it; `reference` marks the value that the user starts from, with a button at the end of the label that goes back to it while the value differs (`:state(differs)`); `::part(bubble) { display: none; }` removes the value at the knob |
| `bk-input-slider-range` | two thumbs for a range (APG multi-thumb slider): `start-value`/`end-value`, `min`/`max`/`step`, `min-gap` (the thumbs never cross), `show-value` ("20–80" with `Intl`), `editable` (a number field before and after the track); submits `name=start&name=end`; the `--bk-input-slider-*` tokens style it; `marks` as on `bk-input-slider` |
| `bk-input-rating` | star rating (radio group): `value`, `max` (5), `step="0.5"` for half stars, `readonly` display in a form (a rating in a line of text is `bk-rating`), hover preview, arrow keys; `icon` from the registry (`star`); form-associated; fires `input` and `change` |
| `bk-input-code` | one-time code, one box per character: `length` (6), `inputmode` (`numeric`); a paste spreads over the boxes; Backspace goes back; `autocomplete="one-time-code"`; `change` fires when the code is complete; invalid while incomplete |
| `bk-input-date` | date field with a styled calendar; the value is ISO `yyyy-mm-dd`; `min`/`max`; typing in the format of the locale works; `clearable`, `prefix`/`suffix`; the field sets `first-day` and `week-numbers` on the calendar; for date and time, place a `bk-input-time` beside it in a `bk-fieldset` (`toDateTimeLocal()` writes a `datetime-local` value) |
| `bk-input-date-range` | start and end date in one field (`start-value`/`end-value`, ISO); shows the range with `Intl` `formatRange`; typeable; the popup has a two-month range calendar (`months`) and a `presets` slot (buttons with `data-start`/`data-end`); submits `name=start&name=end`; `clearable`, `prefix`/`suffix`; `relative` allows `now-15m`, `now`, `now-7d/d` (stored as text; `resolve()` and `resolveRelative()` read them against the clock; presets with `data-start="now-15m" data-end="now"`); `time` adds start and end times (`yyyy-mm-ddThh:mm`); `recent-key` stores the last five committed ranges in the app state and lists them in the popup |
| `bk-input-month` | month field like `<input type="month">`: `value`, `min`, `max` as `yyyy-mm`; typeable in the numeric format of the locale (`11/2026`); the popup is a `bk-calendar selection="month"`; form-associated, the same extras as `bk-input-date` |
| `bk-input-week` | week field like `<input type="week">`: `value`, `min`, `max` as ISO weeks `2026-W46`; shows "Week 46, 2026" (i18n `weekOfYear`), typeable as a week number and a year; the popup is a `bk-calendar selection="week"` (`week-numbers` passes through); form-associated, the same extras as `bk-input-date` |
| `bk-input-time` | time of day, as `<input type="time">`, styled: one spinbutton per segment (hours, minutes, seconds with `step` < 60, AM/PM in 12-hour locales or with `hour-cycle`); the value is `HH:MM[:SS]` (24 h); `min`/`max`/`step`; for date and time, place it next to a `bk-input-date` in a `bk-cluster`; `clearable`, `prefix`/`suffix` (for example a time zone) |
| `bk-input-duration` | a length of time in hours and minutes (not a time of day): one spinbutton for each, with the units of the locale ("1 hr 30 min"); the value is an ISO 8601 duration (`PT1H30M`; the field also reads `PT90M` and `P1DT2H`); `min`/`max`/`step` are ISO durations too (`step="PT15M"`); the arrow keys carry the minutes into the hours; `clearable`, `prefix`/`suffix`; `parseIsoDuration()` and `formatIsoDuration()` convert to and from whole minutes |
| `bk-listbox` | inline (multi-)select list, form-associated; `<option>` children with `data-icon`/`data-description` (also the content of `bk-select`); `select-all` with `multiple` (a tri-state row on top). Above 100 options only the rows in view render (fixed row height, `aria-posinset`/`aria-setsize`). Cancelable `loadmore` (`{ count }`) at the end of the list; `loading` shows a skeleton row and sets `aria-busy`. `.renderOption = (option, label) => html\`…\`` renders the label part of each row (for example a font in its own face); the row keeps its role, marks and keys, and typing matches the label text |
| `bk-listbox-columns` + `bk-listbox-item` | a hierarchy, one level at a time in columns (Miller columns), form-associated; nested `<bk-listbox-item value label icon description disabled>` or `.items`; `value` is the chosen leaf, `path` the values down to it; ←/→ move between columns, ↑/↓ move in a column, Enter chooses a leaf; below 480px of the nearest size container one column shows with a back button |
| `bk-listbox-transfer` | two lists, available and chosen, with buttons that move the selected rows across; form-associated; `<option selected>` children or `.options` with `values`; `filter` (a search field for each list); `reorder` (the chosen list keeps the order of the user: move up/down buttons and Alt + ↑/↓); Enter or a double click moves a row; a live region announces moves; `available-label`, `chosen-label` |
| `bk-listbox-search` | content of a filter panel: search field + multiple `bk-listbox` + count, Reset, Apply; `<option>` children or `options`; `values` also contains hidden choices; `input` fires for each change, `change` on Apply and Reset; `pin-selected`; it works inline or in a `bk-popover` |
| `bk-input-file` | drop zone + browse button for files, form-associated (the files are in `FormData` under `name`); `accept`, `multiple`, `required`; `folders` also allows folders (dropped or chosen; every file has its path: `pathOf(file)`; `FormData` has the file name). A list of the chosen files with remove buttons. `max-size` (bytes) flags larger files. `setFileState(file, { state: "uploading"\|"done"\|"failed", progress, error })` shows the upload progress in the `bk-attachment` look; a failed file has a retry button (fires `retry`, `detail.file`). A paste adds files to the focused field; `paste="page"` adds files from a paste anywhere on the page. `max-files` limits the number with `multiple`. A footer with the number and "Remove all" (`multiple`). Slot `actions` for other sources (`<button>` elements), which send their files to `addFiles()`. `replaceFile(old, next)` (for example a cropped image). `variant="tiles"` shows the files as square tiles instead of the zone, with an add tile (a set of images); `sortable` (tiles) lets the user reorder them, and the number on a tile is the handle. Slot `preview`: the zone shows the content of the app (a picture, a viewer, a crop tool) in place of its icon, with the browse button and the actions below it, and no list or tiles; the app makes the preview in `change` from `files`. Drop, paste and browse still work. To show the empty zone again, remove the preview and set `files = []`. Before files go in, the cancelable event `add` gives `detail.files` and `detail.source` (`drop`, `paste`, `browse`, or `api` for `addFiles(files, source?)`) |
| `bk-calendar` | inline month/year grid, ISO `value`, `min`/`max`, `isDateDisabled`; `range` (`start-value`/`end-value`, hover preview); `months="2"` shows two months side by side; `presets` slot (also the content of `bk-input-date` and `bk-input-date-range`); `week-numbers` (ISO week column); `first-day` (0 Sunday … 6 Saturday); `selection="multiple"` with `values` (toggle days; `select` has `detail.values`); `selection="week"` picks an ISO week (Monday rows, `value` `2026-W46`; `select` has `start`/`end`); `selection="month"` picks in the month grid (`value` `2026-11`); `dayInfo(iso) => { tone, label }` marks days with a dot and adds the label to the name of the day; `legend` lists the marks in view; a horizontal swipe (touch, pen) changes the month |
| `bk-calendar-week` + `bk-calendar-event` | week or day schedule (APG grid): `value`, `days` (1-7), `start-hour`, `end-hour`, `step`, `first-day`; `<bk-calendar-event start end tone>Title</bk-calendar-event>` children (`yyyy-mm-ddThh:mm`; overlapping events share the column); a now line in the column of today; cancelable `select` (`{ start, end, event? }`) for a slot, a range (Shift + arrows, Shift + click, mouse drag) or an event; `change` fires when the week moves; `movable`: drag an event to another day or slot, drag its lower edge to change the end, or Ctrl+X, arrow keys (Shift + ↑/↓ for the end) and Enter; cancelable `move` (`{ event, start, end, oldStart, oldEnd }`, the app sets `start` and `end`; `uncontrolled` lets the calendar set them); `fixed` on an event keeps it in place |
| `bk-calendar-month` + `bk-calendar-event` | month of events (APG grid): `value` (a day of the month), `first-day`, `max-events` (rows of bars in a day, default 3; more shows "+N more" with a popup of the day); events with a time (`yyyy-mm-ddThh:mm`) or whole days (`start="2026-11-25" end="2026-11-27"`, the end day included); an event over several days is one bar, also across rows; cancelable `select` (`{ start, end, event? }`) for a day, several days (Shift + arrows, Shift + click, mouse drag) or an event; `change` fires when the month moves; below 36rem of container width dots in the days and a list of the focused day; `movable`: drag a bar to other days or Ctrl+X, arrow keys and Enter (length and time of day stay); cancelable `move` (`{ event, start, end, oldStart, oldEnd }`, the app sets `start` and `end`; `uncontrolled` lets the calendar set them); `fixed` on an event keeps it in place |
| `bk-input-color` | colour field with a styled picker popup (the native colour input cannot be styled); `value` is a CSS colour in `format="hex\|rgb\|hsl\|oklch"`; `formats` limits the formats that the user can select (`formats="hex"` allows only hex; without it every format is free); `alpha` adds opacity; `swatches` (array) adds a row of colours. Typing allows any CSS colour; text that is not a colour shows "Enter a valid colour.". `editable` adds a text field for the value in the box (the swatch opens the panel; a hex colour without "#" is valid; bad text stays with the error and `invalid` until the user corrects it; Escape restores the last colour). An eyedropper shows where the browser has one. `clearable` (sets "", no colour). `reference` is the colour that the user starts from ("" for none): a button goes back to it while the value differs. `open` opens and closes the panel and tells if it is open |
| `bk-swatch-group` | a choice of one colour from a few that the app provides: a row of swatches (APG radio group), form-associated; `<option value="#e03131">Red</option>` children or `.colors`; `clearable` adds a swatch for no colour (`none-label`); `shape`, `size` |
| `bk-color-panel` | inline colour picker: saturation/brightness area (2D slider), preview, hue and opacity sliders, format switch (`formats`), value field, swatches (also the content of `bk-input-color`) |
| `bk-segmented` + `bk-segmented-item` | segmented control (one of a few options), form-associated; segments with `href` become a link nav; `count` badges; `collapse` on a segment folds it to its icon or dot and count in a narrow size container; `nowrap` keeps one row that scrolls sideways and shows the selected segment (a filter on a phone); `block` (fills the row) and `wrap`: segments that do not fit in one row stand in equal columns; a scale from 0 to 10 is 11 segments with `block wrap` and a `bk-bar` in the `hint` slot for the meaning of the ends (story `Scale`) |
| `bk-input-inline` | text that turns into a field; Enter, Tab out of it and a click outside save, Esc cancels; `save` event with `{ value, done(error?) }` for async saves (also for an empty value); to edit any field in place, set a form control in the `edit` slot (select, date, text area) and the read view in the `display` slot; `--bk-input-inline-edit-opacity: 1` shows the pencil always |
| `bk-radio-group` + `bk-radio` | radio buttons (one of a few visible options), form-associated; `description` line; `start`/`end` slots; `orientation="horizontal"`; `variant="card"` for choice cards; with `orientation="horizontal"` the cards share the row in columns of the same width (`--bk-radio-group-card-min-width`, default 7rem) and wrap in these columns: many short cards are a grid of choices, for example time slots (a taken slot is `disabled`); a `media` slot in a card for a choice of pictures: with `orientation="horizontal"` a grid where ↑ and ↓ move by a row, `--bk-radio-media-ratio` for one ratio, `aria-label` on a radio that is only a picture; `hide-control` removes the circle from the cards, and the width of the frame shows the choice; a guide that moves on after the choice sets `activation="manual"` (the arrow keys move the focus only; Enter, Space or a click chooses) and listens to `click` (it also fires on the checked radio, not for the arrow keys); `readonly` for an answer that is already set |
| `bk-checkbox`, `bk-switch` | boolean fields; the label is the text content or `label`; `size="sm\|md\|lg"`; `label-position="start"` shows the label first and the control at the end; `state-labels` on a switch writes On/Off in the track |
| `bk-checkbox-group` | several `bk-checkbox` as one field: one `name`, one value for each checked box; `label`/`hint`/`error`; `required` (at least one); `min`/`max`; `orientation="horizontal"`; `variant="card"` shows every box as a choice card (`start`/`end` slots, the hint as description); a `media` slot in a card for a choice of pictures, a grid with `orientation="horizontal"` as in `bk-radio-group`; `readonly`; `select-all` (a tri-state box above the others) |
| `bk-fieldset` | group of fields with `legend` (or slot), slot `actions` (at the end of the legend row, not part of the name of the group: a link button or a count), `hint` (or slot), a group `error`, and a `required` marker; `disabled` disables every control inside, as a native fieldset does; no surface (place it in a `bk-card` for a box) |
| `bk-input-group` | one field around several inputs (phone with country code, duration with unit): one `label`, `hint`, `error`, `required` and one value (`value` or `compose`); the children are `bk-input-*`/`bk-select` with `aria-label`; the `input`/`change` events of the children do not bubble, and the group fires its own |
| `bk-input-time-zone` | combobox of the IANA zones of the browser, filtered by name, city, long name and offset; each option shows `UTC+1 · 14:05`; the value is an IANA name; the default is the zone of the browser; `locale` |
| `bk-input-shortcut` | field that records a keyboard shortcut: the user presses the keys, and the box shows them as `bk-kbd` does. `value` is a key string (`Ctrl+Shift+M`). A shortcut needs Ctrl, Alt or Meta; `single-key` also accepts one key (F5, M). It takes keys only while it has the focus; Tab, Shift+Tab and Escape leave it. `clearable`, `readonly`, `required`; Backspace empties the field (with `single-key` it is a key too). Check the keys that your app uses already in `change` and set `error` |
| `bk-input-search` | search field with query syntax: `status:open owner:"Alex Rivera"` turns into removable tokens; `qualifiers` and `suggest` define the suggestions; cancelable `search` with `{ query, clauses, text }`; `results` as on `bk-input-text` (the suggestions come first, Alt + ↓ opens them) |
| `bk-form-guard` | behaviour around a `<form>`: warns on `beforeunload`, on in-app navigation, and before a `bk-dialog`/`bk-drawer` with a dirty form closes; `guardUnsaved(form)` for forms without markup; reflects `dirty` |
| `bk-form-steps` | behaviour around a `<form>` with `data-step` elements: one step at a time, Back/Next, validation on Next, `data-when="field=value"` skips steps, progress text and a slotted `bk-steps`, cancelable `step` event, `persist-key`, `shortcuts` |
| `bk-error-summary` | error summary of a form (GOV.UK pattern): after a failed submit it lists the invalid fields as links that focus them; it receives focus and updates while the user corrects the fields; `for` = the form id, else the closest form; `report()` for server-side errors |
| `bk-chip` | status or tag; `tone` × `variant` (soft/solid/outline/dashed/text/media; `text` is a plain label without fill, border and inline padding; `media` is for a chip on a picture: dark fill and light text in both themes, `tone` colours the dot only, `--bk-chip-media-bg`/`-fg`); `overflow="wrap"` for a label that can be a sentence (it breaks into lines and the chip grows in height), `overflow="ellipsis"` for one that is cut; `end` slot after the text and the `count`; `removable` fires `remove`; `removed` shows a taken-out chip (struck through, muted, hidden "Removed"; with `removable` the button restores it and fires `restore`, the app clears `removed`); `href` (+ `target`/`rel`/`download`) makes it a real link; `copy` makes it a copy button (a refused copy opens the copy by hand; cancelable `copyfailed`, as on `bk-button-copy`); `--bk-chip-font-family: var(--bk-font-mono)` for a revision number or a hash |
| `bk-chip-group` | chips as one Tab stop (arrow keys); Backspace/Delete fires the `remove` of a removable chip (`restore` on a `removed` one) and moves the focus to the next chip; `selection="multiple"` (toggle buttons, `aria-pressed`) or `"single"` (listbox) for filter chips, which are then form-associated (`name`, `value`/`values`, `required`); the value of a chip is its `value` attribute, else its text; `nowrap` keeps one row that scrolls sideways |
| `bk-filter-bar` | the active filters as removable chips (a `bk-chip-group`) and Clear all; the app sets `items` (`{ key, label, icon }`; `icon` is optional, for example a flag) and handles `remove` (`{ key }`) and `clear`; `start`/`end` slots (add filter, save view); announces the count; `bk-table` shows its filters in one |
| `bk-audio-waveform` | the loudness of a sound over the time: `.peaks` (amplitudes 0 to 1, or pairs of the lowest and the highest sample) and `duration` in seconds; `variant="wave"` draws a closed shape with all the detail (beats, quiet places, gaps), for a place where the user finds a time in the sound: give it 100 or more values for each second; `.marks` `[{ from, to, label, tone }]` for parts and moments; `.currentTime` for the played part (set it in each frame, it does not render); `seekable` makes it a slider (`input`, `change`); `live` with `push(level)` while the app records, with `duration` and `rate` it fills a known length; `samples`, `clear()`, `loading` |
| `bk-sequence` + `bk-sequence-track` + `bk-sequence-clip` + `bk-sequence-gap` | an editor of video or sound over the time: a ruler, the position, zoom and scrolling, tracks and clips; `duration`, `current-time` and `step` are numbers in the unit of the app, `rate` is the units in one second (`1` seconds, `30` frames); a track has `value`, `label`, `size`, `muted` (silent), `invisible` (hidden in the picture), `locked`, `pinned` (it stays below the ruler) and the slots `start`, `heading` and `actions` (the buttons of the app); `label` stays its name for assistive technology when `heading` shows other content or an empty element; a clip has `value`, `label`, `start`, `end` (not part of the clip), `tone`, `fade-in`, `fade-out` and content; `.pictures` of a clip fills it with one address that repeats or several that spread over its length, the name stays readable on a plate; a clip with `within` is a pause in the clip with this `value` on the same track: it shows as a fade down to silence and up again (`fade-in` is the way down, `fade-out` the way up), stays in that clip, does not stop other clips, and `move` of the outer clip has its pauses too; `fade-in-bend` and `fade-out-bend` (-1 to 1) bend the lines of the fades to curves; the user changes lengths and bends with grips on a selected pause, or on a clip with `fadeable`: cancelable `fade` `{ clip, fadeIn, fadeOut, fadeInBend, fadeOutBend }`; a `trim` of a pause has its new `fadeIn` and `fadeOut`; use `fadeGain(t, bend)` for the loudness of your sound, so it follows the line; `.moments` of a clip (`{ at, label, weak }`, `at` from its start) shows small lines where other clips snap, and `anchor` of a clip is the time in it that snaps when it moves, instead of its ends; `<bk-audio-waveform slot="media" variant="wave">` in a clip fills it behind the name with the real sound; other content in the slot of the sequence, for example a `bk-audio-waveform`, has the same axis; `.selection` has the values of the selected clips (cancelable `select` `{ values, clip }`; click, Ctrl or Shift and click, a frame from an empty place, arrow keys; `selecting` for touch), `reveal(value)` scrolls to a clip; the user drags a clip or the selection in time: cancelable `move` `{ clips: [{ clip, start, end, track, oldStart, oldEnd, oldTrack }] }`, one for each drop: set the new times in your data (`uncontrolled`: the element sets them); a drag of an edge trims (`trim`; at a cut, each side takes the edge of its own clip), a click on it opens a menu of steps, and `room-before` and `room-after` of a clip limit it to its material; Enter on a clip picks up the selection, the arrow keys move it, with Shift or Alt they trim the end or the start, Enter finishes: `move` or cancelable `trim` `{ edge, clips }`; `.marks` `[{ from, to?, label?, tone? }]` shows beats and chapters; dragged clips and edges snap to them, to the position, to the ends and to other clips (Alt or `snap="off"`: free; keyboard: Ctrl and an arrow key goes to the next target); `moveSelection({ by \| to })` and `trimSelection(edge, { by \| to })` do the same for your buttons; `preview` `{ type, edge, clips, shifted }` tells the times during the change, with the `edge` of a trim (`null` at its end), `cancel()` stops it; a clip goes to another track whose `accept` names its `kind` (`track` in the detail of `move`; `moveSelection({ track })`); clips stop at their neighbours, or lie over each other on a track with `overlapping`, and a clip with `fixed` or in a `locked` track does not change; `earliest` and `latest` of a clip keep it in a part of the time; with `gather`, narrow clips side by side show as one group with their number: a click selects them all, a double click or Enter zooms in; things from outside (a tile, files): `.incoming` `(transfer) => [{ kind, length?, label?, anchor? }]` (`anchor` as on a clip) tells what a drag brings, a dashed place shows where it lands, and cancelable `insert` `{ items: [{ item, start, end, track }], time, newTrack, transfer }` asks you to add the clips; `pickUpItems(items)` does the same with the keyboard or a tap, `insertItems(items, { to, track \| before })` at once; with `new-tracks`, a drop between two tracks asks for a new one (`newTrack: { before }` in `insert` and `move`); a new item dropped onto the middle of a `replaceable` clip of its `kind` fires cancelable `replace` `{ item, clip, transfer }` instead of `insert`: give the clip its new content; on a track with `ripple` the clips follow each other: only the end of a clip changes, and `trim` and `preview` have the clips after it in `shifted`; on a track with `shifting` the clips still move, and a trim of either edge shifts the clips after it (`shifted`): a trim of the start keeps `start`, and the new length tells what the user cut; `<bk-sequence-gap start end>` between two clips contains one small button, for example to close the gap: it shows under the pointer and with the focus, with `marked` always, and not in a gap narrower than the button; a plain Space stays free for play and pause; the user drags the position (`seeking`, `seeked`), zooms with Ctrl and the wheel, two fingers, + and − (`viewchange` `{ zoom, from, to }`; connect a `bk-zoom`); `playing` with `follow` keeps the position in view; `fit()`, `zoomTo(from, to)`, `scrollToTime(time)`, `timeAt(clientX)`; `.format` writes other times (bars and beats). A list of events is `bk-timeline` |
| `bk-audio-player` | plays a sound in one line: `src`, `label`, `duration`, `.peaks`, `.marks`; `play()`, `pause()`, `currentTime`, `paused`; events `play`, `pause`, `ended`, `error` (they do not bubble); the file loads with the first play, and only one player of the page plays; the player does not read the file for its picture: `audioPeaks()` gives `peaks` and `duration` |
| `bk-audio-recorder` | the controls of a recording, without a use of the microphone: the app sets `state` (idle, starting, refused, countdown, recording, recorded, checking, accepted, rejected), `countdown`, `reason`, `take`, `takes`, and calls `push(level)`; `recorded` is a take that the user decides about (it shows the length of the take, the button records again, the button that keeps the take is in `actions`); events `start`, `stop`, `cancel`; `shortcut="Space"` works on the whole page; `samples` gives the loudness of the take; slots default (what to say) and `actions` |
| `bk-attachment` | an attached file before it is sent: an image thumbnail (fires `select`) or an icon and name; `state` uploading/failed; `progress` (0..1) shows an upload bar and percent; `retryable` adds a retry button (fires `retry`); the remove button fires `remove`; use it in the `header` slot of `bk-composer` |
| `bk-card` | surface with `media`/`header`/default/`footer` slots; `heading` (+ `level`) and `description` (a muted line under the heading, as in a chart card). `href` makes the card a link that covers the card (header `actions`, `footer`, overlays and `data-card-control` children stay clickable; `label` names the link; `focus()` moves the focus to the link). Media: `media-start`/`media-end` and `media-bottom-start`/`media-bottom-end` overlays; a `media-bottom` strip (`data-reveal` shows an item only on hover or focus); `media-ratio`. Also: `tone`, `selected`; `busy` (+ `busy-label`) covers a reloading card with a veil and a spinner, and the content is inert (`bk-panel` and `bk-pane` share this); `selectable` adds a checkbox for `selected` (fires `change`) |
| `bk-item` + `bk-item-group` | content row: `start` visual (or `icon`; an `<img>` or `<bk-picture>` there is a thumbnail of `--bk-item-media-size` × `--bk-item-media-ratio`, covered), title, `description`, `end` meta or actions, `end-description` a second line of text under `end`, level with the description (in a narrow row, a wide `end` moves to a line of its own below the text, without a media query; `--bk-item-text-min` is the smallest text beside it; in a cell of a `bk-grid` the row is in the middle, `align="start"` keeps it at the top); `href` makes the row a link. The group adds list semantics, `divided` (lines also between link rows: their ends are on the edge of the group, and the hover fills the row; selectable and unread rows have a gap) and a visible `heading` (+ `level`). `surface` gives the group its own surface (raised layer: background, border, radius, shadow; `--bk-item-group-bg\|border\|radius\|shadow\|padding-block\|padding-inline`): the text of each row starts `--bk-space-3` from the border, with `divided` the rows fill the width between the lines, without it the tinted rows keep a gap to the border. Use `<bk-item-group surface divided>` for a bordered list, not a `bk-surface bordered` around a group. `selection="single\|multiple"` makes it a grid of rows to select (APG grid: one Tab stop, ↑/↓, Space/Enter, → into the `end` controls) with a cancelable `select` that has `{ values }` (the `value` of the items; in `single` the selected row fires it again); `hide-check` removes the check of the selected row and its room at the end of each row (a narrow list beside a detail: the tint shows the selection). `unread` on an item (dot, tint, hidden "Unread"). `swipe-end`/`swipe-start` slots on an item (touch swipe, `openSwipe()`; offer the same actions in a menu). `editing` on a group (checkboxes with `selection="multiple"`, `handle` slot, announced, the focus moves in and back) |
| `bk-table` | wraps a native `<table>`. Look: `variant` line/striped/grid; `surface` (the table has its own surface: background, border, radius, clipped corners; in card mode it has no surface; the pattern "a table as a card" is `<bk-table surface …>`, one element; a `bk-card` around a table is for a card with a heading and other content, and then the table needs neither `flush` nor `surface`: its cell text aligns with the container content automatically, also through layout wrappers; never a `bk-card padding="none"` around a table: in card mode the row cards are then inside a card); `sticky-header`; `hover-rows`; `data-type="number"` cells (end-aligned, tabular figures, on one line); `data-overflow="nowrap"` cells (a short value such as a time or "3 s ago" on one line; a card wraps it again); `data-overflow="ellipsis"` cells (a long text on one line with an ellipsis, at most `--bk-table-ellipsis-width` wide, in the font of the row; a card shows the whole text; put the whole text in `title` for the pointer); `data-selected` rows. Sort: `sortable` + `th[data-sort]` add sort buttons (`sort-key`/`sort-dir`, cancelable `sort` event; the app sorts the rows). The table scrolls sideways as a focusable region, and the cells fade out on the side that hides columns (beside pinned columns). Selection: `selection="single\|multiple"` + `tr[data-key]` add checkboxes (cancelable `select` `{ keys }`, `selectedKeys`, Shift+click range; the table stays a native table, and the checkbox is the state of the row). Columns and rows: `th[data-resizable]` (drag, arrow keys, or a click on the handle for a Wider/Narrower/Reset menu; `persist-key`); `th[data-pin="start"]`; `tr[data-expandable]` + `tr[data-detail]` (a detail row below its row, for example the lines of an invoice; a click on the free area of the row or on its disclosure button opens it, and controls, links and `data-row-action` elements keep their own click; the button has the name of the row, "Expand INV-7"; a detail row with one cell spans all columns; `expandedKeys`, `expandAll()`, `collapseAll()`; `toggle` on the row, without bubbling; with `virtual`: `renderDetail` + `rowKey`); the table announces sort and selection. Row groups: a `tbody` per group with a `th scope="rowgroup"` in its first row (a tinted head row), `tr[data-subtotal]` for the subtotal of the group and the `tfoot` for the total (the app computes them; the element never sums); `tbody[data-expandable]` (+ `data-key`, `data-expanded`) opens and closes a group, and a closed group shows its head row and its subtotal; in card mode the head row is a heading above the cards Filters: `th[data-filter]` + `slot="filter-<key>"` (popover, cancelable `filter` `{ filters }`, chips in a `bk-filter-bar`). `column-menu` (sort, pin, move, hide; `columns` `{ hidden, pinned }`; `hiddenColumns`). States: `busy` (skeleton rows, veil); `slot="empty"`; `slot="error"`; `sticky-footer`; `th[data-pin="end"]`. Cards: `responsive="cards"` (a short text is at the end beside its label, a long text wraps under it at the start edge, and a number is always at the end; `th[data-card="block"]` shows the value of a column under its label; `th[data-card="meta"]` shows a short value (a position, a change, the disclosure button in the first cell) in the head of the card, next to the title, without its label; `th[data-card="hidden"]` hides the column in card mode only: its cells have `display: none` there and show in table mode; a cell in a card is one flex row with the label at the start, so put several elements of a cell into one element (`bk-cluster`, `bk-lines`); a sortable table sorts its cards with one "Sort by" select and a direction button above the table, part `card-sort`). Filter by removing rows, not by hiding them: the empty state counts the rows in the body. Also: `navigation="cell"` (APG grid) + `td[data-editable]` (`edit` `{ key, column, value, oldValue }`); `navigation="field"` for cells that contain fields (Enter goes to the same column of the next row, Shift+Enter to the previous one, and no form submits; multi-line fields, selects and open lists keep their Enter); `reorderable` rows and `th[data-reorderable]` columns (`reorder`, keyboard, drag, menu); `toCSV()` and Ctrl+C; `virtual` + `rows`/`renderRow`/`rowKey` (`loadmore`); `tr[data-level]`/`tr[data-group]` (treegrid); `a[data-row-link]` in a cell makes the whole row a link (the controls of the row stay clickable; use `data-row-action` for others); `data-type="check"` cells show yes/no as a mark with a hidden "Yes"/"No" (other values of the column stay text, centred); `th[data-highlight]` marks a column (a comparison of plans) |
| `bk-pagination` | page navigation: `page`, `pages` or `total` + `page-size`, `siblings`, ellipsis; `href="?page={page}"` for links, else buttons; cancelable `select`, then `change` (both with `detail.page`); `show-summary` ("21–40 of 312"); in a narrow place it shows a compact form by itself; announces "Page 3 of 12" |
| `bk-load-more` | the end of a list or a grid that loads in parts: `count`, `total`, `loading`, `error` (the button tries again), `complete` when no `total` is known, `auto` loads when the end comes into view, `label`; fires a cancelable `loadmore` (`detail.count`). The app appends the entries and sets the new `count` |
| `bk-page-pager` | the link to the next page of a page that the user reads in order: `previous-href`/`next-href`, optional page titles `previous-label`/`next-label` (or slots); real links with `rel="prev"`/`rel="next"`, no boxes; for docs and guides |
| `bk-nav-period` | navigation between periods of a dashboard (day, week, month): `previous-href`, `next-href`, `current-href`; the range is the default slot and the state of the period is the `note` slot, both formatted by the app; real links through the link resolver; without `next-href` the next button is disabled (newest period); the current button shows only with `current-href`; `previous-label`/`next-label`/`current-label`, `label`, `size`; cancelable `navigate` |
| `bk-accordion` + `bk-accordion-item` | sections that show and hide content (APG accordion); one is open at a time unless `multiple`; arrow keys; item `persist-key`; `description` (second line); `actions` slot beside the button; `variant="plain"` (rows without hairlines, the chevron is first); find-in-page finds closed items and opens them |
| `bk-carousel` + `bk-carousel-item` | slides in a scroll-snap track (APG carousel): previous/next, dots as tabs, `loop`, `autoplay` with a pause button first in the tab order (it stops on hover and focus, and is off for reduced motion); other slides are `inert`; announces "Slide n of m"; `change` event, `index`, `goTo()` |
| `bk-carousel-controls` | the previous and next buttons of the carousel with the `id` in `for`, in another place (the `actions` of a `bk-page-section`); the carousel then hides its own controls |
| `bk-avatar`, `bk-avatar-group` | picture or initials (colour from `name`), `status` dot; the group with `max` shows "+N" (a list of the hidden people; in a `bk-button` or a link a plain count: put the group alone into a `bk-button` to make the faces one control) |
| `bk-logo` | the mark of a project, organisation or service: the whole image (never cropped), else up to two initials on a colour from `name`; `size` sm/md/lg; `variant="tile"` has the sizes and the corners of `bk-icon-tile` |
| `bk-logo-wall` | the logos of customers or partners in a row that wraps, each row in the centre, with an even space; the marks are muted and grey (`--bk-logo-wall-filter`); items are `bk-brand`, `bk-logo`, `img` or `svg` |
| `bk-badge` | a visual with a small badge on its corner (for example, the owner on the logo of a project) |
| `bk-lightbox` | image gallery and viewer (zoom, swipe, keyboard); the children are `<img>` or `<a>`; `variant="strip"` (a row at one height, for chat messages); with `items`, a child with `data-index` (a "+5" tile) opens that image; `openLightbox(items, index, { actions, loop })` opens it from script; `actions` slot for toolbar buttons; `details` slot for the details of the shown picture (beside it, under it on a phone, a part of the dark viewer in both themes; set them in `open` and `change`, and compare `event.target` with the lightbox; `details-label`; `openLightbox(…, { details })`); `current` is the image that it shows; `load` (does not bubble) once for each image that shows, then `naturalWidth` and `naturalHeight` as on the viewer; previous and next stop at the ends, `loop` wraps around; `pageable`, `first`, `last`, `position`, `total` and `page` pass to the viewer (the app shows one picture of its list); the viewer is `immersive` |
| `bk-empty-state` | `icon`, `heading`, `size` (`lg` for a page that shows only this state), text, `actions` slot |
| `bk-feature` | one feature of a product: `icon` (a neutral icon tile) or the `media` slot; `heading` + `level` (default 3) or the `heading` slot; a muted text; an `actions` slot (a `bk-link` "Learn more"); one gap, `--bk-feature-gap`. Put three or four in a `bk-grid`, or stack them in a column (`bk-stack`). In a column, each feature after the first adds `--bk-feature-spacing` above it (default `--bk-space-4`, in addition to the gap of the stack). A `bk-grid` uses only its gap |
| `bk-spinner` | loading indicator (1em); `variant="pulse"`: a pulse line with a running beat, for something alive that works |
| `bk-skeleton` | loading placeholder: `variant` text (`lines`, the last one shorter), block or circle; `size`; shimmer (static with reduced motion); decorative: the region sets `aria-busy` and one status text |
| `bk-progress` | progress bar or `variant="ring"` (circle); no `value` = indeterminate; `hide-label` hides the label and uses it as the name only; `unit` (an `Intl` unit) shows the amount ("42 of 120 MB"); `eta` estimates the time left from the speed so far ("About 20 seconds left"); `running` for a value that comes in steps: the bar moves evenly from value to value, and a band shows the work while the value stays the same (set only `value`, do not make the element again); `.parts=${job.parts}` (`{ size, value, state }[]`, from `trackProgress()`) shows each part as wide as its work and in the colour of its state, a failed one in red; `variant="ring"` also takes `waiting` (did not start: a dashed ring) and the slot `center` (the place in the queue, an icon); `segments` shows the bar in parts of the same width for a task with a known number of steps (`value="1.5" max="3" segments="3"` fills the first part and half of the second one), the space between them is `--bk-progress-segment-gap` |
| `bk-scale` | a measured value on a scale with ticks, and how far it is from its goal: `value`, `min`, `max`, `goal`, `tolerance`, `major`, `minor`, `label`, `show-value`, `formatOptions`. `reached` tells that the value is at the goal; `hold` stops the flicker at the edge. `active`, `stale`, a `value` of `null` for no value yet, `size="sm"`. A level, a height, an exposure; for a part of a whole use `bk-meter` |
| `bk-instruction` | the one thing to do now, readable from a distance ("Lower 6 cm"): `icon`, `value`, `done`, `size`, the slot `detail` for a `bk-scale`. It is a status: a screen reader announces a new instruction, not a change of `value` alone |
| `bk-rating` | a rating to read: a row of stars that shows `value` of `max` (5) exactly (4.8 fills 80 % of the fifth star), in the line of the text; an image with the name "Rated 4.8 out of 5" (`label` replaces the name); `size`; no focus and no form value (a field to choose a rating is `bk-input-rating`) |
| `bk-audio-level` | the level of a microphone while it listens: set `.level` in each frame (it does not render), `min`/`max` for the scale (0 to 1, or decibels), `low` and `high` for "Too quiet", "Good" and "Too loud", `hold` for the peak; `compact` shows only the bar. For a value that changes slowly use `bk-meter` |
| `bk-meter` | gauge like the native `<meter>` (`low`, `high` and `optimum` set the tone); `mark` with `mark-text` draws a line at a second value and says what it means (the even pace of a limit today); `variant="ring"`: a small ring in a line of text, with `show-value` after it in the text colour of the tone |
| `bk-tree` + `bk-tree-item` | tree view (APG): nested items with `label`, `icon`, `expanded`, `selected` or `current`, `href`, `end` slot; cancelable `select`; `toggle` on an item; `selection="multiple"` (a check box for each item, tri-state branches, `selectedItems`); lazy children: `has-children` on an item shows the expander, the app appends the children on `toggle`, and `loading` on the item shows progress; cancelable `loadmore` at the end of the tree; `loading` on the tree (skeleton row). Move: `reorderable` (drag a row before, after or into another row; a long press on touch; a closed branch opens under a dragged item; Ctrl+X/⌘X picks up the focused item, the arrow keys choose the place, Enter drops, Escape cancels; announced), cancelable `move` `{ item, target, position, parent, index }`, the app moves the item in its data (`uncontrolled`: the tree moves the node); `fixed` on an item (cannot be dragged), `leaf` (nothing drops into it). Rename: `renamable` (F2) or `item.rename()` from a menu of the app; Enter or a click outside saves, Escape cancels, the focus returns to the item; cancelable `rename` `{ item, value, oldValue }` |
| `bk-swatch` | colour swatch: `color`, `color2` (diagonal two-tone), `size`, `shape="square\|circle"`; `label` makes it an image; `variant="hatched\|outline\|dashed"` for parts of a whole |
| `bk-code` | code block or `variant="terminal"`; `language` label; `.html` uses the result of the highlighter of the app (highlight.js class names; the component keeps only spans and text; colours from `--bk-code-token-*`); `wrap`, `copyable` (a refused copy opens the copy by hand, as on `bk-button-copy`), `live` (growing output stays in view at its end); `heading` (file name, cut at its start) and `actions` slot in the header; `line-numbers` + `start-line` (the numbers are not in the selection or the copy); `highlight="12-13"` marks lines; `ansi` shows terminal colours as tones |
| `bk-json` | JSON as a tree: the JSON text is the content, or `.value` is the data; `depth` (levels that show at first, default 2), `expandAll()` and `collapseAll()`; a long text opens in full (Markdown formatted, JSON in a text as a tree), a long array shows 100 items at a time; the notation of numbers stays; `path` (a JSON Pointer, `/result/content/0`) selects a value, a cancelable `select` has `{ path, value }`; the selected row copies its value or path, `copyable` copies all; `variant="plain"` without a surface; a text that is not JSON shows as it is; values are never markup |
| `bk-json-browser` | browses a large JSON document: the tree beside the selected value in full (Markdown formatted, JSON in a text as a tree, an array of similar objects as a table), a search with "Show only matches", expand and collapse all, the raw text, copy of a value and its path; `path` and the cancelable `select` (`{ path, value }`) connect it to the address; `--bk-json-browser-height` (default 480px, `100%` fills a pane); a narrow element shows the tree or the value |
| `bk-disclosure` | a line that shows and hides more below it (APG disclosure): `label` or `summary` slot; `end` slot for a status after the triangle; `variant="inline"` (quiet, as wide as its text) or `row` (full width, a line between rows, in a `bk-surface`); find-in-page finds closed content (`hidden="until-found"`) and opens it; `persist-key` saves the open state in the app state, so a region that the page replaces keeps it |
| `bk-preview` | a page shown small: an `<iframe>` laid out for `viewport="phone\|tablet\|desktop"` (default `desktop`; the widths are `--bk-preview-viewport-*`) and scaled to its box; `src` or `srcdoc`, `label`, `poster` (a picture that shows until the page is there, or alone). By default it is a picture of the page (no pointer, no focus, lazy loading); `interactive` makes it a stage that the user can use. The height is `--bk-preview-ratio` (16 / 10) or the own height of the element. `facade` shows the `poster` and a real play button ("Play: label"); it loads the page (for example, a video player) only when the user activates the button, then moves the focus to it |
| `bk-qr-code` | QR code from `value` with its own encoder (no dependency); `error-correction` L, M, Q or H; `label`; `size`; always dark on light with a quiet zone; the value is text for screen readers; `toSVG()` |
| `bk-diagram` | a diagram from the text that describes it (the engine of the Soul design system): `flow`, `sequence`, `matrix`, `tiles`, `columns`, `bars`, `sketch`, `units`, `chips`, `cells`, `notes`, `compose`. The text is between the tags, in `source` (an app can write it from its own numbers) or in a file (`src`). The lines `title "…"` and `description "…"` of the text name and describe the diagram (`role="img"`); the component refuses a text without `title`. It uses the styles of the package: token colours (`--bk-diagram-*` over the global tokens), the fonts of the app, and corners that follow `--bk-radius-scale`. A refused text shows its message and fires `error`. Node colours: `slot=1`…`8` (the chart palette) or `tone=`. Pads and gaps follow `--bk-space-scale`. `zoomable` opens it large. It draws on the server too. `npx bk-diagram <file\|folder> [-o out] [--stdout] [--theme light\|dark\|auto]` writes the same SVG files for places without the library (`--theme` adds the tokens, so the file shows correctly alone in that theme; the file contains Inter and JetBrains Mono; `--no-fonts` leaves them out). Fonts of your own: in the browser, it measures the fonts of the page; the CLI reads `--font <file>` and `--mono-font <file>` (it measures them with playwright and writes the measures into the file); `--metrics fonts.json` writes their measures for `registerDiagramFonts()` on a server, or for `--font-metrics` the next time |
| `bk-image-editor` | one surface for a picture, with the tools `crop`, `filters`, `adjust` and `focus` (`tools` limits them). Crop: a free frame (`bk-image-crop variant="free"`), `formats` (`"free original 1 4/3 16/9"`; width and height swap), quarter turn, mirror, straighten (±45°; snaps to 0; cuts the empty corners). Filters: with a strength. Adjust: brightness, contrast, highlights, shadows, saturation, warmth and vignette. Compare before and after (a menu in the top bar: divider, side by side; or press and hold the picture). `start` and `actions` put the name of the picture and buttons of the app into the top bar. `levels` shows a histogram over the sliders. The slot `panel` puts controls of the app (a preset, a colour profile) over the sliders of Adjust; on a narrow surface they are the first name in the row (`panel-label`), in the place of the slider. Set `src` and `edits` together for the next picture: each one has its own history. `renderImageEdits(picture, edits, { width })` from `@bk2k/ui/image-edits.js` applies edits without the editor (thumbnails, one edit for many pictures). `viewports` (`"sm:4/5 md:4/3 lg:16/9"`) sets a separate crop for each viewport; the crop follows the focus until the user crops it. `cropOf(viewport)` and `focusOf(viewport)` give values for `object-position`. Undo and redo (buttons, Ctrl + Z, Ctrl + Shift + Z); reset of all tools or of one tool; `modified`. `edits` (an object for a server); `toBlob({ viewport, width, type, quality })` at full size; `actions` slot for the buttons of the app; `change` with the edits. The panel is beside the picture, or under it with the tools at the bottom on a narrow surface |
| `bk-image-crop` | choose the part of a picture (avatar, cover): `src`, `ratio`, `shape="circle"`; drag, arrow keys, `+` and `-`, or move and zoom buttons and a slider; the form value is `x,y,width,height` in source pixels; `toBlob()` crops in the browser; `input` and `change` with the rectangle |
| `bk-presence-cursor` | the pointer of another person: arrow and name chip in a colour from the name (like `bk-avatar`); the app sets the position |
| `bk-prose` | formatted text from Markdown or a CMS: `html` (the app sanitizes it) in the type registers; code blocks become copyable `bk-code`; `images` for a viewer; `<mark>` is text marked as with a highlighter; an element with `data-mention` is a person named in the text; `a[data-citation]` becomes a `bk-message-citation`; `dl`, `dt` and `dd` stack (term in semibold `--bk-prose-term-fg`, definition without indent, paragraph gap between entries; no side-by-side layout); `.parse` + `markdown` or `append(chunk)` with `streaming`: only the last block parses again, and a caret shows at the end; with `parse`, a code block in `markdown`/`md`/`mdown` gets a Source/Preview switch (Preview shows the block parsed with `parse` in the frame of the code block, the copy button copies the source in both views, a Markdown block in a preview shows only as code; parts `markdown` and `preview`, tokens `--bk-prose-preview-*`); `page.html#install` and links to `#id` go to the heading (first text, late text, `hashchange`), not after the reader acted, on reload or on Back; an element of the document with the id has priority; code in a table cell does not break inside a word, and code without a space stays on one line |
| `bk-code-diff` | changes to files: each file has a heading (path cut at its start, new or deleted, +/− counts) that opens and closes its lines; added and removed lines are tinted; `.files` of `{ path, kind?, lines }`; build `lines` with `lineDiff(before, after)` from `@bk2k/ui/bk-code-diff.js`; `collapsed`; a file without `lines` starts closed and fires `loadfile` (`detail.file`, `detail.index`) when it opens: set `files` again with its `lines` or an `error`; `note` is a remark below the lines; `slot="file-<index>"` shows other content in place of the lines (an image) |
| `bk-passcode` | a short code to read (a pairing code to compare with the display of a device, a code to type on another device): large monospace characters in groups (`group`, default 3; `0` no groups); `variant="plain\|boxes"` (`boxes`: one box for each character, as `bk-input-code`); `size`; `copyable` copies the code without the gaps; `label` names it; screen readers read it character by character; for a code that the user types, use `bk-input-code` |
| `bk-code-stack` | a stack trace: the error in danger text; own frames with their location; runs of library frames (`internal` regexp) folded into "6 internal frames"; `trace` text or `error` + `frames`; `copyable` (a refused copy opens the copy by hand; cancelable `copyfailed`) |
| `bk-button-copy` | copies `value`, the element in `for`, or its parent field (in an `end` slot of `bk-input-text`) to the clipboard; icon button, labelled with slot content; check mark and "Copied" announcement; cancelable native `copy` event; when the browser refuses the copy, it fires a cancelable `copyfailed` (`detail.error`, `detail.text`) and opens the dialog of `copyByHand()`; a cancelled `copyfailed` shows the error mark and announces "Cannot copy." instead |
| `bk-button-share` | shares `url` (default the page) with the system share sheet, or copies the link if there is no share sheet (icon and name change to "Copy link", then "Link copied"); `heading`, `text`; slot text makes it a labelled button; `share` event with `{ method, url }`; a refused copy opens the copy by hand (cancelable `copyfailed`, as on `bk-button-copy`) |
| `bk-button-top` | floating back-to-top button: shows after `--bk-button-top-threshold` (600px) of scrolling the document or the element in `for`; scrolls (instant with reduced motion); moves the focus to the start; avoids the safe areas, the keyboard, the status bar and the bottom nav |
| `bk-status-dot` | status dot with `tone`, `pulse` |
| `bk-delta` | a change inline in text or in a table cell, with tabular figures at the size of the text: `value` with a mark ("▲ 12"), green when good, `inverted` when down is good; 0 is a quiet "–"; `new` shows "New"; `notation="compact"` (12.3K; the exact value is for screen readers and in the tooltip); `variant="count"` for a figure that only grows ("+12") with `label` ("since midnight"); `variant="rank"`: `previous` → `value` ("#12 → #5 ▲ 7"; rank 1 is the best); `tiers="3 10 50"` colours the new rank by its tier; `value-text="1.234"` shows a change that the app has formatted (the direction and the tone come from `value`; not for `rank`) |
| `bk-steps` + `bk-steps-item` | progress or phase list: step `state` done, current, pending or error (check, spinner, number, cross); `heading`, `description`, `end` meta; `orientation="horizontal"` for a wizard row (with descriptions: columns of the same width; in a container narrower than 32rem the steps are in a column, or with `narrow="line"` one line with the current step, "Step 2 of 4 · Payment"); `variant="guide"` for steps that the user does (a wizard, a setup): the current step shows its number, not a spinner, and a done step that the user can open says so to a screen reader; tokens for a highlighted current row and a bare spinner; `href` (a real link) or `selectable` (a button) makes a step openable and fires a cancelable `select`; `disabled` makes it wait (wizard, task list, record path); states `skipped` and `cancelled`; an `output` slot (a `bk-code live`) that the title opens, open while the step is not done, for job runs (Patterns/Jobs) |
| `bk-tasks` + `bk-tasks-item` | tasks with their state, each a row that opens to its output: the job history of an app, the steps of a job, background tasks. `state` pending, running, waiting, done, error, skipped or cancelled (a symbol; the state word for screen readers is `state-text`); `heading`, `description`, `end` (a duration), `level`, `open`; running jobs: `slot="start"` a thumbnail, `slot="progress"` a `bk-progress` under the text (no `value`: unknown length), `slot="actions"` cancel, retry, open at the end of the row (below the text only in a narrow row), `href` makes the row a link (`navigate`); `clickable` makes it a button that fires `open` (does not bubble; `href` wins, and a row with content stays a disclosure); `overflow="ellipsis"` keeps the title and the description on one line each, the pointer shows a cut text; a row with a bar or buttons announces its changes of state; queue place and failure reason in `description`; the content is a `bk-code variant="plain"` or a nested `bk-tasks` with the same indent as the row; `divided` for hairlines between the rows; arrow keys move between the rows (Patterns/Jobs) |
| `bk-tasks-tray` | the jobs that run while the user works, in the corner of the page (inside `bk-float`): `heading`, `summary`, slot `progress` for the bar of the whole; a click opens the `bk-tasks` in it above the header; `open`, `tone` (`success` at the end), `variant="pill"` (a small button while it is closed), `persist-key`, slots `start` (an `<img>` of the running job), `actions`, `footer`; fires `toggle` |
| `bk-timeline` + `bk-timeline-item` | the events of one subject on a line (the history of an order, the revisions of a document); results that do not depend on each other are separate boxes, one `bk-card` for each in a `bk-stack`, not a timeline: `heading`, `description`, `time` (formatted with `Intl`) or `end`, `tone` dot or `marker` slot, `current`; the default slot is for content below (several blocks in one `bk-stack`, without margins), or a `bk-card` beside the marker (no heading; the current card uses the tone border); `time-zone` on an item writes its date-time in that zone; the time stays at the end of the title line, and below `--bk-timeline-title-min` beside it the time of each item goes under its title |
| `bk-divider` | separator line, `orientation`, optional label in the middle ("or"); runs across a `bk-toolbar` |
| `bk-menu-bar` | a row of `bk-menu`s, the menubar of a desktop-style app (APG menubar: one Tab stop; ←/→ move between titles and between open menus; hover switches the menu once one is open) |
| `bk-overflow` | a row in which the items that do not fit move, in order, into a "More" menu (`data-overflow-priority`); the menu acts on the original item; `bk-menu-item`s in the `menu` slot are always in the menu (it fires `select` with them), so the actions and the menu of a page header are one row that fits a phone; `variant="outline"` beside outline buttons |
| `bk-nav-toc` | "On this page": links to the headings of a container (`for`, `selector`); the last heading above a line at a third of the viewport has `aria-current="location"` (the first entry at the top; an IntersectionObserver triggers it, no scroll listener); by default, a click writes the heading id into the address hash; `history="replace"` replaces the entry; `history="none"` does not change the address (for apps with hash routing); it lists the headings of a `bk-prose` also when the page defines `bk-prose` after it; `orientation="horizontal"` makes a row that wraps, for a page without a sidebar |
| `bk-toolbar` | one tab stop for a row of controls (APG toolbar: arrow keys, Home/End), `label`, `orientation`; `variant="floating"` for a small raised bar over media |
| `bk-transport` | playback buttons for a player that the app has (a film, a song, an animation): to the start, one step back, play or pause, one step forward, to the end, and the time; `currentTime` (set it in each frame, it does not render), `duration`, `rate` (units in one second: `30` for frames), `step`, `.format`; `play` and `pause` are requests: the app plays and sets `playing`; `seeking` and `seeked` when the user moves the position; slots `start` and `end`; no seek bar. For one sound file use `bk-audio-player` |
| `bk-zoom` | zoom control for a view that the app draws: zoom out, slider, zoom in and the level in percent; `value` is a factor (1 = 100 %); `min`, `max`, `step`, `increment`; `orientation="vertical"` for a map-style column; `editable` makes the level a field (type "150" or "150 %"; Enter sets it; Escape restores it; text without a number shows an error); `.toLevel` and `.fromLevel` map a value that is not a factor (for example, a camera position from 0 to 1) to the zoom factor and back |
| `bk-action-bar` | floating bar for a selection: `count` ("3 selected", hidden at 0), actions in the default slot, a clear button that fires `close`; `sticky` directly after the collection (a `bk-grid` of tiles, a `bk-table selection`): it floats at the bottom of the visible area and moves nothing; it returns the focus when it goes |
| `bk-number`, `bk-time`, `bk-time-relative`, `bk-time-countdown` | a number, a date, a time or a duration in the locale of the page: see [Format](#format) |
| `bk-keypad` | the display of a programmable keypad: a fixed grid of square keys in a dark case (`columns` 3 by default, `rows`), each place can be empty. Set `.keys=${[{ id, place, label, icon, image, hue, showLabel }]}`, `label` and `selected`. Without `editable` it is one picture. `editable`: the user chooses (`select` `{ key }`), adds on an empty place (`add` `{ place }`), moves (cancelable `move` `{ key, from, to, other }`) and deletes (`remove` `{ key }`; Delete, Backspace or the button on the key). The app changes its data and sets `keys` again; `focusPlace(place)` after an undo, `focusedKey` for shortcuts of the app. `real-size` is as large as a 4-inch display (`--bk-keypad-real-width`); `off` has no light. The corners follow `--bk-radius-scale` |
| `bk-keypad-key` | the picture of one key: `icon` or `image`, `label` (the name; `show-label` shows it), the light `hue` 1 to 8, `selected`, `off`; `--bk-keypad-key-size` for a key alone |
| `bk-kbd` | keycaps, platform-aware: `<bk-kbd keys="Mod+K">` |
| `bk-link` | text link, a real `<a>` in the size of the text around it: `variant="standalone"` (accent, faint underline, full underline on hover; for the end of a row), `inline` (the colour of the text, underlined; in a sentence) or `quiet` (muted, no underline at rest; for a list of links such as the link columns of a footer); `target="_blank"` shows the `external` icon and says "(opens in a new tab)" (`::part(new-tab)` hides the icon) |
| `bk-alert` | inline message with `tone`, `heading`, actions, `dismissible`, `banner`; `variant="soft"` tints the whole box in the tone; `variant="inline"` has no box (icon and text in the tone), for a short status next to a button ("Saved.", with `live`); a status row (the connection to a device) is `variant="soft" live` with a `bk-status-dot` in the `icon` slot and a small button in `actions`; `live` announces it once when it is inserted and when the text changes; `autofocus` moves the focus to it once when it renders (after a redirect), as a named region |
| `bk-alert-offline` | the band that says the connection is lost and, for 3 seconds, that it is back (a live `bk-alert banner`); put it in the `banner` slot; `OnlineController` is exported for your own components |
| `bk-dialog` | modal; `open`, `show()`, `close(value)`; children with `data-close value="…"` close it; a `<form method="dialog">` inside closes it on submit (the value of the submit button is the return value); `alert` (or `role="alert"`) makes it an alert dialog (`alertdialog`, focus on Cancel, no dismiss on the backdrop); `closedby="closerequest"` keeps it open on a click on the backdrop, for a dialog with answers; `floating` (+ `resizable`, `persist-key`): a non-modal window that the user moves by its header (arrow keys and click-then-click are the single-pointer ways); `<button commandfor="id" command="show-modal">` opens it without script (also `close`, `request-close`, `--show`, `--hide`, `--toggle`); below `--bk-sheet-below` (40rem) it is a bottom sheet: the full width on the bottom edge, round corners at the top, the body scrolls and the footer stays (`sheet="never\|always"`; `size="full"` is a sheet only with `always`, `floating` never); the first focus goes to the `[autofocus]` element, else to the first enabled and visible form field (native or form-associated, also in the open shadow root of a component of the app), else to the dialog; `autofocus` on the `bk-dialog` puts it on the dialog itself, as on `<dialog>` (a viewer with its own keys that also contains fields); a `focus()` call of the app in the `open` event stays (also in `bk-drawer`): `open` fires when the content rendered; with `size="full"` (or `--bk-dialog-height`) the body takes the height that the header and the footer leave: content with `block-size: 100%` fills it, taller content scrolls in the body; a modal dialog is one level above the page base: it has the colour of a card on the page (white in the light theme, one step lighter than the page in the dark theme), and its content steps up one level from it (`--bk-dialog-content-level` changes the level); a `floating` dialog is on the overlay layer, and its content steps up from it; a raised card at the end of the body keeps its full shadow |
| `bk-drawer` | modal panel that slides in from an edge (`placement` start, end, top or bottom; `size`); otherwise it is a `bk-dialog`; `swipe` with `placement="bottom"` makes a bottom sheet: drag handle (`handle` part), swipe down to close, snap to the heights of `--bk-drawer-detents`; the drawer avoids the safe areas of the device |
| `bk-toast` | one notification as inline content (tone, heading, actions, dismiss) |
| `bk-toast-group` + `toast()` | notifications; `toast("Saved", { tone: "success" })`; `toast("Exporting", { progress: 0 })` shows a bar (0 to 1, `null` = not known yet): `handle.progress(0.4, "File 2 of 5")` moves it and changes the text without an announcement, `update()` ends it; a toast with an `action`, `actions` or `loading` stays until the user dismisses it or the app updates it (`duration` 0); inside an open modal dialog the toaster moves into the dialog (also a `bk-dialog` or `bk-drawer` in a shadow root, for example the navigation drawer of `bk-shell-app`, and also with toasts that show already), so the toasts are not inert; `toast()` returns a handle (call it or `close()` to hide, `update(message, options)` to change); `actions: [{ label, onClick, variant? }]` gives several buttons (`variant` of `bk-button`, default `ghost`), each runs `onClick` and hides the toast; `update()` removes `action` and `actions` unless it sets them again; `update(message, { silent: true, … })` changes the text without an announcement and keeps the timer and the focus, for example for a countdown; a toast that hides while its button has the focus gives the focus back; a press on a button of a toast does not take the focus from a field; `dismissible: false` leaves out the close button and the swipe, for an announcement that the user must answer with an action; `toast.promise(promise, { loading, success, error })`; a toast with the message, tone, heading and action labels of a toast that shows replaces it: its timer starts again, the group announces it again (at most once in each second), and `toast()` returns its handle; `duplicate: true` shows a new toast in all cases; a `loading` toast is never equal to another; `stacked` folds toasts into a deck that opens on hover and focus; `max` (default 5) limits the toasts on screen: a new toast dismisses the oldest toasts that have a timer, and toasts without a timer wait behind a line "N more notifications"; a swipe toward the edge dismisses a toast (the close button is the alternative); timers wait while the tab is hidden; the group avoids the notch and the keyboard (`--bk-safe-*`, `--bk-keyboard-inset`); `--bk-toast-group-bottom` (on `:root`) is the height of a fixed control at the bottom edge, and the toasts stand above it |
| `bk-popover` | non-modal panel: `<bk-button slot="trigger">` + content; `placement`; `for="<id>"` anchors it to an element by id without a trigger slot (a coachmark); `hover` (+ `delay`, `close-delay`): preview card for a link (WCAG 1.4.13); `selection-for="<id>"`: toolbar at the selected text; below `--bk-sheet-below` (40rem) it opens as a bottom sheet (`sheet="never\|always"`); `<button commandfor="id" command="--toggle">` works without script; the content steps up from the colour of the panel (`--bk-popover-content-level`) |
| `bk-popover-help` | info button that opens a short note on click (toggletip): `heading`, `label`, default slot |
| `bk-drop-target` | wraps content that accepts a drop: `accept` (data types, without case), `effect`; dashed outline while an accepted drag is over it (`:state(receiving)`, and one state for each accepted type of the drag: `:state(receiving-application-x-card)`, `:state(receiving-files)`; `receivingTypes`); the `drop` event is native. `scope="page"` receives a drag anywhere on the page and shows its content as an overlay (drop files on the page of a document) |
| `bk-menu-list` | inline menu of `bk-menu-item`s (for example, a list of actions in a sidebar); `bk-menu` shows the same in a popover; `variant="tiles"`: a grid of pictures (the `preview` of the items) with captions; an item with `current` marks what is open or entered now |
| `bk-menu` + `bk-menu-item` (+ `-divider`, `-label`) | menu button; fires `select` with `{ value }`; items with `icon`, `tone="danger"`, a nested `bk-menu-list` in `slot="submenu"` (submenu), `type="checkbox"`, `href`, `shortcut`, `description` (second line); `disabled-reason` turns an item off and says why in the second line (the keyboard reaches it; it skips `disabled`); `removable` (a remove button and Delete fire `remove` with `{ value, item }`, the app removes the item); `filter` adds a search field (it searches label, description and section label; Enter selects the first match); the `header` slot stays above the scrolling items (for example who is signed in; plain text, not an item), the `footer` slot stays below them; `variant="tiles"` |
| `bk-menu-context` | menu for right-click, long press or Shift+F10 on the area in `slot="target"`; the items are those of a `bk-menu`; `contextTarget` (set it before `open`), `showAt(x, y)`, `disabled`; the innermost menu has priority |
| `bk-message` + `bk-message-list` | chat messages: `from` user, assistant or system; `variant` auto (user bubble at the end, others plain), bubble or plain; `author` + `time` (Intl) header; slots `start`, `header`, `meta`, `actions` (shown on hover or focus), `end` (at the end of the header row, shown on hover or focus: the actions of a dense thread) and `status`; `status` sending, streaming or error (fires `retry`). The list is a scrolling `role="log"`. It keeps the newest message in view while the reader is at the end. It shows a floating "Go to latest" (with the count of new messages) above the list. With `pin-prompt`, it shows the latest user message as a bar at the top, above the visible part, while that message is out of view (the message that the visible part answers). `scrollToMessage(id)` scrolls to a message, clear of that bar, and returns false when it is not in the list. With `{ highlight: true }`, a soft tint marks the message for about two seconds; `highlight(id)` only marks it, also an element deeper in the list; slot `rail` |
| `bk-message-rail` | a strip of dashes in the margin of a long conversation, one for each message of the user: `<bk-message-rail slot="rail">` in the `bk-message-list`. `items` (property) `{ id, text, time, gap, note }`, oldest first, also for messages that are not loaded; `id` is the `id` attribute of the message in the list. The list needs an inline padding of 28px or more (`--bk-message-list-padding`) or a centred column. A click goes to a message. A drag along the strip moves through the conversation as a scrollbar does, and Escape goes back. The wheel over the strip scrolls the conversation. Fires a cancelable `select` with `{ id, loaded }` for a click or a key, and for a drag only on a release on a message that is not loaded. The list goes to a loaded message. With `loaded: false`, load the page: the rail goes to the message when it comes into the list. Or call `preventDefault()`, load the page and call `list.scrollToMessage(id)`. Hidden in a list narrower than 640px and on touch |
| `bk-message-tool` | a tool call in a message: `name`, `state` pending, running, waiting, done, error or denied (icon and text, announced on change; `error` opens it); it opens to the `input` and `output` slots |
| `bk-message-tool-group` | a run of steps as one group: `label` (or `summary` slot) on a line with the triangle after it; it opens to its steps (`bk-message-tool`, `bk-message-reasoning`) as rows of one raised surface; shows a pulse while a step runs and the count of failed steps; `end` slot for a detail |
| `bk-message-approval` | a request of an agent in the thread: `heading`, detail, built-in Allow and Deny buttons (or `actions` with `data-decision`), cancelable `decide` with `{ approved }`; `outcome` approved or denied shows a line "You approved"; `tone` attention (default) |
| `bk-message-reasoning` | the thoughts before an answer: `busy` ("Thinking…", shimmer, open), then "Thought for 12 s" (`duration`) and closed unless the user opened it; `actions` slot ("Answer now") |
| `bk-message-source` + `bk-message-citation` | sources of an answer: `bk-message-source` (`href`, `heading`, `host`, `index`; `variant` chip or row with an excerpt) is a real link; `bk-message-citation` is the numbered marker in the text that links to the source and shows a preview on hover and focus |
| `bk-message-feedback` | "Good answer" and "Bad answer" as a radio group in the `actions` of a message; `value` up, down or ""; fires `change`; `comment` slot after a rating |
| `bk-message-branches` | "‹ 2 of 3 ›" between the versions of an answer: `index`, `count`; fires `change`; the position is a polite status |
| `bk-composer` | chat input: autogrowing field + toolbar (`start`, `end` and `header` slots; `above`: a strip with its own surface at the top of the box) + send button. Enter sends (`send-on="mod-enter"` for Ctrl/⌘+Enter). The cancelable `send` event has `{ value }` and empties the field. `busy` adds a stop button (`stop`). `sending` shows a spinner in the send button and sends nothing a second time (the app saves the message). `maxlength` limits the text. `triggers="/@"` + a `completions({ trigger, query, start })` function show option rows above the box (Enter and Tab choose; cancelable `complete`); with `inline`, they show in the box under the field (where a popup has no room). An option with `token: true` stays one unit (Backspace removes it whole; `tokens`; `send` detail `tokens`). `history` (+ `history-key`) recalls sent messages with ↑/↓. Pasted or dropped files fire `attach` with `{ files }` (put the chips in `header`). `dictation` (`ready`, `starting`, `recording`, `finishing`) adds a microphone button that fires `dictate` with `{ active }`; the app records, writes the text to `value` and the loudness to `levels` (0 to 1 for each bar), and the composer shows the text in italics with a waveform, a stop button and the send button. `optional` sends without text. `hide-send` removes the send button, for a prompt inside a form with its own button: Enter is a new line, Ctrl/⌘+Enter submits the form, the form gets `value` under `name`, and no `send` event fires from the keyboard. An invalid composer shows its message under the box. `autofocus` focuses the field when it renders and when it connects again (a reply box that opens). `cancelable` adds a Cancel button (`cancel-label`), and Esc (no suggestions open) fires `cancel` too; `cancel` does not bubble, as on `<dialog>`. `setRangeText()` inserts text as on a `<textarea>` (a quote at the end); `value`, `focus()` and `setSelectionRange()` work as on a `<textarea>`. It is form-associated |
| `bk-command-menu` | inline command search + grouped results (content of the palette, usable anywhere); an item has an `icon` or a small picture (`image`) |
| `bk-picture` | a picture in a layout (it fires `load` with `{ src, naturalWidth, naturalHeight }` and `error` with `{ src }`; both bubble): it fills its column (`--bk-picture-width` sets a fixed width for a thumbnail); `ratio` (`4/3` or `4:3`; `--bk-picture-ratio` from a stylesheet) and `fit`; container corners; lazy loading with a placeholder; an empty frame without `src` (`empty` slot); an error icon with an icon-only retry button in a small picture; `--bk-picture-loaded-bg` for transparent images; optional caption (a figure); `href` (+ `target`, `rel`, `download`) makes it a link named by `alt` |
| `bk-testimonial` | a quote of a person (`<figure>`, `<blockquote>`, `<figcaption>`): `name`, `byline`, `avatar` and `logo` slots; `size` sm (dense grid), md (card) or lg (pull quote); a centred `bk-page-section` centres the mark, the quote and the person |
| `bk-video` | a video with its own controls (play, position, time, mute, captions written above the controls, full screen); a `<video>` with sources and tracks in the slot, or `src`; `ambient` for a background video with only a pause button |
| `bk-image-tile` + `bk-image-tile-add` | one picture in a grid of pictures (a gallery, a media library, results): `src`, `alt`, `ratio` (default a square; `--bk-image-tile-ratio` on the grid sets it for all tiles), `fit`. `href` makes it a link, `clickable` a button that fires `open`. `selectable` adds a checkbox for `selected` (fires `change`); set `selecting` on all tiles while the user selects: a click anywhere on a tile then selects it, and the checkbox is its only control. On a touch screen no checkbox shows until then: a long press selects, and a button "Select" of the app sets `selecting`. `current` marks the picture that the user opened last, with a ring on the picture. `selected` outside the selection mode is one choice of several (`aria-current` on the link or the button). Slots on the picture: `start`, `end` (top end corner, beside the buttons), `bottom-start`, `bottom-end` for marks, `actions` for buttons only (`data-reveal` shows one only on hover or focus, always on a touch screen), `bottom` for a strip, `state` for a state (queued, a `bk-progress`, failed with a button), over the picture out of focus, and without a veil when there is no `src` (`state-placement="bottom"` puts it in a line at the lower edge and keeps the picture visible, `running` lets a light run over it), with `tone` for a ring; `caption` under the picture names the tile; `empty`; `disabled`. `bk-image-tile-add` is the "Add picture" tile in the size of a picture: `label` (or the default slot), `icon`, `ratio`, `disabled`; fires `add`; put it in a `bk-drop-target` to accept dropped files. For a surface with a heading and a footer, use `bk-card` |
| `bk-image-strip` | a strip of small pictures under a large one: `items` (`{ value, src, alt, marks, muted }`, an empty `src` for a picture that is not ready), `value` the current one, `pinned` a second one for a comparison; `selectable` with `selected` for one action on several pictures (Ctrl and Shift with a click); `input` and `change`; `step(1)` for a key of the page. Arrow keys, Home, End. Renders only the pictures in view above 100. The large picture is a `bk-image-viewer`, `bk-image-compare` or `bk-image-editor` |
| `bk-image-compare` | two pictures of the same subject (before and after): `before-src`, `after-src`, `before-label`, `after-label`; `variant="slider"` (a divider, `position` in percent, arrow keys), `side` (next to each other, captions), `stacked` (one above the other, for a phone) or `toggle` (one at a time, a segmented control, `show`); slots `before` and `after` take any content instead of pictures (two cards with the same layout; the larger side gives the size, no zoom, both sides stay readable, hidden ends are `inert`); without `before-src` it shows the after picture alone; `zoomable`: Ctrl + wheel, pinch, double click, drag, keys and a `bk-zoom`; both pictures show the same part, also `side` by side (`view`, `resetZoom()`); `immersive` with `zoomable` (main content of the screen or a dialog, as `bk-image-viewer immersive`): the plain wheel zooms, a click steps the zoom 2×, 4×, fit, and the zoom keys work from anywhere in the surrounding dialog; a zoom key that changes nothing stays with the page; `viewchange` when the user zooms or pans; parts `before` and `after` for a ring on one side; part `label` on each name of a side in every variant (`::part(label)`); `--bk-image-compare-max-height` caps the height (full width, backdrop at the sides); `shaped`: the box takes the shape of the pictures under the cap, never wider than the container or the natural pictures (also `side`), and keeps the last shape while a new pair loads; `load` for each picture (`detail.side`, `naturalWidth`, `naturalHeight`); `input` and `change` |
| `bk-image-focus` | the focus area on a live picture, in the slot `overlay` of a `bk-stage`: `x`, `y`, `width`, `height` in percent, `status` `idle`, `seeking`, `locked`, `failed`. `fields` (`{ x, y, width, height, status? }`) draws several focus fields in it, for a camera with a zone. With `movable` the user puts it with the pointer or the arrow keys (`input`, `change`) |
| `bk-image-crops` | several crops of one picture, in the slot `overlay` of a `bk-stage`: `crops` is a list of `{ id, label, ratio?, x, y, width, height }` from 0 to 1, `value` the chosen one (`select`, `input`, `change`). A crop without the four numbers is the largest one in the middle |
| `bk-image-areas` | points on a picture with lines between them: `areas` is a list of `{ id, label, points: [{ x, y }] }` from 0 to 1. `draw({ id, label })` lets the user draw a new one: a click is a corner, a drag a curve. For buttons of the app: `undoPoint()`, `finishDrawing()`, `stopDrawing()`, with `drawnPoints` and the event `draw` for the number of points. `step` is the way of an arrow key. A point can have two handles of a curve (`in`, `out`, counted from the point). The user moves, adds and removes points and changes a corner into a curve (a menu on each point); `fixed` keeps the four corners of a card. `addPoint()`, `removePoint()`, `curvePoint()`, `focusPoint()`, `activePoint`. `imageAreaPath(points, width, height)` gives the SVG path, `imageAreaOutline(points)` a list of points |
| `bk-image-viewer` | inline image viewer with zoom (level in real pixels, fit, actual size, sharp pixels from 300 %), swipe, keyboard, pan buttons while zoomed, filmstrip (content of the lightbox); the placeholder has the shape of the full image; without a height it takes the shape of the image (from `width`/`height`, the full image or the thumbnail), capped by `max-height` or `--bk-image-viewer-max-height`; Ctrl + wheel zooms, the plain wheel scrolls the page until the image is zoomed; previous and next stop at the ends, `loop` wraps around; `immersive` (main content of the screen or a dialog): the plain wheel zooms, a click steps the zoom 2×, 4×, fit, and the keys work from anywhere in the surrounding dialog; `view` (`{ zoom, x, y }` in fractions of the image) and `viewchange` mirror two viewers at different resolutions; `naturalWidth`, `naturalHeight` and `load` for a size chip in the `actions` slot; while the next image loads, the last image stays in view (a spinner after `--bk-loading-delay`); `shaped`: the box takes the shape of the image under `--bk-image-viewer-max-height`, never wider than the container or the natural image, the toolbar lies over the image; `pageable` (the app has the list): previous and next also for one item, `page` (`detail.direction` `previous` or `next`, cancelable) from the buttons, ← → and a swipe beyond the own items; `first` and `last` turn off a button at the ends of the list; `position` (from 1) and `total` fill the counter for the list of the app (the own index wins with several items); a zoom key that changes nothing stays with the page; `details` slot: a scrolling region beside the picture, under it up to 640px width and with `shaped` |
| `bk-model-viewer` | a 3D model (STL, 3MF, OBJ; `type` for an address without an extension) on a print bed: drag, wheel and keys turn, tilt and zoom it; a button for each move; `color` of the part (it replaces the colours of a 3MF or OBJ file; without it the file keeps its colours); very dark and very light colours are drawn a little lighter or darker with the same hue, so that faces and edges show; `items` + `index` with `change` and a status line ("2 of 9 · name"); `details` slot beside the view (under it below `--bk-model-viewer-stack-below`); `fill`: the viewer takes the height of its container (for example the body of `<bk-dialog size="full">`), the view takes what the row under it leaves, the details scroll on their own; without `fill` the view keeps `--bk-model-viewer-ratio` or `--bk-model-viewer-height`; needs the optional peer dependency `three` (see "3D models") |
| `bk-surface` | the container primitive: a surface on one elevation layer (`layer`, `padding`, `radius`, `tone`); `padding="none|sm|md|lg"` as on `bk-card` (`md`, the default, follows `--bk-padding-container`, else `--bk-space-4`; `sm` `--bk-surface-padding-sm`, `lg` `--bk-surface-padding-lg`); `layered` makes it the base of its content (a pane, a tool window): surfaces, fields and cards in it use the layer above its own colour |
| `bk-command-palette` | ⌘K palette and global search: `items` and/or async `search(query)`; fires `select` |
| `bk-kbd-shortcuts` | overview of all registered shortcuts (inline content; wrap it in `bk-dialog` for a dialog) |
| `bk-swatch-palette` | a small picture of a palette (`palette` or `.colors`) in the scheme around it; its host is a scope root |
| `bk-tooltip` | wraps the target or uses `for="id"`: `<bk-tooltip content="Copy"><bk-button variant="ghost" …></bk-tooltip>`; `shortcut="Mod+K"` adds keycaps and `aria-keyshortcuts`; the gap to the target is `--bk-tooltip-offset` |
| `bk-visually-hidden` | content for screen readers only; `focusable` shows it while the focus is inside, like a skip link (the move button of a pane) |
| `audioPeaks()` | `@bk2k/ui/audio-peaks.js`: `const { peaks, duration } = await audioPeaks(source, { count, signal })` reads the picture of a sound for `bk-audio-player` and `bk-audio-waveform`; the source is an address, a `Blob`, an `ArrayBuffer` or an `AudioBuffer`; `count` values (default 600) from 0 to 1, the loudest part is 1; it loads and decodes the whole file, so keep the result, or let the server send the values |
| `confirmDialog()` | `await confirmDialog({ heading, message, danger, confirmLabel, action })` → boolean; `danger` opens an alert dialog (the focus starts on Cancel; Enter activates the focused button); `action: () => Promise` runs on confirm: the confirm button shows `loading`, Cancel is disabled, Esc and the backdrop do not dismiss, the dialog closes and resolves true when the action fulfils, and a rejection stays open with the error message in a `bk-alert` so the user can try again |
| `copyByHand()` | `@bk2k/ui/clipboard.js`: `await copyByHand(text, { heading, label, instruction, doneLabel, locale })` shows the text in a dialog for a copy by hand, where the browser refuses every copy (an insecure context, a refused permission, an embedded web view); a read-only field has the focus and the selected text, its hint names the copy shortcut of the platform ("Press Ctrl+C", "⌘C"; touch and hold on a touch screen), Done closes it; `copyByHandContent(text, options)` is the same content inline; `copyTextOrByHand(text, options)` tries the clipboard first and resolves true after a copy, false after the dialog; `copyText(text)` → boolean and `copyTextOrThrow(text)` never open the dialog; the function loads `bk-dialog`, `bk-input-text` and `bk-button` late (with `bk-static`, import them) |
| `trackProgress()` | `@bk2k/ui/progress.js`: the progress of a job with parts of different size. `const job = trackProgress([{ id, size }])`; `job.report({ id: value })` takes what the server says (a late answer moves nothing back), `setState(id, "failed")`, `restart(id)`, `add(parts)`; read `parts`, `value`, `max`, `done`, `state`, `secondsLeft`; `subscribe(fn)` or `follow(bar, id?)` keeps each display in step |
| `chooseDialog()` | `await chooseDialog({ heading, message, confirmLabel, choices: [{ value, label, icon }] })` → the chosen `value`, `"confirm"` or `null` |
| `promptDialog()` | `await promptDialog({ heading, label, value, hint, placeholder, required, trim, validate, confirmLabel })` → the text, or `null` for Cancel and Esc; Enter confirms; the text has no spaces at its ends (`trim`, default true); an empty required field (also one with only spaces) stays open; `validate(value)` returns a message that shows in the field, or null; `action(value)` (async) runs on confirm with the answer: the dialog stays open with a busy button until it fulfils, and shows the error of a rejection |

## 3D models

`bk-model-viewer` draws with three.js. `three` is an optional peer dependency. The library does not install it.
Only the model viewer loads it, when it shows a model. It needs `three` 0.188 or later. This is the version
that the library uses to build and test.

- With a bundler: install `three`. Then import the element and the module that gives three to the element.
  The bundler writes three to a chunk of its own.

  ```ts
  import "@bk2k/ui/bk-model-viewer.js";
  import "@bk2k/ui/model-viewer-three.js";
  ```

- Without a bundler (the standalone build): map `three` and `three/addons/` in the import map of the page. Put the
  import map before the first module script of the page.

  ```html
  <script type="importmap">
    { "imports": { "three": "/vendor/three/build/three.module.js", "three/addons/": "/vendor/three/examples/jsm/" } }
  </script>
  ```

The library reads 3MF files itself. It does not load the 3MF loader of three. It reads a file in short
slices, so a large file of a slicer does not block the page.

An app can draw in the view with `viewer.addOverlay(overlay)`, for example to measure the model. The viewer calls
`overlay.update(scene)` when it shows a model and with each new model or canvas. `scene` contains `THREE`, `camera`, `canvas`,
`model`, `layer` (the group for the objects of the overlay) and `requestRender()`. Without a model, `scene` is `null`. The viewer
calls `overlay.draw()` before each frame. `addOverlay()` returns a function that removes the overlay.

If the page cannot load three, the viewer shows "Cannot show 3D models on this page." The console names the
missing package once.

## State

`<bk-app-state>` at the root stores the state of everything below it. This is the UI state that library
components store under their `persist-key` (sidebar, aside, split sizes, chosen tab, collapsed panels and nav
groups, column scroll positions, command-menu recents) and the own data of the app. Elements below can
read, update and subscribe. The root does persistence, reset and snapshots.

```html
<bk-app-state storage-key="studio">
  <bk-shell-app persist-key="shell">…</bk-shell-app>
</bk-app-state>
```

```ts
import { StateController } from "@bk2k/ui/state.js";

const app = document.querySelector("bk-app-state")!;
app.state.set("filters", { status: "open" });          // from anywhere
app.addEventListener("change", (e) => console.log(e.detail)); // { key, value, scope }

// In a Lit element below <bk-app-state>: re-renders when the entry changes
class Inbox extends LitElement {
  private filters = new StateController(this, "filters", { fallback: { status: "all" } });
}

// Persist somewhere else (a server, IndexedDB): read(key) or load() + write(key, value)
app.useAdapter({ load: () => fetch("/state").then((r) => r.json()), write: (key, value) => save(key, value) });
```

Entries of library components are `<component>:<persist-key>` (`app-shell:shell`, `split:ide`, …).
The scopes are `local` (persisted, default), `session`, `memory` and `url`. The `url` scope uses the query string:
a link, a reload and Back/Forward restore it. `<bk-tabs persist-key="tab" persist-scope="url">` writes `?tab=paid`.
`urlAdapter({ keys, history })` puts chosen keys in the URL. Without `<bk-app-state>`, components use a
default store in localStorage (`bk:<key>`).

## Forms behave like native forms

Every field is form-associated. Put it in a `<form>`, set a `name`, and read `new FormData(form)`.
`required`, `minlength`, `pattern`, `type="email"` and the other native constraints validate natively.
`form.reset()` resets the fields, disabled `<fieldset>`s disable them, `<label for>` works, and Enter in an input
submits. The events are the native ones, `input` and `change`. Read `event.target.value` (or `.checked`).
As on the platform, `change` does not cross a shadow root, and `input` does. A control of the app that renders fields in
its shadow root listens to their `change` there and fires its own `change`. It stops the `input` of the fields in its
shadow root if it fires its own `input`.
Validation errors show inline under the field (no browser bubble). The first invalid field receives focus.
A field that can stay empty says so with `optional`: the text "(optional)" after the label. This works for text
fields, selects, date and time fields, `bk-radio-group`, `bk-checkbox-group`, `bk-listbox`, `bk-segmented` and
`bk-input-file`. A `required` field shows only its own marker.

Every form field has custom states for styling and logic: `:state(touched)` (after the first blur),
`:state(dirty)` (the user changed the value), `:state(user-invalid)` (invalid after a touch or a submit
attempt) and `:state(user-valid)`. It also has the read-only properties `touched` and `dirty`. A form reset clears
them. Use `bk-input-text:state(user-invalid) { … }` to show a problem only after the user touched the field.

The text-box fields (`bk-input-text`, `bk-input-number`, `bk-input-time`, `bk-input-duration`, `bk-input-date`,
`bk-input-date-range`, `bk-input-color`, `bk-input-shortcut`, `bk-select`, `bk-combobox`, `bk-input-tags`) share one box and its extras: `label`/`hint`/`error`,
`size`, the `start`/`end` slots with the `icon` shorthand, `prefix`/`suffix` text and `clearable`. The `prefix`
and `suffix` text is not part of the value, and a screen reader reads it in the description. `clearable` has
`clear-label`. Its button is not in the tab order, and it fires `input` and `change`. The shared tokens are
`--bk-field-*`.

`label-position="start"` on a text-box field puts the label before the box on one row. The label is centred
on the box, and hint and error stay below the box. `--bk-field-label-width` sets the width of the label column
(default `--bk-measure-min`). `--bk-field-label-gap` sets the gap to the box.

Every field with `hint` (the text-box fields, `bk-listbox`, the groups, the sliders, `bk-input-file`, `bk-fieldset`
and the others) also has a `hint` slot for rich content. The slot replaces the text. The control uses it as its description:

```html
<bk-input-text name="slug" label="Slug">
  <span slot="hint">Lowercase letters, digits and hyphens: <code>storage-boxes</code></span>
</bk-input-text>
```

Each option row of `bk-select`, `bk-combobox`, `bk-listbox` and `bk-listbox-columns` has the value of its option
in `data-value` (`[role=option][data-value="de"]`).

A field fills the width that its container allows. `--bk-field-width` sets a fixed width for a field,
for example in a row of filters. The field is never wider than its container. Every `bk-input-*` field,
`bk-select`, `bk-select-tree`, `bk-select-cascade` and `bk-combobox` reads it. Set it with a class in the
bridge file of the app. A field inside a field has its own width.

```css
.filter-status { --bk-field-width: 12.5rem; }
```

```html
<form>
  <bk-stack>
    <bk-input-text name="email" type="email" label="Email" required></bk-input-text>
    <bk-select name="role" label="Role"><option value="viewer">Viewer</option><option value="editor">Editor</option></bk-select>
    <bk-checkbox name="terms" required>I accept the terms</bk-checkbox>
    <bk-bar><bk-button slot="end" type="submit" variant="solid" tone="accent">Save</bk-button></bk-bar>
  </bk-stack>
</form>
```

## Compose, don't configure

Build screens from the primitives. Do not add options to them:

```html
<bk-card>
  <strong slot="header">Project</strong>
  <bk-button variant="ghost" slot="actions" icon="more-vert" label="More"></bk-button>
  Body text.
  <bk-button slot="footer" variant="solid" tone="accent">Open</bk-button>
</bk-card>
```

Do not set spacing and alignment per element: layout primitives have no `gap` or `justify`.
Regions (`header`, `actions`, `footer`) place their content themselves. A free row with something
at its end is a `<bk-bar>` (`slot="end"`).

A component grid followed by actions uses a `bk-grid cols="1"` around the content grid and a
`bk-bar` with the buttons in `slot="end"`. Both rows then use the component rhythm; a text stack
would use the closer text-flow spacing. See `Layout/Grid → Tokens` in Storybook.

Read the plain text of a heading with `headingText`, also when the `heading` slot contains markup. These elements
have it: `bk-page-hero`, `bk-page-section`, `bk-page-header`, `bk-page-cta`, `bk-empty-state`, `bk-feature`,
`bk-accordion-item` and `bk-timeline-item`.

## Theming: tokens only

`--bk-ground` is the background under the content. It is the page (`--bk-bg`), or the card, panel, surface, dialog
or band that contains the content. Each of those containers sets it. Charts (the rings of markers) and diagrams
(the halo of a label) read it, so they fit the surface that they are on without a setting. A container of your own
with its own background sets `--bk-ground` to that background.
`--bk-ground-tint` is a translucent colour over the ground. A card with `tone` sets its tint there, and every other
container sets `transparent`. A diagram puts it over its halos and its nodes, so they use the colour of a toned card.
A container of your own with a translucent tint over its background sets both.

Apps restyle the library only through CSS custom properties.

**Colours: set six base colours. The library derives the rest.**

```css
:root {
  --bk-accent: #e8590c;                 /* brand */
  --bk-neutral: oklch(0.55 0.02 50);    /* tint of all greys (chroma 0 = pure grey) */
  --bk-success: …; --bk-warning: …; --bk-danger: …; --bk-info: …;   /* optional */
  --bk-accent-2: #d6336c;               /* optional second accent (default: the accent) */
  --bk-attention: oklch(0.5 0.2 285);   /* optional: tone="attention" (default: the accent) */
}
```

**Attention.** `tone="attention"` marks what waits for the user: a question, an approval, something
new. `warning` is for a risk. Every component with `tone` accepts `attention`. Its colour is the optional
base colour `--bk-attention` (default: the accent). It has the same derived set as the status
colours (`--bk-attention-solid|hover|soft|text`, `--bk-on-attention`).

**Second accent and gradients.** `--bk-accent-2` has the same derived set as the accent
(`--bk-accent-2-solid|hover|active|soft|text`, `--bk-on-accent-2`) and three gradients:
`--bk-accent-gradient` (fill), `--bk-accent-gradient-hover` and `--bk-accent-gradient-text` (text on
surfaces). With the knob `--bk-gradient: 1`, the accent fills go from the accent to the second
accent. This applies to solid accent buttons and chips, accent progress and meter bars, and the slider fill
(`--bk-accent-fill`). `--bk-gradient-angle` sets the direction. `<bk-text gradient>` shows a word in
the text gradient. The colour sweep test proves that `--bk-on-accent` is readable on both ends.

From these the library derives, separately for light and dark: `--bk-bg`, `--bk-surface(-2|-3|-float)`,
`--bk-text(-muted|-faint)`, `--bk-line(-strong)`, `--bk-hover`, `--bk-pressed`, `--bk-scrim`,
`--bk-elev-1..3`, `--bk-focus-ring`, and per base colour X: `--bk-X-solid` (fill), `--bk-on-X`
(text on the fill), `--bk-X-hover`, `--bk-X-soft` (tint), `--bk-X-text` (readable text). The library
limits the lightness, so the contrast stays ≥ 4.5:1 for any brand colour. You can still override
any derived token directly.

To rebrand only a part of a page, set the base colours on an element with `data-bk-scope` (or `data-theme`).
The library computes the derived colours again only on those scope roots:

```html
<section data-bk-scope style="--bk-accent: #7c3aed">…</section>
```

**Palettes:** `@bk2k/ui/palettes.js` contains palettes. Each one is the colour of an app: indigo (the default),
neutral, ocean, forest, sunset, grape, rose, graphite, olive, fiery-ocean, summer-fields, harbour and signal.
A palette sets the base colours and the knobs of colour (`bg-light`, `bg-dark`,
`accent-light`, `tint`, `current-tint`, `gradient`, `glow-strength`). Use `applyPalette("forest")` or
`applyPalette({ accent: "#e8590c" }, element)`. A list of colours from a palette tool works too:
`applyPalette(["#780000", "#c1121f", "#fdf0d5", "#003049", "#669bbc"])`. `paletteFromColors(light, dark?)`
assigns roles to the colours. `--bk-canvas` is the page, and `--bk-ink` is the text and headings.
`--bk-accent` is for fills, links and the current item. `--bk-accent-2` is for bands, gradients, category colours
and chart colours. `--bk-accent-3` is for the tone `attention`.
The roles do not change with the theme. Name the colours of the dark theme as a second list, or as
`light-dark(light, dark)` on any base colour. Without them, each role has the same colour in both themes, and the
formulas make a deep page and light text from it. `twoTone(light, dark)` builds such a palette.
`<bk-page-section band="ink|canvas|accent|accent-2|accent-3">` shows the roles as bands (`variant="soft"`
for a tint). Everything in a band has enough contrast. The category colours `--bk-hue-1` … `--bk-hue-8`
colour labels, people and projects. Use `hue="1"` … `"8"` on `bk-chip`, `bk-avatar` and `bk-icon-tile`.
`hueDistanceWarnings(accent)` warns when a brand colour is too close to a status colour.
The palette also sets the chart series `--bk-chart-1` … `--bk-chart-8`. A palette with a second accent
or an ink makes the first series from its accents. A palette with one accent sets `chart`, a list of
eight colours (`forest`, `rose`). `chartSeries(accent)` makes such a list. The first series has the hue of
the accent at a contrast of 3:1. Then come the validated library colours, without the one nearest to the accent.
An app with its own accent sets this list as `--bk-chart-1` … `--bk-chart-8` in its bridge file.
A pale accent (mint, lemon) also sets `"accent-light": "1"` in its colours. This gives light accent fills
with dark text in the light theme. A palette without it sets `0` in a scope.

**The user's choice:** `@bk2k/ui/appearance.js` applies, stores and syncs what a user selects.
`setTheme()` and `getTheme()` are in `@bk2k/ui/theme.js`. Only the standalone file `appearance.js` contains both modules.
It has `setPalette("ocean" | colours)` and `setTextScale(1.1)`. Each takes `{ persist: false }` when the app stores
the settings on its server. `initAppearance()` restores theme, palette and text size early. It also keeps other
windows and tabs in step.

The library has rich form elements, and they are generic. No component knows one
setting of an app. The app composes the control and applies the choice in `change`:

| Setting | Control | Apply |
|---|---|---|
| Theme | `bk-segmented` with three `bk-segmented-item icon`, or a `bk-menu` of `bk-menu-item type="radio"` | `setTheme(value)` |
| Palette | `bk-radio-group variant="card"`, each `bk-radio` with a `bk-swatch-palette` in `start` | `setPalette(value)` |
| Text size | `bk-segmented` with the factors of the app | `setTextScale(value)` |
| Reduce animations | `bk-menu-item type="checkbox"` in the menu of the theme, or a `bk-switch` | `--bk-motion: 0` on `<html>` (all durations become 0) |
| Underline links | `bk-menu-item type="checkbox"` in the menu of the theme, or a `bk-switch` | `--bk-link-underline: currentColor` on `<html>` |

**In the sidebar.** Put the theme in the footer row of `bk-shell-app`. A `bk-nav` in `sidebar-footer` contains a
`bk-menu`, and its trigger is a `bk-nav-item`. The item is in line with Settings and with the collapse toggle of
the shell. In the rail it shows only its icon, with its label as a tooltip.

```html
<bk-nav slot="sidebar-footer" label="Account">
  <bk-nav-item href="/settings" icon="settings">Settings</bk-nav-item>
  <bk-menu label="Appearance" @select=${(e) => setTheme(e.detail.value)}>
    <bk-nav-item slot="trigger" icon="contrast">Appearance</bk-nav-item>
    <bk-menu-item type="radio" value="system" checked>System</bk-menu-item>
    <bk-menu-item type="radio" value="light">Light</bk-menu-item>
    <bk-menu-item type="radio" value="dark">Dark</bk-menu-item>
    <bk-menu-divider></bk-menu-divider>
    <bk-menu-item type="checkbox" value="motion">Reduce animations</bk-menu-item>
    <bk-menu-item type="checkbox" value="underline">Underline links</bk-menu-item>
  </bk-menu>
</bk-nav>
```

The menu of the theme is the place for the preferences of the look: the theme, then the preferences as checkbox
items. Apply a checkbox item in `select`: `event.detail.item.checked` is its new state. Store the choice as the app
stores its other settings.

The test `src/tokens.test.ts` checks the contrast of every derived token for a range of brand colours.

**Character knobs.** The default look is neutral. An app gives it a character with a few knobs.
Each knob changes one quality of all components:

| Knob | Default | Changes |
|---|---|---|
| `--bk-bg-light`, `--bk-bg-dark` | `0.985`, `0.15` | lightness of the page (surfaces and lines follow it) |
| `--bk-surface-lift` | `0.05` | contrast of raised surfaces to the page |
| `--bk-shadow-strength` | `1` | strength of all shadows (`0` = flat) |
| `--bk-radius-scale` | `1` | all radius steps |
| `--bk-text-scale` | `1` | all type steps and control heights |
| `--bk-text-px` | `calc(1rem / 16)` | one px of the type steps, controls, rows, icons and count badges. So they follow the root font size: the text size that the user sets in the browser. Set it on `:root` when your own CSS sets the root font size: `0.1rem` with `html { font-size: 62.5% }` |
| `--bk-space-scale` | `1` | all space steps |
| `--bk-width-2xs` … `--bk-width-xl` | `8rem`, `10rem`, `12.5rem`, `15rem`, `20rem`, `25rem` | the width steps of attributes (`bk-grid min="md"`, `bk-columns start-width`, `data-min` of a pane) |
| `--bk-breakpoint-sm` … `--bk-breakpoint-xl` | `480px`, `640px`, `960px`, `1200px` | the breakpoint steps of attributes (`stack-below="md"`, `float-below`, `split-above`, `bk-shell-app breakpoint`) |
| `--bk-app-breakpoint`, `--bk-app-aside-breakpoint` | unset (`900px`, `1200px`) | the widths of `bk-shell-app` below which the navigation and the aside are drawers |
| `--bk-type-fluid` | `0` | `1` = the display, h1 and h2 sizes grow with the width of their container (`cqi`; the viewport where no container is set) up to a limit: display 40 → 52px, h1 30 → 40px, h2 24 → 35px, each × `--bk-text-scale`. The reading ramp of a site is `--bk-text-scale: 1.143; --bk-type-fluid: 1` on the scope root of each band |
| `--bk-section-scale` | `1` | the space between the bands of a page, `--bk-space-section` (`1.5` = more space between the topics of a site) |
| `--bk-page-space` | unset | length unit for the inner rhythm of a reading page. Set `var(--bk-space-4)` on its scope: titles 16px, hero groups 32px, grids and container stacks 40px, section head to content 48px, ratio rows 64px. Text stacks, line groups and field grids keep their own rhythm. Component tokens have priority; outer band padding stays separate. |
| `--bk-control-scale` | `1` | height of controls and rows |
| `--bk-line-strength` | `1` | contrast of lines and field borders |
| `--bk-motion` | `1` | duration of all transitions (`0` = none) |
| `--bk-contrast` | `0` | `1` = more contrast: stronger lines, darker muted text, stronger tints (`prefers-contrast: more` sets it) |
| `--bk-tint` | `0` | style of the soft tints (`0` = translucent, `1` = light and vivid) |
| `--bk-control-shadow-strength` | `1` | shadow of controls only (`0` = flat controls, popups keep their shadow) |
| `--bk-line-translucent` | `0` | `1` = translucent ink lines that are visible on any surface |
| `--bk-accent-light` | `0` | `1` = light accent fills with dark text (light theme) |
| `--bk-current-tint` | `0` | current nav item and checked segment: `0` = neutral, `1` = accent tint |
| `--bk-canvas-vivid` | unset (`0`) | `1` = the dark page and its surfaces keep the full colour of `--bk-canvas` (a brand-colour page) |
| `--bk-canvas-chroma` | `0.35` | the amount of colour that `--bk-canvas` adds to the light page and its surfaces (`0` = grey, `1` = the full canvas) |
| `--bk-field-fill` | `0` | field background: `0` = surface, `1` = page colour (a well) |
| `--bk-glow-strength` | `0` | coloured glow under solid buttons |
| `--bk-gradient`, `--bk-gradient-angle` | `0`, `120deg` | accent fills as a gradient to `--bk-accent-2` |
| `--bk-radius-control`, `--bk-radius-chip`, `--bk-radius-container` | unset | shape of controls, chips, containers (a radius token) |
| `--bk-label-transform`, `--bk-label-tracking`, `--bk-label-weight`, `--bk-label-size`, `--bk-label-color` | unset | style of field and fact labels |
| `--bk-group-label-transform`, `-tracking`, `-weight`, `-size`, `-color` | unset | labels over a group: nav groups, table heads, menu labels, listbox and command menu groups (transform, tracking, weight fall back to the label knobs) |
| `--bk-control-weight` | unset | text weight of buttons, segments, tabs, chips |
| `--bk-padding-container` | unset | padding of cards (default `--bk-space-5`) |
| `--bk-radius-row` | unset | corners of rows: nav items, list and menu rows |
| `--bk-font-heading`, `--bk-weight-heading`, `--bk-style-heading`, `--bk-transform-heading`, `--bk-features-heading`, `--bk-hyphens-heading` | unset | font, weight, style (italic), case, OpenType features and hyphenation of headings (`hyphens`: default `auto`, only words of 12 or more letters; `manual` turns it off) |
| `--bk-font-display`, `--bk-weight-display`, `--bk-style-display`, `--bk-transform-display`, `--bk-features-display`, `--bk-hyphens-display` | unset | the same for display text (hero, `bk-text variant="display"`); unset ones fall back to the heading knobs |
| `--bk-weight-body`, `--bk-features`, `--bk-font-label` | unset | weight and features of body text (`--bk-font` is its font); font of labels and eyebrows |
| `--bk-focus-color` | unset | colour of the focus ring and the focused field border (default: the accent) |
| `--bk-height-header-nav` | unset (`--bk-height-header`) | the height of the second header row of `bk-shell-app nav-placement="below"`: a nav row that is lower than the brand row |
| `--bk-app-header-width` | unset (`--bk-width-page` in a page without a sidebar, the full width in a workspace) | the width of the content of the header of `bk-shell-app`, in the middle: the brand starts and the end content ends where the page content does. `100%`: as wide as the window. It has no effect beside a sidebar. A `bk-shell-sites` in the `banner` has the same width |
| `--bk-app-nav-offset` | unset (`--bk-space-4`) | the distance of the top `nav` of `bk-shell-app` from the brand. Do not set a margin on the nav |
| `--bk-app-nav-align` | unset (`start`) | `center`: the horizontal `nav` of `bk-shell-app` is in the middle of the header, between the start and the end content. It goes back in the row after the brand when they would touch it. With `nav-placement="below"`, it is in its own row |
| `--bk-heading-rule`, `--bk-heading-rule-length`, `-start`, `-mid`, `-end`, `-gap`, `-dash`, `-track` | unset | a rule under the headings of page bands (`bk-page-section`, `bk-page-hero`): its thickness, its length (default `2 × --bk-space-16`; `100%`: the width of the heading), its colours from the start to the end (default the accent), the space above it (default `--bk-space-3`), the length of its dashes (the thickness makes square dots; unset: a solid rule) and the colour of a hairline across the heading under the rule (unset: no hairline). `end: transparent` fades the rule out. `mid` sets the colour in the middle: with `start` and `end` transparent, the rule fades to both ends. Under a centred heading, the rule fades from the centre to both ends |

The knobs work on a subtree too. Set them on an element with `data-bk-scope` or `data-theme`. The scope root
computes the ramp (`--bk-text-*`, `--bk-type-*`) from the knobs, so a knob on an element that is not a scope root
changes nothing. A register that an ancestor sets (`--bk-type-body` on a class) does not pass a scope root below
it. Set it on the scope root itself. The ramp is in whole pixels for every `--bk-text-scale`.

**Text size of the browser.** Text, controls, rows and icons follow the root font size, on top of `--bk-text-scale`. At
16px they have the px of the design. At 32px (a text size of 200 %) they are twice as large. The spacing (`--bk-space-*`),
the radii and the lines stay in px: the room goes to the text. Do not set a font size on `html`. If your CSS needs one,
set `--bk-text-px`. For a height of your own that contains text, use a token of the ramp or `rem`, not px.

**The tokens of the app frame** (`--bk-app-*`, `--bk-height-header`, `--bk-height-header-narrow`,
`--bk-height-header-nav`) are optional. `tokens.css` does not declare them, and the frames read each one with
its default (the list is in `tokens.ts`). Set them in `:root` of the bridge file. The value also applies to a shell
in a scope root (`data-theme`, `data-bk-scope`), and the defaults follow the knobs of that scope. CSS of the app
that reads one of them writes the default as a fallback: `var(--bk-app-bg, var(--bk-layer-base-bg))`.

**Preferences of the user** need no code. `prefers-reduced-motion: reduce` sets every
`--bk-duration-*` to 0, `prefers-contrast: more` sets `--bk-contrast: 1`, and a coarse pointer
(touch) sets `--bk-target-min` to 44px. For motion, use `--bk-ease` for a change in place,
`--bk-ease-enter` for something that enters, `--bk-ease-exit` for something that leaves, and
`--bk-ease-emphasized` for a large movement. The durations are `--bk-duration-fast` (120ms),
`--bk-duration` (200ms) and `--bk-duration-slow` (320ms), all × `--bk-motion`.

**Looks:** `@bk2k/ui/looks.js` contains looks. A look is the form of an app. It has only knobs of form and no
colour (`default`, `sharp`, `soft`, `dense`, `editorial`, `rounded`, `calm`, `poster`).
Use `applyLook("sharp")` or `applyLook("soft", element)`. Any look works with any palette. `palette`
names the palette that the look was made with (`applyLook("editorial"); applyPalette("fiery-ocean")`).
Storybook shows the looks under Foundations/Looks. The toolbar sets a look and a palette for every
story. Use a look as an example: an app sets its own 10 to 15 properties in CSS.

**Shapes and densities:** a look mixes several things. Two smaller presets in `looks.js` each set one of them, so an
app combines them freely (for example a dense round app). A shape sets the corners, the lines and the shadows
(`square`, `sharp`, `default`, `round`, `pill`). A density sets the spacing, the height of the controls and the space
between the bands (`dense`, `default`, `airy`). Use `applyShape("round"); applyDensity("dense")` after a look.

**Fonts:** `@bk2k/ui/typefaces.js` sets two fonts, chosen freely: a font for the headings (with the display text and
the labels) and a font for the text. Use `applyFonts({ heading: "serif", text: "inter" })`. A role without a font keeps
the fonts of the app. `fonts` lists the fonts: `inter`, `plex`, `figtree`, `serif` for both roles; `condensed`, `bagel`, `mono`,
`plex-mono` for the headings only. `headingTokens()` and `textTokens()` return the properties for the bridge file. The
library loads only Inter and JetBrains Mono. The app loads the other fonts, for example with Fontsource.

**Other global tokens:** `--bk-font`, `--bk-font-mono`, `--bk-text-{2xs..3xl}`, `--bk-text-scale`,
`--bk-weight-{thin,light,regular,medium,semibold,bold,extrabold}` (200 to 800), `--bk-leading-{tight,body,heading,display,solid}`,
`--bk-space-{0..16}`, `--bk-radius-{xs..xl,full}`, `--bk-control-{sm,md,lg}`, `--bk-icon-{xs,sm,md,lg,xl}`,
`--bk-border-width`, `--bk-indicator-width`, `--bk-row-height`, `--bk-target-min`, `--bk-track`,
`--bk-count-{bg,fg,selected-bg,selected-fg,size,padding}`,
`--bk-popup-{min-width,width-sm..lg,height-sm..lg}`, `--bk-type-eyebrow`, `--bk-measure-heading` (36ch: the heading of a `bk-page-section`, in the size of the heading),
`--bk-focus-width`, `--bk-focus-offset(-inset)`, `--bk-duration-fast|-|slow`, `--bk-ease`,
`--bk-ease-enter|exit|emphasized`, `--bk-selected`,
`--bk-line-mid`, `--bk-line-hover`, `--bk-model-part`, `--bk-glass` + `--bk-surface-glass`, `--bk-blur-scrim`,
`--bk-media-backdrop` / `--bk-on-media` (also `-muted`, `-success`, `-danger`), `--bk-z-sticky`, `--bk-z-dropdown`,
`--bk-scrollbar-thumb` / `--bk-scrollbar-track` (every scroll bar: thin, in line colours; `--bk-scrollbar-width`
sets the width, default `thin`).

**Component tokens** change one component: `--bk-button-radius`, `--bk-button-accent-solid`,
`--bk-field-border`, `--bk-card-shadow`, `--bk-dialog-width`, `--bk-switch-track-on`, … Storybook and the manifest
list the tokens of each component under "CSS Custom Properties".

```css
/* app.css: plain CSS, any layer, Tailwind: app CSS always wins over the library defaults */
:root { --bk-font: "Inter Variable", sans-serif; --bk-radius-md: 4px; }
bk-button { --bk-button-font-weight: var(--bk-weight-semibold); }
.sidebar { --bk-field-bg: transparent; }

/* map an existing token system instead of duplicating it */
:root { --bk-accent: var(--ds-accent); --bk-neutral: var(--ds-gray-500); }
```

Light/dark: the page follows the OS. Force one theme with `<html data-theme="dark">` (or `light`). Any
subtree can set its own `data-theme`. Derived tokens use `light-dark()`, and overrides of derived
tokens can use it too: `--bk-accent-solid: light-dark(#2457ff, #8aa4ff);`.

A bundler can replace `light-dark()` in the bridge file with variables that follow only `:root`. Then a dark scope
inside a light page (`data-theme`, a `bk-page-hero` on a photo) gets the light colours. Vite does this with its
default target. Set a CSS target that knows `light-dark()` and relative colours:

```js
// vite.config.js
export default { build: { cssTarget: ["chrome123", "edge123", "firefox128", "safari18"] } };
```

### A CSS reset in the app

A global reset such as the preflight of Tailwind (`*, ::before, ::after { margin: 0; padding: 0; border: 0 solid }`)
is a rule of the page. A rule of the page beats the `:host` rules of a shadow root, whatever the layers. So the reset
removes the padding and border of `bk-surface`, the margin of `bk-empty-state` and the same of other elements.
`@bk2k/ui/reset.css` reverts the margin, padding and border of the reset on every element of the library. The
`:host` rules apply again. The utilities of the app in later layers still win.

Import it after the reset, in the layer of the reset. Tailwind 4 declares `@layer theme, base, components, utilities;`
and puts its reset in `base`, so the file (it uses `@layer base`) fits:

```css
@import "tailwindcss";
@import "@bk2k/ui/reset.css";
```

The rule uses `:where()`, so it has no specificity. It wins over the reset by its order in the same layer. For a reset in
another layer, copy the rule from the file and change the layer name. The file lists the tags of the library at build
time, so a new element is in it at once.

### One scheme only

An app can support only light or only dark. Write both of these, so the page is right before scripts run and on the server:

```html
<html lang="en" data-theme="light">
<head><meta name="color-scheme" content="light"></head>
```

`<meta name="color-scheme" content="dark">` with `data-theme="dark"` is the other case. `light dark`, or no meta, means both schemes.
With one scheme:

- `initTheme()` and `initAppearance()` set that scheme. They ignore the stored choice and the system preference.
- `setTheme()` with another value (or `"system"`) does nothing. It warns once in the console.
- `resolvedTheme()` returns the one scheme.
- `supportedThemes()` (`@bk2k/ui/theme.js`) returns the schemes. Hide the theme switch of the app when the list has one entry.
- Images and colours of the app need only that scheme.

`::part()` is for structural changes (`bk-dialog::part(body) { padding: 0 }`). Use tokens first.

To get the tokens before JS runs (no flash), link `@bk2k/ui/tokens.css` first in `<head>` with
`data-bk-tokens`: `<link rel="stylesheet" href="…/tokens.css" data-bk-tokens>`. A bundler that removes the
attribute (Vite) needs nothing more. The marker `--bk-tokens-loaded` in `tokens.css` stops the elements from
adding the tokens a second time.

### Backdrops

A band of a page can have a pattern or a gradient behind its content: `--bk-page-section-backdrop` (or
`--bk-page-hero-bg`) takes background layers. The app draws them. The library gives the colours, so they follow the
theme and the scope of the band:

| Token | Use |
|---|---|
| `--bk-backdrop-line` | the lines and dots of a pattern; follows `--bk-line-strength` and `--bk-contrast` |
| `--bk-backdrop-tint` | the colour of a gradient (the soft accent) |
| `--bk-backdrop-veil` | the page colour in front of an image of the app; `--bk-backdrop-veil-opacity` (default `0.82`) sets its strength |

`--bk-alpha-pattern` is the checkerboard behind a transparent colour or image (an opacity preview, a picture with
alpha). It is one background layer with its size. Put the colour in a layer above it:
`background: linear-gradient(var(--colour) 0 0), var(--bk-alpha-pattern)`.

Recipes (Page/Section, Backdrops shows each one):

```css
.on-dots   { --bk-page-section-backdrop: radial-gradient(circle, var(--bk-backdrop-line) 1px, transparent 1px) 0 0 / 1.5rem 1.5rem; }
.on-grid   { --bk-page-section-backdrop: linear-gradient(var(--bk-backdrop-line) 1px, transparent 1px) 0 0 / 1.5rem 1.5rem, linear-gradient(90deg, var(--bk-backdrop-line) 1px, transparent 1px) 0 0 / 1.5rem 1.5rem; }
.on-cross  { --bk-page-section-backdrop: conic-gradient(from 270deg at 1px 9px, var(--bk-backdrop-line) 25%, transparent 0) 4px 0 / 2rem 2rem, conic-gradient(from 270deg at 9px 1px, var(--bk-backdrop-line) 25%, transparent 0) 0 4px / 2rem 2rem; }
.on-fade   { --bk-page-section-backdrop: linear-gradient(var(--bk-backdrop-tint), transparent); }
.on-angle  { --bk-page-section-backdrop: linear-gradient(135deg, var(--bk-backdrop-tint), transparent 60%); }
.on-glow   { --bk-page-section-backdrop: radial-gradient(70% 60% at 50% 100%, var(--bk-backdrop-tint), transparent); }
.on-paper  { background: var(--bk-backdrop-veil), url("paper.webp") center / cover; }
```

The same dots behind all pages are one line on `:root`: the pattern over the colour of the page, in `--bk-app-bg` (Patterns/Live
Preview, Backdrop shows it). The header and the sidebar have it too; `--bk-app-header-bg: var(--bk-bg)` keeps the header plain.

```css
:root { --bk-app-bg: radial-gradient(circle, var(--bk-backdrop-line) 1px, transparent 1px) 0 0 / 1.5rem 1.5rem, var(--bk-bg); }
```

The background of the page is then no longer one colour. Put charts, and tables with pinned columns, on a `bk-card` or a `bk-surface`:
they use the colour below them.

Set an image with `background` on the band, not in the token. The browser resolves a relative `url()` in a custom property
where the component uses it, not where the app writes it: the image is then missing.

## Charts

These are content components. Put them in a `bk-surface` or a `bk-card`: `bk-chart-bar` (vertical/horizontal,
grouped/stacked/percent), `bk-chart-line` (+ `variant="area"`; reference lines are `bk-chart-mark` children), `bk-chart-sparkline`, `bk-chart-histogram`,
`bk-chart-stacked-bar` (one whole split into parts: a segmented progress bar. `max` leaves the rest empty, `rest-label` names it, and `show-total` shows the sum after the bar. A part with `pattern: "hatched"` is striped, a part with `tone` uses the colour of its meaning, and a part with `caption` has a second line in the legend), `bk-chart-bridge` (a bridge, in finance often called a waterfall: a start, steps up and down, `kind: "total"` subtotals, and `end-label` for the end; `min` starts the scale above zero), `bk-chart-bar-list` (ranked rows with a bar, share and value: "where does it go"; a row can have an `icon`, its own `color` and an `href`), `bk-chart-bullet` (one value against a reference in one row: a bar, a marker, an optional band `band-from`/`band-to` and the deviation "+38 %"; `better="higher|lower"` sets the tone, and `neutral="0.1"` gives no verdict inside ±10 %; rows with the same `max` are in line), `bk-chart-deviation` (one deviation as a small bar around a line in the middle, with its number, for a column of a table: `value` (0.27 is 27 % above), the same `max` on all rows, a larger value is cut; `better` and `neutral` as on `bk-chart-bullet`; no tab stop), `bk-chart-waterfall` (nested spans of a run on a time line: a tree grid with bars and durations, `select`), `bk-stat` (KPI tile: value, unit, delta with trend, `start` slot, `order`; `value-text`/`delta-text` show text that the app has formatted ("345.867"), as `aria-valuetext` does; the `label` and `value` slots take rich content instead of the attributes, for example a `bk-footnote` marker; a centred `bk-page-section` centres all its rows),
`bk-stat-group` (a wrapping row of stats in balanced rows: eight stats make two rows of four, never seven and one; `divided` by hairlines),
`bk-chart-legend`.

More charts: `bk-chart-levels` (the brightness of a picture with its colour channels, and the share that is too dark or too bright; `imageLevels(imageData)` counts the pixels; `compact` without labels; the colours are `--bk-chart-channel-red|green|blue`), `bk-chart-area` (stacked layers over time, `variant="percent"` for shares), `bk-chart-donut` (one whole of two to five parts as a ring: a legend with the shares beside it, the default slot in the centre, `show-total` for the sum there; `variant="thin"` is a progress ring with round ends, `variant="pie"` a full disc; `max`, `rest-label`, `tone` and `caption` as on `bk-chart-stacked-bar`), `bk-chart-funnel` (the stages of a process as centred bars that narrow: the value and the share of the first stage at the end of each row, the conversion from one stage to the next in the band between the bars), `bk-chart-scatter` (dots and bubbles: `x`, `y`, `size`, `group`), `bk-chart-heatmap` (cells coloured by a value on a five-step ramp), `bk-chart-calendar` (one value per day in week columns), `bk-chart-tracker` (a row of states over time: uptime, runs), and `bk-chart-mark` (children of line, area and bar charts: a target `value`, a band `from`/`to`, `axis="category"` for an event or a window; `short` draws a short text such as a number in a pill at an event, and `label` is the full name; `active` highlights the mark). In `bk-chart-line`, an event mark is a button. The chart fires `mark` with `{ kind, mark, id, value, label }` (`kind` is `enter`, `leave` or `select`). It fires when the pointer or the focus moves to the mark or leaves it, and on a click, Enter or Space. Use this event to link the marks with a table of the app.

```html
<bk-surface>
  <bk-chart-bar heading="Views per day" .data=${rows} .series=${[{ key: "views", label: "Views" }]} x="day"></bk-chart-bar>
</bk-surface>
```

- `compare` on `bk-chart-line` and `bk-chart-bar` uses the rows of the previous period (a dashed line, or a ghost
  bar beside each bar; `compare-label` names it). `selectable` on line, area and bar charts lets the user select a
  range (drag, two clicks, or Shift + arrow keys and Enter). The chart zooms. The cancelable `select` event has
  `{ from, to, fromIndex, toIndex }`; cancel it to use the range yourself. `reset()` or the "Reset zoom" button
  undoes the zoom.
- Every chart describes its data in one line for screen readers (start, end, trend, peak, marks, comparison; the
  description of the figure). `show-summary` shows it under the chart, and `summary` replaces it.
- Every chart has hover and keyboard tooltips (one tab stop, arrow keys), a visually hidden data table
  and a "Show as table" toggle. Numbers and dates use `Intl` in the page locale.
- Charts use the colour of the app. A chart draws a single series (and the current value of the sparkline) in
  `--bk-chart-single` (= `--bk-accent-solid`), so the accent of the palette applies.
- `series-labels="none"` on `bk-chart-line` and `bk-chart-bar` shows no series names beside the plot (the
  line ends, the last stacked column). The legend names the series, and the plot uses the space.
- `y-direction="down"` on `bk-chart-line` is for a rank: position 1 is at the top, and larger numbers are lower.
  Whole numbers have whole ticks. The axis starts at the best value or at `min` (`min="1"`). The summary and the
  tooltip read a smaller value as better ("2 better"). Marks and areas follow the axis.
- `toggleable` on `bk-chart-line`: the legend entries are toggle buttons (`aria-pressed`). The user shows and
  hides the series, and the value axis fits the visible ones. `hidden: true` in a series starts it hidden. The
  last visible series stays on. The chart fires `change` with `{ visible }` (the keys) and stores them with
  `persist-key`. The table lists every series. A `bk-chart-legend` entry with `pressed` is such a toggle button.
- `gaps="connect"` on `bk-chart-line` bridges a missing value: a straight dashed segment goes from one real point to
  the next real point of the series. The default `break` breaks the line. `gaps` in a series sets the mode of that
  series. Use it for series that the app measures at different times. The tooltip says "no value" between the points,
  and the table and the summary list only real values. The bridge is solid; `--bk-chart-line-gap-dash` gives it a dash pattern.
- `variant="minimal"` on `bk-chart-bar` shows the baseline and the categories only, with no grid or value axis.
  This is the quiet form for small charts in the own layout of an app (use it with `labels`).
- Clickable categories on `bk-chart-bar` (a week strip): `href="?day={x}"` makes each category a real link
  (`{x}` is the category, `{<field>}` is a field of the row). `href="{url}"` takes the address of each row as it is.
  The link resolver resolves each address. A plain click fires `navigate`. `clickable` makes each category a button
  that fires a cancelable `select` `{ category, index }`. `current` marks the chosen category: a bold label and a mark
  under it. The other bars use `--bk-chart-bar-rest`.
- `tooltip-fields="prints likes"` on `bk-chart-bar` and `bk-chart-line` (also `bk-chart-area`) lists more fields of the row in
  the tooltip, in the data table and in the screen-reader name of each mark, without drawing them. The property
  `tooltipFields` also takes `{ key, label, format }` objects: `label` names the field, and `format` are
  `Intl.NumberFormat` options (the default is the plain number format of the locale).
- `detail="<field>"` on `bk-chart-bar` shows a second label under each category (a date, for example).
  `detail-label` names its column in the data table.
- Bars and a line on `bk-chart-bar`: a series with `type: "line"` draws a line with dots over the bars (revenue as bars,
  the margin as a line). `axis: "end"` gives it a value axis at the end of the plot, and `format` gives a series its
  own `Intl.NumberFormat` options. A horizontal chart draws every series as bars.
- A null value on `bk-chart-bar` draws no bar, only a short outline at the baseline. A category without any value
  has no link or button, and its name says "no value".
- `bk-stat` shows numbers in full (242,118). `notation="compact"` shortens them from 10,000 (242.1K).
  `variant="chip"` shows the change on a soft tone pill. Thin `bk-chart-stacked-bar`s list the numbers in
  their legend.
- Colours: categorical `--bk-chart-1…8` (two or more series) in fixed order. They are validated for colour-vision
  deficiency and for contrast in both themes. Status colours stay reserved. Sequential `--bk-chart-seq-1…5` comes
  from the accent. Diverging is `--bk-chart-div-neg|mid|pos`. The palette sets the series colours (see "Palettes").
  Check your own list in Foundations/Chart colours.
- Never use two y-axes. For more than 8 series, group them into "Other" or use small multiples.

## Routers and localised links

Every element with `href` renders a real `<a>`. Two hooks in `@bk2k/ui/links.js` connect the links to the router
of an app:

- `setLinkResolver(resolve)` sets a function that changes each `href` before the element renders it. The `<a>`
  contains the result, so middle click, "open in a new tab" and crawlers receive the full address.
  `setLinkResolver(undefined)` removes the function. The module has no DOM. A server sets the resolver in the same
  way before it renders.
- A plain click on a link fires `navigate` on the element. A plain click is the primary button, no modifier key,
  no `target` other than `_self`, and no `download`. `detail.href` is the resolved address. The event bubbles, is
  composed and is cancelable. `preventDefault()` stops the browser, and the router handles the navigation.
  `navigate` also fires for an external link (another origin). The app filters the addresses that its router handles.

```ts
import { setLinkResolver, type NavigateDetail } from "@bk2k/ui/links.js";

// The app writes href="/models"; the <a> gets href="/de/models".
setLinkResolver((href) => (href.startsWith("/") && !href.startsWith("//") ? `/${locale}${href}` : href));

document.addEventListener("navigate", (e) => {
  const { href } = (e as CustomEvent<NavigateDetail>).detail;
  if (!href?.startsWith("/")) return; // an external address: let the browser follow it
  e.preventDefault();
  router.go(href);
});
```

Show a navigation that takes time with `busy` on `<bk-shell-app>`. Set it when the router starts to load the next page,
and remove it when the new content is in place. The shell shows a bar at the top only when the load takes longer
than `--bk-loading-delay`.

### Plain links

A plain `<a href>` has the look of a standalone `bk-link`, with the same tokens (`--bk-link-fg`, `--bk-link-underline`).
This applies in the page and in shadow roots with `base`. Each link style of the app wins over it.

| Use | For |
|---|---|
| `bk-link` | a link that the app writes: in a cell, in a fact, at the end of a row, in a sentence (`variant="inline"`), in a list of links (`variant="quiet"`). It fires `navigate` for the router, resolves its `href`, and shows the icon of a new tab |
| a plain `<a href>` | HTML that the app does not build from elements, for example a text from a CMS or a page of a server without a router |
| a plain `<a href>` in a component that asks for one | the crumbs of `bk-breadcrumbs`, the row link of `bk-table` (`data-row-link`), the links of `bk-shell-sites` and `bk-page-footer-column`. The component sets their look |

### The own links of the app

The resolver changes only the `href` that an element renders. An `<a>` that the app renders itself has the `href`
of the app. Render its `href` with `resolveHref()`. It returns the result of the resolver.

- Add `data-bk-link` to such a link and call `installLinkDelegation()` once. Then a plain click (or Enter) on the
  link fires `navigate` on the `<a>`, with the same rule as above. The delegation also finds links in open shadow
  roots. It returns a function that removes the delegation.
- `bk-breadcrumbs` fires `navigate` for its crumb links. `bk-table` fires it for its row links (`a[data-row-link]`).
  Neither needs `data-bk-link`. A click elsewhere in the row fires it too, because the table sends the click to the
  link. Both elements resolve the `href` of these links themselves, so write the raw path (`href="/models"`). They
  store it in `data-bk-href` and resolve it again when the resolver changes.

```ts
import { installLinkDelegation, resolveHref } from "@bk2k/ui/links.js";

installLinkDelegation();

html`<a data-bk-link href=${resolveHref("/models")}>Models</a>
  <bk-breadcrumbs><a href=${resolveHref("/")}>Home</a><a href=${resolveHref("/models")}>Models</a><span>Desk organiser</span></bk-breadcrumbs>
  <bk-table><table>…<td><a data-row-link href=${resolveHref(`/models/${id}`)}>Desk organiser</a></td>…</table></bk-table>`;
```

The rule of the library for `a[data-row-link]` is in a cascade layer. A global rule of an app without a layer
(`a { color }`) has priority over it. Exclude row links from the global link styles
(`a:where(:not([data-row-link]))`), or put the styles of the app in a layer.

Elements with a choice (`bk-tabs`, `bk-pagination`, `bk-steps-item`, `bk-tree`) fire their `select`
first. A cancelled `select` stops the link, and `navigate` does not fire. `bk-folder-browser` fires its own
`navigate` with `detail.path`, without `href`.

## Open modals

`@bk2k/ui/modal.js` tells an app whether a modal is open. Use it for work that must wait while the user is in a
dialog, for example a reload of the page after a deploy.

- `isModalOpen()` returns `true` while a modal is open. It knows `bk-dialog` (not `floating`), `bk-drawer`, the
  drawers of `bk-shell-app`, `confirmDialog()`, `chooseDialog()`, `promptDialog()`, `bk-command-palette` and
  `bk-lightbox`, also in a shadow root. It also sees a native modal `<dialog>` of the document. On the server it
  returns `false`.
- `onModalChange(listener)` calls `listener(true)` when the first modal opens and `listener(false)` when the last
  modal closes. A second modal on top of the first one does not call it. It returns the function that stops the
  listener. It also sees a native modal `<dialog>` of the document, but not one in a shadow root.
- The module fires no event. The `open` and `close` events of each dialog do not bubble, like the native `<dialog>`.

```ts
import { isModalOpen, onModalChange } from "@bk2k/ui/modal.js";

function reloadWhenFree() {
  if (!isModalOpen()) return location.reload();
  const stop = onModalChange((open) => {
    if (open) return;
    stop();
    location.reload();
  });
}
```

## Shortcuts

```ts
import { registerShortcuts, onShortcut } from "@bk2k/ui/shortcuts.js";
registerShortcuts([{ id: "search", keys: "Mod+K", label: "Search", group: "General" }]);
const off = onShortcut("search", () => palette.show());   // newest handler wins; return false to pass on
```

While a popup of the library is open (a list, a menu, a calendar, a colour panel, a popover), Escape closes it and runs no
shortcut. The next Escape runs the shortcut. A `keydown` listener of the app tests `e.defaultPrevented`.

`pressOnShortcut(id, button)` lets the keys press a button (Space takes the picture): it fires the `click` of the button, so the
action is in one place. It does nothing while the button is `disabled` or `loading`, and passes the key on while the button is
hidden, `inert` or behind a modal dialog. Show the keys with `<bk-tooltip content="Take a picture" shortcut="shoot">`.

A letter or a digit matches the key that types it: `Mod+Z` is the key with the label Z, also on a German keyboard. On a
layout without Latin letters, and for a digit that needs Shift, it matches the place of the key (`KeyboardEvent.code`).
`Mod` is ⌘ on Apple platforms and Ctrl elsewhere. `<bk-kbd keys="Mod+K">`, `<bk-kbd-shortcuts>` and
`bk-menu-item shortcut="Mod+E"` show the shortcuts for the platform and the locale.

A shortcut of `onShortcut` does not run while the focus is in an element that uses the keys itself (see below),
unless it is `global` or `fields`. A `keydown` listener of the app checks this with `isEditableEvent(e)`. Do not
test `e.target.tagName`: the target of a key in a `bk-input-text` is the host, not the `<input>`, and `bk-select`
is a listbox, not a `<select>`. `isEditableEvent` reads the element in focus through `composedPath()`:

- Every key: a text field, a select, contenteditable, and the roles combobox, listbox, option, searchbox, spinbutton
  and textbox.
- The arrow keys, Home, End, PageUp, PageDown and Enter: a slider, a focusable separator (the divider of `bk-split`), and
  the roles gridcell, menuitem, radio, tab and treeitem.
- Space: a gridcell, a menuitem and a treeitem. A slider and a separator do not use Space, so it goes to the app.
- Space on a radio (`bk-segmented`, `bk-radio`), a checkbox, a switch, a tab and a button, and Enter on a button and a
  link: only when the keyboard brought the focus there (Tab, an arrow key). The key then presses the control. After a
  click with the pointer, the key goes to the app until the focus moves.

A clip and the position of `bk-sequence` leave a plain Space to the app. Another key, for example `/`, runs the shortcut
on all elements where the user does not type.

```ts
import { isEditableEvent } from "@bk2k/ui/shortcuts.js";
document.addEventListener("keydown", (e) => {
  if (e.key !== " " || isEditableEvent(e)) return;
  e.preventDefault();   // the page does not scroll, and a clicked button does not take the key too
  togglePlay();
});
```

An overlay that closes on Esc (a dialog, drawer, popover, menu, the popup of a select, a tooltip) calls
`preventDefault()` on that `keydown` and lets it bubble. An Esc handler of the app checks `e.defaultPrevented`
and does nothing when it is true.

A field in which the user sets a shortcut is `bk-input-shortcut`. A `keydown` listener of the app gets the same key string
with `keysOfEvent(e)` (`""` while the user holds only modifiers). On Windows, AltGr is `Ctrl+Alt`: set
`{ windows: true }` when the page cannot know the system.

## Format

A value (a date, a time, a duration, a number, a size) shows in the locale of the page, formatted with `Intl`. The
elements are for HTML, the functions for texts that code writes. Storybook has both in the group *Format*.

### Elements

| Tag | For |
|---|---|
| `bk-number` | a number ("12,400"), a share with `percent` (0.46 is "46%"), money with `currency="EUR"` or a measure with `unit="kilometer"`; `digits` sets the number of decimals; `notation="compact"` shortens from 10,000 ("12.4K"), the tooltip and screen readers have the exact number |
| `bk-time` | an absolute date, a time or both in the zone of the browser: the server writes UTC, each reader sees the local time; `date-style` and `time-style` (`short`, `medium`, `long`, `full`; one alone shows only the date or only the time, `medium` has the seconds); `zoned` adds the name of the zone ("CET"); `time-zone` (IANA) sets another zone; the tooltip has the full date, time and zone |
| `bk-time-relative` | self-updating "3 minutes ago" (the tooltip has the full date, time and zone), or the time since a moment with `format="duration"`; `time-zone` (IANA) writes the absolute date in that zone |
| `bk-time-countdown` | time down to `to` (or up from `from`): `<time>` with `format="clock"` (04:12) or `text`; no live region for each second; polite announcements at 1 minute, 10 seconds and the end (`silent` turns them off); `end` event; `urgent` for the last minute; stops while the tab is hidden |

```html
<bk-time datetime="2026-12-16T12:48:08Z">16 Dec 2026, 12:48 UTC</bk-time>            <!-- 16 Dec 2026, 13:48 -->
<bk-time datetime="2026-12-16T12:48:08Z" date-style="medium"></bk-time>              <!-- 16 Dec 2026 -->
<bk-time datetime="2026-12-16T12:48:08Z" time-style="medium" zoned></bk-time>        <!-- 13:48:08 CET -->
<bk-time datetime="2026-12-16"></bk-time>                                            <!-- 16 Dec 2026, in every zone -->
<bk-number value="19.9" currency="EUR"></bk-number>                                  <!-- €19.90 -->
<bk-number value="0.463" percent digits="1"></bk-number>                             <!-- 46.3% -->
```

- Write `Z` or an offset (`+01:00`) in `datetime`. Without one, the browser reads the value as its own local time.
- A value without a time (`2026-12-16`) is a calendar day in `bk-time`. It is the same day in every zone.
- The content of `bk-time` and `bk-number` shows while the value is missing or invalid. Write the text of the server there.
- The language decides the name of the zone: "CET" in British English, "GMT+1" in American English, "MEZ" in German.
- The text of these elements is in their shadow root: `textContent` of a cell does not contain it. `bk-table` copies and
  exports the `datetime` or the `value` of a cell with only one of them.

### Functions

`@bk2k/ui/format.js` contains the functions. They keep their formatters. The `locale` option has the default
`<html lang>`.

| Function | Text |
|---|---|
| `formatDateTime(date, options)` | "16 Dec 2026, 13:48"; the options of `Intl.DateTimeFormat`; `timeZoneName` also works with `dateStyle` and `timeStyle` |
| `formatDateRange(start, end, options)` | "Dec 16 – 18, 2026": the parts that both dates share show once |
| `formatRelative(date, options)` | "3 minutes ago" |
| `formatDuration(ms, options)` | "2 hr, 15 min"; `style` `short`, `long`, `narrow` or `digital` |
| `formatTimecode(time, options)` | a moment of a video or a sound: "1:05.20" for seconds, "0:01:05:12" for frames (`rate`: units of `time` in one second; `style` `clock` or `frames`; `digits` of the clock) |
| `formatNumber(n, options)` | "12,400"; the options of `Intl.NumberFormat`: percent, currency, unit, digits |
| `formatCompactNumber(n, options)` | "12.4K" |
| `formatBytes(bytes, options)` | "1.5 MB" |
| `toDateTimeLocal(date, options)` | "2026-12-16T13:48", the value of an `<input type="datetime-local">` |
| `toDate(value)` | a `Date` from a `Date`, an ISO string or milliseconds; `undefined` for an invalid value |

## Page transitions

`transition(update, { from, to })` from `@bk2k/ui/transition.js` changes the page with a cross-fade of the content of a
`<bk-shell-app transitions>`. The regions of the shell stand still.

```ts
const change = transition(() => router.go("/photos/7"), { from: thumbnail, to: () => document.querySelector(".photo") });
await change;          // the DOM has changed: move the focus to the new page
await change.finished; // the animation has ended
```

- `from` is the element that moves. `to` returns the same thing on the new page. The helper calls it after `update`.
  Without `from`, the content only cross-fades. Without a result of `to`, `from` fades out in its place.
- The way back is the same call: `from` is the large picture, `to` returns the small one.
- `update` can be async. It resolves when the new page is rendered (`await element.updateComplete`).
- A new call ends the transition that runs. The helper gives each element its own `view-transition-name` back.
- Both elements are in the document: for a part in a shadow root, pass the host.
- With reduced motion, or without the View Transitions API, only `update` runs.
- The moving element uses `--bk-duration-slow` and `--bk-ease-emphasized`, the content `--bk-duration` and `--bk-ease`.

## Translations

The library translates every text that a component renders on its own (close and remove buttons,
announcements, validation messages, calendar and lightbox controls). Each element loads only the texts that it uses:

- English comes with the code of the element. It is the fallback, the first paint and the server render.
- Each other language of the library (German now) loads late, as one file. The first element that shows a text in that language starts the load. The
  elements show when the texts are there (after 1 s at most, then in English). A page in English loads no other language.
- To save this request, import the whole catalog (`import "@bk2k/ui/i18n/de.js"`), or bundle with
  the condition `bk-lang-<lang>` (`bk-lang-de`): each element then brings its texts in that language with its code.
- A bundle with the condition `bk-static` loads nothing late: import the catalog of each language of the app, English
  too (see "Upgrading to 0.6").
- `settled()` from `@bk2k/ui/testing.js` waits for texts that load.

An app control that renders a text of the library (`LocalizeController` from `@bk2k/ui/kit.js`) gets it only when an
element that uses the text is loaded. Import `@bk2k/ui/i18n/en.js` to have every English text.
The library has one German catalog, in the formal form ("Sie"). The tone of an app is the voice of the app, and the
app changes it (see "Change the tone or wording").

- The language is the closest `lang` attribute (also through shadow roots), else `<html lang>`.
  Set `<html lang="de">` and everything is German. When you change it at runtime, the components render again.
- Add a language or override single texts:

  ```ts
  import { registerTranslations } from "@bk2k/ui/i18n.js";
  registerTranslations("fr", { close: "Fermer", dismiss: "Ignorer", removeItem: "Retirer {item}" });
  registerTranslations("de", { notifications: "Mitteilungen" }); // override one text
  ```

  The keys (with English defaults) are the `Messages` type in `i18n.ts`. TypeScript completes them.
- A text that depends on a number is a plural message. It has one text for each `Intl.PluralRules`
  category of the language, and exact values first. A plain string still works:

  ```ts
  registerTranslations("pl", { comboboxResults: { one: "{count} wynik", few: "{count} wyniki", many: "{count} wyników", other: "{count} wyniku" } });
  registerTranslations("fr", { filesSelected: { "=0": "Aucun fichier choisi", one: "{count} fichier choisi", other: "{count} fichiers choisis" } });
  ```
- **Change the tone or wording.** `registerTranslations("de", …)` merges into the catalog that is there. Every key
  that you do not name keeps its text. Import `de.js`, then override the texts of your tone:

  ```ts
  import "@bk2k/ui/i18n/de.js";
  import { registerTranslations } from "@bk2k/ui/i18n.js";
  registerTranslations("de", {
    selectRequired: "Wähle einen Eintrag aus der Liste.",
    invalidValue: "Gib einen gültigen Wert ein.",
    offline: "Du bist offline. Die App speichert deine Änderungen, sobald die Verbindung wieder da ist.",
  });
  ```

  Legal texts and the voice of the app are work of the app. The library does not set them.
  These keys address the user in `de.js`. Copy the keys that you need and change them to your tone:

  | Key | Sie (`de.js`) | du |
  |---|---|---|
  | `offline` | `"Sie sind offline. Die App speichert Ihre Änderungen, sobald die Verbindung wieder da ist."` | `"Du bist offline. Die App speichert deine Änderungen, sobald die Verbindung wieder da ist."` |
  | `selectRequired` | `"Wählen Sie einen Eintrag aus der Liste."` | `"Wähle einen Eintrag aus der Liste."` |
  | `selectOption` | `"Wählen Sie eine dieser Optionen."` | `"Wähle eine dieser Optionen."` |
  | `invalidValue` | `"Geben Sie einen gültigen Wert ein."` | `"Gib einen gültigen Wert ein."` |
  | `checkRequired` | `"Wählen Sie diese Option, um fortzufahren."` | `"Wähle diese Option, um fortzufahren."` |
  | `emailInvalid` | `"Geben Sie eine E-Mail-Adresse ein, zum Beispiel name@example.com."` | `"Gib eine E-Mail-Adresse ein, zum Beispiel name@example.com."` |
  | `urlInvalid` | `"Geben Sie eine Webadresse ein, zum Beispiel https://example.com."` | `"Gib eine Webadresse ein, zum Beispiel https://example.com."` |
  | `patternInvalid` | `"Geben Sie den Wert im verlangten Format ein."` | `"Gib den Wert im verlangten Format ein."` |
  | `textTooShort` | `{ by: "min", one: "Geben Sie mindestens {min} Zeichen ein.", other: "Geben Sie mindestens {min} Zeichen ein." }` | `{ by: "min", one: "Gib mindestens {min} Zeichen ein.", other: "Gib mindestens {min} Zeichen ein." }` |
  | `textTooLong` | `{ by: "max", one: "Geben Sie höchstens {max} Zeichen ein.", other: "Geben Sie höchstens {max} Zeichen ein." }` | `{ by: "max", one: "Gib höchstens {max} Zeichen ein.", other: "Gib höchstens {max} Zeichen ein." }` |
  | `valueUnderflow` | `"Geben Sie {min} oder mehr ein."` | `"Gib {min} oder mehr ein."` |
  | `valueOverflow` | `"Geben Sie {max} oder weniger ein."` | `"Gib {max} oder weniger ein."` |
  | `stepInvalid` | `"Geben Sie einen gültigen Wert ein, zum Beispiel {low} oder {high}."` | `"Gib einen gültigen Wert ein, zum Beispiel {low} oder {high}."` |
  | `checkAtLeastOne` | `"Wählen Sie mindestens eine Option."` | `"Wähle mindestens eine Option."` |
  | `checkAtLeast` | `{ by: "min", one: "Wählen Sie mindestens {min} Option.", other: "Wählen Sie mindestens {min} Optionen." }` | `{ by: "min", one: "Wähle mindestens {min} Option.", other: "Wähle mindestens {min} Optionen." }` |
  | `checkAtMost` | `{ by: "max", one: "Wählen Sie höchstens {max} Option.", other: "Wählen Sie höchstens {max} Optionen." }` | `{ by: "max", one: "Wähle höchstens {max} Option.", other: "Wähle höchstens {max} Optionen." }` |
  | `editorFocusHint` | `"Setzen Sie den Punkt auf den Teil des Bildes, den jeder Ausschnitt behält."` | `"Setze den Punkt auf den Teil des Bildes, den jeder Ausschnitt behält."` |
  | `dateUnderflow` | `"Wählen Sie den {date} oder später."` | `"Wähle den {date} oder später."` |
  | `dateOverflow` | `"Wählen Sie den {date} oder früher."` | `"Wähle den {date} oder früher."` |
  | `dateInvalid` | `"Geben Sie ein gültiges Datum ein."` | `"Gib ein gültiges Datum ein."` |
  | `rangeStartChosen` | `"Startdatum {date}. Wählen Sie jetzt das Enddatum."` | `"Startdatum {date}. Wähle jetzt das Enddatum."` |
  | `dateRangeInvalid` | `"Geben Sie ein Start- und ein Enddatum ein."` | `"Gib ein Start- und ein Enddatum ein."` |
  | `dateRangeRelativeInvalid` | `"Geben Sie zwei Daten oder einen relativen Zeitraum wie now-15m bis now ein."` | `"Gib zwei Daten oder einen relativen Zeitraum wie now-15m bis now ein."` |
  | `timeInvalid` | `"Geben Sie eine vollständige Uhrzeit ein."` | `"Gib eine vollständige Uhrzeit ein."` |
  | `timeUnderflow` | `"Wählen Sie {time} oder später."` | `"Wähle {time} oder später."` |
  | `timeOverflow` | `"Wählen Sie {time} oder früher."` | `"Wähle {time} oder früher."` |
  | `timeStep` | `"Wählen Sie eine gültige Uhrzeit, zum Beispiel {time}."` | `"Wähle eine gültige Uhrzeit, zum Beispiel {time}."` |
  | `colorRequired` | `"Wählen Sie eine Farbe."` | `"Wähle eine Farbe."` |
  | `colorInvalid` | `"Geben Sie eine gültige Farbe ein."` | `"Gib eine gültige Farbe ein."` |
  | `zoomInvalid` | `"Geben Sie eine gültige Zoomstufe in Prozent ein."` | `"Gib eine gültige Zoomstufe in Prozent ein."` |
  | `alertAttention` | `"Erfordert Ihre Aufmerksamkeit"` | `"Erfordert deine Aufmerksamkeit"` |
  | `maskIncomplete` | `"Geben Sie den vollständigen Wert ein."` | `"Gib den vollständigen Wert ein."` |
  | `valueRequired` | `"Geben Sie einen Wert ein."` | `"Gib einen Wert ein."` |
  | `chartSelectionRange` | `"Bereich {from} bis {to}. Drücken Sie Enter zum Übernehmen oder Escape zum Abbrechen."` | `"Bereich {from} bis {to}. Drücke Enter zum Übernehmen oder Escape zum Abbrechen."` |
  | `chartLegendLast` | `"Blenden Sie eine andere Reihe ein, bevor Sie diese ausblenden."` | `"Blende eine andere Reihe ein, bevor du diese ausblendest."` |
  | `taskWaiting` | `"wartet auf Sie"` | `"wartet auf dich"` |
  | `fileRequired` | `"Wählen Sie eine Datei aus."` | `"Wähle eine Datei aus."` |
  | `filesLeftOut` | `{ one: "{count} Datei lässt sich nicht hinzufügen. Entfernen Sie eine Datei, um Platz zu schaffen.", other: "{count} Dateien lassen sich nicht hinzufügen. Entfernen Sie Dateien, um Platz zu schaffen." }` | `{ one: "{count} Datei lässt sich nicht hinzufügen. Entferne eine Datei, um Platz zu schaffen.", other: "{count} Dateien lassen sich nicht hinzufügen. Entferne Dateien, um Platz zu schaffen." }` |
  | `sortableInstructions` | `"Drücken Sie die Leertaste oder die Eingabetaste, um das Element aufzunehmen. Verschieben Sie es mit den Pfeiltasten. Drücken Sie die Leertaste oder die Eingabetaste zum Ablegen oder Escape zum Abbrechen."` | `"Drücke die Leertaste oder die Eingabetaste, um das Element aufzunehmen. Verschiebe es mit den Pfeiltasten. Drücke die Leertaste oder die Eingabetaste zum Ablegen oder Escape zum Abbrechen."` |
  | `messageFromUser` | `"Sie"` | `"Du"` |
  | `pinnedPrompt` | `"Ihre Nachricht"` | `"Deine Nachricht"` |
  | `toolWaiting` | `"Wartet auf Sie"` | `"Wartet auf dich"` |
  | `approvalApproved` | `"Sie haben erlaubt"` | `"Du hast erlaubt"` |
  | `approvalDenied` | `"Sie haben abgelehnt"` | `"Du hast abgelehnt"` |
  | `richTextLinkInvalid` | `"Geben Sie eine Webadresse, eine E-Mail-Adresse oder einen Pfad ein."` | `"Gib eine Webadresse, eine E-Mail-Adresse oder einen Pfad ein."` |
  | `richTextRequired` | `"Geben Sie einen Text ein."` | `"Gib einen Text ein."` |
  | `richTextTooLong` | `{ by: "max", one: "Geben Sie höchstens {max} Zeichen ein.", other: "Geben Sie höchstens {max} Zeichen ein." }` | `{ by: "max", one: "Gib höchstens {max} Zeichen ein.", other: "Gib höchstens {max} Zeichen ein." }` |
  | `modelViewerHelp` | `"Ziehen Sie das Modell, oder drehen und kippen Sie es mit den Pfeiltasten. Scrollen Sie oder drücken Sie Plus und Minus zum Zoomen. Pos1 setzt die Ansicht zurück."` | `"Zieh das Modell, oder dreh und kipp es mit den Pfeiltasten. Scroll oder drück Plus und Minus zum Zoomen. Pos1 setzt die Ansicht zurück."` |

- Per-instance attributes have priority over the catalog: `close-label`, `remove-label`, `label`, ….
- Numbers and dates use `Intl` in the same locale. `bk-input-date` also has a `locale` attribute.
- You translate the texts that you pass in (labels, headings, slot content).

## Testing an app

`@bk2k/ui/testing.js` operates the components in a browser test (Vitest browser mode, Playwright
component tests, any real DOM) as a user does, so `input` and `change` fire as in the app:

```ts
import { chooseOption, fill, fillDate, settled, toggle, updated } from "@bk2k/ui/testing.js";

await settled(form);                                  // every element defined and rendered
await chooseOption(form.querySelector("bk-select")!, "de");     // by value first, then by label; bk-combobox too
await fillDate(form.querySelector("bk-input-date")!, "2026-11-01");
await fill(form.querySelector("bk-input-text")!, "Alex Rivera");
await toggle(form.querySelector("bk-checkbox")!);     // bk-switch too
await updated(element);                               // one element finished its update
```

`chooseOption()` finds the row of an option by its value (`data-value` on each `[role=option]` row), then by its
label. Options from `.options` and light-DOM `<option>` elements work the same.

To check a `bk-checkbox` or a `bk-switch`, use `toggle()` or click the host. Do not call `check()` of
Playwright on the inner input. The input receives no pointer events, so `check()` waits until the test times out.

Start the browser of your tests and screenshots with visible scroll bars:
`ignoreDefaultArgs: ["--hide-scrollbars"]`. BUILDING.md, "Screenshots and browser tests", shows the setting for each tool.

## Icons

The core set has about 270 Material Symbols Rounded icons. Each icon is a module of its own that registers it. An
icon that your markup names loads when the page first shows it. To draw it in the first paint and on the server,
import it (`import "@bk2k/ui/icons/home.js"`), or import all icons (`import "@bk2k/ui/icons/core.js"`). An element
imports the icons that it draws itself. The names
are the Material Symbols names in kebab-case (`open_in_new` → `open-in-new`), apart from a few short
names: `copy` (content_copy), `external` (open_in_new), `chevron-down`/`-up` (keyboard_arrow_down/up),
`arrow-up`/`-down` (arrow_upward/downward), `calendar` (calendar_today), `filter` (filter_list),
`printer` (print), `sparkle` (wand_stars), `grid` (grid_view), `actual-size` (crop_free), `eyedropper` (colorize), `sidebar-collapse`/`-expand` (left_panel_close/open).
The story *Display/Icon › Core set* shows every icon. An icon that more than one app needs belongs in the
core set. Add it in `scripts/icons.mjs`, then run `make icons`. This also writes the icon imports of the elements.

A tool that draws the icons without the library (a native UI, a build step) reads `@bk2k/ui/icons.json`. The file maps
each name of the core set to its SVG string. It also gives the source, the version of Material Symbols and the licence
(Apache-2.0). Each SVG has only a `viewBox` (`0 -960 960 960`) and `<path d>` elements: no size, no colour, no style.
The tool sets the fill itself.

More icons:

```ts
import { registerIcons } from "@bk2k/ui/icons.js";
import rocket from "@material-symbols/svg-400/rounded/rocket_launch.svg?raw";
registerIcons({ rocket });
```

## Rules of thumb

- An icon-only control always needs a `label`.
- One `variant="solid" tone="accent"` per view region.
- An icon button among labelled buttons uses their variant (usually `outline`); `ghost` is for rows of icons only.
- Use `toast()` for the results of actions, `bk-dialog` for decisions and `bk-empty-state` for empty lists.
- Do not wrap library components in app components only to restyle them. Set tokens.
