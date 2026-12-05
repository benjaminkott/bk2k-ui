# bk2k UI: working on the library

Shared Lit component set for all bk2k apps. Apps consume it as `@bk2k/ui`, installed from a release tag of this repository (see Releases).
Read USAGE.md (the reference) and BUILDING.md (how to build a screen) for the consumer view. This
file is for changing the library itself.

## Non-negotiables

1. **Tokens are the styling API.** Every visual value of a component reads a public token
   `--bk-<component>-<property>` that falls back to a global token:
   `color: var(--bk-chip-success-fg, var(--bk-success-text));`. Private `--_x` variables only
   select between token sets (variants, sizes). Document every component token with `@cssprop`.
   Never hard-code a colour, radius, space or font size in a component.
   Exception: things that exist once per app (the app frame) are configured globally:
   `bk-shell-app` and `bk-shell-centered` have no tokens of their own and read `--bk-app-*` and `--bk-width-*`/`--bk-height-header`
   from `tokens.ts` directly.
2. **Global tokens live only in `src/tokens.ts`**, inside `@layer bk.tokens`, injected as the first
   `<style>` in `<head>` so any app CSS beats them. Colours: six base colours (`--bk-accent`,
   `--bk-neutral`, `--bk-success|warning|danger|info`) plus two optional ones that default to the
   accent: the second accent `--bk-accent-2` and `--bk-attention` (the tone `attention`); everything else is derived from them with
   OKLCH relative colours + `light-dark()` in the `:root, [data-theme], [data-bk-scope]` block.
   Components use derived tokens only (`--bk-accent-solid`, `--bk-on-accent`, `--bk-X-soft`, …),
   never a base colour directly. A new colour need → a new derived token, not a literal.
3. **Behave like the platform.** Form fields extend `FormControl` (ElementInternals): value,
   validity, reset, fieldset disabling, state restore, `<label for>` forwarding. Fire the native
   event names (`input`, `change`, `close`, `cancel`) with `bubbles` + `composed`; no prefixed
   events. Methods mirror native ones (`showPicker`, `setSelectionRange`, `checkValidity`, …).
4. **No unstyled browser UI.** If the native popup can't be styled everywhere (select dropdowns),
   build it, following the WAI-ARIA APG pattern including the full keyboard model.
5. **Accessibility is part of done**: correct roles/names, visible focus (`--bk-focus-ring`),
   targets ≥ `--bk-target-min` (24px, 44px on a coarse pointer: extend the hit area, not the
   visible control), contrast ≥ 4.5:1 in both themes and with `--bk-contrast: 1`, reduced motion,
   forced colors, right to left (arrow keys follow the writing direction). The verification before a
   release must pass (see Checks).
6. **Performance**: no DOM writes in `render()` (use `willUpdate`), share parsed templates and
   constructed stylesheets, no layout reads in hot paths, no runtime dependencies besides `lit`.
   Code that needs a token as a number (charts, layout) reads it through a hidden probe element:
   the probe takes the token as a property (a margin, a colour), and the computed value is the
   resolved px or colour (`readSpecs()` in `src/charts/frame.ts`). Never use
   `parseFloat(getPropertyValue())`: tokens are `calc()` expressions, relative colours and
   `light-dark()`, and a custom property keeps them unresolved.
   One exception, decided by the owner: `bk-model-viewer` draws with `three`, an optional peer dependency. It loads
   `three` with a dynamic `import()` only when the element is used, so no other element and no app without it pays for
   it. No other element imports `three`.
7. **Lit web components only.** The library ships custom elements built on Lit, and nothing else:
   no wrappers or packages for React, Vue, Angular or other frameworks. Apps use the elements
   directly. Tooling that only describes the elements (the manifest, editor data) is allowed.
8. **Always the latest packages.** `make outdated` must be empty; update instead of pinning old. This holds for
   dependencies, devDependencies and peer dependencies. The minimum of a peer is the newest version that the library
   builds and tests with (`lit` `^3.3.3`, `three` `>=0.187.0`), raised with each new release of the package.
9. **Composable over configurable.** Prefer slots and small primitives to new boolean options.
   Rich form elements are generic: no component knows one setting of an app (theme, palette,
   text size). The app composes a generic control (`bk-segmented`, `bk-radio-group variant="card"`,
   a `bk-menu` of radio items) and applies the choice in `change`.
10. **Every built-in text is translatable and overridable.** No hard-coded user-facing string:
   add a key to `src/i18n.ts` (English) and to `src/i18n/de.ts` (German, the only German catalog), render it with
   `private i18n = new LocalizeController(this)` → `this.i18n.t("key")`, and offer a per-instance
   attribute (`close-label`, …) for strings a page may want to change locally. Format numbers and
   dates with `Intl` in `this.i18n.locale`. A text that depends on a number is a plural message
   (`{ one: "{count} file", other: "{count} files" }`, `by` names another parameter, `"=0"` an exact
   value), never `count === 1 ? … : …`: `translate` picks the form with `Intl.PluralRules`.
11. **ARIA on triggers goes through `setTriggerAria()`** (`src/internal/anchor.ts`); focusable
   components with an inner control implement `forwardAria()` like `bk-button`, never patch
   another component's shadow DOM.

## Composition model (the core rule)

The roles (container, content, behaviour, layout) and their rules are in BUILDING.md,
"Composition model". BUILDING.md ships with the package: app agents read it. Keep it current when
a role or a rule changes. Library-only rules:

- Exception: where ARIA id references must point into the content (combobox →
  `aria-activedescendant`), the overlay renders the content's rows with the content component's
  shared template/styles instead of nesting the element (bk-select uses bk-listbox's exports).
- Stories show a component on its own, straight on the canvas (the canvas is the base layer): we
  define components, they can stand anywhere. No `bk-surface`/`bk-card` wrapper just to give it a
  backdrop, and never ad-hoc bordered divs.
  Wrap only where the container is the subject (container stories, `Examples`/`Patterns`) or
  provides a stage the demo needs (fixed-height frame for `bk-split`, positioned area for
  `floating`).
- **No inline styles in stories.** Size a story with `parameters: { width: "xs|sm|md|lg|xl|2xl" }`
  (story or meta; the preview decorator wraps it), an inner element with the `.demo-w-*` classes
  from `.storybook/preview.css`; arrange with layout primitives (`bk-stack`, `bk-cluster`,
  `bk-grid`, `bk-bar`), and give demo-only content (swatches, placeholder text) a `.demo-*` class
  in `preview.css`. Only `style="--bk-…: …"` that demonstrates a token is allowed.
- **No device frames.** Demos are never scaled or drawn into a mock device. A demo that is about a
  screen size (app examples, `Mobile`/`Tablet` stories) uses `parameters: { stage: "full|tablet|phone" }`
  (`stage()` from `src/stories/stage.ts` where the screen is an arg): a plain box that limits the
  space and is the query container, so the demo behaves as in an app, at the real width it has.
- **Interaction states in stories are real states.** A States story marks each cell with
  `data-state="hover|active|focus"` (and `data-state-part="<selector>"` when the state belongs to
  one part, e.g. a day of a calendar). `.storybook/states.ts` sets it exactly where a real pointer
  or Tab lands; never `parameters.pseudo` or `st-*` classes. `make states` compares every cell with
  the real interaction and with the cell at rest, and must pass. Mark a cell whose state changes
  nothing on purpose (a disabled button under the pointer) with `data-state-still`.
  The States stories of components with arrow keys also run right to left (`RTL_STORIES` in
  `scripts/storybook.mjs`; the `dir` toolbar global in Storybook). Add a new component with arrow keys there.
  `data-state-part` points at the inner control (`button[part='control']`), not at the host of a
  nested component: the focus ring sits on the inner control.

## API conventions (checked by src/conventions.test.ts)

- **Visual style is `variant`**, never `look`/`appearance`. **Meaning is `tone`**, values from
  `neutral | accent | info | success | warning | danger | attention` only (a component may accept a
  subset). `warning` is a risk; `attention` is something that waits for the user (a question, an
  approval, something new).
- **Size is `size="sm|md|lg"`** on every control, default `md`; heights come from
  `--bk-control-sm|md|lg` (or a component token falling back to them). Exceptions: `bk-avatar`
  (`xs`–`xl`), `bk-swatch` (adds `xs`, a legend mark), `bk-dialog` and `bk-drawer` (add `full`).
- **One density.** There is no `density` attribute. Rows in lists, menus, nav, tables and panels take
  their block padding from `--bk-row-pad`; a component token (`--bk-menu-row-pad`, …) may override it.
- **Surfaces come from layers**: background/border/shadow of a component default to
  `--bk-layer-{sunken|base|sticky|raised|overlay|modal}-{bg|border|shadow}` through its own
  component token (`--bk-card-bg: var(--bk-layer-raised-bg)` style). Rings (focus halo, separation
  rings) use `--bk-ring-*`. Never a literal shadow.
- **Spacing is tokens**: every padding, margin, gap and offset reads a component token falling
  back to `--bk-space-*` (including half steps `-1-5`, `-2-5`) or a role token
  (`--bk-space-inline|cluster|lines|flow|components|section`). No `Npx` in spacing or shadows; `1px`
  only for hairlines/borders.
- **Spacing is global, never per element.** Layout primitives have no `gap` attribute:
  `bk-stack` uses `--bk-space-flow`, `bk-lines` `--bk-space-lines`, `bk-cluster` `--bk-space-cluster`, `bk-grid`
  `--bk-space-components`. Rhythm changes in `tokens.ts` (or with the component token in CSS),
  not on an instance. If something needs tighter or looser spacing, it is a different structure
  (a component, a container region), not a gap override.
- **Alignment comes from regions, not attributes.** There is no `justify`. Container regions
  place their content: `header` + `actions` (title start, actions end), `footer` (actions at the
  end; block content such as a `div`/`bk-stack`/`bk-bar` fills the row). A free row with something
  at its end is a `bk-bar` (`slot="end"`). No `margin-inline-start: auto` hacks. `align` stays for
  content-specific cross-axis cases (baseline, start).
- **Typography** uses the registers `--bk-type-*`, `--bk-leading-*`, `--bk-tracking-*`, measures
  `--bk-measure-*`.
- **Events**: lifecycle events `open`, `close`, `toggle`, `cancel` do NOT bubble (like native
  <dialog>); `toggle` is a `ToggleEvent` (`oldState`/`newState`). Value/domain events (`input`,
  `change`, `select`, `remove`, `save`, `resize`) bubble and are composed. Events that navigate or
  choose are cancelable. Use `emit()`/`emitDetail()`/`emitLifecycle()` from internal/events.ts.
- **Slots**: `start`/`end` for leading/trailing content, `header`/`footer`/`actions`/`media` for
  regions, `heading` only where rich markup is needed. Empty slots take no space (`SlotController`).
- **Headings**: elements that render a heading take `heading` (never `title`) and `level`.
- **Links**: any element with `href` renders a real `<a>` and passes `target`/`rel`/`download`.
- **Booleans** are bare adjectives defaulting to false, never shadowing platform members.
- **Required** fields show the marker visually and announce it (i18n `required`), not aria-hidden only.
- **Persistence**: user-changeable layout state (collapsed, open, sizes, chosen tab) persists with
  `persist-key` through `StateController` (internal/state.ts).
- **Interaction states, complete and consistent** (shared `interactive` styles in styles.ts):
  hover → `--bk-hover` (component token on top), only inside `@media (hover: hover)`; active →
  `--bk-pressed`; keyboard focus → `:focus-visible { outline: var(--bk-focus-ring);
  outline-offset: var(--bk-focus-offset) }` (`--bk-focus-offset-inset` inside clipping or
  scrolling containers); mouse focus → no ring; focus shows exactly once, on the focused part:
  containers (cards, panels, toasts, chips, segmented tracks) never light up for a focused child;
  fields show focus on any focus (you type there): a strong border (`--bk-accent-solid`) and the soft halo `--bk-ring-focus`; hover on fields,
  checkboxes, switches → `--bk-line-hover` border; disabled → `--bk-disabled-opacity`, no hover, cursor
  not-allowed; selected/current → `--bk-selected` or accent-soft; invalid → danger tokens.
  Every interactive part is reachable and operable by keyboard (APG pattern where one exists).
- **Behaviour is separate from content.** Content components (forms, lists, viewers, menus of
  commands) render inline and know nothing about modality. Overlay components (`bk-dialog`,
  `bk-popover`, `bk-command-palette`, `bk-lightbox`) are behaviour wrappers around such content
  (`<bk-dialog bare>` for content with its own frame). Anything shown in a dialog must also be
  usable inline.
- **Stories never open overlays on load**: no `open` on dialogs/popovers/menus/palettes/
  lightboxes, no `play()` that opens them. Show the content inline and offer a button that opens
  it; open-state behaviour is tested in `*.test.ts`.
- **Shared internals, no copies**: `srOnly`, `countBadge`, `focusRing`, `grip` (the focus of a divider), `fieldStyles`,
  `controlBox` (styles.ts; a button inside a field takes `--_bk-control-box-button-size` and
  `--_bk-control-box-button-radius`, so its gap is the same on every side and its corner is concentric), `SlotController` (slots.ts), `Typeahead` (typeahead.ts),
  `anchorPopover`/`setTriggerAria` (anchor.ts), `FormControl`, `LocalizeController`.
  `src/kit.ts` (`@bk2k/ui/kit.js`) makes some of them public for the own controls of an app. A change of a kit export
  is a change of the API: write it in CHANGELOG.md under "Changes that need a line in the app".

## Conventions

- **Server rendering.** Every component renders on a server with `@lit-labs/ssr` (`make ssr`). There is no
  DOM on the server, and the element has no light DOM. A component creates an observer in a class field with
  `resizeObserver()` or `mutationObserver()`, and reads its light DOM in `willUpdate` or `render` through
  `lightDom(this)` (all in `internal/server.ts`). It reads the layout, `window` and `document` only after it is
  connected. In the browser a component renders over the HTML of the server; it does not hydrate it.
- **Names put the family first, then the kind.** A field that takes a value is `bk-input-<kind>`
  (`bk-input-text`, `bk-input-number`, `bk-input-date`). An item takes the name of its family
  (`bk-tabs-item`, `bk-steps-item`). A family with several kinds puts the family first
  (`bk-chart-line`, `bk-shell-app`, `bk-page-section`). A choice keeps its ARIA name (`bk-select`,
  `bk-checkbox`, `bk-radio`, `bk-switch`). A single element without a family has a plain name
  (`bk-card`). Exported types and the component tokens follow the name (`--bk-input-number-*`).
  The Storybook title is the name without `bk-` and without the word of its group (`Charts/Line`).
- One component per file: `src/components/bk-<name>.ts`, class `Bk<Name>`, registered with
  `define("bk-<name>", Bk<Name>)` (guarded, injects tokens) and an `HTMLElementTagNameMap` entry.
- `static properties` + `declare` fields + defaults in the constructor (no decorators).
- A fresh element has only the attributes that the app gave it (server HTML, hydration of a framework).
  A reflected property with a default takes `useDefault: true`: Lit does not reflect the default, and
  removing the attribute restores it. The default is also not in `changedProperties` of the first
  update: use `this.hasUpdated`, not `changed.get(x) !== undefined`, to tell the first update.
  A selector for the default value also matches the absent attribute: `:host(:is([size="md"], :not([size])))`.
  A subclass with another default overrides a getter that the constructor of the base reads
  (`defaultVariant` in `bk-chart-line`): Lit keeps the first value as the default. `src/reflect.test.ts`
  checks every element.
- JSDoc on the class is the documentation: description, `@tag`, `@slot`, `@csspart`, `@cssprop`,
  `@fires`, and for interactive components `@keyboard <keys> - <action>` (one per row; keys
  separated by `,`, chords with `+`) and `@a11y <text>` (roles, names, focus). `custom-elements.json`
  and Storybook docs are generated from it; the docs page shows Keyboard and Accessibility in "Details and API".
- Shadow DOM with `delegatesFocus` for focusable controls; `:host([hidden]) { display: none }`
  comes from the shared `base` styles.
- Every component has `bk-<name>.stories.ts`: CSF3, `component: "bk-<name>"`, a `Playground`
  story driven by args, plus stories for variants/states/composition. Autodocs is on globally.
  Controls come from the manifest (.storybook/component-args.ts): only properties a control can
  drive and that show on screen get one; tokens, slots, parts, events, read-only state, reset
  defaults and label overrides are documentation rows. A control that does nothing in the story is
  a bug: switch it off in the story's `argTypes` (`control: false`) or make the story show it.
  Docs stories render inline (`docs.story.inline: false` cuts the args table off from the story).
- The stories of a component have one structure (checked by `src/conventions.test.ts`). Use the same
  name for the same thing and keep this order: `Playground`; `Variants`, `VariantsAndTones`, `Tones`,
  `Colours`; `Sizes`; the stories of its features; `States` (one story: the states of its
  properties and the interaction cells); the stories that put it in something (`InAForm`, `InACard`,
  `InADialog`, …); `Localized`; `Persisted`, `Tokens`. Usage guidance is a pair `DoX` + `DontX`
  (`DontX` right after `DoX`, among the feature stories): the docs page shows the pair side by side under "Usage".
- The Storybook groups follow the roles. Give a story the title `<Group>/<Name>`, the name in Title Case:
  `Layout` (arrangement, no surface), `Containers` (a surface), `Page` (the frame and the bands of a
  page), `Navigation`, `Actions`, `Forms`, `Display`, `Conversation` (the parts of a chat), `Feedback`,
  `Overlays` (behaviour only: the inline content of an overlay stands in the group of what it is,
  `bk-menu-list` in `Actions`), `Drag & Drop`, `Charts`. The order of the groups is in `storySorts` in `.storybook/main.ts`.
- Inside a group, the entries sort by the alphabet. Do not add an order for the entries of a group.
  Only `Foundations` keeps its order, because its pages build on each other.
- An element that is only loaded with `import type` is never defined. Load it with a side-effect
  import (`import "./bk-x.js"`) next to the type import.
- A private `--_x` variable has a name that only its component uses (`--_bk-text-c`, not `--_c`).
  Private variables inherit into slotted content and into nested components. A variable that shared
  styles read carries the name of the shared module (`--_bk-popup-bg`, `--_bk-interactive-hover`). A
  variable that a parent sets for its items carries the name of the family (`--_bk-tab-h`).
  `src/conventions.test.ts` checks the prefix `--_bk-`.
- `src/base.ts` (the base styles for the shadow roots of an app) sets `box-sizing: border-box` on
  every element. Do not use `inherit` there: a slot without a base rule passes on `content-box`.
- A control on `--bk-media-backdrop` needs light tracks and lines. The tokens of the page (`--bk-accent-soft`,
  `--bk-line`) are too weak there.
- `--bk-media-backdrop` is a little transparent. An overlay on it lets the layer below show through.
- A loading visual (spinner, skeleton, busy veil) waits for `--bk-loading-delay` and stays at least
  `--bk-loading-min`: use `LoadingController` (internal/loading.ts). The state itself (`aria-busy`,
  blocked clicks) starts at once.
- No entrance animation per section or per element on scroll (no "reveal" option). Motion shows a
  change the user caused; content that is there simply is there.
- A rule that shows something on focus uses a positive `:focus-within`. Do not use
  `:not(:focus-within)` to hide it: the pseudo-states addon rewrites that selector too, and the
  content is then hidden under real focus.
- A subclass of `BkSortable` inherits the host `gap` of its base. Set `gap` explicitly when the rows
  space themselves.
- A container with arrow keys (an accordion, tabs, a list) checks that the focus is on its own element.
  The part name `trigger` is not enough: `bk-select` in a panel has this part too.
- No `style` attributes in templates: a strict CSP blocks them; use `styleMap` or the CSSOM.
  Import `styleMap` from `internal/style-map.ts`: Lit's own `styleMap` writes the attribute on the first render.
- Do not use `:host(:has(...))`: it does not match in Chromium. Set a host attribute in
  `willUpdate` and select it (`bk-menu` sets `data-described`).
- **Whole pixels.** A box on a fraction of a pixel paints blurred edges, and a part inside it can
  sit one pixel off centre (the knob of a switch, the dot of a slider). Avoid fractions:
  - Place a part that stays in one place with `inset-*` or a size, not with `translate`. A transform
    paints between the pixels; the box around it snaps to the pixels.
  - Draw a mark that must stay concentric (a dot, a ring) as a gradient in the background of its
    box, not as a child element. A size with a percentage also needs a gradient: `box-shadow`
    drops it without an error.
  - Set `line-height` with the tokens `--bk-line-height-body|tight|heading|display`: the leading
    of the role at the size of the text, rounded up to whole pixels. Do not use the factors
    `--bk-leading-*` there. A height from a size times a factor needs `round(up, …, 1px)`.
  - Round a centred offset to whole pixels: `round(calc((line - icon) / 2), 1px)`.
  - Align an inline control to the top of the line (`vertical-align: top`), not to the middle.
  - Check the position with a pixel test (`bk-switch.test.ts`): a screenshot of the part, the edges
    of each colour, the same gap on each side.
- Add behaviour tests to `src/components/*.test.ts` (Vitest browser mode, real Chromium). The
  helpers that apps need too (`settled`, `chooseOption`, `fill`, `fillDate`, `toggle`) are in
  `src/testing.ts` (`@bk2k/ui/testing.js`); keep them working when a control changes its shadow DOM.
- `getByRole` does not find a role or a name that `ElementInternals` sets. Assert them on
  `internals` in the tests.
- axe does not see a heading that `ElementInternals` sets. A page title that the user can edit needs
  a native heading element.
- `toast()` and `confirmDialog()` render in `document.body`. Inside a scope with its own look
  (`data-theme`, `data-bk-scope`, a look or a palette on an element), put a `bk-toast-group` or a `bk-dialog` in
  the scope.
- New component → also export it from `src/index.ts` and list it in USAGE.md.
- **Icons.** Each icon of the core set is a module (`src/icons/set/<name>.ts`). A module imports the icons that it draws:
  `make icons` writes the block of imports (`scripts/icon-imports.mjs`), and `make check` fails when a block is not up to
  date. Write an icon name out as a string, next to the word "icon"; a name built from parts is not found. A test that
  names icons as an app does imports `../icons/core.js`; a test that draws a core icon without its import fails.
  An app needs no import: `bk-icon` loads a core icon late (`src/icons/load.ts`, written by `make icons`). An element
  of the library never relies on that: its icons are there in the first paint and on the server.

## Checks

Run checks only through these commands. Do not write your own chains of check commands.

| When | Command | Time |
|---|---|---|
| While you work, after a change | `make check` (typecheck, the touched tests, build) | ~15 s |
| While you work, one check on some stories | `make <check> ARGS="--filter=<story-id prefix>"` | seconds |
| To look at a visual change | `make visual` (the touched stories) or `make visual ARGS="--filter=<story-id prefix>"` | under 1 min for one example |
| Before a release | `node scripts/verify.mjs --changed=<last release tag>` | 1–5 min, by the size of the change |
| To find a fault | `make verify`, `make verify-all` or one check | 1–5 min |

- `make verify` runs `make check`, then `a11y`, `controls`, `states`, `bars` and `spacing` on the
  stories that the uncommitted change touches (`--changed`, see `scripts/affected.mjs`). It also runs `ssr` on
  all components. It does not run `visual`: run `make visual` to look at the changes.
  `make check` and `make verify` run only the test files that the change touches
  (`node scripts/affected.mjs --tests` prints them). A test that reads the whole library
  (`import.meta.glob`) runs on every change in `src/`. `make test` and `make verify-all` run all
  tests. It prints
  one line for each check. The full output is in `.run/verify/<check>.log`.
- A change to a shared file (`tokens.ts`, `base` in `internal/styles.ts`, `.storybook/`, the
  dependencies) touches all stories.
- The browser checks keep the result of each story in `.run/cache/<check>.json`. The key is the fingerprint of
  the story: a hash of the code that the Storybook build loads for it (`scripts/fingerprint.mjs`). A story with
  the same code as in an earlier run gets the result of that run and does not open again. So a run checks only
  the stories whose code changed, also when a shared file changed. A change of the script of a check empties
  its cache. Add `--no-cache` (`ARGS=--no-cache`) to check every story again.
- `make verify` without an uncommitted change in `src/` checks no stories. Before a release the
  changes are committed: check them with `node scripts/verify.mjs --changed=<last release tag>`
  (for example `--changed=v0.5.0`).
- `make visual` compares the working tree with HEAD (`ARGS=--base=<ref>` with another commit). It shoots each
  story at 1280 px in light and dark, and the examples also at 1920 px (`wide`), where page widths and centring
  show. You do not make a baseline. Changed screenshots do not fail the check. Look at each changed screenshot in
  `.run/visual/index.html`. Only stories that fail to render fail the check.
- `make visual` is restricted by default. Without `--filter`, it shoots the stories that the uncommitted change
  touches (`--changed`). A full run is an exception: `ARGS=--all`.
- When the dev server of the checkout runs (`make start`), `make visual` shoots the working tree from it and
  does not build. `ARGS=--build` builds Storybook instead.
- `make visual` keeps the screenshots of each source state in `.run/visual-cache/`, under a hash of the content
  of the sources. After a commit, HEAD has the pictures of the last run: the check builds nothing for HEAD. It
  builds the base only for the stories that the cache lacks.
- `make spacing` measures the spacing in every story, with the interaction states of the States stories in place.
  Text keeps `--bk-space-1-5` from the edge of a surface. A tint with round corners keeps `--bk-space-1` from a
  hairline. In a list (`bk-tasks`, `bk-steps`, `bk-item-group`, `bk-accordion`) the ends and the chevrons of the
  rows end on one edge, also in nested lists. Fix a problem in the component, not in the story. Mark an element
  that touches an edge on purpose (a picture that bleeds to the edge of a card) with `data-spacing-ok`.
- Measure a visual change. Do not only look at it: a screenshot does not show a gap of 4 px instead of 8 px.
  Measure the visible ink (icons, text), not the boxes of the buttons: a ghost button has padding around its icon.
- `make a11y`, `controls`, `states`, `bars` and `spacing` alone check all stories. Add
  `ARGS=--changed` or `ARGS="--filter=<prefix>"` to check fewer. `make visual` alone checks only the touched
  stories (see above).

How often (the checks take most of the time of a task):
- Run a check only when its result can change what you do next. Do not run a check after each edit.
- Run `make verify` or `make verify-all` for two reasons only: to find a fault, and before a release.
  The owner decides this. Do not run them for a commit, and do not offer them as the next step.
- The owner looks at a change in Storybook. Measure a visual detail with one small test or one
  filtered check.
- Run `make check` once for a group of edits, not for each edit.
- A change of `tokens.ts` changes the fingerprint of every story: the next run checks all stories.

How to run them:
- Run `make verify` and every single check in the foreground, with a timeout of 600000 ms. Do not
  put it in the background and do not poll with `sleep`.
- Run one check at a time. Two browser checks at once only fight for memory.
- The checks take no URL. They build Storybook themselves, one build for each source state in `.run/sb/`, and
  use their own server. Only `make visual` uses the dev server of its own checkout when it runs.
- A page that hangs gets a fresh page after 90 s. `make verify` stops a check after 15 min and
  reports it as failed. Each check writes its progress (`… n of m`) every 30 s to its log. If a
  check fails this way, report it. Do not start it again unchanged.
- A crashed browser starts again by itself. If the machine is short of memory, add
  `ARGS=--workers=2`.
- One check run at a time on the machine. `make verify`, `make test` (also in `make check`) and
  each browser check take a lock (`scripts/lock.mjs`). A run of another session waits and prints
  `waiting for another check run: …`. This is correct. Do not stop it and do not work around it.
  A lock whose process is gone is taken over. The wait counts against the timeout of the tool
  call. If the call ends while it waits, run the command again. Do not run it in the background.
- The waiting runs form a queue. A quick run (the tests of `make check`, a check with `--filter`)
  comes before a long one. `make verify` gives the lock to waiting quick runs between its checks.
- The sessions share one working tree, so `make verify` checks the change of all sessions. If the
  last run checked the same state, `make verify` prints its result again (`= the run of …`) and
  does not run the checks. Then do not run it again: the result is valid for your change.
- `.run/verify/`, `.run/visual/` and `.run/states/` are shared: the last run wins. Read the logs
  of your run directly after it.
- What a change touches (`node scripts/affected.mjs` prints it): a change of a component touches
  its stories and the stories of components that render it (`<bk-x` in a template,
  `createElement("bk-x")`; a tag in a comment or a check like `closest("bk-x")` does not count).
  A change of some exports of a plain module (`focusRing` in `internal/styles.ts`) touches only
  the files that import them. A change of `tokens.ts`, `base`
  in `internal/styles.ts`, `.storybook/` (except `docs-page.ts`, `manager.ts`) or the dependencies
  touches all stories. A change of messages in `i18n.ts` touches only the files that use the
  changed keys. A test file is touched like a story file, and also when it imports a touched
  component.

Keep `--changed` exact. `scripts/affected.mjs` reads the source as text, so write it in the forms
it reads:
- Render an element of the library in a template (`<bk-x`) or with `createElement("bk-x")`. Do not
  keep its tag in a variable or build it from parts.
- In a test, import the component under test (`import "./bk-x.js"`) and render it with its tag.
- Write a message in `i18n.ts` and `i18n/de.ts` on one line: `  key: …,` at the top level of the catalog. Use a key
  as a whole string (`"key"`), or with a fixed prefix in a template (`` `presence_${status}` ``).
- Give each export of a plain module its own top-level declaration. Put its doc comment directly
  above it.
- If a change needs a form that the script does not read, extend `scripts/affected.mjs` in the same
  change. Test it with `node scripts/affected.mjs`: the list must contain every story that shows
  the change.

## Licences

The package is under MIT. `THIRD-PARTY-LICENSES.txt` lists each third-party part that the package contains or bundles,
with its licence text. The package ships the file, and `dist/standalone/` has a copy.

- Before you add a dependency, an icon set, a font or copied code, check its licence. Use only permissive licences that
  allow redistribution in an MIT package: MIT, BSD, ISC, Apache-2.0, CC0, SIL OFL. Do not use GPL, LGPL, AGPL, MPL,
  a CC licence with NC or SA, or a part without a licence. Ask the owner about any other licence.
- A devDependency that only builds, tests or documents the library does not go into the file. A part that `dist/`
  contains or bundles goes into it (for example, Lit in `dist/standalone/`, the icons, the fonts).
- When you add, remove or replace such a part, update `THIRD-PARTY-LICENSES.txt` and the section "Licence" in
  README.md in the same change.
- A peer dependency is not in the package. Keep it out of the bundles: `bk-model-viewer` loads `three` at run time.

## Releases

- An app installs a release from npm: `"@bk2k/ui": "^<version>"`.
- `make release` pushes the tag. The workflow `Publish` (`.github/workflows/publish.yml`) then publishes the tag on npm.
  It uses trusted publishing (OIDC): the repository holds no npm token. Do not run `npm publish` by hand.
- The same workflow makes the release page on GitHub. Its notes are the section of the version in CHANGELOG.md, and
  it has `dist/standalone/` as a zip. `make release` stops when CHANGELOG.md has no section for the version.
- The tag stays installable from git: `"@bk2k/ui": "git+https://github.com/benjaminkott/bk2k-ui.git#v<version>"`.
- A release is a tag that carries the build. `dist/` and `custom-elements.json` are not in git on
  `main`. The release commit has them. Only the tag points to that commit.
- Make a release with `make release` (the version of `package.json`) or `make release VERSION=x.y.z`
  (a new version: the command sets it on `main` first). `make release ARGS=--dry-run` does all steps
  but the tag and the push.
- Before a release, run `node scripts/verify.mjs --changed=<last release tag>`. It checks all
  stories that changed since the last release. It must pass.
- The command releases only what is on `origin/main`, from a clean working tree. It runs typecheck,
  tests and build, and it checks that each file that `package.json` exports is in the release.
- A change that an app needs is done when it is on npm and the app holds the new version.
- Do not update an app, and do not propose it. The owner moves the apps to a new version.
- Each release has a section in CHANGELOG.md: the changes that need a line in an app first, then the new things,
  the fixes and the smaller things. Write it before the release; the package ships it.
- Do not move or delete a tag that is released. Make a new version.
- Collect changes into few releases. Release when a set of work is done and checked, not after each task or request.
  Requests that arrive while a release is being prepared go into it, unless the owner asks for the release now.
- A release raises the patch version (`0.5.0` → `0.5.1`). Raise the minor version only for an
  essential change, for example a new concept or a change of the structure of the library. New
  components, new options and the removal of options are patch releases.
- A release needs the explicit approval of the owner in the session. The command tags and pushes.

## Working rules

These rules come from decisions of the owner. Obey them in each task.

**Texts**

These rules apply to every text: the messages in `i18n.ts`, JSDoc, USAGE.md, README.md, this
file, stories, tests and commit messages.

- Write in English. Follow ASD-STE100 (Simplified Technical English). German applies only to the
  German catalog in `i18n.ts`.
- Use the active voice. Name who does the action: "The app saves the changes", not "Changes are
  saved".
- Use the present tense to describe. Use the imperative to instruct. Do not use "will" for what
  the code does. Use "can" for an ability and "may" only for a permission.
- Write short sentences: at most 20 words in an instruction, at most 25 words in a description.
  Give one instruction in each sentence. Give one topic in each paragraph.
- Use the same word for the same thing, and a different word for a different thing. Use the word
  of the platform or of ARIA where one exists (`select`, `check`, `expand`, `dismiss`).
- Keep the articles ("the", "a") in sentences. Labels, table cells and list entries can be noun
  phrases.
- Do not put more than three nouns in a row. Write "the width of the side panel", not "side
  panel width setting".
- Do not use filler words: "just", "simply", "easily", "very", "really", "basically".
- Do not use Latin abbreviations. Write "for example", not "e.g.". Write "that is", not "i.e.". Do
  not write "etc.": give the full list or write "for example".
- Use British spelling in text ("colour", "centre", "behaviour"). Code names keep their own
  spelling (`color`, `center`).
- Older texts can break these rules. When you change a file, rewrite its texts too: split long
  sentences and change the passive voice to the active voice. Do not make a separate pass for this.

**UI texts** (the catalog in `i18n.ts`)

- Write a label in sentence case, without a period. Start an action label with a verb: "Copy
  link", "Close panel".
- Write a message as full sentences, with a period.
- Speak to the user as "you". Never write "we" or "I".
- Do not write "please". Give the instruction: "Enter a valid date."
- An error message says what went wrong and what the user can do. Do not blame the user.
  Write "Cannot load the image.", not "The image could not be loaded."
- An announcement for a screen reader says the new state ("Link copied"), not the gesture.
- Do not describe a part only by its look or its place ("the red button", "below").
- Put values in placeholders (`{count}`, `{item}`). Never join parts of a message in code.
- Use the ellipsis character "…" only for a process that runs ("Loading…").
- German: address the user with "Sie". Apply the same rules where the language allows them.

**Answers**
- Answer briefly and precisely: the result, the cause, the next step. Do not give long
  explanations. Do not repeat what the user already knows.
- Give a proposal with each question. Write the proposal so that the owner can accept it with one
  word. If there are more questions, number them and give each one its proposal.

**Work sequence**
- Make the changes first. Run `make check` at the end of the task. Run the verification only to
  find a fault or before a release (see Checks).
- The owner confirms each visual change in Storybook. Commit after the confirmation.
- When you finish a visual change, give the owner the screenshots and the Storybook links:
  - Shoot the stories that show the change with `make visual ARGS="--filter=<story-id prefix>"`.
  - Send the changed pictures from `.run/visual/current/` (and the pair from `.run/visual/base-*/`)
    with `SendUserFile`.
  - Give a link to each story on the dev server:
    `http://localhost:6020/?path=/story/<story-id>`. Start it with `make start` if `make status`
    shows that it does not run.
  - If no story shows the change on load (for example, the table of a chart), put the state into
    the link with `&args=<name>:<value>`. Or shoot the story on the dev server after the click
    that shows the change.
  - Then wait for the confirmation.
- Fix a problem when you see it. Do not only report it. Report only what you cannot fix, and say
  why.
- Commit when the owner accepts the task and `make check` passes. Commit to `main`. Do not make branches,
  except the temporary worktree branches of "Parallel work". Never push a branch, and never open a pull request.
- One task is one commit on `main`, so the owner can judge each step by itself.
- A commit message has no `Co-Authored-By` line and no other line that names a tool or an agent.

**Parallel work**

When several agents work at the same time, each one works in a temporary worktree of its own. Then no agent sees the
half-done files of another, and a finished task goes to `main` at once.

- The lead session makes the worktree: `node scripts/worktree.mjs new <task>`. It lies in `../bk2k-ui-wt/<task>` on the
  local branch `wt/<task>`, from `main`, with a link to `node_modules`. Give the agent this path.
- The agent works only in its worktree. It runs `make check` there before it commits: `make check` tests the
  uncommitted change, so after a commit it has nothing to test. It runs no other check (no visual, a11y, states,
  spacing, bars, controls, ssr, verify): those take the lock of the machine, and the lead session runs them once.
- The agent checks its work visually instead: it shoots its stories from the dev server
  (`http://localhost:6020/iframe.html?id=<story-id>&viewMode=story`) with a small Playwright script and looks at the
  pictures, in light and dark and at the widths that matter. That takes no lock.
- The agent commits its task on `wt/<task>`, with one or more commits, and reports. It never pushes and never opens a
  pull request.
- The lead session puts the task on `main` as one commit and removes the worktree:
  `node scripts/worktree.mjs merge <task> "<commit message>"`. The script runs `make check` on the squash before it
  commits. A rebase conflict goes back to the agent of the task.
- Shared files: the agent edits only its own lines in `src/i18n.ts`, `src/i18n/de.ts`,
  `src/index.ts`, `USAGE.md`, `BUILDING.md` and `package.json`. Only the lead session writes `CHANGELOG.md`.
- Before a release, the lead session runs `node scripts/verify.mjs --changed=<last release tag>` on `main`, once.

**Examples**
- Examples are generic. An example shows no real app, product, brand, project or person.
- The same holds for the content of stories, tests and documentation: use neutral names
  (`backoffice`, `Alex Rivera`, `example.com`).
- An example is a complete page that an app could have. It uses only library components and the
  knobs. It needs no CSS of its own for the look.
- Each example loads one stylesheet, `bk.css` next to its frame, as an app has its bridge file.
  It sets the base colours and knobs on the root of the example (a class and `data-bk-scope`), and
  component tokens through classes. No inline `style`, no `applyLook()` or `applyPalette()` in an example.
- Each example must look good.

**Look of an app and structure**
- The rules of the look of an app and of the structure of a page are in BUILDING.md ("Look of an
  app", "Structure"). They apply to the examples and the patterns too.
- The recipes in BUILDING.md come from `Patterns/*` and `Examples/*`. When you change one of these
  stories, update its recipe in the same change.
- If the knobs cannot give a look, add a knob to `tokens.ts`. Do not set a derived token by hand.
- A new knob goes into the list in BUILDING.md ("Look of an app") and into USAGE.md.
- A knob that the scope block reads (scales) is declared in `:root`. An optional knob stays
  undeclared: components read it through a fallback, so it inherits through scope roots.
- If the structure causes a problem, change the library. Do not correct it with calculations or
  with CSS in one app.
- The library keeps components that no app uses yet. Do not remove a component, and do not
  propose to remove it, only because no app uses it. Options of a component are different:
  remove an option that nothing uses.
