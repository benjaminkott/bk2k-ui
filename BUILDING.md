# @bk2k/ui: building screens

This file explains how to build a good screen with `@bk2k/ui`. It is in the package
(`node_modules/@bk2k/ui/BUILDING.md`).

- **BUILDING.md** (this file): the decisions, the rules of the look and recipes to copy. Read it
  before you build a screen.
- **USAGE.md**: the reference. It lists every element, the tokens and the setup.
- **custom-elements.json**: the full API of every element. Look up each attribute there.

The recipes come from the stories `Patterns/*` and `Examples/*` in the
[public Storybook](https://benjaminkott.github.io/bk2k-ui/storybook/). Open them to see the recipes run.

## Work order

1. Write the job of the screen in one sentence. For example: "The user finds a record and
   releases it." If you cannot write the sentence, ask.
2. Choose the frame (see [Choose the frame](#choose-the-frame)).
3. Look for an example that is close to your app (see [Start from an example](#start-from-an-example)). If there is one, it is the
   template. Else choose the recipe that fits the job. Copy its skeleton and fill it.
4. Look up each attribute in `custom-elements.json` before you use it. Do not guess. An unknown
   attribute does nothing and causes no error.
5. Look at the result in a browser at 1440 px, 1024 px and 390 px, in light and in dark.
6. Go through [Before you call a screen done](#before-you-call-a-screen-done). Fix each point that
   fails.

## Start from an example

The examples are complete apps and sites. They are public: open one in a browser, and take its code from the repository. They are
not in the npm package. When one of them is close to your screen, it is the template. Do not rebuild it from its parts or from memory.

1. Open the example and the pages that match your screen. Choose its other stories in the side bar.
2. Copy the structure and the order of its markup, and its stylesheet `bk.css` (the look and the grids).
3. Put your data in. What your app has in addition gets a place in this structure. What it does not have goes away.
4. Make a screenshot of your page and of the example at the same size (1440 px and 390 px), and put them side by side. Each difference
   comes from your data, or you correct it. Make both with visible scroll bars ([Screenshots and browser tests](#screenshots-and-browser-tests)).

| Your app | Example | Code |
|---|---|---|
| An app that works with a device and its pictures: a camera, a library, an editor | [Driftdeck](https://benjaminkott.github.io/bk2k-ui/storybook/?path=/story/examples-driftdeck--shoot) | [driftdeck](https://github.com/benjaminkott/bk2k-ui/tree/main/src/stories/examples/driftdeck) |
| An app with a dashboard, projects, a gallery and settings | [Studio](https://benjaminkott.github.io/bk2k-ui/storybook/?path=/story/examples-studio--dashboard) | [examples.stories.ts](https://github.com/benjaminkott/bk2k-ui/blob/main/src/stories/examples/examples.stories.ts) |
| Analytics: numbers, charts, reports, alerts | [Metrics](https://benjaminkott.github.io/bk2k-ui/storybook/?path=/story/examples-metrics--overview) | [metrics](https://github.com/benjaminkott/bk2k-ui/tree/main/src/stories/examples/metrics) |
| Collections and their entries, the header in the sidebar | [Library](https://benjaminkott.github.io/bk2k-ui/storybook/?path=/story/examples-library--collection) | [library](https://github.com/benjaminkott/bk2k-ui/tree/main/src/stories/examples/library) |
| Work with an assistant: conversations, tasks, usage | [Workbench](https://benjaminkott.github.io/bk2k-ui/storybook/?path=/story/examples-workbench--conversation) | [workbench](https://github.com/benjaminkott/bk2k-ui/tree/main/src/stories/examples/workbench) |
| The backend of a website: a page tree, an editor in panels, media | [Pages](https://benjaminkott.github.io/bk2k-ui/storybook/?path=/story/examples-pages--page-layout) | [pages-editor](https://github.com/benjaminkott/bk2k-ui/tree/main/src/stories/examples/pages-editor) |
| The settings of a device, with a store for its apps | [Tilewick](https://benjaminkott.github.io/bk2k-ui/storybook/?path=/story/examples-tilewick--apps) | [tilewick](https://github.com/benjaminkott/bk2k-ui/tree/main/src/stories/examples/tilewick) |
| A small desktop app that sets up a device | [Marblefinch](https://benjaminkott.github.io/bk2k-ui/storybook/?path=/story/examples-marblefinch--overview) | [marblefinch](https://github.com/benjaminkott/bk2k-ui/tree/main/src/stories/examples/marblefinch) |
| The site of a product: pricing, changelog, contact, sign-up | [Acme](https://benjaminkott.github.io/bk2k-ui/storybook/?path=/story/examples-acme--home) | [site](https://github.com/benjaminkott/bk2k-ui/tree/main/src/stories/examples/site) |
| A product page with plans and questions | [Marketing](https://benjaminkott.github.io/bk2k-ui/storybook/?path=/story/examples-marketing--default) | [marketing](https://github.com/benjaminkott/bk2k-ui/tree/main/src/stories/examples/marketing) |
| A landing page for developers, centred | [Launch](https://benjaminkott.github.io/bk2k-ui/storybook/?path=/story/examples-launch--default) | [launch](https://github.com/benjaminkott/bk2k-ui/tree/main/src/stories/examples/launch) |
| A landing page for people who are not experts | [Household](https://benjaminkott.github.io/bk2k-ui/storybook/?path=/story/examples-household--default) | [household](https://github.com/benjaminkott/bk2k-ui/tree/main/src/stories/examples/household) |
| A use-case page, quiet and editorial | [Solution](https://benjaminkott.github.io/bk2k-ui/storybook/?path=/story/examples-solution--default) | [solution](https://github.com/benjaminkott/bk2k-ui/tree/main/src/stories/examples/solution) |
| A site that lives on its photos | [Harbour](https://benjaminkott.github.io/bk2k-ui/storybook/?path=/story/examples-harbour--home) | [harbour](https://github.com/benjaminkott/bk2k-ui/tree/main/src/stories/examples/harbour) |
| A shop and a company site | [Thimbleoak](https://benjaminkott.github.io/bk2k-ui/storybook/?path=/story/examples-thimbleoak--home) | [thimbleoak](https://github.com/benjaminkott/bk2k-ui/tree/main/src/stories/examples/thimbleoak) |
| The site of an open-source foundation | [Commons](https://benjaminkott.github.io/bk2k-ui/storybook/?path=/story/examples-commons--home) | [commons](https://github.com/benjaminkott/bk2k-ui/tree/main/src/stories/examples/commons) |
| A loud site in one brand colour | [Records](https://benjaminkott.github.io/bk2k-ui/storybook/?path=/story/examples-records--home) | [records](https://github.com/benjaminkott/bk2k-ui/tree/main/src/stories/examples/records) |

The patterns show one part of an app (a sign-in, an inbox, an empty state): [Patterns](https://benjaminkott.github.io/bk2k-ui/storybook/?path=/story/patterns-dashboard--movable-cards) in the
same Storybook, with their code in [src/stories/patterns](https://github.com/benjaminkott/bk2k-ui/tree/main/src/stories/patterns).
A recipe below names its story: search for the name there.

## Choose the frame

| The screen | Frame | Main content |
|---|---|---|
| A website, a documentation page, a landing page | `bk-shell-app`, top `nav` (recipe "Site frame") | `bk-page-hero`, then `bk-page-section`s |
| An overview of records, a settings page, a form | `bk-shell-app` | `bk-stack` with `bk-page-header` first; the document scrolls |
| A tool with panes that scroll on their own: list and detail, an editor, a chat | `bk-shell-app` | `bk-split`, `bk-pane` or `bk-columns`; the shell fills the viewport |
| One task without navigation: sign in, onboarding, an error page | `bk-shell-centered` | the form or the message |

- **The sidebar contains the sections of the app**, not the records. A list of 20 records in the
  sidebar repeats the content and shows no overview. Show records as content: a table or a list.
  A section with a few records that the user sets up one by one can show them in the `nav-panel` (recipe "Sections and records").
- **The aside is closed by default.** A log, a job queue or help is something the user looks at
  sometimes. Open it with a `data-aside-toggle` button. Do not let it use a third of every screen.
- **One frame for the whole app.** Do not mix a scrolling page and a workspace in one view.
- **Columns flow on a narrow screen.** A `bk-columns` directly in the shell flows while the shell is narrow (it shows
  the drawer), or while the columns are narrower than `stack-above`. The shell is then a page: the document scrolls,
  the header stays in view, and `scroll-key` restores the position. Do not change the workspace with CSS of the app.

## Floating actions

Wrap a normal button or toolbar in `bk-float` to place it over a page. The default is the bottom-end
corner of the viewport, with safe-area clearance; `placement="top-start|top-center|top-end|center-start|center-end|bottom-start|bottom-center|bottom-end"`
uses logical start/end, including RTL. Keep the wrapper in the appropriate theme scope and in a sensible
DOM order. Reserve room so it does not cover important content. It does not move focus or add a role.
For a floating group with a surface, compose `bk-surface layer="overlay"` inside the wrapper.
`contained` places it inside the nearest positioned ancestor (`position: relative`), without viewport safe areas.

```html
<bk-float>
  <bk-button variant="solid" tone="accent">Upload documents</bk-button>
</bk-float>
```

## Choose the container

| You need | Use | Not |
|---|---|---|
| A band of a page, edge to edge | `bk-page-section` | a `bk-card` as wide as the page |
| A group of fields or facts with a heading | `bk-card heading="…"` | a `div` with a border |
| A pane in a workspace: heading, toolbar, a body that scrolls, a footer | `bk-panel` | a `bk-card` with your own scroll box |
| A table | `bk-table surface`, one element. A table in a card with a heading and other content: `bk-card heading="…"` around `bk-table` | a `bk-card padding="none"` around a table; a table on the bare page next to cards |
| A row of label and value pairs | `bk-facts` | a grid of `bk-text` |
| Rows of records | `bk-table` (many columns) or `bk-item-group` (one title and one description) | a stack of cards |
| A bordered list of rows | `bk-item-group surface divided`, one element | a `bk-surface bordered` or a `bk-card` without a heading around a `bk-item-group` |
| A note that matters now | `bk-alert` | a block of help text |
| Nothing to show | `bk-empty-state` | an empty card |

- Put a container around content only where the content needs a surface. Content on the page
  needs no card.
- Do not nest cards. A card inside a card is a `bk-item-group`, a `bk-facts` or a `bk-fieldset`.
- A dialog, a drawer, a popover and a panel are surfaces already. Do not put boxes into them: a list in a dialog is
  `bk-item-group divided` without `surface`, and its groups have a `heading`. Use a surface in an overlay only for one thing that
  the user picks up or chooses, for example a tile.
- A modal layer (`bk-dialog`, `bk-drawer`, `bk-command-palette`) is one level above the page base. It has the colour of
  a card on the page: white in the light theme, one step lighter than the page in the dark theme. Its content steps
  up one level from it: a card in a dialog is one step lighter than the dialog in the dark theme. A popover and a
  `floating` dialog have no backdrop: they are one step lighter than a card (the overlay layer). The story "Foundations/Layers" shows each layer with its token and its level.
- The content of a popover and of a `floating` dialog steps up from the colour of the overlay, as in a
  `bk-surface layered`. A card in a popover is one step lighter than the popover in the dark theme. Do not add `layered` in an overlay. The overlay derives again only the tokens that depend on the level
  (surfaces, lines, muted text). The other tokens of the app pass into the overlay.
- Many equal things (files, variants, plates) are rows of one table or tiles of one `bk-grid`. They
  are not one tall card each.

## Choose the figure

| You show | Use | Not |
|---|---|---|
| One number that matters, with its change | `bk-stat` (a row of them in `bk-stat-group`) | a big `bk-text` |
| A part of a limit (a quota, a budget) | `bk-meter` | a progress bar |
| The level of a microphone now | `bk-audio-level` | `bk-meter`, which renders for each value |
| The loudness of a recording over the time | `bk-audio-waveform` (with sound: `bk-audio-player`) | `bk-chart-line`, `bk-chart-sparkline` |
| The tracks and clips of a video or a sound that the user edits | `bk-sequence` with `bk-sequence-track`s | `bk-timeline`, which is a list of events |
| The preview of a film, a slide or a page with a fixed ratio, with guides or grips over it | `bk-stage` | `bk-image-viewer` (a picture that the user zooms), `bk-video` (a video with its own controls) |
| Things in a picture that the user moves, resizes and turns (an editor of films, slides or posters) | `bk-transform` in the slot `overlay` of `bk-stage` | `bk-crop` (a part of one picture) |
| Play, pause and step in a film or a song that the app plays itself | `bk-transport` | `bk-audio-player` (one sound file), `bk-video` (one video file) |
| Parts of one whole | `bk-chart-stacked-bar` (`max` and `rest-label` for what is missing, `show-total` for the sum) | a pie chart |
| A start, steps up and down, an end (old salary → raises → new salary, gross → deductions → net) | `bk-chart-bridge` (`end-label`; a colour per step with `slot`; `min` when the steps are small against the start) | a stacked bar, a table of differences |
| Values over time | `bk-chart-line` | a column per day |
| Values of categories | `bk-chart-bar` or `bk-chart-bar-list` | a table with bars drawn by hand |
| A value against a reference (a market median, a target), one row for each measure | `bk-chart-bullet` (`better`, `neutral`; the same `max` for rows of one unit) | a bar chart of the value and the reference, a gauge |
| Many rows, each above or below one line (the market, the plan, the month before) | `bk-chart-deviation` in a column of `bk-table` (the same `max` on all rows) | several columns of percentages, a chart in each row |
| An explanation: a flow, the parts of a system, a sequence of messages, a comparison of products, the places of an interface | `bk-diagram` (the text between the tags, or `source` from your numbers) | a hand-drawn SVG, an image of a slide |

- A chart shows data that changes and that the user reads exactly (tooltips, a table for screen readers). A diagram
  is an explanation: a fixed picture with words. When the numbers of a diagram are the point, use the chart.
- Set the slot (`slot=1` … `8`) of a step of a bridge and of a node of a diagram to the series that means the same
  thing in your other charts. The same thing has the same colour on every screen.
- Set `zoomable` on a dense diagram in a narrow column.

## Composition model

**Start without visual properties.** Choose elements, nest them and assign their content to slots. A normal
composition needs no `align`, `padding`, `size`, `cols`, `min` or local token overrides. Layouts remove
browser block margins from direct native headings, paragraphs and lists. Their gap supplies the spacing; content components keep their own semantic spacing. A default `bk-grid` fills its row
with the items it has and stacks them when they no longer fit. Container regions place their content;
`bk-lines`, `bk-stack`, `bk-grid`, `bk-bar`, `bk-progress` and `bk-meter` fill a footer row. Keep visual properties for a deliberate
layout requirement, not to repair the default composition. If the default needs a correction, fix the library.

The interface is composed, never configured into big components. Every component has exactly one
role:

| Role | Provides | Examples |
|---|---|---|
| **Container** | a surface: layer background, border, shadow, radius, padding | `bk-surface`, `bk-card`, `bk-panel`, shell regions, the modal surface of `bk-dialog`, the popover surface |
| **Content / control** | function, no surface of its own | `bk-nav`, `bk-tabs`, `bk-listbox`, `bk-menu-list`, `bk-calendar`, form fields, charts, `bk-stat`, `bk-image-viewer`, `bk-image-tile`, `bk-command-menu`, `bk-kbd-shortcuts` |
| **Behaviour** | invisible behaviour around content | `bk-dialog` (modal), `bk-popover` (anchor, light dismiss), `bk-tooltip`, `bk-toast-group` (region) |
| **Layout** | arrangement, no surface | `bk-stack`, `bk-lines`, `bk-cluster`, `bk-bar`, `bk-grid`, `bk-form-row`, `bk-columns`, `bk-split`, `bk-stage` |

- Content never has a card look (no background, border, shadow or outer padding of its own). Put
  it in a container. Controls keep their control box (the border of a field, the fill of a
  button). That is not a surface.
- Anything an overlay shows exists as inline content first: select → `bk-listbox`, date picker →
  `bk-calendar`, menu → `bk-menu-list`, palette → `bk-command-menu`, lightbox → `bk-image-viewer`,
  toast → `bk-toast`.
- **An announcement that needs a decision is a toast.** It floats and stays usable over a modal dialog. Call
  `toast(message, { actions })`. For a countdown in the text, call `update()` with `silent: true` and the same `actions`.
- **Modal stacks use the native top layer.** Dialogs and drawers may be nested or siblings. Open
  each with `show()`. Escape, the backdrop, the close button, `data-close` and a `method="dialog"`
  form close only the current modal. A prevented `cancel` keeps it open without dismissing the
  modal underneath. Closing returns focus to the opener in the previous modal.
- **Spacing is global.** Layout primitives have no `gap` attribute. `bk-stack` uses
  `--bk-space-flow`, `bk-lines` `--bk-space-lines`, `bk-cluster` `--bk-space-cluster`, `bk-grid`
  `--bk-space-components`. A stack of cards, surfaces or panels (also mixed) uses `--bk-space-components` too.
  Only direct children without `hidden` count; wrappers form their own structure and are not inspected for containers.
  A grid of text-box fields and a `bk-form-row` use
  `--bk-space-flow` in both directions. The relationship sets the rhythm, not the direction. If something needs other spacing, it is a different structure (a
  `bk-lines` instead of a `bk-stack`, a region of a container).
- **Alignment comes from regions.** There is no `justify`. Container regions place their content:
  `header` + `actions` (the title at the start, the actions at the end), `footer` (the actions at
  the end). A region arranges several elements in a row: give each element the slot (`header-end`, `actions`, `breadcrumbs`). Do not wrap them in a `bk-cluster`: the region then cannot see its last element (the shell aligns a ghost button at the end with the edge). A free row with something at its end is a `bk-bar` (`slot="end"`). Content of `slot="start"` keeps its width and the default content fills the rest (previous button, field, next button). A centred row (category
  links, call-to-action buttons) or a centred introduction comes from a centred band
  (`<bk-page-section align="center">`) or from a container that centres (`bk-page-hero`,
  `bk-empty-state`, `bk-shell-centered`). An end-aligned sum or footnote is the `end` slot of a `bk-bar`.
- **Containers start their own alignment.** A card, surface or panel inside a centred band reads from the start;
  its nested stacks and clusters also start there. Explicit alignment inside the container still applies.
  `--bk-padding-container` sets the default inset of cards, surfaces and panels (including panel regions).
  Component padding tokens and `padding="sm|lg|none"` of a card or a surface override it.
- **Tables inherit the content inset.** A table in a card, panel, surface or ordinary dialog aligns its
  first and last cell text with the other content, also through `bk-stack` and other layout wrappers.
  No `flush` or local edge token is needed. A table with its own `surface` keeps its own cell inset.
  A card with `padding="none"` still supplies its region inset, so the rows reach the edges while their text
  stays aligned with the heading. A bare dialog supplies no inset; its content owns its frame.
- **There is one density.** No component has a `density` attribute. Rows read their padding from
  `--bk-row-pad`.

- **Panel heads grow with their content.** In an expanded `bk-panel`, the heading and description wrap
  instead of ending in an ellipsis. Header actions move below the title column when they no longer fit;
  the action group can wrap too. Do not truncate a title or move actions into the body to repair a narrow
  panel. The collapsed side strip keeps its compact vertical heading.

- **Bars adapt after content changes.** Mark optional content with `data-bar-priority` and text that
  should stay whole with `data-bar-uncut`. A `bk-bar` refits edited text, nested content, priority changes
  and resized controls without an app resize handler. Only items hidden by the bar come back automatically;
  an item hidden by the app stays hidden. `updateComplete` includes the scheduled fit.

- **One-line clusters distribute the loss.** In `bk-cluster nowrap`, a visible direct child with
  `overflow="ellipsis"` gives way while its siblings keep their width. `data-bar-uncut` makes such a
  text give way last. Changing `overflow` or `hidden` updates the distribution; a nested cluster
  decides for its own children. Without a visible cut text, the row uses ordinary flex shrinking.

- **Footer content owns a row.** Native blocks (`p`, `section`, `nav`, lists and other block content),
  `bk-stack`, `bk-lines`, `bk-grid`, `bk-bar`, `bk-composer`, `bk-progress` and `bk-meter` fill the footer
  width in cards, panels, panes, dialogs and drawers. A `bk-progress` or `bk-meter` with `variant="ring"` keeps
  its size. Direct native headings, paragraphs and lists have no browser block margins;
  the footer gap supplies their spacing. Buttons stay at the end on the following row. To place text
  and actions beside each other, compose a `bk-bar slot="footer"` instead of adding local flex rules.

- **Sizes in attributes are steps, never lengths.** A width (`bk-grid min`, `bk-columns start-width`, `data-min` of a
  pane) is `2xs`, `xs`, `sm`, `md`, `lg` or `xl` (`--bk-width-2xs` … `--bk-width-xl`: 128, 160, 200, 240, 320, 400 px). A width
  where a layout changes (`stack-below`, `float-below`, `split-above`, `breakpoint`) is `sm`, `md`, `lg` or `xl`
  (`--bk-breakpoint-*`: 480, 640, 960, 1200 px). A pane minimum can also be a percent. An app changes a step in its
  bridge file, not on an instance.

- **The content selects the grid minimum.** A default `bk-grid` of only cards uses `--bk-grid-card-min` (three
  columns in a page), a grid of only `bk-feature` items uses `--bk-grid-feature-min`, a grid of only `bk-stat` items
  uses `--bk-grid-stat-min`. A `ratio` row of one picture
  beside one block of text is a media row: its narrowest column is at least `--bk-width-panel` wide, and the text
  is centred on the picture. Set `min` only for a deliberate other count, for example four small product cards in a row.

- **Comparable cards share their content lines.** A default `bk-grid` of direct cards with a header,
  body and footer aligns those regions within each row. Longer headings and descriptions grow the shared
  header track; content and footer actions stay aligned without fixed heights. In one column each card
  keeps its natural height. Cards with media, an eyebrow, spans or `padding="none"`, mixed grids,
  `ratio`, `variant` and explicit non-stretch alignment keep their ordinary layout.

- **Grid tokens remain live.** Changing `--bk-grid-min` or `--bk-grid-field-min` through CSS updates
  column states, span limits and shared rows even when the grid keeps its width and height. There is
  no app resize handler to call. Items with `display: none` do not count when deciding whether the
  visible content is one column; a lone visible item does not stay sticky.

- **A component grid and its actions share the component rhythm.** Put the content grid and a
  `bk-bar` in a single-column `bk-grid cols="1"`. The outer grid supplies the same component distance
  as the content grid, and the bar's `end` slot places the actions. A direct button in a text stack
  would stretch across the row and use the closer text-flow distance. `Layout/Grid → Tokens` shows
  this composition without a local gap override.

## Own controls

Compose first. A screen needs its own control only when no composition of elements provides it. Build that control from
the kit of the library (`@bk2k/ui/kit.js`, list in USAGE.md). It then behaves and looks like the controls of the
library.

- A form field extends `FormControl` and implements `control`, `formValue()`, `resetValue()` and `restoreValue()`.
  It renders its control in `fieldTemplate`, so the label, hint, error and required marker are the same as in
  `bk-input-text`.
- Styles start with `base` and `fieldStyles`. A clickable part has `class="interactive"` (styles `interactive`). Do
  not write your own hover, focus or disabled rules.
- Every visual value reads a token (`--bk-*`). Do not hard-code a colour, a radius, a space or a font size.
- A control that draws on a canvas reads a colour with `resolveColor(el, "--bk-accent-solid")` and draws again in
  `observeColors(el, draw)`. Do not read a token with `getPropertyValue()`: it returns an unresolved expression.
- Fire events with `emit()`: `input` and `change` bubble, as on a native control. `input` crosses shadow roots,
  `change` does not. So the `change` of a field inside your control stays inside it: listen to it in the shadow root
  and fire the `change` of your control (with its own detail). The `input` of an inner field crosses: stop it in the
  shadow root if your control fires its own `input`.

```ts
import { css, html } from "lit";
import { FormControl, fieldTemplate, describedBy, fieldStyles, base, emit } from "@bk2k/ui/kit.js";

class AppCodeField extends FormControl {
  static properties = { ...FormControl.properties, value: {}, label: {}, hint: {} };
  declare value: string; declare label: string; declare hint: string;
  static styles = [base, fieldStyles, css`:host { display: block; }`];

  protected get control() { return this.renderRoot?.querySelector("input") ?? null; }
  protected formValue() { return this.value || null; }
  protected resetValue() { this.value = this.getAttribute("value") ?? ""; }
  protected restoreValue(state: string) { this.value = state; }

  render() {
    const error = this.validationText;
    return fieldTemplate({
      label: this.label, hint: this.fieldHint(this.hint), error, required: this.required,
      requiredText: this.requiredText, labelFor: "control",
      control: html`<input id="control" .value=${this.value} ?required=${this.required} ?disabled=${this.isDisabled}
        aria-describedby=${describedBy(this.fieldHint(this.hint), error) ?? ""}
        @input=${(e: Event) => { this.value = (e.target as HTMLInputElement).value; emit(this, "input"); }}>`,
    });
  }
}
customElements.define("app-code-field", AppCodeField);
```

## Server rendering and hydration

A framework that hydrates (React 19) compares the attributes of the server HTML with its own render. Most elements
write no attribute on their host or on the children of the app when they connect. Roles, ARIA states and looks go
through `ElementInternals` and custom states (`bk-segmented-item:state(checked)`). A group gives the state to the
items of its own family, and each item shows it in its shadow root.

Some elements still write attributes. The table lists the writes when the element connects and after its first
layout. Writes after an action of the user are not in it. Prevent a mismatch in one of two ways:

- Write the same attributes in the server HTML. The element then changes nothing.
- Put `suppressHydrationWarning` on the element that gets the attribute. It covers only the attributes of that
  element, not of its children.

| Element | Writes on | Attributes | When |
|---|---|---|---|
| `bk-alert` | host | `tabindex="-1"` | with `autofocus`, until the focus leaves |
| `bk-dialog` | host | removes `role`, adds `alert` | with `role="alert"`; write `alert` instead |
| `bk-text` | host | `role="heading"`, `aria-level` | with `level`: tools that read only the DOM then find the heading |
| `bk-toast-group` | host | `popover="manual"` | always |
| `bk-tree` | each `bk-tree-item` | `tabindex` (roving focus) | always |
| `bk-radio-group` | each `bk-radio` | `checked`, `tabindex` (roving focus) | always |
| `bk-item-group` | each `bk-item` and its controls | `tabindex` | with selection or navigation |
| `bk-toolbar`, `bk-menu-bar` | each control | `tabindex`; `bk-menu-bar` also `role="menuitem"` and `role="none"` | always |
| `bk-button-group` | each `bk-button` | `pressed`, `tabindex`, `disabled` | in toggle mode |
| `bk-chip-group` | each chip | `role`, `aria-selected` or `aria-pressed`, `tabindex`, `data-bk-collapsed` | always; `data-bk-collapsed` with `max` |
| `bk-breadcrumbs` | the last crumb | `aria-current="page"` | when no crumb has `aria-current` |
| `bk-fieldset`, `bk-input-group` | each control | `disabled` | while the group is disabled |
| `bk-form-steps` | each step; each `bk-steps-item` in `progress` | `hidden`, `inert`, `disabled`; `hidden`, `state` | always |
| `bk-tabs` | host | `value` | when the app leaves it out: render `value` in the server HTML |
| `bk-tabs-panel` | host | `hidden="until-found"` on a closed panel (find in page and `beforematch` need it); `tabindex="0"` | always; `tabindex` only when the panel has none: write it in the server HTML |
| `bk-carousel` | each `bk-carousel-item` | `inert` | on the items out of view |
| `bk-split` | host and each pane | host: `axis`, `stacked`, `floating`; panes: `inert`, `data-collapsed`, `data-floating`, `data-unshown` | after the first layout, by the width and the sizes |
| `bk-bar`, `bk-overflow` | children | `hidden` | on the children that do not fit |
| `bk-menu`, `bk-popover`, `bk-tooltip` | a native trigger | `aria-haspopup`, `aria-expanded`; `bk-tooltip`: `aria-description`, `aria-keyshortcuts`, removes `title` | always; a `bk-button` or `bk-link` trigger gets none |
| `bk-lightbox` | the images and links | `role="button"`, `tabindex="0"`, `aria-haspopup="dialog"` | always |
| `bk-sortable` | the items or their handles | `data-sortable-grip`, `tabindex`, `role`, `aria-label`, `aria-description` | always |
| `bk-prose` | its content | `id` on the headings; it replaces `pre` and `a[data-citation]` | always |
| `bk-shell-app`, `bk-table` | their light DOM | see "Attributes that change the server HTML" in USAGE.md | by feature |
| `bk-breadcrumbs`, `bk-table` with a link resolver (`@bk2k/ui/links.js`) | `a` elements | the resolved `href`, `data-bk-href` | always; resolve the links on the server too |

## Recipes

Each recipe lists the job, a skeleton, the rules and the mistakes that agents made with it.

### Overview of records

**Job:** the user finds a record, sees its state and starts the main action on it.
**Story:** `Examples/Pages Editor` (the page Media).

```html
<bk-shell-app persist-key="app">
  <bk-brand slot="header" href="/">…</bk-brand>
  <bk-nav slot="sidebar" label="Sections">
    <bk-nav-item href="/records" icon="inventory" current>Records</bk-nav-item>
    <bk-nav-item href="/jobs" icon="history">Jobs</bk-nav-item>
  </bk-nav>
  <bk-pane label="Records">
    <bk-page-header slot="header" divider heading="Records" description="19 records. 3 have changes since their release.">
      <bk-button slot="actions" variant="solid" tone="accent" icon="add">New record</bk-button>
    </bk-page-header>
    <bk-stack>
      <bk-bar>
        <bk-input-text type="search" aria-label="Search records" placeholder="Search…" clearable></bk-input-text>
        <bk-select slot="end" aria-label="State" value="all">…</bk-select>
      </bk-bar>
      <bk-table surface hover-rows sortable label="Records">
        <table>
          <thead><tr>
            <th scope="col" data-sort="name">Name</th>
            <th scope="col">State</th>
            <th scope="col" data-type="number">Files</th>
            <th scope="col"><bk-visually-hidden>Actions</bk-visually-hidden></th>
          </tr></thead>
          <tbody>
            <tr>
              <td><bk-link href="/records/r1">Record name</bk-link></td>
              <td><bk-chip size="sm" tone="success" dot>Released</bk-chip></td>
              <td>9</td>
              <td><bk-menu placement="bottom-end">…</bk-menu></td>
            </tr>
          </tbody>
        </table>
        <bk-empty-state slot="empty" icon="inventory" heading="No records">…</bk-empty-state>
      </bk-table>
      <bk-pagination page="1" total="19" page-size="25" show-summary></bk-pagination>
    </bk-stack>
  </bk-pane>
</bk-shell-app>
```

Rules:
- Put the page in a `bk-pane` and the page header in its `header` slot. The list scrolls in the pane, and
  the header stays at the top. The pane makes all pages of an app scroll in the same way.
- The page header says what the list contains and what needs attention. It contains the one primary
  action of the page.
- Records that the user knows by their picture (photos, renders, clips) are a `bk-grid` of `bk-image-tile`, with a `bk-image-tile-add` as the
  first or the last tile. Set `selecting` on all tiles after the first `change`, and show the number and the
  actions in a `<bk-action-bar sticky>` directly after the grid, in the same `bk-stack`. It floats at the bottom of the visible area over the
  gallery and moves nothing when it appears or goes. Set its `count`, and in `close` clear `selected` and `selecting`. Do the same for a long table.
  The last tile that the user clears ends the selection. A run that makes a picture shows its state in the `state` slot of the tile.
- A state is a `bk-chip` with a tone and a short word: "Released", "Changed", "Failed". The chip
  does not wrap. Put the details (versions, counts, dates) in a column of their own or on the
  detail page.
- The name links to the detail page, with a `bk-link`. If the whole row is the link, use `<a data-row-link href>`. The actions of a row go into one menu in the last column.
- A person in a cell (an owner, an author) is a small avatar beside the name. The avatar is decorative:
  the name beside it names the person. A long name gets an ellipsis.
  `<bk-cluster nowrap><bk-avatar name="Alex Rivera" size="xs" decorative></bk-avatar><bk-text variant="inherit" overflow="ellipsis">Alex Rivera</bk-text></bk-cluster>`
- Make the table as wide as it needs to be. If a column does not fit, mark it `data-hideable` or move
  its content to the detail page. A clipped column or a state over five lines is a failure.

Mistakes that agents made:
- The sidebar listed every record a second time.
- An always open aside took a third of the width, so the table clipped its last column.
- A long `bk-alert` at the top explained the workflow. Put such help on the empty state or in
  the documentation, not above every list.
- The state was text with a dot in a narrow column and wrapped to five lines.

### List and detail

**Job:** the user goes through records one by one and works on the open record.
**Story:** `Patterns/List And Detail`.

```html
<bk-shell-app persist-key="app">
  <bk-brand slot="header" href="/">…</bk-brand>
  <bk-split stack-below="md" sizes="35 65" show="list" persist-key="records">
    <bk-panel heading="Records" level="1" data-min="md" data-keep-size>
      <bk-input-text slot="toolbar" type="search" aria-label="Search records" clearable></bk-input-text>
      <bk-item-group label="Records" selection="single">
        <bk-item value="r1" description="9 files">
          Record name
          <bk-chip slot="end" size="sm" tone="success">Released</bk-chip>
        </bk-item>
      </bk-item-group>
    </bk-panel>
    <bk-panel heading="Record name" description="Release 1 · 3 days ago" level="2" data-min="lg">
      <bk-button slot="actions" variant="solid" tone="accent">Release</bk-button>
      <bk-menu slot="actions" placement="bottom-end">…</bk-menu>
      <bk-tabs persist-key="record-tab">
        <bk-tabs-item value="files">Files</bk-tabs-item>
        <bk-tabs-panel value="files">…</bk-tabs-panel>
      </bk-tabs>
    </bk-panel>
  </bk-split>
</bk-shell-app>
```

The list keeps its width (`data-keep-size`). When the aside of the shell opens, the detail becomes narrower.
The names in the list stay whole.

Rules:
- The main content is a `bk-split`, so the shell is a workspace: each panel scrolls on its own.
- On a compact width the split shows one pane. The app sets `show="detail"` in the `select` of the
  list. The Back button fires `change` with `detail.show`.
- A tap on the selected record fires `select` again, so the record opens again after Back.
- The detail panel contains one primary action in `actions`. Other actions go into a menu.
- In the detail, many equal things are a table or a `bk-grid` of small tiles, not one tall card
  each.

### Header in the sidebar

**Job:** the user finds a collection in a long navigation and sees its entries.
**Story:** `Examples/Library`.

```html
<bk-shell-app header-placement="sidebar" persist-key="app">
  <bk-brand slot="header" href="/">…</bk-brand>
  <bk-input-text slot="header" data-header-search type="search" clearable aria-label="Find a collection" placeholder="Find a collection">
    <bk-icon slot="start" name="search"></bk-icon>
    <bk-kbd slot="end" size="sm" shortcut="header-search"></bk-kbd>
  </bk-input-text>
  <bk-popover slot="header-end" label="Notifications" placement="bottom-end">
    <bk-button slot="trigger" variant="ghost" icon="notifications" label="Notifications"></bk-button>
    …
  </bk-popover>
  <bk-nav slot="sidebar" label="Collections">
    <bk-nav-item href="/all" icon="inventory">All entries</bk-nav-item>
    <bk-nav-group label="My collections">
      <bk-nav-item href="/c/field-notes" icon="edit-note" total="7" current>Field notes</bk-nav-item>
    </bk-nav-group>
  </bk-nav>
  <bk-empty-state slot="sidebar" size="sm" icon="search-off" heading="No collection found" hidden>
    No collection name contains “…”.
    <bk-button slot="actions" size="sm">Clear search</bk-button>
  </bk-empty-state>
  <bk-nav slot="sidebar-footer" label="Library">
    <bk-nav-item href="/settings" icon="settings">Settings</bk-nav-item>
  </bk-nav>
  <bk-stack>
    <bk-page-header heading="Field notes" description="7 entries. …">
      <bk-icon-tile slot="start" icon="edit-note" tone="accent"></bk-icon-tile>
      <bk-button slot="actions" variant="solid" tone="accent" icon="add">New entry</bk-button>
    </bk-page-header>
    <bk-table surface hover-rows responsive="cards" label="Field notes">…</bk-table>
  </bk-stack>
</bk-shell-app>
```

Rules:
- Use `header-placement="sidebar"` when the header contains only a brand, a search and one or two actions. The page
  then has no header row.
- The search filters the navigation in its `input` event. The app hides each item whose name does not contain the
  text, and each group without a visible item. When no item is left, the app hides the `bk-nav` and shows the empty
  state in the sidebar.
- Put the actions that the rail must show into `sidebar-footer`. The rail hides the `header-end` content.
- Give each row of the sidebar a label. An icon button alone in a row looks broken beside the nav items. Use a
  `bk-nav-item` in a `bk-nav`, also for a menu (`slot="trigger"`). The rail hides the labels by itself.
- In card mode, mark the column of the row menu with `th[data-card="meta"]`: the menu is then in the head of the card.

### Form

Settings with a tab navigation beside the form use `<bk-tabs orientation="auto" variant="pills">`.
The tabs move above the form in a narrow container, so the form keeps its full width on a phone.
Use explicit `vertical` only when the side-by-side layout must stay at every width.
`Examples/Studio` shows Settings and Project access in the existing app frame.

**Job:** the user enters or changes data and saves it.
**Stories:** `Examples/Pages Editor` (the page Edit block), `Patterns/Validation Timing`, `Foundations/Consistency` (Form composition), `Layout/Form Row`.

```html
<bk-form-guard>
  <form>
    <bk-stack>
      <bk-page-header heading="Edit record" description="The changes go live after a save.">
        <bk-button slot="actions" type="reset">Discard</bk-button>
        <bk-button slot="actions" type="submit">Save</bk-button>
      </bk-page-header>
      <bk-error-summary heading="The record was not saved"></bk-error-summary>
      <bk-grid>
        <bk-stack>
          <bk-card heading="Content" level="2">
            <bk-stack>
              <bk-grid>
                <bk-input-text name="title" label="Public title of the record" required></bk-input-text>
                <bk-input-text name="reference" label="Reference"></bk-input-text>
              </bk-grid>
              <bk-input-text name="text" label="Text" multiline autogrow></bk-input-text>
            </bk-stack>
          </bk-card>
        </bk-stack>
        <bk-stack>
          <bk-card heading="Access" level="2">
            <bk-stack>
              <bk-switch name="visible" description="A hidden record stays in the list.">Visible</bk-switch>
              <bk-fieldset legend="Schedule" hint="Empty: the record shows at once.">…</bk-fieldset>
            </bk-stack>
          </bk-card>
        </bk-stack>
      </bk-grid>
    </bk-stack>
  </form>
</bk-form-guard>
```

Rules:
- Group the cards of each column in a `bk-stack`. The cards keep their natural height; the grid places the columns.
  No `ratio`, `min` or `align` is needed for the normal composition.
- Put neighbouring text-box fields in a plain `bk-grid`. It chooses the field minimum automatically and shares the
  label, control and message tracks in each row. Long labels, hints and validation messages need no fixed heights.
  When fields stack, they keep their natural heights. A grid with mixed content uses the normal grid minimum.
- Put the controls of a filter or of a short one-line form in a `bk-form-row`: fields, a checkbox or a switch, and
  the submit button. The fields fill the row, and the row wraps in a narrow container. The toggle and the button are
  level with the boxes of the fields. Give all controls the same `size`. The app needs no CSS for it.

  ```html
  <bk-card>
    <form method="get">
      <bk-form-row>
        <bk-select name="owner" label="Owner" size="sm" clearable placeholder="All">…</bk-select>
        <bk-select name="status" label="Status" size="sm" clearable placeholder="All">…</bk-select>
        <bk-checkbox name="errors" value="1" size="sm">Only with errors</bk-checkbox>
        <bk-button type="submit" size="sm" variant="solid" tone="accent">Show</bk-button>
      </bk-form-row>
    </form>
  </bk-card>
  ```

  A hint or an error below a field moves its box up in a form row. Use a `bk-grid` for fields with messages.
- Use a real `<form>`. The fields are form-associated: `FormData`, `reset`, `required` and
  `checkValidity()` work as on native fields.
- Every field has a visible `label`. A `hint` states what the field needs before the user types.
  An `error` states what is wrong and how to correct it.
- Use the `hint` slot for a hint with markup, for example inline `<code>`. Do not put markup in the attribute.
- Put the label above the field. In a dense settings form, `label-position="start"` puts the label before the box.
  The default label width is shared; no per-field width is needed.
- Group fields by topic in cards with a heading. A short form needs no card.
- Use the field for the value: `bk-input-number`, `bk-input-date`, `bk-select`, `bk-switch`. Do not
  use `bk-input-text` for a number or a date.
- Many equal records that the user types one after the other (labels, positions, readings) are a table with fields in its cells:
  `bk-table navigation="field"` with `size="sm"` fields, each with an `aria-label`. Enter goes down the column.
- A select of a look (a font, a text size) can show each option before the user chooses it. Listen to `highlight` of
  `bk-select` or `bk-combobox`, and show `detail.value ?? select.value`. Do not store the value: only `change` is a choice.
- Put `Save` once, at the end of the page header or in the footer of the card. Do not put it in
  both.

### Form with live preview

**Job:** the user changes values and sees the result at once: a label, a badge, a poster.
**Story:** `Patterns/Live Preview`.

```html
<bk-shell-app nav-placement="bottom">
  …
  <bk-stack>
    <bk-page-header heading="Edit label"></bk-page-header>
    <bk-grid ratio="2:3" min="md" align="start" reversed>
      <div data-sticky="always">
        <bk-surface padding="lg">…preview…</bk-surface>
      </div>
      <bk-stack>
        <bk-card heading="Content" level="2">…fields…</bk-card>
        <bk-card heading="Size" level="2">…fields…</bk-card>
      </bk-stack>
    </bk-grid>
    <bk-bar sticky>
      <bk-alert variant="soft" tone="success" live>
        <bk-status-dot slot="icon" tone="success"></bk-status-dot>Office printer connected
      </bk-alert>
      <bk-button slot="end" variant="solid" tone="accent">Print label</bk-button>
    </bk-bar>
  </bk-stack>
</bk-shell-app>
```

Rules:
- The document scrolls. Do not put the fields or the preview into a scroll area, and do not use `bk-columns` or `bk-pane` here.
- The preview is first in the markup and `reversed` puts it at the end on a wide screen. So the reading order is the
  order on a phone: the preview, then the fields.
- `data-sticky="always"` is on a plain element, and the surface is in it. The grid gives the element the background of the
  page, so no field shows between the header and the preview.
- Keep the preview low on a phone, at most a third of the screen. When it leaves less room than `--bk-grid-sticky-room`, it
  scrolls with the fields.
- The main action is a `bk-bar sticky`, last in the same `bk-stack` as the grid. It stays above the bottom navigation, and it stands
  below the last field at the end. Do not repeat the action in the page header.
- For an own sticky element use `--bk-shell-app-sticky-top` and `--bk-shell-app-sticky-bottom`. Do not calculate with the
  heights of the header or of the bottom navigation.

### Connection to a device

**Job:** the user connects a device (a printer, a scale, a sensor) and sees at any time whether it is there.
**Story:** `Patterns/Device Connection`.

```html
<bk-alert variant="soft" tone="warning" live>
  <bk-status-dot slot="icon" tone="warning"></bk-status-dot>No printer connected
  <bk-button slot="actions" size="sm">Connect</bk-button>
</bk-alert>

<bk-dialog heading="Connect your printer" description="You do this once for each visit." style="--bk-dialog-height: 24rem">
  <bk-icon-tile slot="start" icon="printer"></bk-icon-tile>
  <bk-steps variant="guide" label="How to connect">…</bk-steps>
  <bk-button slot="footer" variant="solid" tone="accent">Search for the printer</bk-button>
</bk-dialog>
```

| State | Row | Dialog | Actions |
|---|---|---|---|
| Not connected | `warning`, "Connect" | what to do, as `bk-steps variant="guide"` | Search |
| Choosing in the list of the browser | `info`, `pulse` on the dot | where the list is and what to select | Cancel |
| Connecting | `info`, `pulse` on the dot | the name, a `bk-spinner` | Cancel |
| Connected | `success` | the name and the battery | Disconnect, Done |
| No answer | `danger`, "Try again" | the checks, as `bk-steps variant="guide"` | Choose another, Try again |
| Unsupported browser | `neutral`, "Details" | which browser can do it | Close |

Rules:
- One dialog shows all states. Set `--bk-dialog-height`, so the dialog and its buttons stay in place when the state changes.
- The `heading` and the `description` of the dialog say the state. The row announces it, also while the dialog is open.
- When the state changes, the button with the focus goes away. Move the focus to the first action of the new state.
- The browser opens its list only in the click of the user. Call it in the handler of the button, not after a request.
- When the user closes the dialog during "Choosing" or "Connecting", cancel the connection.
- The text says the state. The colour of the dot and of the row only repeats it.

### Scheduling

**Job:** the user books a time, sets a length of time, or sets the opening hours of a week.
**Stories:** `Patterns/Scheduling` (Appointment, Opening hours), `Forms/Radio Group` (Time slots), `Forms/Segmented` (Scale).

```html
<!-- An appointment: a day, a free time, a length -->
<bk-grid ratio="2:3" min="md" align="start">
  <bk-calendar aria-label="Day" value="2027-01-12"></bk-calendar>
  <bk-stack>
    <bk-radio-group name="slot" label="Time" variant="card" orientation="horizontal" size="sm" required>
      <bk-radio value="09:00">09:00</bk-radio>
      <bk-radio value="09:30" disabled>09:30</bk-radio>
      …
    </bk-radio-group>
    <bk-input-duration name="length" label="Length of the visit" value="PT30M" step="PT15M"></bk-input-duration>
  </bk-stack>
</bk-grid>

<!-- Opening hours: one row for each weekday -->
<bk-grid ratio="1:3" min="2xs" align="start">
  <bk-switch name="mon-open" checked>Monday</bk-switch>
  <bk-bar>
    <bk-stack>
      <bk-cluster>
        <bk-input-time name="mon-from-0" aria-label="Monday, opens at" step="900" size="sm" value="09:00"></bk-input-time>
        <span aria-hidden="true">–</span>
        <bk-input-time name="mon-to-0" aria-label="Monday, closes at" step="900" size="sm" min="09:00" value="12:30"></bk-input-time>
        <bk-button variant="ghost" size="sm" icon="delete" label="Remove these hours of Monday"></bk-button>
      </bk-cluster>
      <bk-cluster><bk-button variant="ghost" size="sm" icon="add">Add hours</bk-button></bk-cluster>
    </bk-stack>
    <bk-button slot="end" variant="ghost" size="sm" icon="copy" label="Copy the hours of Monday to all days"></bk-button>
  </bk-bar>
</bk-grid>
```

Rules:
- Time slots are one `bk-radio-group` with `variant="card"` and `orientation="horizontal"`. It is one choice, so it is one
  radio group: Tab enters it once, and the arrow keys move through the free slots. Mark a taken slot `disabled`.
  Do not use buttons or chips for a choice that the form submits.
- A choice of pictures is the same group with a picture in the `media` slot of each `bk-radio` (or `bk-checkbox`, for more
  than one). Do not build it from links or cards: a screen reader then does not hear a choice. With `hide-control` the
  frame shows the choice, and no circle covers the picture. Small dense tiles need tokens only (`Forms/Radio Group`, "Dense tiles").
- When the choice opens the next step at once, set `activation="manual"` and listen to `click`. The arrow keys then do
  not leave the step.
- A length of time is a `bk-input-duration` (`PT1H30M`). A time of day is a `bk-input-time` (`09:30`). Do not use
  two number fields for hours and minutes.
- In opening hours, each weekday is a `bk-switch` (open or closed) and one or more ranges of two `bk-input-time`s.
  Set the `min` of the closing time to the opening time. The field then rejects a range that ends before it starts.
- Name each time field with `aria-label` that contains the weekday ("Monday, opens at"). The rows have no visible
  label for each field.
- A rating scale (0 to 10) is a `bk-segmented` with 11 segments, `block` and `wrap`. Put the meaning of the two ends
  in a `bk-bar` in its `hint` slot. The group reads the hint as its description.

### Dashboard

**Job:** the user sees the state of a system at a glance and finds what needs attention.
**Story:** `Patterns/Dashboard`.

```html
<bk-stack>
  <bk-page-header heading="Overview" description="The last 30 days."></bk-page-header>
  <bk-card>
    <bk-stat-group divided>
      <bk-stat label="Releases" value="42" delta="0.12" delta-label="vs. last month"></bk-stat>
      <bk-stat label="Failed jobs" value="3" delta="-0.5" inverted></bk-stat>
    </bk-stat-group>
  </bk-card>
  <bk-grid>
    <bk-card heading="Jobs per day" level="2">
      <bk-chart-line x="date" show-summary></bk-chart-line>
    </bk-card>
    <bk-card heading="Needs attention" level="2">
      <bk-item-group label="Needs attention">…</bk-item-group>
    </bk-card>
  </bk-grid>
</bk-stack>
```

Rules:
- Show a few numbers that the user can act on. A number that nobody acts on does not belong here.
- Each card shows all of its content. The page scrolls, not the card.
- The cards of one row in a `bk-grid` are equally high. Put cards side by side only when their content has a
  similar length (a chart beside its breakdown). For a short card beside a long one, set `align="start"` on the grid.
  For many cards of different length, use `variant="masonry"`.
- A main column beside a narrower side column (requests beside events) is `<bk-grid ratio="2:1" min="md" align="start">`.
  The columns stack when the narrow column is narrower than `min`. Do not write your own grid with a media query.
- A `bk-stat-group` balances its rows: eight stats make two rows of four, not seven and one. Do not split the
  stats into two groups for this.
- One filter (a date range, a `bk-filter-bar`) drives every chart of the page.
- A list of things that need attention links each row to the record.

### Sections and records

**Job:** the user sets up a few records of one section, one by one, and moves between them.
**Stories:** `Patterns/Sections And Records`, `Examples/Tilewick` (a whole app with a store and a page of the device).

```html
<bk-shell-app>
  <bk-nav slot="sidebar" label="Sections">…</bk-nav>
  <bk-panel slot="nav-panel" heading="Apps">
    <bk-nav label="Apps">
      <bk-nav-item href="/apps" icon="format-list-bulleted">Overview</bk-nav-item>
      <bk-nav-divider></bk-nav-divider>
      <bk-nav-item href="/apps/1" icon="payments" current>Paylark</bk-nav-item>
    </bk-nav>
  </bk-panel>
  <bk-stack>
    <bk-page-header heading="Paylark">
      <bk-button slot="breadcrumbs" variant="ghost" size="sm" data-nav-panel-toggle></bk-button>
      <bk-breadcrumbs slot="breadcrumbs" nowrap><a href="/apps">Apps</a><span>Paylark</span></bk-breadcrumbs>
      <bk-button slot="actions" type="submit" variant="solid" tone="accent">Save</bk-button>
    </bk-page-header>
    …
  </bk-stack>
</bk-shell-app>
```

Rules:
- The `sidebar` contains the sections. The `nav-panel` contains the records of the current section, and only while that
  section is open. Use it for up to about 20 records. For more records, use a table.
- The overview page manages the records (order, visibility, state). The panel only opens them.
- The `data-nav-panel-toggle` button is the first item in the `breadcrumbs` of each page of the section, also of
  the overview. On a phone it opens the panel as a drawer. A `bk-nav slot="drawer"` with the same items adds the records
  to the menu of the phone, under the sections.
- A record in the panel has a `bk-status-dot` only when it needs the user.
- A store is a section without a panel: the user looks around in it. All previews in a grid have the same size: set
  `media-ratio` on each `bk-card`.

### Small desktop app

**Job:** an app that runs in the background of a computer, for example for a device. The user opens its window to set it up,
or when something does not work. The window is about 1000 px wide and can be as narrow as a phone.
**Story:** `Examples/Marblefinch` (the setup, the overview in three states, the editor of a programmable keypad).

The first setup asks one thing in each step, in the middle of the window:

```html
<bk-shell-centered>
  <bk-brand slot="header">Marblefinch</bk-brand>
  <bk-stack>
    <bk-page-header eyebrow="Step 2 of 3" heading="Talk instead of typing?" description="Your voice stays on this computer."></bk-page-header>
    <bk-button variant="solid" tone="accent" block>Load 480 MB and switch on</bk-button>
    <bk-button variant="ghost" block>Not now</bk-button>
  </bk-stack>
  <bk-button slot="footer" variant="ghost" size="sm">Set up later</bk-button>
  <div slot="media">…</div>
</bk-shell-centered>
```

The overview says first whether all is well. Then it has one row for each topic:

```html
<bk-shell-app breakpoint="sm">
  <bk-nav slot="sidebar" label="Topics">…</bk-nav>
  <bk-stack>
    <bk-page-header heading="Desk does not answer" description="Is the keypad on, and in the same network?">
      <bk-icon-tile slot="start" size="lg" icon="warning" tone="warning"></bk-icon-tile>
      <bk-button slot="actions" variant="solid" tone="accent">Search again</bk-button>
    </bk-page-header>
    <bk-item-group label="Topics" surface divided>
      <bk-item href="/keypads" description="Desk">
        <bk-icon-tile slot="start" icon="keyboard"></bk-icon-tile>Keypads
        <bk-chip slot="end" size="sm" tone="warning" dot>Not connected</bk-chip>
      </bk-item>
      <bk-item href="/keys" description="Play or pause, Screenshot and 3 more">
        <bk-icon-tile slot="start" icon="apps"></bk-icon-tile>Keys
        <bk-text slot="end" variant="small" muted>On</bk-text>
      </bk-item>
    </bk-item-group>
  </bk-stack>
</bk-shell-app>
```

Rules:
- A step has one question and at most one solid button. A step that the user can skip has a ghost button for it.
- A long download does not stop the setup. The choice starts it, and the next step opens at once. Each page that needs the
  download shows the same `bk-progress`. Write that the user can close the window, if that is true.
- Derive the heading of the overview from the state of the app. Put the cases in an order, and show only the first one that applies.
  The page has a button only when the user can do something about it.
- A normal state is muted text. A `bk-chip` with a tone is only for a topic that needs the user.
- Things with a place on a device are a picture of the device, not a list: the keys of a keypad are a `bk-keypad`. `editable` is the editor, and
  without it the keypad is a picture for the overview and the setup (`off` while the device is not connected). The display has one size, and the user divides
  it (`columns` 3, 4 or 5). Each place is fixed and can be empty. Another grid of fixed places is a `bk-sortable orientation="grid" swap`.
  The corners of the keys follow `--bk-radius-scale`. A list without places is a `bk-item-group editing`.
- The icon says what a key does, and the name is optional. The app always has the name, for its lists and for a screen reader. A
  `bk-switch` shows it on the key. It is on for a new key whose icon does not say enough (a program, a command).
- Everything in a key is a share of its width, so the key looks the same in each size. The editor shows the display large.
  A `bk-segmented` switches to its real size (`real-size`), so the user sees what is readable there. Where a name is too
  small to read (4 × 4 keys or more on 4 inches), the display shows only icons.
- The editor of a key is beside the keypad (`bk-grid ratio="1:1"`, the keypad with `data-sticky`). A narrow window shows it below.
  Each change works at once and shows on the keypad. The user deletes a key with Delete or
  Backspace, with the button on the key under the pointer, or with the button of the editor. There is no question before it: "Undo" in the toast
  and Ctrl+Z bring the key back (the app keeps the deleted key and calls `focusPlace()`). A line under the keypad names the shortcuts.
- A new key starts with its action (`bk-command-menu` in a `bk-dialog bare`). The action gives the key its name, its icon and
  its states, so the key is ready at once. The next dialog has only the one field that the action needs, for example
  `bk-input-shortcut`.
- The steps of a key are a `bk-item-group editing` in their order. A `bk-segmented` chooses between a press and a hold.
- A key with two states has a look for each one: a name, a light (`bk-swatch-group`), and an icon (`bk-combobox layout="grid"`) or a
  picture (`bk-input-file`). "Try it" runs the steps, and the row of the step that runs shows a spinner.
- A step of the setup in a wide window has a picture of the device in the `media` slot of `bk-shell-centered`.
- Set `breakpoint="sm"` on the shell: the sidebar stays in a window of about 1000 px, and a narrow window has the menu.

The keypad of the editor. The app changes its data in each event and renders again:

```html
<bk-keypad editable label="Keys" columns="3" selected="mic"
  .keys=${[{ id: "mic", place: 1, icon: "mic-off", label: "Muted", hue: "8", showLabel: true }]}
  @select=${choose} @add=${askForTheAction} @move=${move} @remove=${remove}></bk-keypad>
```

### Live data

**Job:** the page shows the state of a system and updates it every few seconds. The user can read, scroll and open
details while it updates.

```html
<script type="module">
  import { html, render, repeat } from "/assets/bk/lit.js"; // a bundler: from "lit"

  const row = (e) => html`<tr><td data-overflow="nowrap">${e.time}</td><td>${e.text}</td></tr>`;
  const events = (list) => html`<bk-card heading="Events" level="2"><bk-table>
    <table><caption>Events</caption><thead><tr><th scope="col">Time</th><th scope="col">Event</th></tr></thead>
    <tbody>${repeat(list, (e) => e.id, row)}</tbody></table></bk-table></bk-card>`;

  async function load() {
    const data = await fetch("/api/state", { cache: "no-store" }).then((r) => r.json());
    render(events(data.events), document.getElementById("events"));
  }
</script>
```

Rules:
- Render each region with Lit `render()` into an element that stays in the page. Lit changes only the texts and
  attributes that changed. So the focus, the hover, the scroll position, a selection and an open `bk-disclosure` stay.
  Lit also escapes the values: write no `esc()` and no `innerHTML`.
- Use `repeat()` with a key for rows that come and go. Then a row keeps its elements while it moves.
- A page without a bundler imports `html`, `render` and `repeat` from `lit.js` of the standalone build. It is the Lit
  of the elements, so the page loads no second copy.
- A server that sends finished HTML replaces only a region that changed. Give each `bk-disclosure` in it a
  `persist-key`: the new element opens in the state that the user chose.
- Load again every few seconds. Do not start a load while the last one runs. Stop while the page is hidden
  (`document.hidden`), and load at once when it shows again (`visibilitychange`).
- When a load fails, keep the last data on the screen and show a `bk-alert tone="danger"` above it. Wait longer after
  each failure. Remove the alert after the next good load.
- A value that only counts (a time, a number of requests) changes without an announcement. Announce only a change that
  the user waits for (a device is paired) in a `role="status"` region that is always in the page.
- Write a time as `bk-time-relative`: it updates itself between two loads.
  Write an absolute time as `bk-time`: the server writes UTC, and each reader sees the local time.

Mistakes that agents made:
- `innerHTML` for each region on each load. The focus and the open details are lost, and the page flickers.
- A copy of the last HTML for each region, to compare. Lit compares the values itself.

### Data that the server computes

**Job:** the server computes expensive data when the page asks for it. The user waits and then sees the result.
**Story:** `Patterns/Computing Data`.

```html
<bk-card heading="Traffic" aria-busy="true">
  <bk-stack>
    <!-- skeleton in the shape of the result -->
    <bk-progress label="Progress of the calculation">Calculating the figures. This can take a minute.</bk-progress>
    <span role="status" class="sr-only"></span>
  </bk-stack>
</bk-card>
```

Rules:
- The server answers at once. Use `{ computing: true }`, optionally with `progress` (0 to 1) and `retryAfter` (seconds). The page asks again after `retryAfter`. Do not hold the request open.
- Show a `bk-skeleton` in the shape of the result. The layout does not move when the data arrives.
- Show a `bk-progress` with a value only when the server reports one. Otherwise leave out the value.
- A job that reports its value now and then has `running`. Keep the element and set only `value`. For parts of different size (scenes with 30 or 165
  pictures), count the smallest unit over the whole job (pictures), without `segments`: then the speed and `eta` are even.
- Set `aria-busy="true"` on the region while it waits. Set it to `false` when the data is there.
- A fast answer shows no placeholder flash: show the skeleton and the note after `--bk-loading-delay` (`LoadingController`), and keep them at least `--bk-loading-min`.
- Poll with a back-off, for example after 2 s, 4 s, 8 s, then every 10 s. Stop after 2 minutes. Stop polling when the page is hidden.
- After about 20 s, change the note to a calmer one that says the user can leave and come back. Do not add a second progress element.
- When the app gives up, show a `bk-alert tone="danger"` with `Try again`. Try again starts a new poll from the first step.
- A change of page that waits for the server sets `busy` on `bk-shell-app` until the new content is in place. The shell
  shows a thin bar at the top. Do not add a second bar or a spinner for the same wait.
- Announce once, when the data arrives: set the text of a `role="status"` region that is always in the page. Do not announce on each poll.
- The texts belong to the app. Write them as in "Texts on the screen".

Mistakes that agents made:
- A spinner for a page region. It hides the shape of the result.
- An announcement on each answer of the server.
- A poll without a limit.

### Work that runs for minutes

Pattern: `Patterns/Progress`. For renders, exports, uploads and imports with several parts, where the server reports now and then.

```js
import { trackProgress } from "@bk2k/ui/progress.js";
const film = trackProgress(scenes.map((s) => ({ id: s.id, size: s.pictures }))); // one unit for all parts: pictures
film.subscribe(draw);                                                             // the bars, the tiles, the tray, the title
// In draw(): whole.parts = film.parts; whole.running = film.state === "running";
film.report({ "scene-3": 80 });                                                   // each answer of the server
```

```html
<bk-progress id="whole" label="Rendering the film" show-value>3 of 6 scenes · about 2 minutes left</bk-progress>
<bk-grid min="sm">
  <bk-image-tile state-placement="bottom" src="/scene-4.webp" alt="Dunes">
    <span slot="state">Next</span><small slot="state">120 pictures</small>
  </bk-image-tile>
  <bk-image-tile state-placement="bottom" running src="/scene-3.webp" alt="Cliff">
    <span slot="state">Picture 80 of 150</span><small slot="state">1:24</small>
    <bk-progress slot="state" size="sm" hide-label running label="Cliff" value="80" max="150"></bk-progress>
  </bk-image-tile>
</bk-grid>
<bk-float><!-- on the other pages of the app -->
  <bk-tasks-tray heading="Rendering the film" summary="3 of 6 scenes · 1 failed" tone="danger" persist-key="renders">
    <bk-progress slot="progress" size="sm" hide-label running label="All scenes" value="202" max="504"></bk-progress>
    <bk-tasks label="Scenes" divided>…</bk-tasks>
  </bk-tasks-tray>
</bk-float>
```

Rules:
- Use one tracker for a job. All displays read it, so they never show different numbers.
- Choose the place by the work. On the page of the job: a bar for the whole and a state on each tile. On all other pages: a `bk-tasks-tray`. One
  short task: `toast(…, { progress: 0 })`. Do not show one toast for each part.
- Count the smallest unit (pictures, bytes, rows). A bar over the number of parts jumps when the parts have different sizes.
- Set `running` on each bar while the work runs, and keep the element. Set only `value` for each report.
- Give the bar of the whole `parts`: the user sees how long each part is, where the job is and which part failed. With more than about 20 parts,
  use `film.follow(bar)`: one bar without parts.
- A part that started without a number has no `value`. Write "Starting…", not "0%".
- Give the tile the source or a preview as `src`. With `state-placement="bottom"` the user sees the picture get better. When the source is only a hint
  of the result, leave the state in the middle with a ring: the source is out of focus, and the result comes into focus.
- In the tray, sort by what matters now: what works, what failed, what waits, what is ready.
- A part that waits says its place in the queue. A part that failed says why, and has a button "Try again" (`restart(id)`).
- Show the time left only when `secondsLeft` has a value, and round it.
- A result that is ready replaces its placeholder at once. Do not wait for the whole job.
- After a reload, build the tracker again from the state of the server. Do not store the progress in the browser.
- A list that loads in parts ends with a `bk-load-more`. Show a `bk-skeleton` for each entry that comes.

### Source and rendering

**Job:** the user reads one Markdown document as its rendering, and can check its source or its plain text.
**Story:** `Patterns/Source And Rendering`.

```html
<bk-page-header heading="Export guide" level="1">
  <bk-facts slot="meta"><bk-facts-item label="Tags">export, orders</bk-facts-item></bk-facts>
</bk-page-header>
<bk-tabs persist-key="source-view">
  <bk-tabs-item value="rendered">Rendered</bk-tabs-item>
  <bk-tabs-item value="source">Source</bk-tabs-item>
  <bk-tabs-item value="plain">Plain text</bk-tabs-item>
  <bk-tabs-panel value="rendered"><bk-prose id="doc"></bk-prose></bk-tabs-panel>
  <bk-tabs-panel value="source"><bk-code language="markdown" copyable>…</bk-code></bk-tabs-panel>
  <bk-tabs-panel value="plain"><bk-code copyable wrap>…</bk-code></bk-tabs-panel>
</bk-tabs>
```

- The views are tabs, not `bk-segmented`: each view is a panel with content. The choice persists with `persist-key`.
- The app cuts the front matter off before the rendering. It shows the front matter above the tabs, in the `meta` slot
  of `bk-page-header` (or in a `bk-facts`). The source tab keeps the whole text, with the front matter.
- `bk-prose` has no parser. The app sets `prose.parse = (md) => DOMPurify.sanitize(marked.parse(md))` and then
  `prose.markdown = body`. `parse` receives Markdown and returns HTML. `bk-prose` does not sanitise: it sets the
  returned HTML as it is, so `parse` must sanitise (DOMPurify). Without `parse`, each block shows as a plain
  paragraph. `bk-prose` turns each `<pre>` into a `bk-code copyable`.
- A page without a bundler loads an ES module build of the parser from a path that the app serves, for example
  `marked.esm.js`, with `import { marked } from "/vendor/marked.esm.js"`. Serve the ES module build of DOMPurify
  (`purify.es.mjs`) beside it.
- The plain text is a third view that the app makes. It shows in a `bk-code` without a language.
- View only. The document has no editor here.

### Work of an agent

**Job:** the user starts a run, approves its plan, follows it and its subagents, sees which sessions wait,
reviews what the agent changed, and sees the result beside the conversation.
**Stories:** `Patterns/Agents`, `Patterns/Conversation`, `Examples/Workbench`.

```html
<!-- A session: project and branch, title, status, the conversation, the composer. -->
<bk-card heading="Order total rounding" level="2">
  <bk-text slot="eyebrow" variant="small" muted>storefront · <bk-text variant="inherit" mono>fix/total-rounding</bk-text></bk-text>
  <bk-chip slot="actions" size="sm" tone="info" dot>Running</bk-chip>
  <bk-message-list label="Conversation">…</bk-message-list>
  <bk-composer slot="footer" busy label="Message to the Assistant">…</bk-composer>
</bk-card>

<!-- The start: the suggestions fill the composer. -->
<bk-empty-state icon="forum" heading="What do you want to change?">
  The Assistant makes a plan and asks before it changes a file.
  <bk-button slot="actions" size="sm">Update the dependencies</bk-button>
</bk-empty-state>

<!-- The plan: the user starts it. While it runs, the same list shows the progress. -->
<bk-message-approval heading="Start this plan?" allow-label="Start" deny-label="Change the plan">
  <bk-tasks label="Plan">
    <bk-tasks-item state="pending" heading="Change the cart to round the sum once"></bk-tasks-item>
  </bk-tasks>
</bk-message-approval>

<!-- A subagent: a framed tool call that opens to its steps and its report. -->
<bk-message-tool framed name="Read the cart module" state="running">
  <bk-icon slot="icon" name="smart-toy"></bk-icon>
  <bk-text slot="output">…</bk-text>
</bk-message-tool>

<!-- The context: attached files, the part of the context in use, the model. -->
<bk-composer label="Message to the Assistant">
  <bk-attachment slot="header" name="total.ts"></bk-attachment>
  <bk-meter slot="end" variant="ring" value="42" max="100" low="70" high="90" optimum="0" label="Context used" show-value></bk-meter>
  <bk-menu slot="end" placement="top-end">…</bk-menu>
</bk-composer>

<!-- A run: the reply streams, the composer can stop it. -->
<bk-message-list label="Conversation">
  <bk-message from="user" author="You">…</bk-message>
  <bk-message author="Assistant" status="streaming">…</bk-message>
</bk-message-list>
<bk-composer busy label="Message to the Assistant"></bk-composer>

<!-- A failed run: the partial reply stays, the error is in the reply. -->
<bk-message author="Assistant">
  <p>…</p>
  <bk-alert tone="danger" heading="The run stopped">
    The model did not answer within 60 seconds.
    <bk-button slot="actions" size="sm" icon="replay">Try again</bk-button>
  </bk-alert>
</bk-message>

<!-- The sessions: the ones that wait for the user first. -->
<bk-item-group divided label="Sessions">
  <bk-item href="/sessions/s1" description="storefront · Asks to run the migration">
    <bk-status-dot slot="start" tone="attention" pulse label="Waits for you"></bk-status-dot>
    Order total rounding
    <bk-text slot="end" variant="small" muted tabular>2 min</bk-text>
  </bk-item>
</bk-item-group>

<!-- The permissions: a mode menu in the composer, a select per tool in the settings. -->
<bk-item icon="edit-note" description="Changes, adds and deletes files">
  Edit files
  <bk-select slot="end" size="sm" value="ask" aria-label="Permission for Edit files">
    <option value="allow" data-icon="check-circle" data-description="Runs without asking">Allow</option>
    <option value="ask" data-icon="front-hand" data-description="Waits for your approval">Ask</option>
    <option value="deny" data-icon="block" data-description="Never runs">Deny</option>
  </bk-select>
</bk-item>

<!-- The header of a session: the status as a chip, the facts in the meta row. -->
<bk-page-header heading="Order total rounding" level="1">
  <bk-chip slot="badges" size="sm" tone="attention" dot>Waits for you</bk-chip>
  <span slot="meta">storefront</span>
  <bk-text slot="meta" variant="inherit" mono>fix/total-rounding</bk-text>
  <bk-button slot="actions" size="sm" icon="stop-circle">Stop</bk-button>
  <bk-menu slot="actions" placement="bottom-end">…</bk-menu>
</bk-page-header>

<!-- A connection: the state as a chip, the action that fixes it next to it. -->
<bk-item description="Posts the result of a run">
  <bk-icon-tile slot="start" icon="chat"></bk-icon-tile>
  Team chat
  <bk-chip slot="end" size="sm" tone="attention" dot>Sign-in expired</bk-chip>
  <bk-button slot="end" size="sm">Sign in</bk-button>
</bk-item>

<!-- A session that waits, while the user is on another page. -->
toast("The Assistant asks to run the migration.", { tone: "attention", heading: "Order total rounding waits for you", action: { label: "Open", onClick } });

<!-- The scheduled runs: a table in a card of the settings. The switch pauses a schedule, the task links to its runs. -->
<bk-card heading="Scheduled runs" level="2">
  <bk-table label="Scheduled runs">
    <table>
      <thead><tr><th scope="col">Task</th><th scope="col">Schedule</th><th scope="col">Next run</th>
        <th scope="col">Last run</th><th scope="col">Active</th></tr></thead>
      <tbody><tr>
        <td><bk-lines><bk-link href="/schedules/s1">Dependency updates</bk-link><bk-text variant="small" muted>storefront</bk-text></bk-lines></td>
        <td>Mondays at 07:00</td><td>Mon 07:00</td>
        <td><bk-chip size="sm" dot tone="success">Done</bk-chip></td>
        <td><bk-switch size="sm" checked aria-label="Run Dependency updates on schedule"></bk-switch></td>
      </tr></tbody>
    </table>
  </bk-table>
</bk-card>

<!-- The memory: a system message in the conversation, a list in the settings. -->
<bk-message from="system"><bk-icon name="neurology"></bk-icon> Saved to memory: …</bk-message>

<!-- The result beside the conversation: two panels in a split. The composer fills the footer. -->
<bk-split sizes="50 50">
  <bk-panel heading="Conversation" data-min="md">
    <bk-message-list label="Conversation">…</bk-message-list>
    <bk-composer slot="footer" label="Message to the Assistant"></bk-composer>
  </bk-panel>
  <bk-panel heading="Preview" data-min="md"><bk-preview srcdoc="…" label="…"></bk-preview></bk-panel>
</bk-split>

<!-- The review of the changes: per file Undo and Keep, then all at once. -->
<bk-card heading="Changes" padding="sm">
  <bk-stack>
    <bk-lines>
      <bk-code-diff></bk-code-diff>
      <bk-bar>
        <bk-button slot="end" size="sm" variant="ghost" icon="replay">Undo</bk-button>
        <bk-button slot="end" size="sm" icon="check">Keep</bk-button>
      </bk-bar>
    </bk-lines>
  </bk-stack>
  <bk-button slot="footer">Undo all</bk-button>
  <bk-button slot="footer" variant="solid" tone="accent">Keep all</bk-button>
</bk-card>
```

Rules:
- A session has one status, a chip in the header: "Waits for you" (`attention`), "Running"
  (`info`), "Stopped", "Failed" (`danger`), "Done" (`success`). The reply shows the detail.
- The composer of a session always has the same toolbar: attach and the permission mode at the
  start, the context meter and the model at the end.
- A card of the settings has a heading, one sentence that describes what it controls, and its rows.
  Each row starts with an icon tile.
- An empty conversation states what the agent can do. Its suggestions fill the composer and do not
  send: the user changes the text first.
- The agent shows its plan before it changes anything. While it runs, the same `bk-tasks` list
  shows the state of each step. The running step is open with its output.
- A subagent is a `framed` tool call with its own icon. Its report is the `output`. The main
  reply continues after the reports.
- The composer shows what the agent reads. When the context is almost full, a strip in `above`
  shows this and offers one action.
- A run shows its state in the reply: `status="streaming"`, a status line "Stopped by you", or a
  `bk-alert` for an error. Do not put a banner above the page.
- A stopped or failed run keeps its partial reply. One action continues it or tries again.
- "Try again" keeps the earlier answer as a version (`bk-message-branches`).
- A long conversation has a `<bk-message-rail slot="rail">` in its `bk-message-list`: a dash for each message of the
  user. The user clicks a dash or drags along the strip, as on a scrollbar. Give it the items of all messages, also those
  that are not loaded. On `select` with `loaded: false`, load the page: the rail then goes to the message. Give the list
  an inline padding of at least 28px, so the dashes have a margin.
- A session that waits for the user has the tone `attention` and is first in the list. The description of
  the row states the next step, not the first prompt.
- The agent proposes changes to files. The user keeps or undoes each file. A decided file closes
  and shows its decision as a chip.
- The composer shows the permission mode in effect. Each mode in its menu describes what it means.
- The settings set Allow, Ask or Deny for each tool in a select with icons. The row has the icon of
  the tool and describes what it does. "Ask" makes the agent wait for a `bk-message-approval` in the
  conversation.
- The header of a session shows its status as a chip next to the heading. The meta row shows the
  project, the branch and the model. Stop is an action of the header while the session runs.
- The cost of a reply goes into the `meta` slot of the message. When the budget runs out, the run
  stops with a `bk-alert` in the tone `warning` in the reply, with one action.
- A connection shows its state as a chip. A state that needs the user (an expired sign-in) has the
  tone `attention` and the button that fixes it.
- A session that waits while the user is on another page shows a toast in the tone `attention`.
  It names the session and the question. Its action opens the session.
- The scheduled runs are a table: the task, the schedule, the next run, the last run as a chip
  with a tone, and a switch. The switch pauses a schedule without deleting it. A paused schedule
  shows "Paused" as its next run.
- When the agent saves a fact for later sessions, a system message states this. The settings list
  each fact with its source, and the user can edit or remove it.
- A result that the user looks at while the conversation goes on (a page, a document) is in
  a panel beside the conversation, not in a dialog.

### Site frame

**Job:** each page of a public site has the same header and footer, and their edges are in line with the content.
**Story:** `Examples/Site`.

```html
<bk-shell-app>
  <bk-brand slot="header" href="/">…</bk-brand>
  <bk-nav slot="nav" orientation="horizontal" label="Site">
    <bk-nav-item href="/" current>Product</bk-nav-item>
    <bk-nav-item href="/pricing">Pricing</bk-nav-item>
    <bk-nav-group label="Company">
      <bk-nav-item href="/about">About</bk-nav-item>
    </bk-nav-group>
  </bk-nav>

  <!-- The end of the header: the theme, then the actions. The item with data-header-priority gives way first. -->
  <bk-menu slot="header-end" label="Theme">
    <bk-button slot="trigger" variant="ghost" size="sm" icon="contrast" label="Theme: System"></bk-button>
    <bk-menu-item type="radio" name="theme" value="system" icon="contrast" checked>System</bk-menu-item>
    <bk-menu-item type="radio" name="theme" value="light" icon="light-mode">Light</bk-menu-item>
    <bk-menu-item type="radio" name="theme" value="dark" icon="dark-mode">Dark</bk-menu-item>
  </bk-menu>
  <bk-button slot="header-end" data-header-priority variant="ghost" href="/login">Sign in</bk-button>
  <bk-button slot="header-end" variant="solid" tone="accent" href="/start">Get started</bk-button>
  <!-- Below the breakpoint the menu shows what gave way. -->
  <bk-nav slot="drawer" label="Account"><bk-nav-item href="/login" icon="login">Sign in</bk-nav-item></bk-nav>

  <bk-page-hero>…</bk-page-hero>
  <bk-page-section>…</bk-page-section>

  <bk-page-footer slot="footer">…</bk-page-footer>
</bk-shell-app>
```

- The shell aligns the header with the content. In a page without a sidebar, the brand starts where the content
  starts, and the end content ends where the content ends (`--bk-width-page`). Set no width on the header.
- A header as wide as the window is `--bk-app-header-width: 100%` in the bridge file.
- The shell puts the nav after the brand (`--bk-app-nav-offset`). Set no margin on the nav.
- The menu of the theme calls `setTheme(e.detail.value)` in `select` (`@bk2k/ui/theme.js`; `appearance.js` in the
  standalone build).
- The footer is one `bk-page-footer` (see "Structure").
- Below the breakpoint the shell moves the nav to a drawer. Do not build a second menu for a phone.

**Mistakes that agents made**

- The header ran from edge to edge of the window over content in the page width. Before 0.7.18, a site needed
  `--bk-app-header-width: var(--bk-width-page)`. Now this is the default.
- A margin on the nav by hand, to move it away from the brand.

### Marketing page

**Job:** a visitor understands what the product does, trusts it, compares the plans and starts a trial.
**Story:** `Examples/Marketing`.

```html
<!-- The bridge file: the reading ramp on the bands. The actions of a card start where its text starts. -->
<style>
  .reading[data-bk-scope] { --bk-text-scale: 1.143; --bk-type-fluid: 1; --bk-card-footer-justify: flex-start;
  --bk-page-hero-padding-block: var(--bk-space-section); --bk-page-hero-gap: var(--bk-space-8);
  --bk-page-section-titles-gap: var(--bk-space-4); --bk-page-section-gap: var(--bk-space-12);
  --bk-grid-gap: var(--bk-space-10); --bk-grid-ratio-gap: var(--bk-space-16); }
  /* One band fades from a soft accent tint into the page (a backdrop, see "Look of an app"). */
  .on-fade { --bk-page-section-backdrop: linear-gradient(var(--bk-backdrop-tint), transparent); }
</style>

<bk-shell-app>
  <bk-brand slot="header" href="/">…</bk-brand>
  <bk-nav slot="nav" orientation="horizontal" label="Site">…</bk-nav>

  <!-- Every band below has class="reading" data-bk-scope; the recipe leaves it out for short lines. -->

  <!-- 1. The claim, the actions and the proof points. The muted half of the heading continues the claim. -->
  <bk-page-hero>
    <span slot="heading">Payroll that runs itself. <bk-text variant="inherit" muted>You check, approve and pay.</bk-text></span>
    One sentence that says what the product does.
    <bk-button slot="actions" variant="solid" tone="accent" size="lg" href="/trial">Start free trial</bk-button>
    <bk-button slot="actions" size="lg" href="/demo">Book a demo</bk-button>
    <span slot="proof"><bk-icon name="check" size="sm"></bk-icon>Free for 30 days</span>
    <bk-picture slot="media" ratio="4/3" loading="eager">…</bk-picture>
  </bk-page-hero>

  <!-- 2. The reasons beside a short introduction. -->
  <bk-page-section class="on-fade" layout="split" heading="Why teams switch" description="…">
    <!-- Three features in one row; four stand two by two (min="lg"). -->
    <bk-grid min="md">
      <bk-feature heading="A pay run in minutes">
        <bk-icon-tile slot="media" icon="bolt" variant="outline" size="lg"></bk-icon-tile>…
      </bk-feature>…
    </bk-grid>
  </bk-page-section>

  <!-- 3. One large number beside a picture. -->
  <bk-page-section layer="sunken">
    <bk-grid ratio="2:1" min="md" align="center">
      <bk-picture ratio="16/9">…</bk-picture>
      <bk-stat size="xl" order="value-first" value="0.72" value-format='{"style":"percent"}' label="less time on each pay run."></bk-stat>
    </bk-grid>
  </bk-page-section>

  <!-- 4. A row of features. -->
  <bk-page-section layer="sunken" heading="Everything around the pay run">
    <bk-grid min="lg">
      <bk-feature heading="Time off">
        <bk-icon-tile slot="media" icon="calendar" variant="outline" size="lg"></bk-icon-tile>
        …
        <bk-link slot="actions" href="/time-off">Learn more</bk-link>
      </bk-feature>
    </bk-grid>
  </bk-page-section>

  <!-- 5. Rows of picture and text: see "Media and text rows". -->

  <!-- 6. The plans: yes and no as marks, the recommended plan highlighted. -->
  <bk-page-section layer="sunken" heading="Compare the plans">
    <bk-table label="Plans" surface><table>
      <thead><tr><th scope="col" data-pin="start">Feature</th><th scope="col" data-type="check" data-highlight>Team</th>…</tr></thead>
      <tbody><tr><th scope="row">Price</th><td>$9</td>…</tr><tr><th scope="row">Audit log</th><td>yes</td>…</tr></tbody>
    </table></bk-table>
  </bk-page-section>

  <!-- 7. Resources: the carousel buttons stand in the head of the section. -->
  <bk-page-section heading="Resources">
    <bk-carousel-controls slot="actions" for="resources"></bk-carousel-controls>
    <bk-carousel id="resources" label="Resources"><bk-carousel-item><bk-card heading="…">…</bk-card></bk-carousel-item>…</bk-carousel>
  </bk-page-section>

  <!-- 8. Questions beside an introduction. 9. The closing call to action. -->
  <bk-page-section layout="split" heading="Questions"><bk-accordion>…</bk-accordion></bk-page-section>
  <bk-page-section layer="sunken" align="center" heading="Run your next pay run with us" description="…">
    <bk-button slot="actions" variant="solid" tone="accent" size="lg" href="/trial">Start free trial</bk-button>
    <bk-button slot="actions" size="lg" href="/demo">Book a demo</bk-button>
  </bk-page-section>

  <bk-page-footer slot="footer">…</bk-page-footer>
</bk-shell-app>
```

Rules:
- The bands use the reading ramp. Each band is a scope root (`data-bk-scope`) with `--bk-text-scale: 1.143` and
  `--bk-type-fluid: 1`. The values at a width of 1280px and 1920px: body text 16px, lead 18px, feature heading
  18px, section heading (`--bk-type-h2`) 37px and 40px, display 59px. The header, the navigation and the footer
  keep the ramp of the app.
- A scope root declares the tokens of the library again. Set the own tokens of the app (for example
  `--bk-chart-1`) on `:root, [data-bk-scope], :is(:state(bk-scope))`, not on `:root` only. Otherwise a band shows
  the default values. A band (`bk-page-section band`) and a layered `bk-surface` are scope roots through the custom
  state `bk-scope`, not through an attribute. Keep `:state()` inside `:is()`: a browser without `:state()` then drops
  only that selector, not the whole rule.
- A card in a band reads from the start: its footer actions start where its text starts
  (`--bk-card-footer-justify: flex-start` on the scope root of the band). An app keeps them at the end.
- The heading of a section uses `--bk-measure-heading` (36ch in the size of the heading), the lead text
  `--bk-measure-lead`. A larger heading keeps its words per line. Do not set `--bk-page-section-measure` for this.
- The page is a sequence of bands. The background changes where the topic changes: the product (hero, reasons),
  the proof (number, features), the details (rows), the plans, the help, the call to action.
- The hero has one claim. The muted half of the heading (`bk-text variant="inherit" muted`) continues the claim. It is not a second claim.
- A proof point is a short fact with a small icon: a trial, a price, a place. It is not a feature. The average of the
  reviews is a `<bk-rating size="sm">` before the text: `<span slot="proof"><bk-rating value="4.8" size="sm"></bk-rating>4.8 from 9,400 reviews</span>`.
- Steps in an order are a list: `role="list"` on the `bk-grid`, `role="listitem"` on each `bk-feature` (or on the
  `bk-card` round it). The visible number in the `media` slot has `aria-hidden="true"`: the list states the position.
- All features of a page have the same icon tile: the neutral tile of `icon`, or an outline tile in the `media` slot
  (`<bk-icon-tile slot="media" variant="outline" size="lg">`). Do not mix the two, and do not set a tone for each feature.
- Put the features of a split section in a `bk-grid`: three in one row (`min="md"`), four two by two
  (`min="lg"`). A grid fills the width of the column; a stack leaves the end of the row empty.
- A band of features without a card for each one is a `<bk-grid variant="divided">`: one frame, one hairline between two
  cells, an even padding in each cell. Do not put a `bk-card` in each cell of it.
- The logos of customers are in a `<bk-logo-wall>` (`bk-brand` marks or images), in a short centred band with a muted
  line above it. The wall mutes the marks and centres each row. Do not build it from a `bk-cluster` with brand tokens.
- Features in a narrow column are in a `bk-stack`. Each feature after the first one adds `--bk-feature-spacing`
  (default `--bk-space-4`) above it, so the space between two features is larger than the space in one feature.
  A `bk-grid` keeps only its gap. Do not set a gap on the stack. The text of a feature keeps `--bk-feature-measure`
  (default `--bk-measure-prose`), so a wide column does not make long lines.
- A marketing page has more space than an app screen. The root of the page sets `--bk-section-scale: 1.75` (the bands
  grow to 84 px on each side on a wide screen and keep 48 px on a phone). The reading scope of each band sets
  `--bk-page-space: var(--bk-space-4)`: 16 px between the heading and its description, 48 px from the head to the
  content, 32 px between the parts of the hero, 40 px between grid items or stacked containers and 64 px between
  picture and text in a ratio row. Text stacks, line groups and field grids keep their own spacing.
  The hero sets `--bk-page-hero-padding-block: var(--bk-space-section)` to share the outer band rhythm.
  Component tokens still override a relationship deliberately; for example, `--bk-grid-gap` also supplies the
  ratio gap unless `--bk-grid-ratio-gap` is set. Without `--bk-page-space`, all ordinary app defaults stay in place.
- Two bands on the same background with a head each keep the full section space between them (see "Structure").
  A band without a head on the same background continues the band before it (the next row of picture and text).
- A plan cell contains `yes`, `no` or a short text. Put the unit of the price in the description of the section.
- One `variant="solid" tone="accent"` button in each band: the trial. The other actions are default buttons or links.
- The closing call to action repeats the action of the hero. It needs no surface: a centred section is enough.

### Media and text rows

**Job:** the visitor reads a few details of the product, each one with a picture.
**Story:** `Examples/Marketing` ("Made for teams that grow").

```html
<bk-page-section heading="Made for teams that grow" description="…">
  <bk-grid ratio="1:1" min="lg" align="center">
    <bk-picture ratio="3/2">…</bk-picture>
    <bk-stack>
      <bk-lines>
        <bk-text variant="eyebrow">Global teams</bk-text>
        <bk-text variant="h2" level="3">Pay people in more than 40 countries</bk-text>
      </bk-lines>
      <bk-text variant="lead" muted>…</bk-text>
      <bk-link href="/countries">See the countries</bk-link>
    </bk-stack>
  </bk-grid>
</bk-page-section>
<bk-page-section><bk-grid ratio="1:1" min="lg" align="center" reversed>…the next row: the picture first in the markup…</bk-grid></bk-page-section>
```

Rules:
- Each row is a section of its own. The sections join, so one section space is between two rows.
- The picture comes first in the markup. On a phone the row stacks, and the picture is above its text.
- `align="center"` centres the text beside the picture.
- Every second row has `reversed`: side by side, the picture is on the other side. The picture stays first in the
  markup, so on a phone it is above its text. Do not change the order of the markup for the look.
- `reversed` changes only the look. The reading order and the focus order are the markup order.

### Use-case page

**Job:** a visitor from one industry sees the problem, the flows of the product and a proof from a customer.
**Story:** `Examples/Solution`.

```html
<!-- The flows: one tab for each flow, each panel a row of picture and text. -->
<bk-page-section heading="One platform for every party you pay" description="…">
  <bk-tabs value="carriers">
    <bk-tabs-item value="carriers">Carriers</bk-tabs-item>…
    <bk-tabs-panel value="carriers">
      <bk-grid ratio="1:1" min="lg" align="center">
        <bk-surface layer="raised" padding="lg">…library components that show the flow…</bk-surface>
        <bk-stack>…eyebrow, heading, lead, link…</bk-stack>
      </bk-grid>
    </bk-tabs-panel>…
  </bk-tabs>
</bk-page-section>

<!-- The problem: numbered points are a list. -->
<bk-page-section layout="split" heading="Freight invoices wait for weeks" description="…">
  <bk-grid role="list" min="md">
    <bk-feature role="listitem" heading="…"><bk-text slot="media" variant="h2" muted aria-hidden="true">01</bk-text>…</bk-feature>…
  </bk-grid>
</bk-page-section>

<!-- The case story: one large number, a line, and the quote with its source. -->
<bk-page-section layer="sunken" layout="split" heading="A freight network pays 1,200 carriers each week" description="…">
  <bk-stack>
    <bk-stat size="xl" order="value-first" value="0.94" value-format='{"style":"percent"}' label="…"></bk-stat>
    <bk-divider></bk-divider>
    <bk-testimonial size="lg" name="Alex Rivera" byline="Head of finance, Northcart Haulage">
      …the quote, without quotation marks…
      <bk-avatar slot="avatar" name="Alex Rivera" size="lg" decorative></bk-avatar>
    </bk-testimonial>
  </bk-stack>
</bk-page-section>
```

Rules:
- The bands use the reading ramp and the space of the "Marketing page".
- Most bands are split: the head is in the start column, the content beside it.
- The labels of the tabs are short nouns without icons, so three tabs fit on a phone.
- The picture of a flow is made of library components in a `bk-surface`: a list, steps, a bar list.
- The points of the problem are a list: `role="list"` on the `bk-grid`, `role="listitem"` on each `bk-feature`.
  Number them with a muted `bk-text variant="h2"` in the `media` slot, with `aria-hidden="true"`: the list states the
  position.
- The quote of the customer is a `bk-testimonial size="lg"`: a `<figure>` with the quote in the heading register.
  The ink of its quote mark starts on the edge of the column.
- A quiet look sets light weights with the weight tokens, not with numbers: `--bk-weight-display: var(--bk-weight-light)`,
  `--bk-stat-value-weight: var(--bk-weight-thin)`.

### Page start

**Job:** the user sees where they are and what the page is for, then reads the content.
**Story:** `Patterns/Page Start`.

```html
<bk-stack>
  <bk-page-header eyebrow="Account" heading="API tokens" description="Tokens let scripts and other tools use your account.">
    <bk-button slot="actions" variant="solid" tone="accent" icon="add">New token</bk-button>
  </bk-page-header>
  <bk-card>…</bk-card>
</bk-stack>
```

Rules:
- The start of a page in the flow of an app is one `bk-page-header`, and the content follows it in a `bk-stack`.
  It has no band and no frame of its own. Do not build an own section element for it.
- The default look is quiet, for an app view. For a larger start on every page, set tokens in the bridge file. The
  tokens with the suffix `-page` set only the start of a page (level 1), so a `bk-page-header level="2"` over a part of
  the page keeps its own sizes: `--bk-page-header-heading-size-page`, `--bk-page-header-heading-weight-page`,
  `--bk-page-header-description-size-page`, `--bk-page-header-title-gap-page`, and `--bk-page-header-eyebrow-color`,
  `--bk-page-header-measure` for all levels.
- The step from the header to the content is the gap of the stack (`--bk-space-flow`). For a larger step after the start
  of a page only, set `--bk-page-header-padding-page: 0 0 var(--bk-space-2)`. Do not change `--bk-space-flow` or
  `--bk-stack-gap` for it.
- A page of a site (a landing page) starts with a `bk-page-hero` band instead.
- Sections inside a page:
  - A page with several topics is a sequence of `bk-page-section` elements on the same background. The first section
    contains the page start. Each further topic is a `bk-page-section` with `heading` (level 2), `description` and an
    eyebrow in the `eyebrow` slot. Sections on the same background join without a visible band. A section with a head
    has the section space above it, so the step between topics is larger than the steps inside a topic.
    `--bk-section-scale` scales that space for the whole app.
  - The headings of the sections have the size `--bk-type-h2`. Give the page start the size of a document heading,
    so it stays the largest heading: `--bk-page-header-heading-size-page: var(--bk-type-h1)`.
  - A part of a form or of a settings view is a `bk-card` with `heading`, `description` and `level="2"` in the stack
    (see "Form").
  - A legal text or an article is one `bk-page-section width="prose"` with a `bk-prose`. Its sections are `<h2>`
    elements in the prose, not sections of the page.
    A link to a heading (`page.html#install`) works without a script of the app.
  - A part whose content is its own surface (a list of framed rows, a code editor) gets no card around it: that is a
    frame in a frame. Put a `bk-page-header level="2"` (heading, description, actions) over the content in a `bk-stack`.
  - The sections are the page frame. Do not put them in a frame of your own with a width and padding: set the widths
    in the bridge file (`--bk-width-narrow`, `--bk-width-page`, `--bk-width-wide`) and choose one with `width`.
  - An area with its own nav beside the content (a rail) is one `bk-page-section` with the nav in the `aside` slot.
    The topics inside it are cards or `bk-page-header level="2"` groups, because sections do not nest.
    `--bk-page-section-aside-outset: 0px` keeps its edges in line with the other sections.

Mistakes that agents made:
- Each app built its own section element with an eyebrow, a heading and an intro, with its own sizes and spaces.

### Start search

**Job:** the user types what they need, sees it at once and opens it.
**Story:** `Patterns/Start Search`.

```html
<bk-input-text class="start-search" type="search" size="lg" clearable aria-label="Find a picture" results="pictures"></bk-input-text>
<bk-text variant="small" muted role="status">12 pictures</bk-text>
<div id="pictures">
  <bk-radio-group aria-label="Pictures" variant="card" orientation="horizontal" hide-control activation="manual">
    <bk-radio value="7" aria-label="Boats in a harbour"><img slot="media" src="boats.webp" alt=""></bk-radio>…
  </bk-radio-group>
</div>
```

```css
.start-search {
  --bk-field-height-lg: 4.25rem; --bk-field-padding-lg: var(--bk-space-5); --bk-field-radius: var(--bk-radius-full);
  --bk-field-icon-size: var(--bk-icon-lg); --bk-input-font-size: var(--bk-text-xl); /* bk-input-search: --bk-input-search-font-size */
}
```

Rules:
- The size is a set of tokens in the bridge file, not a size step: an app has one such field. All other fields keep `sm`, `md` and `lg`.
- `results` contains the `id` of the element around the results. The element stays in the page while the results change.
  ↓ goes to the first result, ↑ in the first row goes back. Do not write key handlers for this.
- Results that open a page with an address are links: `bk-card href` or `bk-item href`. The arrow keys move between them.
  Results that lead to the next step in the same place are a `bk-radio-group` with `activation="manual"`. Listen to `click`.
- A result that grows into the next page uses `transition()` with `from` and `to` (USAGE.md, "Page transitions").
- Say the number of results in a `role="status"` line. The user of a screen reader stays in the field.

### Board

**Job:** the user moves work through stages and sees how much work each stage contains.
**Story:** `Patterns/Board`.

```html
<bk-scroll axis="inline" label="Board columns">
  <bk-cluster nowrap align="start">
    <bk-surface layer="sunken" padding="sm" class="column">
      <bk-stack>
        <bk-bar>
          <bk-text variant="h3" level="2">In progress</bk-text>
          <bk-chip slot="end" size="sm" tone="warning" icon="warning">4 of 3<bk-visually-hidden>, over the limit</bk-visually-hidden></bk-chip>
        </bk-bar>
        <bk-sortable group="board" label="In progress" @reorder="…">
          <bk-card padding="sm" variant="elevated" data-sortable-label="Fix the export">
            <bk-stack>
              <bk-bar>
                <bk-text strong>Fix the export</bk-text>
                <bk-button slot="end" data-sortable-handle icon="drag-indicator" size="sm" variant="ghost" label="Move Fix the export"></bk-button>
              </bk-bar>
              <bk-cluster><bk-chip size="sm" tone="danger">Bug</bk-chip></bk-cluster>
              <bk-bar>
                <bk-cluster><bk-avatar size="xs" name="Alex Rivera"></bk-avatar>Alex Rivera</bk-cluster>
                <bk-chip slot="end" size="sm" icon="schedule" variant="text">Dec 5</bk-chip>
              </bk-bar>
            </bk-stack>
          </bk-card>
        </bk-sortable>
      </bk-stack>
    </bk-surface>
  </bk-cluster>
</bk-scroll>
```

Rules:
- Each column is a `bk-sortable` with the same `group`. The `reorder` event has `fromList` and `toList`. The app moves
  the card in its data and renders again. Use `repeat` with the id of the card.
- An empty column keeps a drop area: `--bk-sortable-min-block-size: var(--bk-control-lg)`.
- The column shows the count and the limit in a chip. Over the limit the tone is `warning`, and the chip says it in text.
  The tone alone is not enough.
- Every card has a handle button with a name, so the user can move it with the keyboard.
- The columns keep their width and the row scrolls sideways, also on a phone. Do not wrap the columns.
- A column is a sunken surface that contains cards. A card does not contain a card.

### Sign in and access screens

**Job:** the user proves who they are, or learns why they cannot continue.
**Story:** `Patterns/Sign In`.

```html
<bk-shell-centered>
  <bk-brand slot="header" href="/">Paylark</bk-brand>
  <bk-card heading="Enter your code" description="Open your authenticator app and enter the 6-digit code." level="1">
    <form>
      <bk-stack>
        <bk-input-code name="code" label="Verification code" length="6" required></bk-input-code>
        <bk-button variant="solid" tone="accent" type="submit" block>Verify</bk-button>
        <bk-button variant="ghost" block>Use a recovery code</bk-button>
      </bk-stack>
    </form>
  </bk-card>
  <span slot="footer"><bk-link href="/help" variant="quiet">Help</bk-link></span>
</bk-shell-centered>
```

Rules:
- Every screen is one task in `bk-shell-centered`. A form is a `bk-card` with a heading. A message (link sent, session
  expired, account suspended) is a `bk-empty-state` on the app background.
- Each screen has one primary action. Other ways out are `bk-link`s and ghost buttons.
- Use the field types and the `autocomplete` values of the platform (`username`, `current-password`, `new-password`), so
  password managers work.
- The code field is `bk-input-code`. Do not use six `bk-input-text` fields.
- Do not say which part of the credentials is wrong. An error says what the user can do.
- A message says what happened, what the user can do and who can help. The suspended screen names a way to reach support.

### Error pages

**Job:** the user cannot see the page, understands why, and finds a way forward.
**Story:** `Patterns/Error Pages`.

```html
<bk-shell-centered>
  <bk-brand slot="header" href="/">Paylark</bk-brand>
  <bk-stack align="center">
    <bk-empty-state icon="search-off" heading="We cannot find this page" level="1">
      The link may be old, or the page has moved.
      <bk-input-text slot="actions" type="search" aria-label="Search the site" clearable></bk-input-text>
      <bk-button slot="actions" variant="solid" tone="accent" icon="home">Back to the start</bk-button>
    </bk-empty-state>
    <bk-text variant="caption" muted>Error 404</bk-text>
  </bk-stack>
</bk-shell-centered>
```

Rules:
- An error page is one `bk-empty-state` in `bk-shell-centered`. The heading says what happened in plain words. The code is a small
  caption.
- 404: offer a search and a way to the start. 500: say that the fault is on the server side, offer to try again and show
  a reference for support. Maintenance: say when the service returns (`bk-time-countdown format="text"`) and link the status
  page. Coming soon: say what comes and when, and offer one action.
- Use one primary action on each page.

### Invoice

**Job:** the user reads an invoice and acts on it, or writes a new invoice with a total that updates while they type.
**Story:** `Patterns/Invoice`.

```html
<bk-stack>
  <bk-page-header heading="Invoice 2026-0142" description="Issued on December 1, 2026. Due on December 15, 2026.">
    <bk-chip slot="badges" size="sm" tone="warning" dot>Open</bk-chip>
    <bk-button slot="actions" variant="solid" tone="accent" icon="send">Send reminder</bk-button>
  </bk-page-header>
  <bk-grid min="lg" align="start">
    <bk-card heading="From" level="2">…</bk-card>
    <bk-card heading="Bill to" level="2">…</bk-card>
    <bk-card heading="Details" level="2"><bk-facts layout="rows">…</bk-facts></bk-card>
  </bk-grid>
  <bk-table surface label="Positions">
    <table>
      <thead><tr><th scope="col">Description</th><th scope="col" data-type="number">Amount</th></tr></thead>
      <tbody><tr><th scope="row">Design workshop</th><td data-type="number"><bk-number value="2400" currency="EUR"></bk-number></td></tr></tbody>
      <tfoot><tr><th scope="row">Total</th><td data-type="number"><bk-text strong><bk-number value="2856" currency="EUR"></bk-number></bk-text></td></tr></tfoot>
    </table>
  </bk-table>
</bk-stack>
```

Rules:
- The status is a chip in `badges`: `success` paid, `warning` open, `danger` overdue. Put the main action in `actions`.
- The parties and the facts are cards in a `bk-grid`. The positions are one `bk-table surface`. The totals are in the `tfoot`.
- Write money as `bk-number` with the `currency` of the invoice. Right-align numbers with `data-type="number"`.
- In the form, each position is a row of the table with a field in each cell. Each field has an `aria-label`. "Add position" adds a
  row. The remove button has the name of the position and is disabled for the last row.
- Keep the positions in the data of the app and render again on `input`. Use `repeat` with an id, so the focus stays in the field.
- Do not announce the total on each key. Show it in text next to the button that saves.

### Inbox

**Job:** the user reads messages folder by folder and acts on the open message.
**Story:** `Patterns/Inbox`.

```html
<bk-shell-app>
  <bk-brand slot="header" href="/">Postbox</bk-brand>
  <bk-nav slot="sidebar" label="Folders">
    <bk-nav-item href="/inbox" icon="inbox" count="2" current>Inbox</bk-nav-item>
    <bk-nav-item href="/sent" icon="send">Sent</bk-nav-item>
  </bk-nav>
  <bk-split stack-below="md" sizes="38 62" show="list">
    <bk-panel heading="Inbox" description="4 messages" level="1" data-min="lg" data-keep-size>
      <bk-input-text slot="toolbar" type="search" aria-label="Search messages" clearable></bk-input-text>
      <bk-item-group label="Messages" selection="single" divided>
        <bk-item value="m1" unread description="Here is the draft for Thursday.">
          <bk-avatar slot="start" size="sm" name="Sam Ortega"></bk-avatar>
          Sam Ortega: Quarterly planning
          <bk-text slot="end" variant="small" muted tabular>9:14</bk-text>
        </bk-item>
      </bk-item-group>
    </bk-panel>
    <bk-panel heading="Quarterly planning" description="Sam Ortega · 9:14" level="2" data-min="lg">
      <bk-button slot="actions" variant="solid" tone="accent" icon="send">Reply</bk-button>
      <bk-menu slot="actions" placement="bottom-end">…</bk-menu>
      <bk-stack><bk-text>Hi Alex, …</bk-text></bk-stack>
    </bk-panel>
  </bk-split>
</bk-shell-app>
```

Rules:
- The folders are the sections of the app, so they are the `bk-nav` of the sidebar. `count` shows the unread messages. On a phone the shell
  puts them in its drawer.
- The messages and the open message are a list and detail (see "List and detail"). The split shows one pane on a compact width.
- `unread` marks a new message. Opening a message marks it as read, and the count of its folder changes.
- A folder without messages shows a `bk-empty-state`. A message that the user did not choose yet shows an empty state in the detail pane.

### Files

**Job:** the user browses folders, finds a file and uploads files.
**Story:** `Patterns/Files`.

```html
<bk-shell-app>
  <bk-brand slot="header" href="/">Cloudbox</bk-brand>
  <bk-split stack-below="md" sizes="26 74" show="list">
    <bk-panel heading="Folders" level="1" data-min="sm" data-keep-size>
      <bk-tree label="Folders">
        <bk-tree-item label="My drive" icon="hard-drive" value="/" expanded>
          <bk-tree-item label="Documents" icon="folder" value="/Documents" selected></bk-tree-item>
        </bk-tree-item>
      </bk-tree>
      <bk-meter slot="footer" label="Storage" value="6.4" max="15" show-value value-text="6.4 of 15 GB used"></bk-meter>
    </bk-panel>
    <bk-panel heading="Documents" description="3 items" level="2" data-min="lg">
      <bk-button slot="actions" type="file" multiple variant="solid" tone="accent" icon="upload">Upload</bk-button>
      <bk-stack slot="toolbar">
        <bk-breadcrumbs label="Path"><a href="/">My drive</a><span>Documents</span></bk-breadcrumbs>
        <bk-bar>
          <bk-input-text type="search" aria-label="Search in this folder" clearable></bk-input-text>
          <bk-segmented slot="end" label="View" value="list">
            <bk-segmented-item value="list" icon="view-agenda" label="List"></bk-segmented-item>
            <bk-segmented-item value="grid" icon="apps" label="Tiles"></bk-segmented-item>
          </bk-segmented>
        </bk-bar>
      </bk-stack>
      <bk-drop-target accept="Files">
        <bk-table surface hover-rows label="Files">…</bk-table>
      </bk-drop-target>
    </bk-panel>
  </bk-split>
</bk-shell-app>
```

Rules:
- The folders are a `bk-tree`. Its `select` opens the folder. The path is `bk-breadcrumbs`.
- The view (list or tiles) is a `bk-segmented`. The list is a `bk-table`. The tiles are `bk-card`s in a `bk-grid`. Both show the same data.
- `bk-drop-target accept="Files"` wraps the content, and the `Upload` button (`type="file"`) does the same without a drag. Read the files
  from `event.dataTransfer.files` and from `button.files`.
- A folder without files shows a dashed `bk-empty-state` that names both ways to upload.
- `Move` opens a `bk-dialog` with a `bk-folder-browser`. The app sets `path` and `folders` in the `navigate` event.

### Editor

A tool that fills the window: a picture in the middle, tools around it, the time below. Story `Patterns/Editor`.

```html
<bk-shell-app>
  <bk-brand slot="header">…</bk-brand>
  <bk-button slot="header-end" variant="solid" tone="accent">Export</bk-button>
  <bk-pane class="editor-page"><div class="editor">
    <bk-nav stacked label="Sections">
      <bk-nav-item icon="photo-library" panel="library" expanded>My media</bk-nav-item>
    </bk-nav>
    <bk-split orientation="vertical" sizes="70 30" persist-key="editor-time">
      <bk-split sizes="24 54 22" float-below="md" data-min="sm" persist-key="editor-panes">
        <bk-panel id="library" heading="My media" data-min="sm" data-max="lg" data-keep-size data-collapsible="toggle">…</bk-panel>
        <bk-pane data-min="sm"><bk-stage>
          <canvas width="1920" height="1080"></canvas>
          <bk-transform slot="overlay" width="1920" height="1080" label="Picture"></bk-transform>
        </bk-stage></bk-pane>
        <bk-panel heading="Title" data-min="sm" data-max="lg" data-keep-size data-collapsible>…</bk-panel>
      </bk-split>
      <bk-pane data-min="2xs" data-keep-size><bk-sequence label="Film" duration="20">…</bk-sequence></bk-pane>
    </bk-split>
  </div></bk-pane>
</bk-shell-app>
```
```css
.editor-page { --bk-pane-padding: 0; --bk-width-page: 100%; }
.editor { display: flex; flex: 1; min-block-size: 0; }
.editor > bk-nav { flex: none; margin: var(--bk-space-2); }
.editor > bk-split { flex: 1; min-inline-size: 0; }
```

- On `click` of a rail item, set `expanded` and call `split.toggle(library, open)`. On `change` and `resize` of the split, read `data-collapsed` of the panel: the user can
  also close it with its divider, and it closes when the window becomes narrow.
- `data-keep-size` keeps the side panes and the time. A larger window gives its room to the picture.
- One value in the app is the choice: set it as `value` of `bk-transform` and in `selection` of `bk-sequence`.
- An item with a problem (a text that does not fit) gets `invalid: true` in `items`. Say the reason beside the picture, in the panel of the item.

### Picture tool

An editor for one picture that the app builds from parts: a bar, the picture with a row under it, the controls, the strip. Story
`Patterns/Editor`, `Picture tool`. When the tools of `bk-image-editor` are enough, use that element.

```html
<bk-pane class="tool">
  <bk-bar slot="header"><bk-input-inline value="Coast at dusk" label="Name"></bk-input-inline><bk-button slot="end">Export</bk-button></bk-bar>
  <bk-split orientation="auto" sizes="60 40">
    <bk-pane class="tool-picture" data-min="xs">
      <bk-stage ratio="3/2" label="Picture"><img src="1.jpg" alt="…"></bk-stage>
      <bk-bar slot="footer">1 of 8 <bk-button slot="end" size="sm" variant="ghost">Compare</bk-button></bk-bar>
    </bk-pane>
    <bk-panel heading="Light" data-min-inline="md" data-min-block="2xs" data-max="lg" data-keep-size>
      <bk-input-slider size="sm" label="Brightness" label-position="start" reference="0" value="20" show-value></bk-input-slider> …
    </bk-panel>
  </bk-split>
  <div slot="footer"><bk-image-strip label="Pictures"></bk-image-strip></div>
</bk-pane>
```
```css
.tool { --bk-width-page: 100%; --bk-pane-padding: 0px; --bk-pane-gap: 0px; --bk-pane-header-padding: var(--bk-space-2) var(--bk-space-3);
  --bk-pane-header-divider: var(--bk-border-width) solid var(--bk-line); --bk-pane-footer-divider: var(--bk-border-width) solid var(--bk-line); }
.tool > bk-split { flex: 1; min-block-size: 0; }
.tool-picture { --bk-pane-padding: var(--bk-space-3); --bk-pane-gap: var(--bk-space-2); }
```

- `orientation="auto"` puts the controls beside the picture or under it, whichever leaves more room. On a phone they are under it, and only
  the panel scrolls. The app needs no media query.
- `data-max` and `data-keep-size` limit the panel: a larger window gives its room to the picture.
- Write a zero in a token of `bk-pane` with its unit (`0px`).
- A control that is fixed at the bottom of a phone stays free of messages with `--bk-toast-group-bottom` on `:root`.
- Filters and tools in one row on a phone: `bk-chip-group nowrap`. For one choice of some: `bk-segmented nowrap`.

### Call

**Job:** the user talks to several people, controls the call and writes in the chat.
**Story:** `Patterns/Call`.

```html
<bk-shell-app aside-open>
  <bk-brand slot="header" href="/">Huddle</bk-brand>
  <bk-button slot="header-end" variant="ghost" icon="chat" label="Chat" data-aside-toggle></bk-button>
  <bk-pane label="Weekly sync">
    <bk-grid min="md">
      <bk-surface layer="sunken" padding="lg" radius="lg" bordered>
        <bk-stack align="center">
          <bk-avatar size="xl" name="Sam Ortega" active></bk-avatar>
          <bk-text strong>Sam Ortega</bk-text>
        </bk-stack>
      </bk-surface>
    </bk-grid>
    <bk-toolbar slot="footer" label="Call controls" variant="floating">
      <bk-button variant="ghost" icon="mic-off" pressed>Mute</bk-button>
      <bk-button variant="solid" tone="danger" icon="call-end">Leave</bk-button>
    </bk-toolbar>
  </bk-pane>
  <bk-panel slot="aside" heading="Chat" level="2">
    <bk-message-list label="Chat">…</bk-message-list>
    <bk-composer slot="footer" label="Message to the call"></bk-composer>
  </bk-panel>
</bk-shell-app>
```

Rules:
- A tile shows the video of the person, or the avatar and the name when the camera is off. `active` on the avatar marks who speaks.
  A tile also says "Muted" in text.
- The controls are one `bk-toolbar`: one tab stop, arrow keys inside. A control with a state uses `pressed`. The end button has `tone="danger"`.
- The chat is the aside, closed on a phone. Do not put the chat over the tiles.
- Add the video itself in the app (a `video` element in the tile). The library has no element for a live stream.

### Camera

**Job:** the user sets up a camera, takes a picture and checks it, at a screen beside the camera.
**Story:** `Examples/Driftdeck`.

```html
<div class="camera">
  <div class="picture">
    <bk-stage ratio="3/2" label="Live view">
      <canvas></canvas>
      <bk-image-focus slot="overlay" movable x="62" y="60" status="locked"></bk-image-focus>
    </bk-stage>
    <bk-toolbar label="View">…</bk-toolbar>
  </div>
  <div class="controls">
    <bk-tabs aria-label="Step" value="shoot">…</bk-tabs>
    <bk-stack>
      <bk-chart-levels .levels=${imageLevels(pixels)}></bk-chart-levels>
      <bk-grid cols="3" min="none">
        <bk-button-value label="Shutter" value="1/125" pressed></bk-button-value>
        <bk-button-value label="Aperture" value="f/8" align="center"></bk-button-value>
        <bk-button-value label="ISO" value="100" align="end"></bk-button-value>
      </bk-grid>
      <div class="more"><bk-button-value size="sm" label="White balance" value="5200 K"></bk-button-value>…</div>
      <bk-input-dial aria-label="Shutter" value="1/125" .options=${speeds}></bk-input-dial>
      <bk-scale label="Exposure" show-value value="0" min="-3" max="3" major="1"></bk-scale>
    </bk-stack>
    <bk-button-shutter></bk-button-shutter>
  </div>
</div>
```

Rules:
- No button lies on the picture. Only what belongs to a place in the picture is on it: the focus area, a grid, a level line.
- One dial changes the pressed setting. It is below all the values that it changes, never between two rows of them. So the user finds it
  below the choice, and nothing moves. Set `steppable` on the values: the wheel on a value changes it without a click (`step`).
- Set up: show one `bk-instruction` at a time, with a `bk-scale` in its slot `detail`. Show the next one when `reached` is true, and set `hold` for a value that is not steady. While nothing measures, the scale is `stale`, or its `value` is `null`.
- Check: put the shot beside the reference with `bk-image-compare`. Say what is wrong, and offer the button that corrects it ("Brighter: 1/60").
- The view is a tool: it fills the screen and does not scroll. Its grid is the CSS of the app (`bk.css` of the example). The values, the dial, the
  shutter button and the last shot keep their places in each step. On a phone the picture is at the top, and the steps are at the bottom.
- On a low screen, hide the reference and make the picture, the values and the dial lower. The second row of values (white balance, flash)
  stays. Autofocus is beside the shutter button. Do not make the shutter button or the dial move.
- The camera answers later. Show the new value at once with `pending` on the button and on the dial. When the camera refuses it, set the old
  value back and `refused`. Do not use a toast: the value itself says it.
- Messages have one place, between the dial and the shutter button, always as high: "No focus, no picture." with "Shoot anyway", or
  "Restarted" with "Set again" and "Dismiss". Without a message, the exposure is there. If it comes from the last shot, name it so, and set
  `stale` after a new setting.
- Several cameras: a `bk-segmented` with "All" and each camera. "All" shows each camera with its own small `bk-button-shutter` and a switch "In shot";
  on a phone it is a row for each camera. The name over the values and the ring of the picture show whose values these are. A line under the large shutter button names
  the cameras that it uses.
- No camera in use: the cameras with a button "Use" are in the place of the live picture. Asleep and not found: say there what the user can do.
- Self-timer: set `delay` on the shutter button, and show the seconds of `tick` large on the picture. The person in front of the camera reads them.
- Video: `variant="video"`. Show the time of the recording beside a red dot, not only the red button.

### Pictures of a session

**Job:** the user looks through the pictures of a session, picks the good ones, compares two and corrects them.
**Story:** `Examples/Driftdeck`: `Library`, `Library, one picture`, `Library, compare`, `Develop`.

```html
<!-- Library: the sessions in the panel, and a contact sheet -->
<bk-panel slot="nav-panel" heading="Sessions">
  <bk-nav label="Sessions">
    <bk-nav-item href="/sessions/1" description="Today" count="14" current><bk-picture slot="start" ratio="1" src="cover.jpg" alt=""></bk-picture>Table and coast</bk-nav-item>
  </bk-nav>
</bk-panel>
<bk-segmented aria-label="Show"><bk-segmented-item value="all">All</bk-segmented-item>…</bk-segmented>
<bk-grid cols="4" class="contact-sheet"> <!-- --bk-grid-gap: var(--bk-space-2); --bk-grid-min: 6.5rem -->
  <bk-image-tile ratio="3/2" clickable selectable current src="1.jpg" alt="Cups">
    <bk-icon slot="end" name="star-fill" label="Pick"></bk-icon>
    <bk-chip slot="bottom-start" variant="media" size="sm" dot tone="warning">0.7 EV bright</bk-chip>
  </bk-image-tile>
</bk-grid>
<bk-action-bar sticky count="2">… <bk-button icon="copy">Copy settings</bk-button><bk-button icon="tune">Paste settings…</bk-button>
  <bk-menu label="Apply preset"><bk-button slot="trigger" icon="palette">Apply preset</bk-button>…</bk-menu></bk-action-bar>

<!-- A video, or two pictures; the strip under them -->
<bk-image-viewer immersive pageable .items=${[picture]}></bk-image-viewer>
<bk-image-compare variant="side" shaped zoomable immersive before-src="3.jpg" after-src="4.jpg"></bk-image-compare>
<bk-menu-context label="Pictures">
  <bk-image-strip slot="target" selectable .items=${pictures} value="4" pinned="3"></bk-image-strip>
  <bk-menu-item icon="tune">Paste settings…</bk-menu-item> … <bk-menu-item icon="delete" tone="danger">Delete</bk-menu-item>
</bk-menu-context>
<bk-action-bar count="0">…the same actions…</bk-action-bar>

<!-- Develop, after a click on a picture: one bar with the way back, the picture, the tools and the export -->
<bk-image-editor levels tools="adjust crop" tool="adjust" panel-label="Preset" src="1.jpg" .edits=${edits}>
  <div slot="start"><bk-button icon="arrow-back" label="Back to Table and coast"></bk-button> Cups</div>
  <div slot="actions">… <bk-button icon="download">Export</bk-button></div>
  <bk-select slot="panel" label="Preset">…</bk-select><bk-select slot="panel" label="Colour profile">…</bk-select>
  <bk-disclosure slot="panel" label="Spots"><!-- a list with a limited height --></bk-disclosure>
</bk-image-editor>

<!-- In a dialog: several crops of one picture, or the corners of a colour card -->
<bk-stage ratio="3/2"><img src="1.jpg" alt="Cups"><bk-image-crops slot="overlay" .crops=${formats} value="page"></bk-image-crops></bk-stage>
<bk-stage ratio="3/2"><img src="card.jpg" alt="Colour card"><bk-image-areas slot="overlay" fixed .areas=${corners} value="card"></bk-image-areas></bk-stage>
```

Rules:
- Develop is no page of the navigation. A click on a picture in the library opens it there. One button leads back to the same place in the grid, and the tile of the picture has `current` and the focus.
- One row over the pictures, in each view at the same place: the way back, the name, the decision, the export. In Develop this is the bar of the editor (its slots `start` and `actions`), so the picture keeps the height. Only a phone has two rows.
- A preset is a copy of values. A picture keeps its own copy, so a later change of the preset changes no finished picture. Show "Edited" when the picture differs from its copy, and offer "Save as new", "Update", "Rename" and "Delete" in one menu.
- A preset contains light and colour only, never a mask, a crop or a background. The colour profile is a choice of its own: it says how the app reads the colours of the camera.
- "Copy settings" and "Paste settings" work on the selection. A dialog asks with ticks what the pictures get (Adjust, Colour profile, Crop, Background). One message says how many pictures changed and how many were left out, and one "Undo" is for all of them.
  Undo leaves alone a picture that the user changed since. Never replace the changes of a user without a message with "Undo".
- "Apply preset" works on the selection too, in the bar and in the menu, with the same message and the same "Undo". The message tells how many pictures had changes of their own.
- "New session" and "Rename" always show, not only on hover.
- The tiles and the strip show the developed picture. While it is not ready, `src` is empty: a wrong picture is worse than a quiet place. While a RAW file loads, Develop shows its quick picture in the same size, and a quiet text says that the sharp one follows.
- On a touch screen no checkbox shows until a long press or "Select". Show "Select" only there: `@media (hover: none)`.
- Many areas in one picture are a closed group with a limited height over the sliders, so the sliders stay in reach.
- The pictures of a session stand close together without groups: a group of two pictures leaves the rest of its row empty. The name under the picture says the subject.
- A session has a picture of its own in the list: its first pick. The list shows the place for deleted pictures only while there are some.
- The user can select several pictures wherever a picture is in a row or a grid: in the grid (`selectable` tiles) and in the strip (`selectable`), also in Develop.
  A bar shows the actions for all of them, and a right-click shows the same ones. Act on `selected`, or on the current picture when none is selected.
- A picture shows only marks that change a decision: the pick, the fault that the check found, the length of a video. All else is beside the large picture.
- The decision ("Reject", "Pick") stays on the picture. The arrow keys go to the next one.
- Compare: the best picture stays as `pinned`, and the arrow keys change the candidate. Both zoom together. Under each one are its values, and a value that differs has the colour of a warning. In a high window use `variant="stacked"`.
- On a phone: three pictures beside each other from edge to edge, and the values in one line over the decision.
- The keys work anywhere on the page: the arrow keys, one key to pick and one to reject (`registerShortcuts()`, `strip.step()`).
- `bk-image-crops` and `bk-image-areas` need a box with the ratio of the picture (`<bk-stage ratio>`): their numbers are parts of the picture, from 0 to 1. Store them as they are.
- A slider for a value that has a known start (the value of the camera, of a preset) has `reference` (also a colour: `bk-input-color`): the user sees the difference and goes back with one press.
- Keep the edits as data (`edits`) for each picture, and the file of the camera as it is. Draw the thumbnails again with `renderImageEdits()`.
- Delete at once and offer "Undo" in the toast. Ask only before the app removes a picture for good.
- Use a dark theme without a hue around the picture (`data-theme="dark"`, a grey `--bk-neutral`): a colour beside the picture changes how it looks.
- Count the levels from a small copy of the picture (180 × 120 pixels) a few times in a second, not from each frame.

### Roles, audit log and status

**Job:** an administrator sets what each role can do, checks who changed what, and sees the state of the services.
**Story:** `Patterns/Permissions`.

```html
<bk-table surface label="Permissions by role">
  <table>
    <thead><tr><th scope="col" data-pin="start">Permission</th><th scope="col" data-type="number">Admin</th></tr></thead>
    <tbody>
      <tr><th scope="rowgroup" colspan="2" data-pin="start"><bk-text variant="eyebrow">Content</bk-text></th></tr>
      <tr><th scope="row" data-pin="start">Edit pages</th><td data-type="number"><bk-checkbox aria-label="Admin can edit pages" checked></bk-checkbox></td></tr>
    </tbody>
  </table>
</bk-table>

<bk-lines>
  <bk-bar>
    <bk-cluster nowrap><bk-status-dot tone="warning" label="Degraded performance" pulse></bk-status-dot><bk-text strong>API</bk-text></bk-cluster>
    <bk-text slot="end" variant="small" muted>Degraded performance · 99.91% uptime</bk-text>
  </bk-bar>
  <bk-chart-tracker bare start-label="90 days ago" end-label="Today" .data=${days}></bk-chart-tracker>
</bk-lines>
<bk-timeline label="Incidents">
  <bk-timeline-item tone="warning" heading="Slow responses of the API" time="2026-12-07T09:30:00" description="…"></bk-timeline-item>
</bk-timeline>
```

Rules:
- In the matrix, the roles are the columns and the permissions are the rows. Group the rows with a `rowgroup` heading. The first column is `data-pin="start"`.
- Each checkbox has an `aria-label` with the role and the permission. A role that nobody can change has disabled checkboxes.
- The audit log is a `bk-table` with a search field and a select above it. Show the count of the rows that match. A filter that excludes everything shows
  the `empty` slot with a `bk-empty-state`.
- On the status page, a `bk-alert` states the overall state. Each service shows a `bk-status-dot` with a `label`, the state as text and its uptime as a
  `bk-chart-tracker`. Incidents are a `bk-timeline`, newest first.
- Never use colour alone for a state. The dot has a label, and the text says the state.

### Brand-colour site

**Job:** a brand with one strong colour shows its products on a page in that colour.
**Story:** `Examples/Records`.

```css
/* bk.css: the page is the second accent, the accent marks the actions, the third accent colours one band. */
.records {
  color-scheme: dark;
  --bk-accent: oklch(0.88 0.16 92);
  --bk-accent-2: oklch(0.6 0.19 46);
  --bk-accent-3: oklch(0.42 0.08 205);
  --bk-canvas: var(--bk-accent-2);
  --bk-canvas-vivid: 1;
  --bk-bg-dark: 0.52;
  --bk-accent-light: 1;
  --bk-surface-lift: 0;
}
:root[data-theme="dark"] .records { --bk-canvas: oklch(from var(--bk-accent-2) 0.3 calc(c * 0.25) h); --bk-canvas-vivid: 0; --bk-bg-dark: 0.17; }
/* The products are light cards on the colour. */
.records .sleeve { --bk-ink: var(--bk-accent-2); --bk-accent: var(--bk-accent-2); --bk-accent-light: 0; }
```

Rules:
- The page uses the dark scheme: light text on the colour. `--bk-canvas-vivid: 1` keeps the full colour, also on the
  surfaces and in the drawer. `--bk-surface-lift: 0` keeps a layer in the colour of the page.
- The accent is a light second colour (`--bk-accent-light: 1`): the solid buttons, the current item and the numbers.
- The products are light cards (`data-theme="light"`) in the brand colour. A picture of a whole product (a cover) has
  its own fixed corners.
- One band can use the third accent (`band="accent-3"`). The other bands stay on the page colour.
- In the dark theme the page is a deep tone of the brand colour, and the brand colour becomes the accent.
- Two fonts: a display font for the wordmark and the headings, a text font for the text and, in capitals, the labels.

## Look of an app

- Apps share the components. Apps do not share one look.
- Banned looks: a coloured bar on one edge of a card, surface, alert or toast.
- Colour is an accent. It marks the actions, the links and the current item, the logo, badges and
  pictures. The page, the sections, icon tiles, eyebrows and kickers stay neutral. A colour band is
  the exception: at most one on a site, not one on each page.
- Exception: a brand-colour page. A site of a brand with one strong colour (a record label, an event) can have the whole
  page in that colour. The page uses the dark scheme (light text on the colour), `--bk-canvas` is the brand colour and
  `--bk-canvas-vivid: 1` keeps its full chroma. The accent stays a second colour for the actions; one band can use a third
  accent. In the dark theme the page is a deep, dark tone of the brand colour. `Examples/Records` shows it.
- Banned as decoration: gradient text, a gradient or glow behind a hero, gradient buttons, a tinted
  tile in a different tone over each feature. A tone has a meaning (`warning` is a risk), never
  variety.
- A backdrop (`--bk-page-section-backdrop`, drawn with `--bk-backdrop-line|tint|veil`) gives a band a calm
  texture or tint. Use it on one or two bands of a page, not on each band. The hero takes a raster or a
  photo, not a gradient. Dots behind all pages go into `--bk-app-bg` (USAGE.md, "Backdrops"); then the bands have no
  pattern of their own. Put an image of the app behind `--bk-backdrop-veil`: the band keeps the colour of the page.
- One `variant="solid" tone="accent"` button in each region of a view.
- Sections that belong together share one background. Change the background where the topic
  changes, not on every section: a page has few, calm changes.
- Prefer a gap to a divider line. Divider lines are only between rows without a surface. Rows
  with a surface are separated by a gap (`bk-item-group` does this itself).
- A list of tinted rows inside a container has an outer inset equal to the gap between its rows.
- A page beside a sidebar with a visible line has the full page padding from that line.
- An eyebrow contains information the heading does not have: a category, a date, a step, a version,
  a read time. It never repeats the heading, and it is never a decorative pill with a status dot.
  An announcement that matters is a real link to what it announces.
- A container shows its meaning with its whole border or its tint.
- An app sets its look with custom properties. Avoid CSS rules that only one app has.
- An app keeps all its `--bk-*` tokens in one bridge file (for example `src/styles/bk.css`).
- Set few properties. Set the base colours and the knobs: `--bk-bg-light`, `--bk-bg-dark`,
  `--bk-surface-lift`, `--bk-radius-scale`, `--bk-text-scale`, `--bk-text-px`, `--bk-shadow-strength`,
  `--bk-space-scale`, `--bk-section-scale`, `--bk-page-space` (optional: inner page rhythm), `--bk-type-fluid`, `--bk-control-scale`, `--bk-line-strength`, `--bk-motion`, `--bk-tint`,
  `--bk-control-shadow-strength`, `--bk-line-translucent`, `--bk-accent-light`, `--bk-current-tint`,
  `--bk-canvas-chroma`, `--bk-canvas-vivid`, `--bk-field-fill`, `--bk-glow-strength`, `--bk-gradient`,
  `--bk-gradient-angle`, `--bk-contrast`, and the optional knobs `--bk-radius-control|chip|container`,
  `--bk-label-transform|tracking|weight|size|color`, `--bk-group-label-transform|tracking|weight|size|color`,
  `--bk-control-weight`, `--bk-radius-row`, `--bk-padding-container`, `--bk-font-heading`,
  `--bk-weight-heading`, `--bk-hyphens-heading`, `--bk-focus-color`, `--bk-heading-rule` (with `-length`, `-start`, `-mid`, `-end`, `-gap`, `-dash`, `-track`),
  `--bk-app-nav-align` (`center`: the top nav of `bk-shell-app` in the middle of the header), `--bk-height-header-nav`
  (the height of the nav row of `nav-placement="below"`). "Theming: tokens only" in USAGE.md describes what each does.
- The looks in `looks.js` are made only of knobs of form, the palettes in `palettes.js` only of
  colours and their knobs. The shapes and the densities in `looks.js` each set one part of the form, and
  `typefaces.js` sets a font for the headings and a font for the text. An app can start from any of them.
- An app uses one or two fonts: one for the headings and one for the text. The labels use one of the two.
- The preferences of the look that the user chooses (theme, reduce animations, underline links) go into one menu:
  the menu of the theme in the sidebar footer. USAGE.md ("Theming: tokens only", the table of settings) shows it.
- The palette sets the colours of the chart series (`--bk-chart-1` … `--bk-chart-8`). A chart with
  one series uses the accent. An app with one accent of its own sets the list of `chartSeries(accent)`
  in its bridge file, so the first series has the hue of the accent.
- Do not set a derived token by hand (surfaces, text colours, lines, radius steps, type steps).
  If the knobs cannot make the look, ask for a knob in the library.
- The knobs and the type registers take effect on a scope root: `:root`, an element with `data-bk-scope` or
  `data-theme`, a `bk-page-section` with `band`, a `bk-surface` with `layered` (the state `bk-scope`). The scope root computes the ramp (`--bk-text-*`, `--bk-type-*`)
  from the knobs. Set a knob on a scope root, or the ramp does not change. A value of an ancestor does not pass
  a scope root below it: the scope root computes the ramp again. This also applies to a token that the app sets
  on `:root` (for example `--bk-chart-1`): set it on `:root, [data-bk-scope], :is(:state(bk-scope))` (the rules of
  "Marketing page" explain the `:is()`).
- A site reads, an app works. Set the reading ramp on the scope roots of the bands of a site:
  `--bk-text-scale: 1.143` (body text 16px) and `--bk-type-fluid: 1` (the display, h1 and h2 sizes grow with the
  width). Then every part in the band follows the ramp: a card, a stat, a field. Do not set single font sizes
  of components for this: the page then has many sizes that do not belong to one ramp.
- Do not set a font size on `html`: text, controls and icons follow it, because the user sets the text size of the browser
  there. An app that needs one (`62.5%`) sets `--bk-text-px` on `:root` to the length for 16px (`0.1rem`).
- Set a weight with a weight token, not with a number: `--bk-weight-{thin,light,regular,medium,semibold,bold,extrabold}`
  (200 to 800). A knob such as `--bk-weight-display` uses `var(--bk-weight-light)`.
- Do not keep a property that has no effect.
- To change a scaled token for a subtree, set the knob. As an alternative, set the token on the
  element that has `data-theme` or `data-bk-scope`.

## Structure

- The app shell is flat. The document scrolls. The shell has no frame around the page. A
  workspace fills the viewport and scrolls inside.
- A page of a site is a sequence of `bk-page-section` elements. Each section runs from edge to
  edge and contains its content in its width.
- Two sections on the same background join. A section without a head continues the section before it: one
  section space stands between them. A section with a head starts a new topic: it keeps its full space above
  the head, so the two bands read as two bands. Do not add space or a line by hand.
- A reading page (a legal text, an article) is a `bk-page-section width="prose"` (and a `bk-page-hero
  width="prose"` above it). The column is as long as a line of `bk-prose`. The head, a notice
  (`bk-alert`) above the long text and the `bk-prose` are in this one column and share its edges.
  Do not put the notice in a wider width than the text.
- A page that opens on a photo puts the photo in the `background` slot of its `bk-page-hero`, as an `<img>`.
  The hero darkens it with a scrim and becomes a dark band. Its text and buttons follow. Do not put text on a
  `bk-picture` with CSS of your own. Set the height and a scrim that suits the photo in the bridge file
  (`--bk-page-hero-min-height`, `--bk-page-hero-scrim`). Keep the text over the darkest part of the photo.
  **Story:** `Examples/Harbour`.
- The header of a page without a sidebar has the page width: its content is in line with the content of the page.
  The header of a workspace and of a shell with a sidebar has the full width. `--bk-app-header-width` changes it.
- The footer of a site is one `bk-page-footer` in the `footer` slot of the app shell. Do not build
  it from sections, grids and separator characters. The footer contains the brand, the link columns
  and the legal row, and it lines up with the sections of the same `width`:

  ```html
  <bk-page-footer slot="footer">
    <bk-brand slot="brand" href="/">Example</bk-brand>
    <bk-text slot="brand" variant="small" muted>A short text about the site.</bk-text>
    <bk-page-footer-column heading="Product">
      <bk-link variant="quiet" href="/features">Features</bk-link>
      <bk-link variant="quiet" href="/pricing">Pricing</bk-link>
    </bk-page-footer-column>
    <span slot="legal">© 2026 Example Ltd.</span>
    <span slot="notes">Prices include VAT.</span>
    <bk-link slot="legal-end" variant="quiet" href="/privacy">Privacy</bk-link>
    <bk-link slot="legal-end" variant="quiet" href="/terms">Terms</bk-link>
  </bk-page-footer>
  ```

  The footer of an app that is not a site can be a sequence of sections. For one more footer row,
  add one more section.
- Nothing in a header, a nav or a status bar overlaps at any width. Content that does not fit
  must adapt: collapse a label (`collapse`), cut a text (`bk-text overflow="ellipsis"` in `header-end`), hide an
  extra (`data-header-priority`), or move the nav to the menu. The header of `bk-shell-app` is a size container, so
  `collapse` needs no CSS of the app there.
- Set `sheet="never"` on a popover over a canvas or a 3D view (floating tools, a layer menu). By
  default a `bk-popover` becomes a bottom sheet on a phone. The sheet covers the view and puts a
  scrim over it, so the user cannot see the change that the tool makes.
- A `bk-dialog` is a bottom sheet on a phone by default, as a `bk-popover` is. Do not build an own sheet for a
  dialog. Set `sheet="never"` only for a dialog whose content needs the centred box.
- If the structure causes a problem, change the library. Do not correct it with calculations or
  with CSS in one app.

## Texts on the screen

- Write a label in sentence case, without a period. Start an action label with a verb: "Release",
  "Download all files".
- Show names, not identifiers. A slug or a file path is secondary text, not a heading or an eyebrow.
- A text that depends on a number has a singular and a plural form. Do not write "file(s)".
- Do not put a manual on the screen. A screen explains itself through its labels, its empty states
  and its hints.
- Do not use `title` as a tooltip. Use `bk-tooltip`, or `label` on an icon-only button.
- Headings hyphenate long words in the `lang` of the page. The dictionary often breaks a German compound in the wrong
  place ("Datenschutzer-klärung"). Put a soft hyphen (`&shy;`, U+00AD) at the joint of the compound in the text:
  "Datenschutz&shy;erklärung". The browser then breaks the word only there.

## Screenshots and browser tests

Make each screenshot and run each browser test with visible scroll bars. Playwright and Puppeteer hide them in a headless browser.
Then a page has more room than for a user: 15 px more in Chromium when the page scrolls, and about 10 px more in a container with a
thin scroll bar. The picture looks correct, but the user sees a text that wraps, a column that is cut off or a second scroll bar.

Switch the option off where the browser starts:

```ts
// A script with Playwright (the same option for puppeteer.launch())
const browser = await chromium.launch({ ignoreDefaultArgs: ["--hide-scrollbars"] });

// playwright.config.ts
use: { launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] } },

// vitest.config.ts, browser mode
provider: playwright({ launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] } }),
```

- Do not hide the scroll bars with CSS for a picture, and do not cut them off.
- Make the two pictures of a comparison with the same option. With different options, the widths differ and each line can move.
- A phone draws its scroll bars over the page, so they take no room. Make the picture of a phone with `isMobile: true` and
  `hasTouch: true`. A narrow window of a desktop browser has no `isMobile`, and its scroll bars take room. Check both.
- Make sure that the option works: on a page that scrolls, `innerWidth - document.documentElement.clientWidth` is more than 0 in a
  desktop window.
- After you add the option, make old reference pictures again, and look at each difference: it can be a fault that the old pictures hid.

## Mistakes that agents made

- **Guessed attributes.** `density="compact"` on `bk-table` and `gap="3"` on `bk-stack` do not
  exist and do nothing. Look up each attribute in `custom-elements.json`.
- **Inline styles** (`style="--bk-grid-min: 300px"`) next to the attribute that does the same
  (`min="lg"`). Use the attribute. Put tokens in the bridge file.
- **Lengths in attributes.** `min="300px"`, `data-min="md"` or `stack-below="md"` do nothing. A size attribute
  takes a step: `2xs`–`xl` for a width, `sm`–`xl` for a breakpoint.
- **Own wrappers.** A `div` with its own scroll box inside a `bk-pane`. The pane or the panel
  scrolls its body itself.
- **A component for each thing.** Nine equal cards under each other, each with one heading, one
  chip and four pictures. One table or one grid shows the same in one screen.
- **A timeline for results that do not depend on each other.** The files that a user generated one after the other are
  not the history of one subject. The line of a `bk-timeline` says that they belong together. Show each result as a
  box of its own: one `bk-card` for each in a `bk-stack`. A timeline is for the events of one subject (an order, a
  document, a workspace).
- **Native browser dialogs.** `window.confirm()`, `alert()` and `prompt()` have no styles, block the page and
  ignore the locale of the app. Use `confirmDialog()`, `chooseDialog()` and `promptDialog()` from
  `@bk2k/ui/confirm.js`. Show a message without a question with `toast()`.
- **Screenshots without scroll bars.** The headless browser hid them, so nobody saw the scroll bar across or the room that
  was missing. See [Screenshots and browser tests](#screenshots-and-browser-tests).
- **Boxes in a box.** A dialog with three `bk-item-group surface` in it. The dialog is the surface: leave out `surface`, and use
  `divided` and `heading`.
- **No look at the result.** The agent did not open the screen at a narrow width and did not see
  the clipped table.

## Before you call a screen done

- [ ] The screen has one job, and the primary action of that job is the only solid accent button
      in its region.
- [ ] The frame fits the job (see the table above). The sidebar contains sections, not records.
- [ ] Every attribute exists in `custom-elements.json`.
- [ ] No inline `style`, no CSS of the app for spacing, colour or alignment.
- [ ] Nothing is clipped and nothing wraps badly at 1440 px, 1024 px and 390 px.
- [ ] The screenshots show the scroll bars, and no container has a scroll bar that it does not need.
- [ ] Light and dark both look right.
- [ ] A list with no entries shows a `bk-empty-state`. A slow load shows a skeleton or `busy`.
- [ ] Every icon-only button has a `label`. Every field has a visible `label`.
- [ ] The keyboard reaches every action. The focus ring shows on the focused part.
- [ ] The texts follow [Texts on the screen](#texts-on-the-screen).
