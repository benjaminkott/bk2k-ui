# @bk2k/ui: usage guide

Generic, composable Lit web components with a token-based theme. This file ships with the package
(`node_modules/@bk2k/ui/USAGE.md`); the full API of every element (attributes, slots, events,
CSS parts, CSS tokens) is in `node_modules/@bk2k/ui/custom-elements.json` and in Storybook.

## Upgrading to 0.4: new element names

0.4 renames elements so that the family comes first (`bk-input-text`, `bk-input-number`,
`bk-chart-line`, `bk-tabs-item`). The old names are gone. `bk-icon-button` is gone too: a
`<bk-button>` with `icon` + `label` and no text is the icon button. The second line of `<bk-checkbox>` and
`<bk-switch>` is `description` now (as on `<bk-radio>`); `hint` stays the help text of a field or a group.

The second line of an option is `description` too. The script does not change this, as it can not
find keys in app data. Rename them by hand:

- option data of `bk-listbox`, `bk-select`, `bk-combobox` and `bk-composer` completions: `{ label, hint }` → `{ label, description }`;
- items of `bk-command-menu` and `bk-command-palette` (`CommandItem`, also the saved recent items): `{ label, hint }` → `{ label, description }`; the part of the second text: `::part(hint)` → `::part(description)`;
- `<option data-hint="…">` → `<option data-description="…">`;
- the part of the second line: `::part(hint)` → `::part(description)` (`part="hint"` stays the help text under a field);
- the token `--bk-listbox-option-hint-color` → `--bk-listbox-option-description-color`.

Run the migration script of the release on your sources. It replaces tags, class names, exported
types, component tokens and import paths:

```sh
node node_modules/@bk2k/ui/scripts/rename-elements.mjs src
```

`--dry-run` lists the files it would change. The full table is in `RENAMES` in the script.

## Install

```bash
npm install github:benjaminkott/bk2k-ui#v0.3.0   # a release: a tag that carries the build
```

npm refuses git packages by default (`allow-git` is `none` from npm 12 on). Allow them for the
dependencies of the app itself in the `.npmrc` of the app:

```ini
allow-git=root
```

The lockfile resolves the tag over SSH (`git+ssh://git@github.com/benjaminkott/bk2k-ui.git#<commit>`):
the machine that installs needs read access to the repository.

`lit` is a peer dependency. `package.json` of the app always holds a release tag. A release is made
in bk2k-ui with `make release` (see AGENTS.md there).

To change the library and the app together, link the working copy for the time of the work:
`npm link ../bk2k-ui` (build it first: `make build` in bk2k-ui, so `dist/` exists). A link is a
symlink, so tell Vite to use the app's single Lit copy:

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
import { toast } from "@bk2k/ui/bk-toast-group.js";
import { chooseDialog, confirmDialog } from "@bk2k/ui/confirm.js";
import { registerIcons } from "@bk2k/ui/icons.js";
import { registerTranslations } from "@bk2k/ui/i18n.js";
import { openLightbox } from "@bk2k/ui/bk-lightbox.js";
```

Importing any component also puts the design tokens into the page. Nothing else to set up.

An app's own Lit components start their styles with `base` from `@bk2k/ui/base.js`
(`static styles = [base, css\`…\`]`). It gives their shadow roots the same box sizing, font,
`hidden`, thin scroll bars and focus ring on native links and buttons as the library's components.
Do not style scroll bars with `::-webkit-scrollbar`.

## Pages without a bundler

A page that a server renders can use the elements without a build step. The package holds a second
build for that in `dist/standalone/`: every element is one file that holds all it needs, `lit` too
(the files in `dist/` import `lit` by its name, which only a bundler resolves).

Serve the folder (`node_modules/@bk2k/ui/dist/standalone`) and add the loader to the page:

```html
<link rel="stylesheet" href="/assets/bk/tokens.css" data-bk-tokens>
<style>:not(:defined) { visibility: hidden; }</style>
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

- `auto.js` loads the file of each `bk-*` element that stands in the page, and of those that come
  later. A page can also load single files itself (`bk-button.js`). `all.js` is the whole library
  with its functions: `import { toast } from "/assets/bk/all.js"`.
- The link to `tokens.css` and the `:not(:defined)` rule keep the page from showing unstyled
  content while the files load. Without the link the elements put the tokens into the page.
- The elements need JavaScript: a form of `bk-input-text` and `bk-button` does not send without it.
- The page above loads 23 files, about 260 kB before the server compresses them.
- An app with a bundler does not use this build: it imports from `@bk2k/ui`.

## Elements

| Tag | For |
|---|---|
| `bk-app-state` | root of an app: holds the central state store (UI state of the components below and app data), persisted through one adapter (localStorage by default); see [State](#state) |
| `bk-shell-app` | app frame: slots `header`/`header-end`/`nav`/`sidebar`/`sidebar-header`/`sidebar-footer`/`aside`/`statusbar`/`banner` (a `bk-alert banner`)/`footer`; one flat surface with a line between regions, no frame around the page (with a top nav and no sidebar also the frame of a public site), styled by the global `--bk-app-*` tokens; no header content = no header; any `data-sidebar-toggle` element is the toggle; header items with `data-header-priority="N"` give way (lowest first) while the header does not fit; page by default, a page of sections when the main content is only `bk-page-section`s and `bk-page-hero`s (no page padding, the sections take it; `sections` reflected), a workspace (fills the viewport) when the main content is a `bk-pane`/`bk-split`/`bk-columns`, collapsible rail (`sidebar-collapsed`, `persist-key`), mobile drawer, `aside-open` (+ `data-aside-toggle`), `aside-resizable` (drag, arrow keys, or a click for a menu of Wider/Narrower/Reset on its inner edge, between `--bk-app-aside-min`/`-max`; `aside-width`, persisted, fires `resize`); `nav-placement="bottom"` shows the `nav` items as a bar at the bottom of a phone (icon over label, 3–5 items; the drawer keeps the rest) |
| `bk-shell-centered` | frame of a page with one thing to do (sign in, onboarding, error page): `header`, centred content, `footer`, optional `media` beside it from 900px up; styled by the global `--bk-app-*` tokens |
| `bk-nav` + `bk-nav-item` + `bk-nav-group` + `bk-nav-divider` | app navigation (an item with `href` is a link, without one a button for an action); vertical (sidebar, rail with tooltips/flyouts) or `orientation="horizontal"` (tab row, groups as dropdowns); `current`, `count`, `icon`; an item's `description` is a second line, its `actions` slot shows on hover/focus; groups nest (a sub-tree, one rail button with the whole tree in its flyout) and take `href`/`current` (the name links, a separate chevron opens), `count`, an `end` slot (what a closed group summarises) and `actions`; `bk-nav-divider` is a decorative hairline between zones |
| `bk-text` | text in a type register: `variant` (body, small, caption, lead, eyebrow, h3 … display), `muted`, `tone`, `mono`, `tabular`, `truncate` (`ellipsis="start"` keeps the end of a path), `lines`; with `level` a heading; an icon, spinner or status dot in `start` leads the text |
| `bk-icon-tile` | icon on a small filled square (page header, card header, stat, row): `icon`, `tone`, `variant` soft/solid, `size` |
| `bk-facts` + `bk-facts-item` | list of label and value pairs in columns (`min`), `wide` for a full row |
| `bk-page-section` | a band of a page, edge to edge with background and line, content in a shared width (`narrow`/`default`/`wide`/`full`); a head over the content with `heading` + `level`, `description` (lead), the `eyebrow` slot and `actions` at the end of the row; `sticky` keeps a band (tabs, toolbar) below the header; the app shell footer is sections |
| `bk-page-hero` | the opening band of a page: slots `eyebrow`, `heading` (or `heading` + `level`, default 1), lead text, `actions`, `media`; `align="center\|start"`; glow via `--bk-page-hero-bg` |
| `bk-page-cta` | narrow centred call-to-action box: `heading`, text, `actions` slot; surface from the raised layer (`--bk-page-cta-bg`) |
| `bk-brand` | app name with its mark (`start` slot), a link with `href`; in the rail of a collapsed `bk-shell-app` only the mark shows |
| `bk-panel` | pane frame for workspaces: heading, actions, toolbar, body that scrolls on its own, footer, collapsible strip; in a `bk-split` a collapsible panel gives way by itself (collapses) while the `data-min` of the open panes do not fit, and comes back when they fit |
| `bk-columns` | page of independently scrolling columns (`start` / default / `end` slots), stacks on narrow screens |
| `bk-pane` | fills its container: `header`/`footer` regions stay in view, the content scrolls or fills the rest (`bk-split`, `bk-tabs`, another pane); in a workspace `bk-shell-app` the page |
| `bk-split` | resizable panes (`sizes`, `data-min`, `data-max`, `data-collapsible` (`="toggle"`: opens only through `toggle()`, no divider while closed), `data-keep-size` (keeps its px while the split resizes), `persist-key`), keyboard-resizable dividers (a click opens a menu of 25/50/75 %, collapse, reset: no drag needed); `orientation="auto"`; `float-below`: an end pane floats and closes on Escape or a press beside it; `toggle(pane)`, `release(pane)` |
| `bk-sortable` | reorders its children by pointer drag or keyboard (Space, arrows, Space; announced); handles (`data-sortable-handle`; a click on one opens a menu of moves: no drag needed), `orientation` vertical/horizontal/grid, `group` to move between lists, `data-sortable-disabled` items stay; cancelable `reorder` `{ item, from, to, fromList, toList }`, the app re-renders (or `move` for static markup) |
| `bk-tiles` | tiles of equal rank side by side (documents, panels): as many columns as fit at `min`, `cols`/`rows`, `areas` template ("a b, a c"), resizable columns (`sizes`, `default-sizes`, `persist-key`), `data-zoomed` tile fills it, move a tile by its `data-tiles-handle` (drag, keyboard, or a click for a menu of moves and Wider/Narrower; cancelable `reorder` `{ item, from, to }`), `leave(tiles)` fades out, `stack-below` |
| `bk-stack` | vertical layout, spaced by the global `--bk-space-flow` (no per-element gap) |
| `bk-lines` | lines that belong together (a caption over its content), spaced by `--bk-space-lines` |
| `bk-cluster` | wrapping row from the start, spaced by `--bk-space-cluster`: button groups, chip lists |
| `bk-bar` | row with a start and an `end` slot: section headers, toolbars, split action rows; `data-bar-priority` items give way before it wraps |
| `bk-grid` | responsive grid (`min="240px"` auto-fit or `cols="3"`) |
| `bk-page-header` | page title with `eyebrow`, `description`, slots `breadcrumbs`/`badges`/`meta`/`actions` |
| `bk-breadcrumbs` | `<a>` children → breadcrumb nav, last item is the current page; `<button>` children for a trail inside the page (a folder browser) |
| `bk-folder-browser` | walks a folder tree: trail of buttons, `places` to jump to, the `folders` of `path` as a menu list; the app owns the tree (cancelable `navigate` `{ path }`, then set `path` and `folders`); `/` and `C:\` paths (`pathSteps()`); `empty` slot |
| `bk-tabs` + `bk-tabs-item` + `bk-tabs-panel` | tabs paired by `value`; tabs that do not fit move into a "More" menu; `removable` on an item shows a close button and fires `remove` (Delete too); `variant="pills"`, `orientation="vertical"`; tabs with `href` become a link nav |
| `bk-button` | button or link (`href`); `variant` (solid/soft/outline/ghost/quiet) × `tone` (neutral/accent/info/success/warning/danger); `type="submit"` works in forms; `disabled-reason` turns it off, keeps it focusable and says why (tooltip); icon-only: `icon` + `label` and no text makes a square button (`label` is the name and tooltip); a `<bk-avatar>` alone in the slot makes the round trigger of an account menu, named by the avatar; an icon-only button takes `count` (badge, `99+`) or `dot` (new activity) |
| `bk-button-group` | joins `bk-button`s and `bk-menu` triggers into one shape (no gap, shared borders), `orientation="vertical"`; a split button is a button + a menu with an icon trigger; `selection="single\|multiple"` makes a toggle group (`aria-pressed`, arrow keys, `name`, `value`/`values`) |
| `bk-icon` | registry icon (`name`), 1em, `currentColor`; `tone` (text colour of a meaning) or `muted`; the core set (Material Symbols) plus the brand marks `windows` and `linux` |
| `bk-input-text` | text field with `label`/`hint`/`error`; `type` takes the text types only (`text`, `email`, `password`, `search`, `url`, `tel`): other types render as text with a warning, use the component for the value (`bk-input-number`, `bk-input-date`, `bk-input-time`, `bk-input-color`, `bk-input-slider`, `bk-input-file`, `bk-checkbox`, `bk-radio-group`); `multiline` for textarea (`autogrow`, `max-rows`); `mono` for codes and keys; `clearable`; reveal toggle for passwords; `prefix`/`suffix` text; `counter` with `maxlength`; slots `start`/`end` |
| `bk-select` | styled select; `<option>`/`<optgroup>` children or `.options`; `placeholder`; `multiple` (`values`, the box lists the chosen labels); `clearable` (with `multiple`: empties all values), `prefix`/`suffix`, slots `start`/`end`; `collapse` (`sm`/`md`/`lg`) folds the box to its icon in a narrow size container, like `bk-button collapse`; `select-all` with `multiple` (a tri-state row on top); long lists render only the rows in view (above 100); cancelable `loadmore` at the end of the list, `loading` (skeleton row) |
| `bk-combobox` | searchable select (APG combobox): typing filters `<option>` children or `.options` (`Intl.Collator` in the locale: case and accents ignored by the rules of the language, matches marked; `matchRanges(label, query, locale)`); `multiple` (tags, `max`), `allow-custom` (free text; with `multiple` a tag input), `clearable` (value, text and tags), `prefix`/`suffix` (the prefix before the tags), slots `start`/`end`, async `.search(query, signal)` with `loading`; long lists render only the rows in view, cancelable `loadmore` at the end (`loading` with options: a skeleton row); a pasted list gives one tag for each part; `data-avatar` on an option shows the picture of a person (empty: initials) |
| `bk-input-number` | number field with − / + buttons (APG spinbutton); `min`/`max`/`step`; typing in the locale's format; value is a plain number string; units and currency with `prefix`/`suffix` (`€`, `mm`); `clearable` |
| `bk-input-slider` | range slider (APG slider); `min`/`max`/`step`, `show-value` (Intl, `formatOptions`); `editable` adds a synced number field for exact entry (`input-position="start\|end"`, width `--bk-input-slider-input-width`); slots `start`/`end`; `input` while dragging, `change` on release; `marks` (`true` = every `step`, or `[{ value, label }]`) puts ticks on the track and labels under it |
| `bk-input-slider-range` | two thumbs for a range (APG multi-thumb slider): `start-value`/`end-value`, `min`/`max`/`step`, `min-gap` (thumbs never cross), `show-value` ("20–80" with Intl), `editable` (a number field before and after the track); submits `name=start&name=end`; styled by the `--bk-input-slider-*` tokens; `marks` as on `bk-input-slider` |
| `bk-input-rating` | star rating (radio group): `value`, `max` (5), `step="0.5"` for half stars, `readonly` display, hover preview, arrow keys; `icon` from the registry (`star`); form-associated, `input`/`change` |
| `bk-input-code` | one-time code, one box per character: `length` (6), `inputmode` (`numeric`), paste spreads over the boxes, Backspace goes back, `autocomplete="one-time-code"`; `change` fires when complete; invalid while incomplete |
| `bk-input-date` | date field with styled calendar; value is ISO `yyyy-mm-dd`; `min`/`max`; typing in the locale's format works; `clearable`, `prefix`/`suffix`; `first-day` and `week-numbers` pass through to the calendar; for date and time put a `bk-input-time` beside it in a `bk-fieldset` (`toDateTimeLocal()` writes a `datetime-local` value) |
| `bk-input-date-range` | start and end date in one field (`start-value`/`end-value`, ISO); shows the range with `Intl` `formatRange`, typeable; popup with a two-month range calendar (`months`), `presets` slot (buttons with `data-start`/`data-end`); submits `name=start&name=end`; `clearable`, `prefix`/`suffix` |
| `bk-input-time` | time of day like `<input type="time">`, styled: one spinbutton per segment (hours, minutes, seconds with `step` < 60, AM/PM in 12-hour locales or `hour-cycle`); value `HH:MM[:SS]` (24 h); `min`/`max`/`step`; for date and time put it next to a `bk-input-date` in a `bk-cluster`; `clearable`, `prefix`/`suffix` (e.g. a time zone) |
| `bk-listbox` | inline (multi-)select list, form-associated; `<option>` children with `data-icon`/`data-description` (also the content of `bk-select`); `select-all` with `multiple` (a tri-state row on top); above 100 options only the rows in view render (fixed row height, `aria-posinset`/`aria-setsize`); cancelable `loadmore` (`{ count }`) at the end of the list, `loading` shows a skeleton row and sets `aria-busy` |
| `bk-input-file` | drop zone + browse button for files, form-associated (files in `FormData` under `name`); `accept`, `multiple`, `required`; `folders` takes folders too (dropped or chosen, every file with its path: `pathOf(file)`, the file name in `FormData`); list of chosen files with remove buttons; `max-size` (bytes) flags larger files; `setFileState(file, { state: "uploading"\|"done"\|"failed", progress, error })` shows upload progress in the `bk-attachment` look, a failed file has a retry button (fires `retry`, `detail.file`) |
| `bk-calendar` | inline month/year grid, ISO `value`, `min`/`max`, `isDateDisabled`; `range` (`start-value`/`end-value`, hover preview), `months="2"` side by side, `presets` slot (also the content of `bk-input-date` and `bk-input-date-range`); `week-numbers` (ISO week column), `first-day` (0 Sunday … 6 Saturday), `selection="multiple"` with `values` (toggle days; `select` carries `detail.values`) |
| `bk-input-color` | colour field with a styled picker popup (the native colour input can not be styled); `value` is a CSS colour in `format="hex\|rgb\|oklch"`, `alpha` adds opacity, `swatches` (array) a row of colours; typing takes any CSS colour; eyedropper where the browser has one; `clearable` (sets "", no colour) |
| `bk-swatch-group` | a choice of one colour from a few the app gives: a row of swatches (APG radio group), form-associated; `<option value="#e03131">Red</option>` children or `.colors`; `clearable` adds a swatch for no colour (`none-label`); `shape`, `size` |
| `bk-color-panel` | inline colour picker: saturation/brightness area (2D slider), hue and opacity sliders, value field, swatches (also the content of `bk-input-color`) |
| `bk-segmented` + `bk-segmented-item` | segmented control (one of a few options), form-associated; segments with `href` become link nav, `count` badges; `collapse` on a segment folds it to its icon or dot and count in a narrow size container |
| `bk-input-inline` | text that turns into a field; `save` event with `{ value, done(error?) }` for async saves |
| `bk-radio-group` + `bk-radio` | radio buttons (one of a few visible options), form-associated; `description` line, `start`/`end` slots, `orientation="horizontal"`, `variant="card"` for choice cards, `readonly` for a given answer |
| `bk-checkbox`, `bk-switch` | boolean fields; label as text content or `label`; `size="sm\|md\|lg"`; `label-position="start"` puts the label first and the control at the end; `state-labels` on a switch writes On/Off in the track |
| `bk-checkbox-group` | several `bk-checkbox` as one field: one `name`, a value per checked box; `label`/`hint`/`error`, `required` (at least one), `min`/`max`, `orientation="horizontal"`; `variant="card"` shows every box as a choice card (`start`/`end` slots, the hint as description); `readonly`; `select-all` (a tri-state box above the others) |
| `bk-fieldset` | group of fields with `legend` (or slot), `hint`, group `error`, `required` marker; `disabled` disables every control inside like a native fieldset; no surface (put it in a `bk-card` for a box) |
| `bk-error-summary` | error summary of a form (GOV.UK pattern): after a failed submit lists the invalid fields as links that focus them, takes focus, updates while the user corrects; `for` = form id, else the closest form; `report()` for server-side errors |
| `bk-chip` | status/tag; `tone` × `variant` (soft/solid/outline); `removable` fires `remove` |
| `bk-chip-group` | chips as one Tab stop (arrow keys); Backspace/Delete fires a removable chip's `remove` and moves the focus on; `selection="multiple"` (toggle buttons, `aria-pressed`) or `"single"` (listbox) for filter chips, then form-associated (`name`, `value`/`values`, `required`); a chip's value is its `value` attribute, else its text |
| `bk-attachment` | an attached file before it is sent: image thumbnail (fires `select`) or icon and name, `state` uploading/failed, `progress` (0..1) shows an upload bar and percent, `retryable` adds a retry button (fires `retry`), remove button fires `remove`; in `bk-composer`'s `header` slot |
| `bk-card` | surface with `media`/`header`/default/`footer` slots; `href` makes it a link that covers the card (header `actions`, `footer`, overlays and `data-card-control` children stay clickable; `label` names the link); `media-start`/`media-end` and `media-bottom-start`/`media-bottom-end` overlays (`reveal` for all, `data-reveal` per item), `media-ratio`, `tone`, `edge`, `selected` |
| `bk-item` + `bk-item-group` | content row: `start` visual (or `icon`), title, `description`, `end` meta/actions; `href` makes the row a link; the group adds list semantics, `density`, `divided` and a visible `heading` (+ `level`); `selection="single\|multiple"` makes it a grid of rows to select (APG grid: one Tab stop, ↑/↓, Space/Enter, → into the `end` controls), cancelable `select` with `{ values }` (the items' `value`) |
| `bk-table` | wraps a native `<table>`: `variant` line/striped/grid, `density`, `sticky-header`, `hover-rows`, `data-type="number"` cells, `data-selected` rows; `sortable` + `th[data-sort]` give sort buttons (`sort-key`/`sort-dir`, cancelable `sort` event; the app sorts the rows); scrolls sideways as a focusable region; `selection="single|multiple"` + `tr[data-key]` add checkboxes (cancelable `select` `{ keys }`, `selectedKeys`, Shift+click range; the table stays a native table, the checkbox is the row's state); `th[data-resizable]` (drag, arrow keys, or a click on the handle for a Wider/Narrower/Reset menu; `persist-key`), `th[data-pin="start"]`, `tr[data-expandable]` + `tr[data-detail]`; announces sort and selection |
| `bk-pagination` | page navigation: `page`, `pages` or `total` + `page-size`, `siblings`, ellipsis; `href="?page={page}"` for links, else buttons; cancelable `select`, then `change`; `show-summary` ("21–40 of 312"); in a narrow place it shows a compact form by itself; announces "Page 3 of 12" |
| `bk-accordion` + `bk-accordion-item` | sections that show and hide content (APG accordion); one open at a time unless `multiple`; arrow keys; item `persist-key`, `description` (second line), `actions` slot beside the button; `variant="plain"` (rows without hairlines, chevron leads) and `density` |
| `bk-carousel` + `bk-carousel-item` | slides in a scroll-snap track (APG carousel): previous/next, dots as tabs, `loop`, `autoplay` with a pause button first in the tab order (stops on hover and focus, off for reduced motion); other slides are `inert`; announces "Slide n of m"; `change` event, `index`, `goTo()` |
| `bk-avatar`, `bk-avatar-group` | picture or initials (colour from `name`), `status` dot; group with `max` → "+N" |
| `bk-logo` | the mark of a project, organisation or service: the image whole (never cropped), else up to two initials on a colour from `name`; `size` sm/md/lg |
| `bk-badge` | a visual with a small badge on its corner (the owner on a project's logo) |
| `bk-lightbox` | image gallery + viewer (zoom, swipe, keyboard); children are `<img>`/`<a>`; `variant="strip"` (a row at one height, for chat messages); with `items`, a `data-index` child (a "+5" tile) opens that image; or `openLightbox(items, index, { actions })`; `actions` slot for toolbar buttons, `current` is the shown image |
| `bk-empty-state` | `icon`, `heading`, text, `actions` slot |
| `bk-spinner` | loading indicator (1em); `variant="pulse"`: a pulse line with a running beat, for something alive that works |
| `bk-skeleton` | loading placeholder: `variant` text (`lines`, last one shorter)/block/circle, `size`; shimmer (static with reduced motion); decorative: the region sets `aria-busy` and one status text |
| `bk-progress` | progress bar or `variant="ring"` (circle); no `value` = indeterminate; `hide-label` keeps the label as name only |
| `bk-meter` | gauge like native `<meter>` (`low`/`high`/`optimum` pick the tone); `variant="ring"`: a small ring in a line of text, `show-value` after it in the tone's text colour |
| `bk-tree` + `bk-tree-item` | tree view (APG): nested items with `label`, `icon`, `expanded`, `selected`/`current`, `href`, `end` slot; cancelable `select`, item `toggle`; `density`; `selection="multiple"` (a check box per item, tri-state branches, `selectedItems`); lazy children: `has-children` on an item shows the expander, the app appends children on `toggle`, `loading` on the item shows progress; cancelable `loadmore` at the end of the tree, `loading` on the tree (skeleton row) |
| `bk-swatch` | colour swatch: `color`, `color2` (diagonal two-tone), `size`, `shape="square\|circle"`; `label` makes it an image; `variant="hatched|outline|dashed"` for parts of a whole |
| `bk-code` | code block or `variant="terminal"`; `language` label; `.html` takes the result of the app's highlighter (highlight.js class names, only spans and text are kept, colours from `--bk-code-token-*`); `wrap`, `copyable`, `live` (growing output keeps its end in view) |
| `bk-disclosure` | a line that shows and hides more below it (APG disclosure): `label` or `summary` slot, `end` slot for a status after the triangle; `variant="inline"` (quiet, as wide as its text) or `row` (full width, a line between rows, in a `bk-surface`) |
| `bk-preview` | a page shown small: an `<iframe>` laid out at `viewport` px (default 1280) and scaled to its box; `src` or `srcdoc`, `label`, `poster` (a picture until the page is there, or alone); a picture of the page by default (no pointer, no focus, lazy), `interactive` makes it a stage that can be used; height from `--bk-preview-ratio` (16 / 10) or the element's own |
| `bk-prose` | formatted text from Markdown or a CMS: `html` (sanitized by the app) in the type registers; code blocks become copyable `bk-code`; `images` for a viewer; `<mark>` is text marked as with a highlighter, an element with `data-mention` a person named in the text |
| `bk-code-diff` | changes to files: per file a heading (path cut at its start, new/deleted, +/− counts) that opens and closes its lines, added and removed lines tinted; `.files` of `{ path, kind?, lines }`, build `lines` with `lineDiff(before, after)` from `@bk2k/ui/bk-code-diff.js`; `collapsed` |
| `bk-button-copy` | copies `value`, the element in `for`, or its parent field (in a `bk-input-text` `end` slot) to the clipboard; icon button, labelled with slot content; check + "Copied" announcement; cancelable native `copy` event |
| `bk-status-dot` | status dot with `tone`, `pulse` |
| `bk-steps` + `bk-steps-item` | progress or phase list: step `state` done/current/pending/error (check, spinner, number, cross), `heading`, `description`, `end` meta; `orientation="horizontal"` for a wizard row (with descriptions: columns of the same width); tokens for a highlighted current row and a bare spinner |
| `bk-timeline` + `bk-timeline-item` | events on a line: `heading`, `description`, `time` (formatted with `Intl`) or `end`, `tone` dot or `marker` slot, `current`; default slot for content below, or a `bk-card` beside the marker (no heading; the current card takes the tone border); `time-zone` on an item writes its date-time in that zone |
| `bk-divider` | separator line, `orientation`, optional label in the middle ("or"); runs across a `bk-toolbar` |
| `bk-toolbar` | one tab stop for a row of controls (APG toolbar: arrow keys, Home/End), `label`, `orientation`; `variant="floating"` for a small raised bar over media |
| `bk-action-bar` | floating bar for a selection: `count` ("3 selected", hidden at 0), actions in the default slot, a clear button that fires `close`; put it over a `bk-table selection` |
| `bk-time-relative` | self-updating "3 minutes ago" / durations / dates in the page locale; `time-zone` (IANA) writes the absolute date in that zone |
| `bk-kbd` | keycaps, platform-aware: `<bk-kbd keys="Mod+K">` |
| `bk-link` | text link, a real `<a>` in the size of the text around it: `variant="standalone"` (accent, faint underline, full on hover; the end of a row), `inline` (the text's colour, underlined; in a sentence) or `quiet` (muted, no underline at rest; a list of links such as the link columns of a footer) |
| `bk-alert` | inline message with `tone`, `heading`, actions, `dismissible`, `banner`; `variant="soft"` tints the whole box in the tone; `live` announces it once at insert and on text change |
| `bk-dialog` | modal; `open`/`show()`/`close(value)`; children with `data-close value="…"` close it; `role="alert"` makes it an alert dialog (`alertdialog`, focus on Cancel, no backdrop dismiss) |
| `bk-drawer` | modal panel sliding in from an edge (`placement` start/end/top/bottom, `size`); a `bk-dialog` otherwise; `swipe` with `placement="bottom"` is a bottom sheet: drag handle (`handle` part), swipe down to close, snap to the heights of `--bk-drawer-detents` |
| `bk-toast` | one notification as inline content (tone, heading, actions, dismiss) |
| `bk-toast-group` + `toast()` | notifications; `toast("Saved", { tone: "success" })`; a toast with an `action` or `loading` stays until dismissed or updated (`duration` 0); inside an open modal dialog the toaster moves into it; returns a handle (call it or `close()` to hide, `update(message, options)` to change it); `toast.promise(promise, { loading, success, error })` |
| `bk-popover` | non-modal panel: `<bk-button slot="trigger">` + content; `placement`; `for="<id>"` anchors it to an element by id without a trigger slot (a coachmark) |
| `bk-popover-help` | info button that opens a short note on click (toggletip): `heading`, `label`, default slot |
| `bk-drop-target` | wraps content that takes a drop: `accept` (data types), `effect`; dashed outline while an accepted drag is over it (`:state(receiving)`); the `drop` event is native |
| `bk-menu-list` | inline menu of `bk-menu-item`s (e.g. an actions list in a sidebar); `bk-menu` shows the same in a popover; `variant="tiles"`: a grid of pictures (items' `preview`) with captions; an item with `current` stands for what is open or entered now |
| `bk-menu` + `bk-menu-item` (+ `-divider`, `-label`) | menu button; fires `select` with `{ value }`; items with `icon`, `tone="danger"`, a nested `bk-menu-list` in `slot="submenu"` (submenu), `type="checkbox"`, `href`, `shortcut`, `description` (second line); `filter` adds a search field (label, description and section label; Enter picks the first match), the `footer` slot stays below the scrolling items, `variant="tiles"` |
| `bk-menu-context` | right-click / long-press / Shift+F10 menu for the area in `slot="target"`; the items of a `bk-menu`; `contextTarget` (set before `open`), `showAt(x, y)`, `disabled`; innermost wins |
| `bk-message` + `bk-message-list` | chat messages: `from` user/assistant/system, `variant` auto (user bubble at the end, others plain)/bubble/plain, `author` + `time` (Intl) header, slots `start`/`header`/`meta`/`actions` (on hover or focus)/`status`; `status` sending/streaming/error (fires `retry`); the list is a scrolling `role="log"` that keeps the newest message in view while the reader is at the end, shows a floating "Jump to latest" (with the count of new messages) above it, and with `pin-prompt` pins the user's message the visible part answers as a bar on top |
| `bk-composer` | chat input: autogrowing field + toolbar (`start`/`end`/`header` slots; `above`: a strip with its own surface at the top of the box) + send button; Enter sends (`send-on="mod-enter"` for Ctrl/⌘+Enter), cancelable `send` with `{ value }` empties the field; `busy` adds a stop button (`stop`); `sending` shows a spinner in the send button and sends nothing a second time (the app saves the message); `maxlength` limits the text; `triggers="/@"` + a `completions({ trigger, query, start })` function show option rows above the box (Enter/Tab choose, cancelable `complete`), with `inline` in the box under the field (where a popup has no room); pasted or dropped files fire `attach` with `{ files }` (chips go in `header`); `optional` sends without text; form-associated |
| `bk-command-menu` | inline command search + grouped results (content of the palette, usable anywhere) |
| `bk-image-viewer` | inline image viewer with zoom (level in real pixels, fit, actual size, sharp pixels from 300 %), swipe, keyboard, pan buttons while zoomed, filmstrip (content of the lightbox); the placeholder takes the shape of the full image |
| `bk-surface` | the container primitive: a surface on one elevation layer (`layer`, `padding`, `radius`, `tone`); `layered` makes it the base of its content (a pane, a tool window): what lies in it steps up from its colour |
| `bk-command-palette` | ⌘K palette / global search: `items` and/or async `search(query)`; fires `select` |
| `bk-kbd-shortcuts` | overview of all registered shortcuts (inline content; wrap in `bk-dialog` for a dialog) |
| `bk-swatch-palette` | a small picture of a palette (`palette` or `.colors`) in the scheme around it; its host is a scope root |
| `bk-tooltip` | wraps the target or `for="id"`: `<bk-tooltip content="Copy"><bk-button variant="ghost" …></bk-tooltip>`; `shortcut="Mod+K"` adds keycaps and `aria-keyshortcuts` |
| `bk-visually-hidden` | content for screen readers only; `focusable` shows it while the focus is inside, like a skip link (a pane's move button) |
| `confirmDialog()` | `await confirmDialog({ heading, message, danger, confirmLabel })` → boolean; `danger` opens an alert dialog |
| `chooseDialog()` | `await chooseDialog({ heading, message, confirmLabel, choices: [{ value, label, icon }] })` → the chosen `value`, `"confirm"` or `null` |

## State

`<bk-app-state>` at the root holds the state of everything below it: the UI state library components
keep under their `persist-key` (sidebar, aside, split sizes, chosen tab, collapsed panels and nav
groups, column scroll positions, command-menu recents) and the app's own data. Elements below can
read, update and subscribe; persistence, reset and snapshots belong to the root.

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
Scopes: `local` (persisted, default), `session`, `memory`. Without `<bk-app-state>` components use a
default store in localStorage (`bk:<key>`).

## Forms behave like native forms

Every field is form-associated: put it in a `<form>`, give it a `name`, read `new FormData(form)`.
`required`, `minlength`, `pattern`, `type="email"` etc. validate natively, `form.reset()` resets,
disabled `<fieldset>`s disable, `<label for>` works, Enter in an input submits. Events are the
native ones, `input` and `change`; read `event.target.value` (or `.checked`). Validation errors
show inline under the field (no browser bubble) and the first invalid field gets focus.
A field that may stay empty says so with `optional`: "(optional)" after the label (text fields,
selects, date and time fields, `bk-radio-group`, `bk-checkbox-group`, `bk-listbox`,
`bk-segmented`, `bk-input-file`). A `required` field shows only its own marker.

The text-box fields (`bk-input-text`, `bk-input-number`, `bk-input-time`, `bk-input-date`,
`bk-input-date-range`, `bk-input-color`, `bk-select`, `bk-combobox`) share one box and its extras: `label`/`hint`/`error`,
`size`, the `start`/`end` slots with the `icon` shorthand, `prefix`/`suffix` text (not part of the
value, read in the description) and `clearable` (`clear-label`; not in the tab order, fires
`input` and `change`). The shared tokens are `--bk-field-*`.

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

Build screens from the primitives instead of adding options to them:

```html
<bk-card>
  <strong slot="header">Project</strong>
  <bk-button variant="ghost" slot="actions" icon="more-vert" label="More"></bk-button>
  Body text.
  <bk-button slot="footer" variant="solid" tone="accent">Open</bk-button>
</bk-card>
```

Spacing and alignment are not set per element: layout primitives have no `gap` or `justify`.
Regions (`header`, `actions`, `footer`) place their content themselves; a free row with something
at its end is a `<bk-bar>` (`slot="end"`).

## Theming: tokens only

Apps restyle the library only through CSS custom properties.

**Colours: set six base colours, everything else is derived.**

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
new. `warning` stays for a risk. Every component with `tone` accepts it. Its colour is the optional
base colour `--bk-attention` (default: the accent), with the same derived set as the status
colours (`--bk-attention-solid|hover|soft|text`, `--bk-on-attention`).

**Second accent and gradients.** `--bk-accent-2` gets the same derived set as the accent
(`--bk-accent-2-solid|hover|active|soft|text`, `--bk-on-accent-2`) and three gradients:
`--bk-accent-gradient` (fill), `--bk-accent-gradient-hover`, `--bk-accent-gradient-text` (text on
surfaces). With the knob `--bk-gradient: 1` the accent fills run from the accent to the second
accent: solid accent buttons and chips, accent progress and meter bars, the slider fill
(`--bk-accent-fill`). `--bk-gradient-angle` sets the direction. `<bk-text gradient>` paints a word in
the text gradient. The colour sweep test proves `--bk-on-accent` readable on both ends.

From these the library derives, separately for light and dark: `--bk-bg`, `--bk-surface(-2|-3|-float)`,
`--bk-text(-muted|-faint)`, `--bk-line(-strong)`, `--bk-hover`, `--bk-pressed`, `--bk-scrim`,
`--bk-elev-1..3`, `--bk-focus-ring`, and per base colour X: `--bk-X-solid` (fill), `--bk-on-X`
(text on the fill), `--bk-X-hover`, `--bk-X-soft` (tint), `--bk-X-text` (readable text). Lightness
is clamped so contrast stays ≥ 4.5:1 for any brand colour. Any derived token can still be
overridden directly.

To rebrand only part of a page, set the bases on an element with `data-bk-scope` (or `data-theme`);
derived colours are recomputed only on those scope roots:

```html
<section data-bk-scope style="--bk-accent: #7c3aed">…</section>
```

**Palettes:** `@bk2k/ui/palettes.js` ships presets (indigo, ocean, forest, sunset, grape, rose,
graphite): `applyPalette("forest")` or `applyPalette({ accent: "#e8590c" }, element)`.
`hueDistanceWarnings(accent)` warns when a brand colour sits too close to a status colour.
A pale accent (mint, lemon) also sets `"accent-light": "1"` in its colours: light accent fills
with dark text in the light theme. A palette without it gives a scope `0`.

**The user's choice:** `@bk2k/ui/appearance.js` applies, stores and syncs what a user picks:
`setPalette("ocean" | colours)`, `setTextScale(1.1)` (each `{ persist: false }` when the app keeps
settings on its server) and `initAppearance()`, which restores theme, palette and text size early
and keeps other windows and tabs in step.

The library ships rich form elements, and they are generic. It has no component that knows one
setting of an app. The app composes the control and applies the choice in `change`:

| Setting | Control | Apply |
|---|---|---|
| Theme | `bk-segmented` with three `bk-segmented-item icon`, or a `bk-menu` of `bk-menu-item type="radio"` | `setTheme(value)` |
| Palette | `bk-radio-group variant="card"`, each `bk-radio` with a `bk-swatch-palette` in `start` | `setPalette(value)` |
| Text size | `bk-segmented` with the factors of the app | `setTextScale(value)` |

The
contrast of every derived token is tested across a sweep of brand colours (`src/tokens.test.ts`).

**Character knobs.** The default look is neutral. An app gives it a character with a few knobs.
Each knob changes one quality across all components:

| Knob | Default | Changes |
|---|---|---|
| `--bk-bg-light`, `--bk-bg-dark` | `0.985`, `0.15` | lightness of the page; surfaces and lines follow |
| `--bk-surface-lift` | `0.05` | contrast of raised surfaces to the page |
| `--bk-shadow-strength` | `1` | strength of all shadows (`0` = flat) |
| `--bk-radius-scale` | `1` | all radius steps |
| `--bk-text-scale` | `1` | all type steps and control heights |
| `--bk-space-scale` | `1` | all space steps (density) |
| `--bk-control-scale` | `1` | height of controls and rows |
| `--bk-line-strength` | `1` | contrast of lines and field borders |
| `--bk-motion` | `1` | duration of all transitions (`0` = none) |
| `--bk-contrast` | `0` | `1` = more contrast: stronger lines, darker muted text, stronger tints (set by `prefers-contrast: more`) |
| `--bk-tint` | `0` | style of the soft tints (`0` = translucent, `1` = light and vivid) |
| `--bk-control-shadow-strength` | `1` | shadow of controls only (`0` = flat controls, popups keep theirs) |
| `--bk-line-translucent` | `0` | `1` = translucent ink lines that show on any surface |
| `--bk-accent-light` | `0` | `1` = light accent fills with dark text (light theme) |
| `--bk-current-tint` | `0` | current nav item and checked segment: `0` = neutral, `1` = accent tint |
| `--bk-field-fill` | `0` | field background: `0` = surface, `1` = page colour (a well) |
| `--bk-glow-strength` | `0` | coloured glow under solid buttons |
| `--bk-gradient`, `--bk-gradient-angle` | `0`, `120deg` | accent fills as a gradient to `--bk-accent-2` |
| `--bk-radius-control`, `--bk-radius-chip`, `--bk-radius-container` | unset | shape of controls, chips, containers (a radius token) |
| `--bk-label-transform`, `--bk-label-tracking`, `--bk-label-weight`, `--bk-label-size`, `--bk-label-color` | unset | style of field and fact labels |
| `--bk-group-label-transform`, `-tracking`, `-weight`, `-size`, `-color` | unset | labels over a group: nav groups, table heads, menu labels, listbox and command menu groups (transform, tracking, weight fall back to the label knobs) |
| `--bk-control-weight` | unset | text weight of buttons, segments, tabs, chips |
| `--bk-padding-container` | unset | padding of cards (default `--bk-space-5`) |
| `--bk-radius-row` | unset | corners of rows: nav items, list and menu rows |
| `--bk-font-heading`, `--bk-weight-heading` | unset | font and weight of headings |
| `--bk-focus-color` | unset | colour of the focus ring and the focused field border (default: the accent) |

The knobs work on a subtree too: set them on an element with `data-bk-scope` or `data-theme`.

**Preferences of the user** need no code: `prefers-reduced-motion: reduce` sets every
`--bk-duration-*` to 0, `prefers-contrast: more` sets `--bk-contrast: 1`, and a coarse pointer
(touch) sets `--bk-target-min` to 44px. Motion: `--bk-ease` for a change in place,
`--bk-ease-enter` for something that comes in, `--bk-ease-exit` for something that goes,
`--bk-ease-emphasized` for a large movement; durations `--bk-duration-fast` (120ms),
`--bk-duration` (200ms), `--bk-duration-slow` (320ms), all × `--bk-motion`.

**Presets:** `@bk2k/ui/presets.js` ships complete looks made only of knobs and base colours
(`neutral`, `ink`, `soft`, `graphite`): `applyPreset("ink")` or `applyPreset("soft", element)`.
Storybook shows them side by side under Foundations/Presets. Read a preset as an example: an app
sets its own 10 to 15 properties in CSS.

**Other global tokens:** `--bk-font`, `--bk-font-mono`, `--bk-text-{2xs..3xl}`, `--bk-text-scale`,
`--bk-weight-{regular,medium,semibold,bold}`, `--bk-leading-{tight,body,heading,display,solid}`,
`--bk-space-{0..16}`, `--bk-radius-{xs..xl,full}`, `--bk-control-{sm,md,lg}`, `--bk-icon-{sm,md,lg}`,
`--bk-border-width`, `--bk-indicator-width`, `--bk-row-height`, `--bk-target-min`, `--bk-track`,
`--bk-count-{bg,fg,selected-bg,selected-fg,size,padding}`,
`--bk-popup-{min-width,width-sm..lg,height-sm..lg}`, `--bk-type-eyebrow`,
`--bk-focus-width`, `--bk-focus-offset(-inset)`, `--bk-duration-fast|-|slow`, `--bk-ease`,
`--bk-ease-enter|exit|emphasized`, `--bk-selected`,
`--bk-line-mid`, `--bk-line-hover`, `--bk-glass` + `--bk-surface-glass`, `--bk-blur-scrim`,
`--bk-media-backdrop` / `--bk-on-media`, `--bk-z-sticky`, `--bk-z-dropdown`,
`--bk-scrollbar-thumb` / `--bk-scrollbar-track` (every scroll bar: thin, in line colours; `--bk-scrollbar-width`
sets the width, default `thin`).

**Component tokens** change one component: `--bk-button-radius`, `--bk-button-accent-solid`,
`--bk-field-border`, `--bk-card-shadow`, `--bk-dialog-width`, `--bk-switch-track-on`, … Each
component lists its tokens under "CSS Custom Properties" in Storybook / the manifest.

```css
/* app.css: plain CSS, any layer, Tailwind: app CSS always wins over the library defaults */
:root { --bk-font: "Inter Variable", sans-serif; --bk-radius-md: 4px; }
bk-button { --bk-button-font-weight: var(--bk-weight-semibold); }
.sidebar { --bk-field-bg: transparent; }

/* map an existing token system instead of duplicating it */
:root { --bk-accent: var(--ds-accent); --bk-neutral: var(--ds-gray-500); }
```

Light/dark: the page follows the OS. Force one with `<html data-theme="dark">` (or `light`); any
subtree can set its own `data-theme`. Derived tokens use `light-dark()`; overrides of derived
tokens can too: `--bk-accent-solid: light-dark(#2457ff, #8aa4ff);`.

`::part()` exists for structural tweaks (`bk-dialog::part(body) { padding: 0 }`), but reach for
tokens first.

Want the tokens before JS runs (no flash)? Link `@bk2k/ui/tokens.css` first in `<head>` with
`data-bk-tokens`: `<link rel="stylesheet" href="…/tokens.css" data-bk-tokens>`.

## Charts

Content components (place them in a `bk-surface` or `bk-card`): `bk-chart-bar` (vertical/horizontal,
grouped/stacked/percent), `bk-chart-line` (+ `area`, reference line), `bk-chart-sparkline`, `bk-chart-histogram`,
`bk-chart-stacked-bar` (one whole split into parts; `max` leaves the rest empty, a part with `pattern: "hatched"` is striped), `bk-chart-bar-list` (ranked rows with a bar, share and value: "where does it go"; a row may bring an `icon`, its own `color` and an `href`), `bk-stat` (KPI tile: value, unit, delta with trend, `start` slot, `order`),
`bk-stat-group` (a wrapping row of stats, `divided` by hairlines),
`bk-chart-legend`.

```html
<bk-surface padding="4">
  <bk-chart-bar heading="Views per day" .data=${rows} .series=${[{ key: "views", label: "Views" }]} x="day"></bk-chart-bar>
</bk-surface>
```

- Every chart has hover + keyboard tooltips (one tab stop, arrow keys), a visually hidden data table
  and a "Show as table" toggle; numbers and dates use `Intl` in the page locale.
- Charts take the app's colour: a single series (and the sparkline's current value) is drawn in
  `--bk-chart-single` (= `--bk-accent-solid`), so the palette's accent carries over.
- `series-labels="none"` on `bk-chart-line` and `bk-chart-bar`: no series names beside the plot (the
  line ends, the last stacked column); the legend names the series and the plot gets the room.
- `variant="minimal"` on `bk-chart-bar`: baseline and categories only, no grid or value axis: the
  quiet form for small charts inside an app's own layout (pair it with `labels`).
- `bk-stat` prints numbers in full (242,118); `notation="compact"` shortens from 10,000 (242.1K).
  `variant="chip"` puts the change on a soft tone pill. Thin `bk-chart-stacked-bar`s list the numbers in
  their legend.
- Colours: categorical `--bk-chart-1…8` (two or more series) in fixed order (validated for colour-vision deficiency and
  contrast in both themes; status colours stay reserved), sequential `--bk-chart-seq-1…5` from the
  accent, diverging `--bk-chart-div-neg|mid|pos`. A rebrand that changes slot 1 should re-validate
  (see Foundations/Chart colours).
- Never two y-axes; more than 8 series → group into "Other" or small multiples.

## Shortcuts

```ts
import { registerShortcuts, onShortcut } from "@bk2k/ui/shortcuts.js";
registerShortcuts([{ id: "search", keys: "Mod+K", label: "Search", group: "General" }]);
const off = onShortcut("search", () => palette.show());   // newest handler wins; return false to pass on
```

Keys match the physical key (`KeyboardEvent.code`), so shortcuts work on every keyboard layout;
`Mod` is ⌘ on Apple platforms and Ctrl elsewhere. `<bk-kbd keys="Mod+K">`, `<bk-kbd-shortcuts>` and
`bk-menu-item shortcut="Mod+E"` display them per platform and locale.

## Formatting

`@bk2k/ui/format.js`: `formatRelative`, `formatDuration`, `formatCompactNumber`, `formatDateTime`, `formatBytes`
(all `Intl`, cached, locale from the element or `<html lang>`). `<bk-time-relative>` keeps itself up to date.

## Translations

Every text a component renders on its own (close and remove buttons, announcements, validation
messages, calendar and lightbox controls) is translated. English and German ship built in.

- The language is the closest `lang` attribute (also through shadow roots), else `<html lang>`.
  Set `<html lang="de">` and everything is German; change it at runtime and components re-render.
- Add a language or override single texts:

  ```ts
  import { registerTranslations } from "@bk2k/ui/i18n.js";
  registerTranslations("fr", { close: "Fermer", dismiss: "Ignorer", removeItem: "Retirer {item}" });
  registerTranslations("de", { notifications: "Mitteilungen" }); // override one text
  ```

  The keys (with English defaults) are the `Messages` type in `i18n.ts`; TypeScript completes them.
- A text that depends on a number is a plural message, one text per `Intl.PluralRules`
  category of the language, exact values first. A plain string still works:

  ```ts
  registerTranslations("pl", { comboboxResults: { one: "{count} wynik", few: "{count} wyniki", many: "{count} wyników", other: "{count} wyniku" } });
  registerTranslations("fr", { filesSelected: { "=0": "Aucun fichier choisi", one: "{count} fichier choisi", other: "{count} fichiers choisis" } });
  ```
- Per-instance attributes beat the catalog: `close-label`, `remove-label`, `label`, ….
- Numbers and dates use `Intl` in the same locale; `bk-input-date` also takes a `locale` attribute.
- Texts you pass in (labels, headings, slot content) are yours to translate.

## Testing an app

`@bk2k/ui/testing.js` drives the components in a browser test (Vitest browser mode, Playwright
component tests, any real DOM) as a user does, so `input` and `change` fire as in the app:

```ts
import { chooseOption, fill, fillDate, settled, toggle, updated } from "@bk2k/ui/testing.js";

await settled(form);                                  // every element defined and rendered
await chooseOption(form.querySelector("bk-select")!, "Germany"); // by label or by value; bk-combobox too
await fillDate(form.querySelector("bk-input-date")!, "2026-11-01");
await fill(form.querySelector("bk-input-text")!, "Alex Rivera");
await toggle(form.querySelector("bk-checkbox")!);     // bk-switch too
await updated(element);                               // one element finished its update
```

## Icons

The core set: about 150 Material Symbols Rounded icons, always available, with no import. The names
are the Material Symbols names in kebab-case (`open_in_new` → `open-in-new`), apart from a few short
names: `copy` (content_copy), `external` (open_in_new), `chevron-down`/`-up` (keyboard_arrow_down/up),
`arrow-up`/`-down` (arrow_upward/downward), `calendar` (calendar_today), `filter` (filter_list),
`actual-size` (crop_free), `eyedropper` (colorize), `sidebar-collapse`/`-expand` (left_panel_close/open).
The story *Display/Icon › Core set* shows every one. An icon that more than one app needs goes into the
core set (`scripts/icons.mjs`, then `node scripts/icons.mjs`).

More icons:

```ts
import { registerIcons } from "@bk2k/ui/icons.js";
import rocket from "@material-symbols/svg-400/rounded/rocket_launch.svg?raw";
registerIcons({ rocket });
```

## Rules of thumb

- Icon-only controls always get a `label`.
- One `variant="solid" tone="accent"` per view region.
- An icon button among labelled buttons takes their variant (usually `outline`); `ghost` is for rows of icons only.
- Use `toast()` for results of actions, `bk-dialog` for decisions, `bk-empty-state` for empty lists.
- Don't wrap library components in app components just to restyle them; set tokens.
