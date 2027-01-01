# bk2k UI: working on the library

This library is the shared set of Lit components for all bk2k apps. An app installs it as `@bk2k/ui` from a release
tag of this repository (see Releases).
Read USAGE.md (the reference) and BUILDING.md (how to build a screen) to see the library as an app uses it. This
file tells how to change the library itself.

## Non-negotiables

1. **Tokens are the styling API.** Every visual value of a component reads a public token
   `--bk-<component>-<property>` that falls back to a global token:
   `color: var(--bk-chip-success-fg, var(--bk-success-text));`. Private `--_x` variables only
   select between token sets (variants, sizes). Document every component token with `@cssprop`.
   Never hard-code a colour, radius, space or font size in a component.
   Exception: global tokens configure the things that exist once per app (the app frame).
   `bk-shell-app` and `bk-shell-centered` have no tokens of their own. They read `--bk-app-*` and
   `--bk-width-*`/`--bk-height-header` from `tokens.ts` directly.
2. **Global tokens are only in `src/tokens.ts`**, inside `@layer bk.tokens`. The library injects them as the first
   `<style>` in `<head>`, so any CSS of an app has priority over them. Colours: six base colours (`--bk-accent`,
   `--bk-neutral`, `--bk-success|warning|danger|info`) plus two optional ones that default to the
   accent: the second accent `--bk-accent-2` and `--bk-attention` (the tone `attention`). The
   `:root, [data-theme], [data-bk-scope], :is(:state(bk-scope))` block (the state marks a band or a layered surface) derives all other colours from them with
   OKLCH relative colours + `light-dark()`.
   Components use derived tokens only (`--bk-accent-solid`, `--bk-on-accent`, `--bk-X-soft`, …),
   never a base colour directly. A need for a new colour → a new derived token, not a literal.
3. **Behave like the platform.** Form fields extend `FormControl` (ElementInternals): value,
   validity, reset, fieldset disabling, state restore, `<label for>` forwarding. Fire the native
   event names (`input`, `change`, `close`, `cancel`) with `bubbles`; no prefixed events. As on the platform,
   `change` does not cross a shadow root (not `composed`); `input` and the domain events are `composed`. Methods have the names and the behaviour of native ones (`showPicker`, `setSelectionRange`,
   `checkValidity`, …).
4. **No unstyled browser UI.** If CSS cannot style the native popup everywhere (select dropdowns),
   build it. Follow the WAI-ARIA APG pattern, including the full keyboard model.
5. **Accessibility is part of done**: correct roles/names, visible focus (`--bk-focus-ring`),
   targets ≥ `--bk-target-min` (24px, 44px on a coarse pointer: extend the hit area, not the
   visible control), contrast ≥ 4.5:1 in both themes and with `--bk-contrast: 1`, reduced motion,
   forced colors, right to left (arrow keys match the writing direction). The workflow `Check` must
   pass before a release (see Checks).
6. **Performance**: no DOM writes in `render()` (use `willUpdate`), share parsed templates and
   constructed stylesheets, no layout reads in code that runs often, no runtime dependencies besides `lit`.
   Code that needs a token as a number (charts, layout) reads it through a hidden probe element.
   The probe uses the token as a property (a margin, a colour). Its computed value is the
   resolved px or colour (`readSpecs()` in `src/charts/frame.ts`). Never use
   `parseFloat(getPropertyValue())`: tokens are `calc()` expressions, relative colours and
   `light-dark()`, and a custom property keeps them unresolved.
   Performance is a priority of the owner: each element renders once at the start, forces no layout, stays quiet while nothing
   happens and leaves nothing behind. `make perf` checks this for every story. Obey the rules in "Performance".
   The owner decided one exception: `bk-model-viewer` draws with `three`, an optional peer dependency. It loads
   `three` with a dynamic `import()` only when a page uses the element. So no other element and no app without it
   has the cost of `three`. No other element imports `three`.
7. **Lit web components only.** The library supplies custom elements built on Lit, and nothing else:
   no wrappers or packages for React, Vue, Angular or other frameworks. Apps use the elements
   directly. Tooling that only describes the elements (the manifest, editor data) is allowed.
8. **Always the latest packages.** `make outdated` must be empty. Update a package instead of pinning an old
   version. This applies to dependencies, devDependencies and peer dependencies. The minimum of a peer is the newest
   version that the library builds and tests with (`lit` `^3.3.3`, `three` `>=0.188.0`). Raise it with each new
   release of the peer.
   The flags come from `flag-icons` (`make icons`). For a new version, compare the old and the new drawings, and look at the
   largest differences. If they are correct, commit them without a question to the owner, and name the change in the report.
9. **Composable over configurable.** Prefer slots and small primitives to new boolean options.
   Rich form elements are generic: no component knows one setting of an app (theme, palette,
   text size). The app composes a generic control (`bk-segmented`, `bk-radio-group variant="card"`,
   a `bk-menu` of radio items) and applies the choice in `change`.
10. **Every built-in text is translatable and overridable.** No hard-coded user-facing string.
   Add a key to `src/i18n.ts` (English) and to `src/i18n/de.ts` (German, the only German catalog), then run
   `make texts`: it gives each module the texts that it uses in each language (`src/i18n/parts/`, generated; English
   static). A page in another language loads the whole catalog in one request, and the first render waits for it. A new language is a
   catalog `src/i18n/<lang>.ts` with its line in `src/i18n/load.ts` and its entry `#bk/i18n/parts/<lang>/*.js` in the `imports` of
   package.json (`make texts` names both). Render it with
   `private i18n = new LocalizeController(this)` → `this.i18n.t("key")`. Offer a per-instance
   attribute (`close-label`, …) for strings that a page can change locally. Format numbers and
   dates with `Intl` in `this.i18n.locale`. A text that depends on a number is a plural message
   (`{ one: "{count} file", other: "{count} files" }`, `by` names another parameter, `"=0"` an exact
   value), never `count === 1 ? … : …`: `translate` selects the form with `Intl.PluralRules`.
11. **ARIA on triggers uses `setTriggerAria()`** (`src/internal/anchor.ts`). A focusable
   component with an inner control implements `forwardAria()` like `bk-button`. Never patch
   the shadow DOM of another component.

## Composition model (the core rule)

The roles (container, content, behaviour, layout) and their rules are in BUILDING.md,
"Composition model". BUILDING.md is in the package: the agents of apps read it. Keep it current when
a role or a rule changes. Library-only rules:

- Exception: where ARIA id references must point into the content (combobox →
  `aria-activedescendant`), the overlay does not nest the element. It renders the rows of the content
  with the shared template/styles of the content component (bk-select uses the exports of bk-listbox).
- Stories show a component on its own, directly on the canvas (the canvas is the base layer): we
  define components, and they can be anywhere. No `bk-surface`/`bk-card` wrapper only to give it a
  backdrop, and never ad-hoc bordered divs.
  Wrap only where the container is the subject (container stories, `Examples`/`Patterns`), or where it
  makes a stage that the demo needs (fixed-height frame for `bk-split`, positioned area for
  `floating`).
- **No inline styles in stories.** Size a story with `parameters: { width: "xs|sm|md|lg|xl|2xl" }`
  (story or meta; the preview decorator wraps it). Size an inner element with the `.demo-w-*` classes
  from `.storybook/preview.css`. Arrange with layout primitives (`bk-stack`, `bk-cluster`,
  `bk-grid`, `bk-bar`). Give demo-only content (swatches, placeholder text) a `.demo-*` class
  in `preview.css`. Only `style="--bk-…: …"` that demonstrates a token is allowed.
- **No device frames.** Never scale a demo or draw it into a mock device. A demo that is about a
  screen size (app examples, `Mobile`/`Tablet` stories) uses `parameters: { stage: "full|tablet|phone" }`
  (`stage()` from `src/stories/stage.ts` where the screen is an arg). The stage is a plain box that limits the
  space and is the query container. So the demo behaves as in an app, at its real width.
- **Interaction states in stories are real states.** A States story marks each cell with
  `data-state="hover|active|focus"` (and `data-state-part="<selector>"` when the state belongs to
  one part, for example a day of a calendar). `.storybook/states.ts` sets it exactly where a real pointer
  or Tab goes. Never use `parameters.pseudo` or `st-*` classes. `make states` compares every cell with
  the real interaction and with the cell at rest, and must pass. It also hovers each marked item (current, selected,
  pressed): the hover tint goes over the mark (`background-image`), it never replaces the mark. Mark a cell whose state changes
  nothing on purpose (a disabled button under the pointer) with `data-state-still`.
  The States stories of components with arrow keys also run right to left (`RTL_STORIES` in
  `scripts/storybook.mjs`; the `dir` toolbar global in Storybook). Add a new component with arrow keys there.
  `data-state-part` points at the inner control (`button[part='control']`), not at the host of a
  nested component: the focus ring is on the inner control.

## Performance

These rules have checks, so no one has to remember them. `scripts/structure.mjs` reads the code (a part of `make check`), `make perf` measures each
story in a browser (on GitHub). When a rule stops you, use the shared module. If the exception is right, write its reason in the code:
`// structure-ok: <reason>`.

- **Each element extends `BkElement`** (`internal/element.ts`), never `LitElement`. The parts that a render needs load in `renderParts()`. What
  `updateComplete` waits for after the render is in `settling()`. Do not override `scheduleUpdate()` or `getUpdateComplete()`.
- **One render at the start.** An element knows its slots, its children and its tokens before the first render
  (`SlotController`, `ChildrenController`, `willUpdate`). It does not set a reactive property in `updated()` or
  `firstUpdated()`. `src/updates.test.ts` checks this.
- **Read the layout once for each frame, before the paint.** Use `readSoon()` or a `LayoutController`
  (`internal/layout.ts`). All reads of a frame run first, and then the writes. Do not read the layout in `updated()`.
  Scroll an item into the view with `revealSoon()` (`internal/scroll.ts`). Read tokens as px with `currentLengths()`
  (`internal/resolve-length.ts`), all in one call. Show a popup with `showAnchored()` (`internal/anchor.ts`): CSS places it.
- **Data that is the same renders nothing.** A property that takes an array or an object has `hasChanged: dataChanged`
  (`internal/same-data.ts`): apps give a new array with the same content on each render. Do not use it when an event returns
  the objects of the app.
- **Shared observers.** A callback of `resizeObserver()` that reads the layout returns a function that writes. Make a `ResizeObserver` with `resizeObserver()` and a `MutationObserver` with `mutationObserver()`
  (`internal/server.ts`). An element adds a listener to `window` or `document` only while it needs it.
- **A container ignores the page inside it.** Watch the children with `childrenObserver()` (`internal/server.ts`). A change deeper in the content
  renders no container (`src/updates.test.ts`).
- **A page loads in two rounds at most**: the bundle, then the late parts and the language together. `make perf-load` measures this with Vite and a slow
  connection.
- **Each element has a size** (`scripts/size-budget.json`, checked on GitHub). When an element grows, load the optional part late. When the new
  size is right, run `node scripts/size.mjs --update` after a build.
- **A gesture touches only what changes.** A move of the pointer, a scroll and a zoom do not render the whole element. Write a
  custom property on the part that moves, or on a state of `ElementInternals`. A chart renders its tooltip with `repaint()`
  and keeps the rest with `keep()` (`charts/frame.ts`). Do not put a value that changes on each frame into a variable that many
  elements inherit.
- **Few layers.** The browser makes a layer for each `position: sticky` box in a scroller, and for all that is above it. Give it only
  to the boxes that stick now. Let CSS or a `viewBox` scale a drawing, not a script.
- **Large data.** Render only the rows in the view (`VirtualController`). Do no work for each item on each key, scroll or
  hover.
- **A step of a user renders an element once.** `make perf-use` does with each story what a user does: hover, wheel, Tab, keys, clicks, text
  and a new width. It fails above a limit for each step (`STEP` in `scripts/perf.mjs`): the renders, the layouts, the renders of one element, and
  global listeners that stay. An exception has its reason in `KNOWN_USE`.
- `make perf` counts and fails above a limit (`faults` in `scripts/perf.mjs`). `--forced`, `--why` and `--who` show the
  cause. `make perf-scenes` measures the time of large data and long gestures (`scripts/perf/scenes.ts`). When you change an
  element of a scene, compare the time before and after your change.

## API conventions (checked by src/conventions.test.ts)

- **Visual style is `variant`**, never `look`/`appearance`. **Meaning is `tone`**, values from
  `neutral | accent | info | success | warning | danger | attention` only (a component may accept a
  subset). `warning` is a risk; `attention` is something that waits for the user (a question, an
  approval, something new).
- **Sizes in attributes are steps, never lengths.** No attribute takes px, rem or a number of pixels. A width is
  `2xs|xs|sm|md|lg|xl` (`--bk-width-*`, read by a component through `resolveLength()`/`widthStep()` in
  `internal/resolve-length.ts`). A width where a layout changes is `sm|md|lg|xl` (`--bk-breakpoint-*`). A default that is
  not a step is a component token (`--bk-columns-split-above`). A fixed distance (an offset, a scroll threshold) is a
  token, not an attribute. Values that are data stay numbers: the `min`/`max` of a field, a page size, a duration.
- **Size is `size="sm|md|lg"`** on every control, default `md`; heights come from
  `--bk-control-sm|md|lg` (or a component token falling back to them). Exceptions: `bk-avatar`
  (`xs`–`xl`), `bk-swatch` (adds `xs`, a legend mark), `bk-dialog` and `bk-drawer` (add `full`).
- **One density.** There is no `density` attribute. Rows in lists, menus, nav, tables and panels get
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
  `--bk-space-components`. Change the rhythm in `tokens.ts` (or with the component token in CSS),
  not on an instance. If something needs tighter or looser spacing, it is a different structure
  (a component, a container region), not a gap override.
- **Alignment comes from regions, not attributes.** There is no `justify`. Container regions
  place their content: `header` + `actions` (title start, actions end), `footer` (actions at the
  end; block content such as a `div`/`bk-stack`/`bk-bar` fills the row). A free row with something
  at its end is a `bk-bar` (`slot="end"`). No `margin-inline-start: auto` hacks. `align` stays for
  cross-axis cases that depend on the content (baseline, start).
- **Typography** uses the registers `--bk-type-*`, `--bk-leading-*`, `--bk-tracking-*`, measures
  `--bk-measure-*`.
- **Events**: lifecycle events `open`, `close`, `toggle`, `cancel` do NOT bubble (like native
  <dialog>); `toggle` is a `ToggleEvent` (`oldState`/`newState`). Value/domain events (`input`,
  `change`, `select`, `remove`, `save`, `resize`) bubble. They are composed, except `change` (as the native
  `change`): a component that renders a field in its shadow root fires its own `change`. Events that navigate or
  choose are cancelable. Use `emit()`/`emitDetail()`/`emitLifecycle()` from internal/events.ts.
- **Slots**: `start`/`end` for leading/trailing content, `header`/`footer`/`actions`/`media` for
  regions, `heading` only where the content needs rich markup. Empty slots use no space (`SlotController`).
- **Headings**: elements that render a heading use `heading` (never `title`) and `level`.
- **Links**: any element with `href` renders a real `<a>` and passes `target`/`rel`/`download`.
- **Booleans** are bare adjectives with the default false. They never shadow platform members.
- **Required** fields show the marker visually and announce it (i18n `required`), not aria-hidden only.
- **Persistence**: layout state that the user can change (collapsed, open, sizes, chosen tab) persists with
  `persist-key` through `StateController` (internal/state.ts).
- **Interaction states, complete and consistent** (shared `interactive` styles in styles.ts):
  hover → `--bk-hover` (component token on top), only inside `@media (hover: hover)`; active →
  `--bk-pressed`; keyboard focus → `:focus-visible { outline: var(--bk-focus-ring);
  outline-offset: var(--bk-focus-offset) }` (`--bk-focus-offset-inset` inside clipping or
  scrolling containers); mouse focus → no ring; focus shows exactly once, on the focused part:
  containers (cards, panels, toasts, chips, segmented tracks) never show focus for a focused child;
  fields show focus on any focus (you type there): a strong border (`--bk-accent-solid`) and the soft
  halo `--bk-ring-focus`; hover on fields, checkboxes, switches → `--bk-line-hover` border; disabled →
  `--bk-disabled-opacity`, no hover, cursor not-allowed; selected/current → `--bk-selected` or
  accent-soft; invalid → danger tokens.
  Every interactive part is reachable and operable by keyboard (APG pattern where one exists).
- **Behaviour is separate from content.** Content components (forms, lists, viewers, menus of
  commands) render inline and know nothing about modality. Overlay components (`bk-dialog`,
  `bk-popover`, `bk-command-palette`, `bk-lightbox`) are behaviour wrappers around such content
  (`<bk-dialog bare>` for content with its own frame). Anything that a dialog shows must also be
  usable inline.
- **Stories never open overlays on load**: no `open` on dialogs/popovers/menus/palettes/
  lightboxes, no `play()` that opens them. Show the content inline and offer a button that opens
  it. The tests in `*.test.ts` test the behaviour in the open state.
- **Shared internals, no copies**: `srOnly`, `countBadge`, `focusRing`, `grip` (the focus of a divider),
  `fieldStyles`, `controlBox` (styles.ts; a button inside a field uses `--_bk-control-box-button-size` and
  `--_bk-control-box-button-radius`, so its gap is the same on every side and its corner is concentric),
  `SlotController` (slots.ts), `Typeahead` (typeahead.ts),
  `anchorPopover`/`setTriggerAria` (anchor.ts), `FormControl`, `LocalizeController`.
  `src/kit.ts` (`@bk2k/ui/kit.js`) makes some of them public for the controls that an app makes itself. A change of
  a kit export is a change of the API: write it in CHANGELOG.md under "Changes that need a line in the app".

## Conventions

- **Server rendering.** Every component renders on a server with `@lit-labs/ssr` (`make ssr`). There is no
  DOM on the server, and the element has no light DOM. A component creates an observer in a class field with
  `resizeObserver()` or `mutationObserver()`, and reads its light DOM in `willUpdate` or `render` through
  `lightDom(this)` (all in `internal/server.ts`). It reads the layout, `window` and `document` only after it is
  connected. In the browser a component renders over the HTML of the server; it does not hydrate it.
  A framework that hydrates (React) compares the attributes of its HTML. So an element writes no attribute on its host
  or on the children of the app when it connects. It sets roles and ARIA states through `ElementInternals`, looks
  through custom states (`:state(x)`) and values through `setHostVars`. A group asks each item of its family to show
  its state (`setGroupState()`). It does not write on the item. BUILDING.md ("Server rendering and hydration") lists
  each write that stays. `src/reflect.test.ts` checks the hosts.
- **Names put the family first, then the kind.** A field that accepts a value is `bk-input-<kind>`
  (`bk-input-text`, `bk-input-number`, `bk-input-date`). An item uses the name of its family
  (`bk-tabs-item`, `bk-steps-item`). A family with several kinds puts the family first
  (`bk-chart-line`, `bk-shell-app`, `bk-page-section`). A choice uses its ARIA name (`bk-select`,
  `bk-checkbox`, `bk-radio`, `bk-switch`). A single element without a family has a plain name
  (`bk-card`). Exported types and the component tokens use the name (`--bk-input-number-*`).
  The Storybook title is the name without `bk-` and without the word of its group (`Charts/Line`).
- One component per file: `src/components/bk-<name>.ts`, class `Bk<Name>`. Register it with
  `define("bk-<name>", Bk<Name>)` (guarded, injects tokens). Add an `HTMLElementTagNameMap` entry.
- `static properties` + `declare` fields + defaults in the constructor (no decorators).
- A new element has only the attributes that the app gave it (server HTML, hydration of a framework).
  A reflected property with a default uses `useDefault: true`: Lit does not reflect the default, and
  removing the attribute restores it. The default is also not in `changedProperties` of the first
  update: use `this.hasUpdated`, not `changed.get(x) !== undefined`, to identify the first update.
  A selector for the default value also matches the absent attribute: `:host(:is([size="md"], :not([size])))`.
  A subclass with another default overrides a getter that the constructor of the base reads
  (`defaultVariant` in `bk-chart-line`): Lit keeps the first value as the default. `src/reflect.test.ts`
  checks every element.
- JSDoc on the class is the documentation: description, `@tag`, `@slot`, `@csspart`, `@cssprop`,
  `@fires`, and for interactive components `@keyboard <keys> - <action>` (one per row; keys
  separated by `,`, chords with `+`) and `@a11y <text>` (roles, names, focus). `custom-elements.json`
  and the Storybook docs come from it. The docs page shows Keyboard and Accessibility in "Details and API".
- Shadow DOM with `delegatesFocus` for focusable controls; `:host([hidden]) { display: none }`
  comes from the shared `base` styles.
- Every component has `bk-<name>.stories.ts`: CSF3, `component: "bk-<name>"`, a `Playground`
  story driven by args, plus stories for variants/states/composition. Autodocs is on globally.
  Controls come from the manifest (.storybook/component-args.ts). Only a property that a control can
  drive and that shows on screen gets one. Tokens, slots, parts, events, read-only state, reset
  defaults and label overrides are documentation rows. A control that does nothing in the story is
  a bug: switch it off in the `argTypes` of the story (`control: false`) or make the story show it.
  Docs stories render inline (`docs.story.inline: false` separates the args table from the story).
- Keep the stories of elements that work together in one file and one Storybook entry. This applies
  to a group and its items, and to a marker and its list. The main element is `component`; the others
  are `subcomponents` (`bk-footnotes` with `bk-footnote` and `bk-footnotes-item`). Do not make a
  second entry for a part of the family.
- The stories of a component have one structure (`src/conventions.test.ts` checks it). Use the same
  name for the same thing and keep this order: `Playground`; `Variants`, `VariantsAndTones`, `Tones`,
  `Colours`; `Sizes`; the stories of its features; `States` (one story: the states of its
  properties and the interaction cells); the stories that put it in something (`InAForm`, `InACard`,
  `InADialog`, …); `Localized`; `Persisted`, `Tokens`. Usage guidance is a pair `DoX` + `DontX`
  (`DontX` directly after `DoX`, among the feature stories). The docs page shows the pair side by side under
  "Usage".
- The Storybook groups match the roles. Give a story the title `<Group>/<Name>`, the name in Title Case:
  `Layout` (arrangement, no surface), `Containers` (a surface), `Page` (the frame and the bands of a
  page), `Navigation`, `Actions`, `Forms`, `Display`, `Format` (a value
  in the locale of the page: elements and functions), `Conversation` (the parts of a chat), `Feedback`,
  `Overlays` (behaviour only: the inline content of an overlay is in the group of what it is,
  `bk-menu-list` in `Actions`), `Drag & Drop`, `Charts`. The order of the groups is in `storySorts` in
  `.storybook/main.ts`.
- Inside a group, the entries sort by the alphabet. Do not add an order for the entries of a group.
  Only `Foundations` keeps its order, because each of its pages uses the pages before it.
- Nothing defines an element that a module loads only with `import type`. Load it with a side-effect
  import (`import "./bk-x.js"`) next to the type import.
- A component loads an element that only an optional feature needs (a filter popover, a selection checkbox, a drawer
  on a phone) late. Use `LateLoad` (internal/late.ts), and start it when the feature is in use.
  `updateComplete` includes the load (`settling()`), so `settled()` waits for it. Hide the element until it is defined
  (`bk-drawer:not(:defined) { display: none }`). Icons stay static imports.
- Put the dynamic `import()` of a late element in `src/internal/late/<component>.ts` (a map from tag to loader).
  The component imports it as `#bk/internal/late/<component>.js`: `new LateLoad(lateParts, "bk-checkbox")`.
  The condition `bk-static` (a bundle without code splitting) resolves every such module to `internal/late/static.ts`,
  which loads nothing. Never write `import()` of an element in a component. The `imports` of package.json list the
  modules that the condition replaces. `tsconfig.json` (`paths`), `vitest.config.ts` and `.storybook/main.ts` map
  `#bk/…` to `src/`. `make bundle-size` measures two pages with and without the condition.
- A private `--_x` variable has a name that only its component uses (`--_bk-text-c`, not `--_c`).
  Private variables inherit into slotted content and into nested components. A variable that shared
  styles read has the name of the shared module (`--_bk-popup-bg`, `--_bk-interactive-hover`). A
  variable that a parent sets for its items has the name of the family (`--_bk-tab-h`).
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
  change that the user caused. Content that is already on the page shows without motion.
- A rule that shows something on focus uses a positive `:focus-within`. Do not use
  `:not(:focus-within)` to hide it: the pseudo-states addon rewrites that selector too, and then
  real focus hides the content.
- A subclass of `BkSortable` inherits the host `gap` of its base. Set `gap` explicitly when the rows
  set their own spacing.
- A container with arrow keys (an accordion, tabs, a list) checks that the focus is on its own element.
  The part name `trigger` is not enough: `bk-select` in a panel has this part too.
- No `style` attributes in templates: a strict CSP blocks them. Use `styleMap` or the CSSOM.
  Import `styleMap` from `internal/style-map.ts`: Lit's own `styleMap` writes the attribute on the first render.
- Do not use `:state()` inside `::slotted()`: the test runs crashed Chromium with it. A slotted element of the
  family shows its own state in its own styles (an `!important` rule of its shadow root wins over `::slotted`).
- Do not use `:host(:has(...))`: it does not match in Chromium. Set a custom state in
  `willUpdate` and select it (`bk-menu` sets `:state(described)`).
- **Whole pixels.** A box on a fraction of a pixel paints blurred edges, and a part inside it can
  be one pixel off centre (the knob of a switch, the dot of a slider). Avoid fractions:
  - Place a part that stays in one place with `inset-*` or a size, not with `translate`. A transform
    paints between the pixels; the box around it snaps to the pixels.
  - Draw a mark that must stay concentric (a dot, a ring) as a gradient in the background of its
    box, not as a child element. A size with a percentage also needs a gradient: `box-shadow`
    ignores it without an error.
  - Set `line-height` with the tokens `--bk-line-height-body|tight|heading|display`: the leading
    of the role at the size of the text, rounded up to whole pixels. Do not use the factors
    `--bk-leading-*` there. A height from a size times a factor needs `round(up, …, 1px)`.
  - Round a centred offset to whole pixels: `round(calc((line - icon) / 2), 1px)`.
  - Align an inline control to the top of the line (`vertical-align: top`), not to the middle.
  - Check the position with a pixel test (`bk-switch.test.ts`): a screenshot of the part, the edges
    of each colour, the same gap on each side.
- Add behaviour tests to `src/components/*.test.ts` (Vitest browser mode, real Chromium). The
  helpers that apps need too (`settled`, `chooseOption`, `fill`, `fillDate`, `toggle`) are in
  `src/testing.ts` (`@bk2k/ui/testing.js`). Keep them working when a control changes its shadow DOM.
- `getByRole` does not find a role or a name that `ElementInternals` sets. Assert them on
  `internals` in the tests.
- axe does not find a heading that `ElementInternals` sets. A page title that the user can edit needs
  a native heading element.
- `toast()` and `confirmDialog()` render in `document.body`. Inside a scope with its own look
  (`data-theme`, `data-bk-scope`, a look or a palette on an element), put a `bk-toast-group` or a `bk-dialog` in
  the scope.
- New component → also export it from `src/index.ts`, list it in USAGE.md and run `make tags`. The list of tags
  (`src/internal/elements.ts`) lets `define()` warn about an element of the library that no code defines.
- **Icons.** Each icon of the core set is a module (`src/icons/set/<name>.ts`). A module imports the icons that it draws:
  `make icons` writes the block of imports (`scripts/icon-imports.mjs`), and `make check` fails when a block is not up to
  date. Write an icon name out as a string, next to the word "icon". The script does not find a name that you build
  from parts. A test that names icons as an app does imports `../icons/core.js`. A test that draws a core icon without
  its import fails.
  An app needs no import: `bk-icon` loads a core icon late (`src/icons/load.ts`, written by `make icons`). An element
  of the library never relies on that: its icons are there in the first paint and on the server.

## Checks

Run checks only through these commands. Do not write your own chains of check commands.

| When | Command | Time |
|---|---|---|
| A change of code is complete | `make check` (types, generated parts), then `make test ARGS="<test files that cover the change>"` | seconds |
| To look at a visual change | `make visual ARGS="--filter=<story-id prefix>"` | under 1 min for one example |
| One check on some stories, when the change can break it | `make <check> ARGS="--filter=<story-id prefix>"` | seconds |
| All tests and all browser checks | the workflow `Check` on GitHub, on each push to `main` | on GitHub |
| To find a fault that GitHub reports | `make test ARGS="<file>"` or one check with `--filter` | seconds |

- **No full suite on this machine.** The workflow `Check` (`.github/workflows/check.yml`) runs all tests, the build, `ssr`,
  `perf`, `a11y`, `controls`, `states`, `bars` and `spacing` on all stories.
- A change of texts, styles or documents only needs no test run. Look at the result where it shows.
- For a change of code, run only the test files that cover it, once, when the change is complete. Do not run them after
  each edit. After a fix, run only what failed.
- After a push, go on with the work. Look at the result later: `gh run list --workflow=check.yml --limit=3`. If a run
  fails, fix it before other work. A release waits for a successful run.
- `make test` writes the full output to `.run/test.log` and prints only the failures and the result. For other checks,
  write long output to a file and print the failures and the last lines.
- `make verify` runs the types, the tests, the build and the browser checks on the uncommitted change
  (`--changed`, see `scripts/affected.mjs`). Use it only when a fault does not show in one check. It prints one line
  for each check. The full output is in `.run/verify/<check>.log`.
- A change to a shared file (`tokens.ts`, `base` in `internal/styles.ts`, `.storybook/`, the
  dependencies) touches all stories.
- The browser checks keep the result of each story in `.run/cache/<check>.json`. The key is the fingerprint of
  the story: a hash of the code that the Storybook build loads for it (`scripts/fingerprint.mjs`). A story with
  the same code as in an earlier run gets the result of that run and does not open again. So a run checks only
  the stories whose code changed, also when a shared file changed. A change of the script of a check empties
  its cache. Add `--no-cache` (`ARGS=--no-cache`) to check every story again.
- `make visual` compares the working tree with HEAD (`ARGS=--base=<ref>` with another commit). It makes a screenshot
  of each story at 1280 px in light and dark, and of the examples also at 1920 px (`wide`), where page widths and
  centring show. You do not make a baseline. Changed screenshots do not make the check fail. Look at each changed
  screenshot in `.run/visual/index.html`. Only stories that fail to render make the check fail.
- Never hide the scroll bars, in a screenshot, a test or a measurement. Playwright hides them on its own: start each browser with
  `ignoreDefaultArgs: ["--hide-scrollbars"]` (`SCROLL_BARS` in `scripts/storybook.mjs`). `make check` fails for a browser without it.
- `make visual` never checks all stories, also not before a release. Without `--filter`, it makes screenshots of the
  stories that the uncommitted change touches (`--changed`). It stops if these are more than 60: name the stories that
  show the change with `--filter`.
- The checks that measure find the faults, not the pictures. When you or the owner find a visual fault, add a test
  that measures it in the same commit as the fix.
- When the dev server of the checkout runs (`make start`), `make visual` makes the screenshots of the working tree
  from it and does not build. `ARGS=--build` builds Storybook instead.
- `make visual` keeps the screenshots of each source state in `.run/visual-cache/`, under a hash of the content
  of the sources. After a commit, HEAD has the pictures of the last run: the check builds nothing for HEAD. It
  builds the base only for the stories that are not in the cache.
- `make spacing` measures the spacing in every story, with the interaction states of the States stories in place.
  Text has a distance of at least `--bk-space-1-5` from the edge of a surface. A tint with round corners has a distance of
  at least `--bk-space-1` from a hairline. A picture in a tinted box with round corners fills it from edge to edge, or
  keeps a distance of `--bk-space-1` from each edge. In a list (`bk-tasks`, `bk-steps`, `bk-item-group`, `bk-accordion`) the ends and
  the chevrons of the rows end on one edge, also in nested lists. A container that scrolls
  down has no scroll bar across. Fix a problem in the component, not in the story.
  Mark an element that touches an edge on purpose (a picture that goes to the edge of a card) with
  `data-spacing-ok`.
- Measure a visual change. Do not only look at it: a screenshot does not show a gap of 4 px instead of 8 px.
  Measure the visible icons and text, not the boxes of the buttons: a ghost button has padding around its icon.
- Test each visual change at all viewport sizes: 390 px (phone), 768 px (tablet), 1280 px and 1920 px. Test each size
  in the light and in the dark theme. A change that looks correct at one width can break at another width.
- At each size, make sure that no text is cut off. Look for these faults:
  - Glyphs that the box clips (the top or the bottom of the letters, often with a display font or a tight line height).
  - An ellipsis or a cut where the room for the full text is there.
  - Text under another element, or text outside its container.
  A label, a heading, a brand and a button show their full text. Fix the cause in the component, not in the story.
- Measure that the edges of a page align at each width: the content of the header, of each band and of the footer start
  and end on the same lines.
- `make a11y`, `controls`, `states`, `bars` and `spacing` alone check all stories. Add
  `ARGS=--changed` or `ARGS="--filter=<prefix>"` to check fewer. `make visual` alone checks only the touched
  stories (see above).

How often (the checks use most of the time of a task):
- Run a check only when its result can change what you do next. Do not run a check after each edit.
- Do not run `make verify` or `make verify-all` for a commit or a release, and do not offer them as the next step.
- The owner looks at a change in Storybook. Measure a visual detail with one small test or one
  filtered check.

How to run them:
- Run `make verify` and every single check in the foreground, with a timeout of 600000 ms. Do not
  put it in the background. Do not poll with `sleep`.
- Run one check at a time. Two browser checks at once only compete for the memory.
- The checks do not use a URL. They build Storybook themselves, one build for each source state in `.run/sb/`,
  and use their own server. Only `make visual` uses the dev server of its own checkout when it runs.
- A page that hangs gets a fresh page after 90 s. `make verify` stops a check after 15 min and
  reports it as failed. Each check writes its progress (`… n of m`) every 30 s to its log. If a
  check fails this way, report it. Do not start it again unchanged.
- A check takes at most 4 parallel pages and runs with a low priority: the owner works on the same machine. Do not
  raise `--workers`. Use `--filter` for one component. The touched stories of a shared element can be hundreds.
- A crashed browser starts again by itself. If the machine is short of memory, add
  `ARGS=--workers=2`.
- The tests run in a network of their own (`scripts/own-network.mjs`). In the normal network, Chromium stops its requests when
  Docker starts a container, and a test file fails with "Failed to import test file".
- One check run at a time on the machine. `make verify`, `make test` and
  each browser check get a lock (`scripts/lock.mjs`). A run of another session waits and prints
  `waiting for another check run: …`. This is correct. Do not stop it. Do not work around it.
  A new run gets a lock whose process has stopped. The wait is part of the timeout of the tool
  call. If the call ends while it waits, run the command again. Do not run it in the background.
- The waiting runs form a queue. A quick run (some test files, a check with `--filter`)
  comes before a long one. Between its checks, `make verify` releases the lock for waiting quick runs.
- The sessions share one working tree, so `make verify` checks the change of all sessions. If the
  last run checked the same state, `make verify` prints its result again (`= the run of …`) and
  does not run the checks. Then do not run it again: the result is valid for your change.
- `.run/verify/`, `.run/visual/` and `.run/states/` are shared: the last run replaces the results of earlier runs.
  Read the logs of your run directly after it.
- What a change touches (`node scripts/affected.mjs` prints it): a change of a component touches
  its stories and the stories of components that render it (`<bk-x` in a template,
  `createElement("bk-x")`; a tag in a comment or a check like `closest("bk-x")` does not count).
  A change of some exports of a plain module (`focusRing` in `internal/styles.ts`) touches only
  the files that import them. A change of `tokens.ts`, `base`
  in `internal/styles.ts`, `.storybook/` (except `docs-page.ts`, `manager.ts`) or the dependencies
  touches all stories. A change of messages in `i18n.ts` touches only the files that use the
  changed keys. A change touches a test file as it touches a story file. It also touches a test file
  that imports a touched component.

Keep `--changed` exact. `scripts/affected.mjs` reads the source as text, so write it in the forms
that it reads:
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
with its licence text. The package contains the file, and `dist/standalone/` contains a copy.

- Before you add a dependency, an icon set, a font or copied code, check its licence. Use only permissive licences that
  allow redistribution in an MIT package: MIT, BSD, ISC, Apache-2.0, CC0, SIL OFL. Do not use GPL, LGPL, AGPL, MPL,
  a CC licence with NC or SA, or a part without a licence. Ask the owner about any other licence.
- A devDependency that only builds, tests or documents the library is not in the file. A part that `dist/`
  contains or bundles is in it (for example, Lit in `dist/standalone/`, the icons, the fonts).
- When you add, remove or replace such a part, update `THIRD-PARTY-LICENSES.txt` and the section "Licence" in
  README.md in the same change.
- A peer dependency is not in the package. Keep it out of the bundles: `bk-model-viewer` loads `three` at run time.

## Releases

- An app installs a release from npm: `"@bk2k/ui": "^<version>"`.
- `make release` pushes the tag. Then the workflow `Publish` (`.github/workflows/publish.yml`) publishes the tag on
  npm. It uses trusted publishing (OIDC): the repository contains no npm token. Do not run `npm publish` by hand.
- The same workflow makes the release page on GitHub. Its notes are the section of the version in CHANGELOG.md, and
  it has `dist/standalone/` as a zip. `make release` stops when CHANGELOG.md has no section for the version.
- An app can still install the tag from git: `"@bk2k/ui": "git+https://github.com/benjaminkott/bk2k-ui.git#v<version>"`.
- A release is a tag that contains the build. `dist/` and `custom-elements.json` are not in git on
  `main`. The release commit has them. Only the tag points to that commit.
- Make a release with `make release` (the version of `package.json`) or `make release VERSION=x.y.z`
  (a new version: the command sets it on `main` first). `make release ARGS=--dry-run` does all steps
  except the tag and the push.
- Before a release, push `main`. The workflow `Check` must pass for that commit: the command stops without it.
- The command releases only what is on `origin/main`, from a clean working tree. It runs the build, and it checks that each file that `package.json` exports is in the release.
- A change that an app needs is done when it is on npm and the app uses the new version.
- When npm shows the new version, send it to each app session that asked for a change in it.
- A message to an app names the template first: the example or the pattern for its screen, with the link to the public Storybook and the
  link to the code (BUILDING.md, "Start from an example"). Say that it is the template and which pages match. After that, name the
  elements. Do not send a list of elements alone: the app then puts them into its old structure.
- When an app builds a screen from an example, ask for screenshots of both side by side, and correct them before the owner sees the screen.
- A new example gets a row in the table of "Start from an example" in BUILDING.md (`make check` tests this).
- Do not update an app, and do not propose it. The owner changes the apps to a new version.
- Each release has a section in CHANGELOG.md: the changes that need a line in an app first, then the new things,
  the fixes and the smaller things. Write it before the release; the package contains it.
- Do not move or delete a released tag. Make a new version.
- Release only whole sets. The lead session puts tasks together into a set (fixes, requests of the apps, improvements), the
  owner knows the set, and it is checked once as a whole. Do not release after each task, fix or request. An app waits for
  the set. Release a single fix only when the owner asks for it.
  Requests that arrive during the preparation of a release are part of it, unless the owner asks for the release now.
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
- Use words only in their literal meaning. Do not use a verb in a figurative sense: write "contains",
  not "holds" or "carries"; write "controls", not "owns".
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
- Address the user as "you". Never write "we" or "I".
- Do not write "please". Give the instruction: "Enter a valid date."
- An error message says what went wrong and what the user can do. Do not blame the user.
  Write "Cannot load the image.", not "The image could not be loaded."
- An announcement for a screen reader says the new state ("Link copied"), not the gesture.
- Do not describe a part only by its look or its place ("the red button", "below").
- Put values in placeholders (`{count}`, `{item}`). Never join parts of a message in code.
- Use the ellipsis character "…" only for a process that runs ("Loading…").
- German: address the user with "Sie". Apply the same rules where the language allows them.

**Answers**
- Answer the owner in German. The texts of the library stay in English.
- Answer briefly and precisely: the result, the cause, the next step. Do not give long
  explanations. Do not repeat what the user already knows.
- Give a proposal with each question. Write the proposal so that the owner can accept it with one
  word. If there are more questions, number them and give each one its proposal.

**Work sequence**
- Each change of behaviour has a test in the same commit: a new feature, a new option and a fix. A fix has a test
  that fails without the fix. Run the test once without the fix to make sure. Test each path that the change adds,
  not only the main one. A change of texts or of documentation only needs no test.
- Make the changes first. Run `make check` and the tests that cover the change once, at the end of the task (see Checks).
- The owner confirms each visual change in Storybook. Commit after the confirmation.
- When you finish a visual change, give the owner the screenshots and the Storybook links:
  - Make screenshots of the stories that show the change with `make visual ARGS="--filter=<story-id prefix>"`.
  - Send the changed pictures from `.run/visual/current/` (and the pair from `.run/visual/base-*/`)
    with `SendUserFile`.
  - Give a link to each story on the dev server:
    `http://localhost:6020/?path=/story/<story-id>`. Start it with `make start` if `make status`
    shows that it does not run.
  - If no story shows the change on load (for example, the table of a chart), put the state into
    the link with `&args=<name>:<value>`. Or make a screenshot of the story on the dev server after the click
    that shows the change.
  - Then wait for the confirmation.
  - The dev server shows `main` only. The owner can check a story only after it is on `main`. Put the work of a
    worktree on `main` (`node scripts/worktree.mjs merge`) before you send the links. A change that the owner does not
    accept gets a new commit.
- Fix a problem when you see it. Do not only report it. Report only what you cannot fix, and say
  why.
- Commit when the owner accepts the task, and `make check` and the tests of the change pass. Commit to `main` and push
  `main` after each finished task. Do not make branches,
  except the temporary worktree branches of "Parallel work". Never push a branch. Never open a pull request.
- One task is one commit on `main`, so the owner can judge each step by itself.
- Start the subject of a commit with the affected component, file or area, followed by a colon.
  Use the names of the repository: `bk-dialog:`, `Site:`, `AGENTS.md:`, `Examples/Library:`.
  Do not use Conventional Commit prefixes such as `feat:`, `fix:` or `docs(site):`.
- The subject has at most 72 characters. It names the main change of the task in English and in the
  present tense: `bk-dialog: modal dialogs sit one level above the page base`.
- Put the details in the body, after one blank line: one line for each change, starting with `- `.
  Wrap the body at 72 characters.
- Do not join changes with semicolons in the subject. A second topic goes in the body, or it is a
  second commit.
- Keep the subject specific. Avoid subjects such as `Fix bugs` or `Update docs`.
- Release commits use `Release v<version>`.
- A commit message has no `Co-Authored-By` line and no other line that names a tool or an agent.

**Parallel work**

When several agents work at the same time, each one works in a temporary worktree of its own. Then no agent sees the
half-done files of another, and a finished task goes to `main` at once.

- The lead session makes the worktree: `node scripts/worktree.mjs new <task>`. It is in `../bk2k-ui-wt/<task>` on the
  local branch `wt/<task>`, from `main`, with a link to `node_modules`. Give the agent this path.
- The agent works only in its worktree. Before it commits, it runs `make check` and the test files that cover its change, once.
  It runs no other check (no visual, a11y, states, spacing, bars, controls, ssr, verify): GitHub runs them after the push.
- The agent checks its work visually instead: it makes screenshots of its stories from the dev server
  (`http://localhost:6020/iframe.html?id=<story-id>&viewMode=story`) with a small Playwright script and looks at the
  pictures, in light and dark and at the widths that matter. That uses no lock.
- The agent commits its task on `wt/<task>`, with one or more commits, and reports. It never pushes and never opens a
  pull request.
- The lead session puts the task on `main` as one commit and removes the worktree:
  `node scripts/worktree.mjs merge <task> "<commit message>"` (the message can contain line breaks). The script runs
  `make check` on the squash before it commits. The lead session sends a rebase conflict back to the agent of the task.
- Shared files: the agent edits only its own lines in `src/i18n.ts`, `src/i18n/de.ts`,
  `src/index.ts`, `USAGE.md`, `BUILDING.md` and `package.json`. Only the lead session writes `CHANGELOG.md`.
- If the agent makes screenshots, it starts its own Storybook on a free port 60xx and stops it after. If the machine is
  short of memory, the agent makes no screenshots.
- The lead session merges small worktrees first. It resolves a conflict in USAGE.md row by row.
- Before a release, the lead session pushes `main` and waits for a successful run of the workflow `Check`.

**Examples**
- Examples are generic. An example shows no real app, product, brand, project or person.
- An example app has a short invented name: one word, two or three syllables (`Paylark`, `Tallyway`, `Lemonwave`).
  Do not name it "Example …" or after its kind ("Example Records"). Check that the name is not a known brand or product.
- A demo that shows apps, projects or services uses the demo logos (`src/stories/demo-logos.ts`). A mark has
  three shades. Its forms: the colour of the text, the accent of the theme, two colours of the theme or its own colours. They
  are not in the package.
  `Examples/Demo Logos` shows them. Add a logo as a module in `src/stories/demo-logos/`, not in one example. An example
  imports only the logos that it draws (`demo-logos/<name>.js`).
- [LOGOS.md](LOGOS.md) tells how a project makes its own logo and icons by the scheme of the demo logos.
- An example imports each element that it renders (`components/bk-x.js`), never `index.js`: its page on the site loads
  only these. `make icons` writes the imports of its icons.
- The same applies to the content of stories, tests and documentation: use neutral names
  (`backoffice`, `Alex Rivera`, `example.com`). Code, docs and commit messages also never name a real app, brand or
  product.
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
- If the knobs cannot make a look, add a knob to `tokens.ts`. Do not set a derived token by hand.
- Add a new knob to the list in BUILDING.md ("Look of an app") and to USAGE.md.
- Declare a knob that the scope block reads (scales) in `:root`. An optional knob stays
  undeclared: components read it through a fallback, so it inherits through scope roots.
- If the structure causes a problem, change the library. Do not correct it with calculations or
  with CSS in one app.
- The library keeps components that no app uses yet. Do not remove a component, and do not
  propose to remove it, only because no app uses it. Options of a component are different:
  remove an option that nothing uses.
