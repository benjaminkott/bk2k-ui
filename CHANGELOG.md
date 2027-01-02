# Changes of @bk2k/ui

An app installs a release from npm: `"@bk2k/ui": "^<version>"`.

## 0.7.73

### Fixes

- `bk-scroll`, `bk-pane`: a box whose content is one pixel too high, for example with a numbered list at the end, leaves the swipes and the wheel to the page.
  An app that adds a pixel of padding below the content for this can remove it.

## 0.7.72

### New

- `bk-chart-deviation`: one deviation as a small bar around a line in the middle, with its number. It is made for a column of a table.
- `bk-segmented`: `nowrap` keeps one row that scrolls sideways, with a fade where it hides segments. The selected segment scrolls into view.
- `bk-steps`: with `narrow="line"`, a horizontal list in a narrow container is one line: "Step 2 of 4 · Payment".

### Fixes

- `bk-scroll`, `bk-listbox`, `bk-listbox-columns`, `bk-pane`, `bk-panel`, `bk-columns`, `bk-calendar-week`, `bk-message-list`, `bk-model-viewer`: a box without
  overflow leaves the swipes and the wheel to the page. Chromium 144 and later kept them in the box, and the page stood still.

## 0.7.71

### Changes that need a line in the app

- `bk-image-tile`: on a touch screen, the checkbox of a selectable tile that opens shows only while the user selects. A long press selects. Offer a
  button "Select" too: it sets `selecting` on the tiles.
- `bk-image-editor`: the slot `start` is at the start of the bar, before undo and redo. Before, it was after them.
- `bk-input-slider`: with a `label`, the button of `reference` is at the end of the label, and the track has the full length. Without a label, the
  button stays at the end of the track.
- `onShortcut()`: while a popup of the library is open (a list, a menu, a calendar, a colour panel, a popover), Escape closes it and runs no shortcut. An app can
  remove its own test for this. An open `bk-dialog` is not part of it.

### New

- `bk-button-value`, `bk-input-dial`: `pending` shows a value that the device does not have yet, `refused` one that it did not take.
- `bk-image-focus`: `fields` draws several focus fields in a zone.
- The example Driftdeck: two and three cameras, no camera in use, no focus, other settings after a restart, and a phone layout that keeps every setting.
- `bk-image-tile`: `current` marks the picture that the user opened last.
- `bk-image-editor`: the slot `panel` puts controls of the app over the sliders of Adjust. `panel-label` is its name on a phone.
- `bk-image-strip`: an item with an empty `src` shows a quiet place for a picture that is not ready.
- `bk-input-color`: `open` shows and sets the open state of the panel.
- `bk-chip-group`: `nowrap` keeps the chips in one row that scrolls sideways. `--bk-chip-group-fade-size` sets the fade at its edges.
- `bk-input-inline`: `--bk-input-inline-edit-opacity: 1` shows the pencil at all times.
- `bk-toast-group`: `--bk-toast-group-bottom` moves the toasts over a bar at the bottom.
- Patterns/Editor, "Picture tool": a picture, its controls and a strip on all screens, with a recipe in BUILDING.md.
- The example Driftdeck: a picture of the library opens in Develop, with one bar. Presets, a colour profile, and settings or a preset for several
  pictures with one Undo.

### Fixes

- `bk-image-strip`: while the strip has the focus, the letters and Escape go to the shortcuts of the page (`onShortcut`). Escape first ends a selection.
- `bk-menu`, `bk-menu-context`, `bk-menu-list`: a menu closes also when the click on an item removes this item.
- `bk-input-slider`, `bk-input-slider-range`: with `label-position="start"`, the label is on the line of the track in every size.
- `bk-image-compare`: the grip of the divider is one target. Before, an app with its own drag gesture around the element could take the pointer
  away in the middle of a drag, when the user pressed on an arrow in the grip.

## 0.7.70

### Changes that need a line in the app

- `tone="danger"` is calmer: in a `bk-menu-item` and in a `bk-button` that is not `solid`, only the icon is red. The label has the colour
  of the text, and the hover is the same as for the other items. So give a destructive item an `icon`. A `ghost` or `quiet` button without an icon
  keeps its red label. `solid` is the same as before. `--bk-menu-item-danger-fg` sets only the label now; the icon has
  `--bk-menu-item-danger-icon-color`, and the button `--bk-button-danger-icon`.

### New

- `bk-image-strip`: with `selectable` the user selects several pictures (the circle on a picture, Ctrl or Shift with a click, Shift with the arrow keys, Ctrl+A). `selected` has
  their values. A `<bk-menu-context>` around the strip gives it a menu for the right mouse button. The example Driftdeck shows both.
- `bk-button-value steppable`: the mouse wheel on a value changes it, without a click. The button fires `step` with `detail.steps`. In the example
  Driftdeck all values have it, and the dial is below all of them.
- `bk-input-dial`: the wheel changes the value of the dial below the pointer, without a click. A page that scrolls past a dial scrolls on.
- `bk-image-tile`: with `selectable`, Shift and a click selects the tiles between, and Ctrl and a click selects a `clickable` tile. No text is marked.

### Fixes

- `bk-image-tile`: the empty checkbox has a strong border, so it reads on any picture (`--bk-image-tile-select-border`).
- `bk-shell-app`: on a narrow screen, a `bk-panel` in the slot `nav-panel` has the surface of its drawer and fills it. Before, it was a
  box in the drawer. Content without a panel has no padding of the drawer any more, as in the column of a wide screen.
- `bk-shell-app`: the close icon of the navigation panel drawer ends on the same edge as the actions of the panel below it.
- `bk-menu`: a menu that fits opens at its `placement`. Before, it opened on the side with more room. A menu that does not fit still does.
- `bk-preview`: several previews on a page read their size together, so the browser calculates the page once.
- `bk-button`: the button of an open menu keeps the hover look.
- `bk-picture`, `bk-video`: `fit`, `ratio` and the full screen apply to an image or a video of the app in the slot too.
- BUILDING.md: no boxes in a dialog, a drawer, a popover or a panel.

## 0.7.69

### New

- BUILDING.md, "Screenshots and browser tests": start the browser of your tests and screenshots with visible scroll bars
  (`ignoreDefaultArgs: ["--hide-scrollbars"]`). Playwright and Puppeteer hide them, and then the pictures hide faults.

### Fixes

- `bk-instruction`: a value that has no room beside the text goes below it. Before, it left the container.
- `bk-nav-item`, `bk-nav-group`: a menu in the slot `actions` stays open when the pointer leaves the row.
- `bk-message-list`: the room of the scroll bar is there from the start, so the messages keep their width when the bar appears. Before, the
  first Tab past a list of some hundred messages stopped the page for seconds.

## 0.7.68

### New

- `bk-image-areas`: an app builds its own buttons for the drawing. `finishDrawing()` closes the area, `undoPoint()` takes the last point back,
  `stopDrawing()` stops. `drawnPoints` is the number of points, and the event `draw` fires when it changes. `activePoint` is the point that the user
  touched last, and `focusPoint(index)` puts the focus on a point.
- `bk-image-areas step`: how far an arrow key moves a point or a handle, as a part of the picture. For one pixel of the screen: 1 divided by the width of the element.
- `bk-input-color reference`: the colour that the user starts from, "" for no colour. While the value differs, a button goes back to it.
- `bk-scale`: `hold` keeps the goal reached until the value is clearly outside the tolerance, so nothing flickers at the edge. `active` marks the scale
  that the user works on now, `stale` a value that is out of date. A `value` of `null` or `NaN` is no value yet. `size="sm"` is for a tight row, `lg` for a distance.

### Fixes

- Two buttons at the end of a field (clear and reset, clear and show the password) stand closer together.
- `bk-instruction`: a screen reader does not read each change of `value`. It says the value with the next new instruction.
- `bk-image-areas`: the menu of a point stays open after a tap of a finger. Before, it closed at once from the second tap on.
- `bk-image-crops`, `bk-image-areas`: the tags of crops or areas that start close to the same corner do not cover each other.
- `bk-image-areas` counts places with five digits, so a point moves by less than a pixel in a large picture.

## 0.7.67

### New

- Parts for an app that controls a camera or another device. `Examples/Driftdeck` and the recipe "Camera" in BUILDING.md show them together.
  - `bk-input-dial`: one value of an ordered list that turns under a mark.
  - `bk-button-value`: a button with the name and the value of a setting. `bk-button-shutter`: the button that takes the picture or records a video, with a self-timer (`delay`).
  - `bk-scale`: a measured value on a scale with ticks and a goal. `bk-instruction`: the one thing to do now, readable from a distance.
  - `bk-image-focus`: the focus area on a live picture.
  - `bk-image-crops`: several crops of one picture, each with a fixed ratio or in any shape. `bk-image-areas`: points on a picture with straight or
    curved lines between them, for the corners of a colour card or an area that the user draws (`draw()`). `imageAreaPath()` and `imageAreaOutline()` give the outline.
  - `bk-input-slider reference`: marks the value that the user starts from. While the value differs, a button goes back to it, and so does a double click on the thumb.
  - `bk-chart-levels` with `imageLevels()`: the brightness and the colour channels of a picture.
- Parts for an app that goes through pictures, compares and develops them. `Examples/Driftdeck` ("Library", "Develop") and the recipe "Pictures of
  a session" in BUILDING.md show them together.
  - `bk-image-strip`: a strip of small pictures under a large one, with marks, a pinned picture for a comparison and the arrow keys.
  - `bk-image-compare variant="stacked"`: one picture above the other, for a phone.
  - `bk-image-editor levels`: a histogram over the sliders that follows each change. The slot `start` puts the name of the picture into the top bar.
  - `renderImageEdits()` (`@bk2k/ui/image-edits.js`): applies the edits of the editor to a picture without the editor, for thumbnails or for many pictures.
- Tokens: `--bk-on-media-success`, `--bk-on-media-danger`, `--bk-chart-channel-red|green|blue`.
- Icons: `spirit-level`, `line-curve`, `polyline`, `aim`, `tilt-up`, `tilt-down`, `arrows-inward`, `arrows-apart`, `grid-lines`, `exposure`, `brightness-alert`, `frame-inspect`,
  `flash-on`, `flash-off`.
- `dist/standalone/` has `shortcuts.js`, `progress.js` and `image-edits.js`.
- `pressOnShortcut(id, button)` (`@bk2k/ui/shortcuts.js`): the keys of a shortcut press a button. It does nothing while the button is off or busy, and
  passes the key on while the button is hidden or behind a modal dialog.

### Faster

- `dist/standalone/`: a page without a bundler loads about half the files. The code that many elements share is in a few larger files.

### Changed looks

- `bk-image-editor`: the bar under the picture is gone, so the picture is larger. The comparison (a menu) and the zoom of the crop are in the top bar, and the
  size of the crop is in the corner of the stage. Press and hold the picture to see it without the adjustments; the button for it is gone. Beside the
  picture each adjustment is one row: the name, the slider, the value. The part `view` is now `size`.

### Fixes

- A long `bk-listbox`, `bk-select` or `bk-combobox` with a chosen value far down renders once less at the start.
- `bk-image-editor`: the history belongs to the picture. Undo after a new `src` showed the edits of the picture before, and undo did not go back to the
  edits that the app had set at the start.
- `bk-input-slider`, `bk-input-slider-range`: no edge of a container cuts the value over the knob. It is in the top layer, without the small point.
- `bk-nav-item`, `bk-nav-group`: a picture, a logo or an avatar in `start` keeps off the edges of the row. It touched the edge of the hover tint and of
  the mark of the current page.
- `bk-nav-item`, `bk-nav-toc`, `bk-tabs`, `bk-listbox`: the current or selected item keeps its mark under the pointer. The hover tint replaced it.
- `bk-split`: a hidden divider at the edge of a page gave the page a scroll bar across.
- `bk-tooltip shortcut`: the id of a registered shortcut sets `aria-keyshortcuts` on the target too, and one named key (`Space`) shows as a keycap.

## 0.7.66

### Fixes

- `bk-tasks-tray`: the tint of a row under the pointer keeps off the symbol and the text. It was flush with them. A long line in a row no longer widens the list.

## 0.7.65

### New

- `bk-progress running`: for a task whose value comes in steps. The bar and the ring move evenly from value to value, and a band shows the work while the
  value stays the same.
- `trackProgress()` (`@bk2k/ui/progress.js`): the progress of a job with parts of different size. It takes the reports of the server and gives the
  value, the state and the time left of the whole and of each part, to as many displays as you like.
- `toast(message, { progress })`: a toast with a bar. `progress()` of the handle moves it and changes the text without an announcement.
- `bk-tasks-tray`: the jobs that run while the user works, in the corner of the page. It opens to the list of the jobs. `variant="pill"` is a small button while it is closed.
  Without jobs it is a plain row with nothing to open.
- `bk-load-more`: the end of a list that loads in parts, with the button, the numbers, the error and the end.
- `Patterns/Progress` and the recipe "Work that runs for minutes" in BUILDING.md show them together.

### Smaller things

- `bk-image-tile`: the `state` blurs the picture instead of hiding it, and the picture comes into focus when the state goes. `running` lets a slow light
  run over the tile, a ring uses the room of the tile, and a `<small>` is a second line. A tile without a `src` has no dark veil.
  `state-placement="bottom"` puts the state in a line at the lower edge and keeps the picture visible.
- `bk-tasks`: a row that gets another place in the list moves there.
- `bk-progress`: the property `parts` shows a job of parts with different sizes, each in the colour of its state.
- `bk-progress variant="ring"`: `waiting` for a task that did not start (a dashed ring), and the slot `center` for a number or an icon.
- `bk-attachment` and `bk-input-file`: the bar of an upload moves evenly between the reports.
- A bundle with the condition `bk-static` imports `bk-progress` for toasts with `progress`.

## 0.7.64

This release makes the whole library faster. A measurement of each element is now a part of the check on GitHub: an element renders once at the start,
forces no layout, does nothing while nothing happens, and leaves nothing behind.

### Changes that need a line in the app

- `bk-period-nav` is `bk-nav-period`: the family comes first, as in `bk-nav-toc`. `bk-code-display` is `bk-passcode`: it shows a code to read, not source
  code. The classes (`BkNavPeriod`, `BkPasscode`), the modules and the tokens (`--bk-nav-period-*`, `--bk-passcode-*`) have the new names too.
  `node scripts/rename-elements.mjs <folder>` of the repository changes them in an app.
- Tests: an element measures its size before the next paint, not during its update. A test that reads a measured state directly after `updateComplete`
  (a scrolling edge, a pinned column, a narrow layout) waits with `settled()` from `@bk2k/ui/testing.js`.
- A property that takes data (`options`, `rows`, `data`, `series`, `peaks`, …) compares the content. A new array with the same content renders nothing.
  An app that waits for an update after it sets the same content again does not get one.
- A bundle with the condition `bk-static` imports the elements of the optional features that it uses. New in this list: `bk-checkbox` (`bk-card selectable`,
  `bk-image-tile`), `bk-chip` (`bk-combobox multiple`, `bk-input-search`), `bk-input-text` (`bk-menu filter`), `bk-menu`, `bk-menu-item` and
  `bk-menu-divider` (`bk-overflow`), `bk-popover`, `bk-item-group` and `bk-item` (`bk-avatar-group`), `bk-dialog` (`bk-diagram`),
  `bk-image-compare` (`bk-image-editor`).
- `slotHasContent()` and `SlotController`: the fallback content of a slot is no content of the app.

### Faster

- A page in German loads its texts in one file, and the elements render once with them. Before, each element loaded its own small file, each file rendered
  the page again, and the page showed English first. An example page with 69 elements needed 691 renders, now 72.
- `bk-stack`, `bk-grid`, `bk-tabs`, `bk-split`, `bk-segmented`, `bk-button-group` and `bk-chip-group` do nothing when something deep in their content changes.
- Nearly all elements render once at the start. Before, many rendered two or three times: they looked at their slots, children and sizes only after the
  first render.
- No element reads the layout between the writes of another one. All elements read once before the paint and share one `ResizeObserver`.
- `bk-sequence`: a zoom, also with sounds and pictures, needs much less work. A full timeline has a sixth of the browser layers.
- `bk-audio-waveform`: a new width of a wave costs no script. Several waveforms on a page read their sizes together.
- Charts: the pointer renders only the tooltip and the highlight, not the points, the axes and the table. `bk-chart-line` with many points opens faster.
- Charts read all their sizes in one step and share them: a new width of a page with charts needs about a fifth of the layouts.
- `bk-chart-heatmap`, `bk-chart-calendar`, `bk-chart-funnel` and a horizontal `bk-chart-bar`: the height that the chart gives itself renders nothing.
- `bk-audio-recorder` and `bk-input-file` listen on the page only with `shortcut` and `paste="page"`.
- `bk-tabs`: a new width renders only when other tabs go into the menu.
- `bk-table`: a selection changes only its rows. `bk-combobox`, `bk-select`, `bk-listbox`: a search in thousands of options is faster.
- An element that renders many texts looks up the language once.
- A popup (tooltip, menu, select, combobox, date field, popover) gets its place from CSS before it shows. It opens with about two thirds of the layouts.
- Smaller: `bk-card`, `bk-combobox`, `bk-menu`, `bk-overflow`, `bk-avatar-group`, `bk-item-group`, `bk-split`, `bk-image-tile`, `bk-input-search`,
  `bk-image-editor` and `bk-diagram` load the elements of an optional feature only when the feature is in use. `bk-icon` loads the list of the core icons only for an icon that
  no code imports.

### Fixed

- Leaks: observers, listeners and timers end when their element leaves the page.
- `bk-listbox`: End in a long list that opened in this moment goes to the last option.
- A new `lang` on an element shows at the same time as its other changes.

## 0.7.63

### Fixed

- `bk-sequence`: a trim that shifts the clips after it is lighter with many clips. Clips that stay far from the view stay left out, a new place of a clip
  does not make the browser compute the styles of its content again, and the begin of the trim gives no clip a new state.
- `bk-sequence`: the cursor of a drag is on its own layer. The begin and the end of a drag no longer compute the styles of all clips. During a drag the clips
  below the pointer show no hover.
- `bk-sequence`: a scroll lays out the clips beside the view in one go, not one by one.

## 0.7.62

### Fixed

- `bk-sequence`: opens faster with many clips. The browser leaves out the styles, the layout and the paint of the clips and the gaps that are more than one
  view away (`content-visibility`). They keep their name and their role, and they take the focus.

## 0.7.61

### New

- `@bk2k/ui/transition.js` is an entry for `transition()`. An app that imports it from there does not load the whole library.

### Fixed

- `bk-select`, `bk-combobox`: `highlight` fires after the update of the field. A listener can change the field without the Lit warning "scheduled an update
  after an update completed".
- `bk-sequence`: faster with many clips. A zoom gives no clip a new state, a clip that changes updates only its own track, and an update reads the layout
  at most once. A `format` function whose result changes without a new function needs `requestUpdate()`.

## 0.7.60

### Changes that need a line in the app

- Text, controls, rows and icons follow the font size of the browser (the root font size). At 16px every size is as before. An app that sets its own
  `font-size` on `html` gives the length of one px on `:root`: with `html { font-size: 62.5% }` it is `--bk-text-px: 0.1rem`. `--bk-text-px: 1px`
  keeps the fixed sizes.
- `bk-sequence-track`: `invisible` marks a hidden picture track ("hidden"). `muted` means silent only. An app that set `muted` on a hidden picture track
  sets `invisible`.
- `isEditableEvent()` and `onShortcut()`: after a click on a button, a radio, a checkbox, a switch or a tab, Space goes to the app, and so does Enter on
  a button or a link. With the keyboard focus the key stays with the control. Space on a slider goes to the app. A listener of the app calls
  `preventDefault()` on a key that it uses.
- `transition()`: the content of `<bk-shell-app transitions>` cross-fades now. The browser ignored the name before, and the change was immediate.

### New

- `transition(update, { from, to })`: one element, for example a picture, moves and grows to its place on the new page. The promise has `finished` for the
  end of the animation.
- `bk-radio-group`: `hide-control` shows the choice of a card with a strong frame and without the circle. With `activation="manual"` the arrow keys only
  move the focus, and Enter, Space or a click chooses.
- `bk-input-text`, `bk-input-search`: `results` has the id of the element with the results. The arrow keys move from the field into the results and back.
  `--bk-field-icon-size` sets the size of the icon. BUILDING.md has the recipe "Start search" for a large search field.
- `bk-select`, `bk-combobox`: the event `highlight` has the value of the highlighted option, for a live preview. The value is `undefined` when the highlight
  ends, before `change`.
- `bk-grid`: `data-sticky="always"` keeps an item in view also in one column, directly below the header. BUILDING.md has the recipe "Form with live preview".
- `bk-bar`: `sticky` keeps a bar with the main action at the bottom of the visible area, above the bottom bars of the shell.
- `bk-shell-app`: `--bk-shell-app-sticky-bottom` is the height of the bars of the shell at the bottom, 0px without bars.
- `bk-table`: with `navigation="field"`, Enter and Shift+Enter go to the same column of the next and the previous row.
- `bk-transform`: an item with `invalid` has a frame in the danger colour, and its description says it.
- BUILDING.md: the recipe "Connection to a device", and a dot pattern behind all pages with `--bk-app-bg`.

### Fixed

- `bk-sequence-clip`: each side of a cut grabs its own clip, also when the neighbour is selected. The edges do not cover the button of a gap.
- `bk-sequence-track`: `label` names the row, also when `heading` shows an icon only.
- `bk-card`: `focus()` focuses the link of the card.
- `bk-grid`: the end of a sticky item that is higher than the visible area can be reached.
- `transition()`: an `update` that waits for the `updateComplete` of a `bk-grid` does not stop the transition for some seconds.
- `bk-alert`: a status dot in the slot `icon` is in the middle of the first line.
- `bk-input-search`: the clear button has the same distance from the edge as in `bk-input-text`.
- The console warnings about an unknown icon and an undefined element pass the element.

## 0.7.59

### New

- `bk-model-viewer`: `addOverlay({ update, draw })` lets an app draw in the view, for example a tool that measures the model. The overlay gets the camera, the
  canvas, the model, a group for its own objects and the three.js module of the viewer.

## 0.7.58

### Fixed

- `bk-sequence-gap`: a low track does not cut the button.
- `bk-sequence`: on a `shifting` track, the pointer pulls the start of a clip back past the start of the lane, and on at the side of the window. So all the
  material of a clip at the time 0 is in reach.

## 0.7.57

### New

- `bk-sequence`: `preview` has the `edge` of a trim (`"start"` or `"end"`). On a `shifting` track the times alone do not tell it.

## 0.7.56

### New

- `bk-sequence-clip`: `replaceable`. A new item (`incoming`, `pickUpItems()`) above the middle of such a clip of its `kind` replaces it: `bk-sequence` fires the
  cancelable `replace` with `{ item, clip, transfer }`. The app gives the clip its new content.
- `bk-sequence-gap`: a place for one button of the app between two clips, for example to close the gap. The button shows under the pointer and with the focus, and
  with `marked` always. An app that puts such a button over the sequence itself can remove it.
- `bk-sequence-track`: with `shifting`, a trim of a clip shifts all clips after it, and a longer clip does not stop at the next one. The clips still move, unlike with
  `ripple`. `trim` and `preview` have these clips in `shifted`. A trim of the start keeps `start`: the new length tells what the user cut.

### Fixed

- `bk-input-number`: the field shows the value of the app again after the user leaves it, also when the app corrects the value during the typing.
- `bk-input-slider`, `bk-input-slider-range`: a finger that scrolls the page over a slider does not change its value.
- `bk-input-inline`: a multiline field takes the full width while the user edits it, and Ctrl+Enter (⌘+Enter on a Mac) saves.

## 0.7.55

### New

- `bk-sequence`: a new item (`incoming`, `pickUpItems()`) can have an `anchor`, the time from its start that snaps. A sound that the user drags in
  snaps with its loudest moment. An app with its own snapping for new items can remove it.

### Fixed

- `bk-sequence-clip`: the wave in the slot `media` keeps its scale while the user trims the clip. The edge cuts it off.
- `bk-sequence-clip`: the wave shows weakly through the name. The name of a short sound does not hide its loudest place.
- `bk-sequence-clip`: a very short sound shows its whole wave, not only the first part, and no name when the clip is narrower than `--bk-space-12`.

## 0.7.54

### New

- `bk-audio-waveform`: `variant="wave"` draws a closed shape with all the detail of the sound: the beats, the quiet places and the gaps. Give it 100 or more
  values for each second.
- `bk-sequence-clip`: the slot `media` for `<bk-audio-waveform variant="wave">`. The sound fills the clip behind the name, in the colour of the clip.
- `bk-sequence-clip`: `within` makes a clip a pause in another clip of its track. It shows as a fade down to silence and up again, moves with the outer clip and
  stays in it. The waveform shows weakly under it. `fade-in` is the length of the way down, `fade-out` the length of the way up. Both can be `0`.
- `bk-sequence-clip`: `fade-in-bend` and `fade-out-bend` (-1 to 1) bend the lines of the fades to curves.
- `bk-sequence-clip`: the user changes the fades of a selected pause with grips, and those of another clip with `fadeable`. The clip fires the cancelable `fade`
  with `{ clip, fadeIn, fadeOut, fadeInBend, fadeOutBend }`. A `trim` of a pause has its new `fadeIn` and `fadeOut`.
- `fadeGain(t, bend)`: the loudness on the line of a fade. Use it for the sound of the app, so the user hears what the line shows.
- `bk-sequence-clip`: `.moments` shows small lines at times in the clip, for example the hits of a sound. Other clips snap to them. `anchor` is the time in a
  clip that snaps when the clip moves, instead of its two ends.

### Fixed

- `bk-link`: an `inline` link wraps as the text around it. A long link in a narrow place went over the edge. The icon of a new tab stays with the last word.
- `bk-sequence-clip`: two fades that need more than the length of the clip meet and do not cross.

## 0.7.53

### Changes that need a line in the app

- `bk-transform`: `type` in `input` and `change` has a new value, `pinch`, for two fingers. Such a change has no `handle`, and place, size and rotation can all
  be different. An app that saves the box as it is needs no change. An app that calculates its own values from `type` or `handle`, for example the size of
  the letters of a text, treats `pinch` as a corner, but takes `x` and `y` of the event as the centre.

### New

- `bk-transform`: two fingers on the chosen item move, resize and turn it together, also when its grips are outside the screen. One finger can be beside the
  item, anywhere on the `bk-stage`. A small turn during a pinch does not tilt the item. The page does not zoom or scroll during it.

## 0.7.52

### New

- `bk-transform`: a frame with grips over the things in a picture, in the slot `overlay` of a `bk-stage`. The user chooses an item, moves it, changes its
  size and turns it, with the pointer, a finger or the keys. All numbers are in pixels of the picture. Each item names its grips (`corners`, `sides`,
  `turn`, `locked`). `input` tells each step and `change` the end, once. The item snaps to the picture and to the other items.
- `bk-nav`: with `stacked`, the label is below the icon: a narrow rail, or with `orientation="horizontal"` a bar at the bottom of a phone.
- `bk-nav-item`: `panel` and `expanded` for an item that opens and closes a panel beside the nav.
- Icons: `format-text`, `format-align-left`, `format-align-center`, `format-align-right`, `ratio-16-9`, `ratio-4-3`, `ratio-1-1`, `ratio-4-5` and
  `ratio-9-16`.
- BUILDING.md: the recipe "Editor", with the story `Patterns/Editor`.

### Fixed

- `bk-split`: a closed first pane gives its room to the next one. With `data-collapsible="toggle"` or `float-below`, the next pane was one pixel wide.

## 0.7.51

### New

- `bk-sequence-clip`: `pictures` fills a clip with pictures, for example of a film or a wave of sound. One address repeats, several spread over the
  length. While an edge moves, each picture stays at its time. The name has a plate on them (`--bk-sequence-clip-plate-*`).
- `bk-sequence`: new clips come from outside. `incoming` tells what a drag brings, a tile of the app or files. A dashed place shows where the items land,
  and the event `insert` asks the app to add the clips. It has each place and the time under the pointer. `pickUpItems()` does the same with the
  keyboard or a tap, and `insertItems()` at once.
- `bk-sequence`: with `new-tracks`, a drop between two tracks, above the first or below the last one asks for a new track. `insert` and `move` then have
  `newTrack`, and the app renders the track.
- `bk-sequence`: with `gather`, clips side by side that are narrower than `--bk-sequence-gather` show as one group with their number. A click selects
  them, a drag moves them, and a double click or Enter zooms in on them.

### Smaller things

- `bk-sequence`: a zoom with many clips is faster. With 53 clips, a frame needs 3 ms instead of up to 36 ms.

## 0.7.50

### New

- `bk-sequence-clip`: `earliest` and `latest` keep a clip in a part of the time, for example in its shot. They limit moves, also to another track, and
  both edges. A line shows where the clip stops.
- `bk-sequence-track`: with `ripple` the clips follow each other, as the shots of a film. The user changes only the end of a clip, and all clips after it
  shift. `trim` and `preview` have these clips in `shifted`. The end can go past the `duration`: the app then sets the new one.

### Fixed

- `bk-sequence`: `fit()` and `zoomTo()` directly after the first render count the width of the heads. The end of the last clip is in view.
  An app that waits for some frames before the call can remove this.

## 0.7.49

### New

- `bk-sequence`: the user moves clips to another track, with the pointer or with the up and down arrows. A `bk-sequence-track` names the kinds of
  clips that it takes in `accept`, and a `bk-sequence-clip` has a `kind`. Without them, each clip stays on its track. In `move`, `track` is the new track:
  the app renders the clip there. `moveSelection({ track })` does the same for a button.
- `bk-sequence-track`: with `overlapping`, clips can lie over each other.
- `bk-sequence` on a touch screen: two fingers zoom, a clip moves after a long press, and the edges of a selected clip trim it at once.
- `bk-sequence`: a drag with the mouse from an empty place of a track draws a frame that selects clips. With Ctrl, ⌘ or Shift it adds them.
  Not measured yet: a sequence with hundreds of clips.

### Fixed

- `bk-sequence`: the large edges of a selected clip no longer cover a short clip beside it.
- `bk-sequence-clip`: the grip of a clip under the pointer no longer touches its name.

## 0.7.48

### New

- `bk-sequence` with `bk-sequence-track` and `bk-sequence-clip`: an editor of video or sound over the time. It has a ruler in seconds, in frames or
  in a format of the app, the position, zoom, tracks with a head for the buttons of the app, and clips. The user selects, moves and trims
  clips with the pointer and with the keyboard. Clips stop at their neighbours and at the end of their material, and snap to marks (beats,
  chapters), to other clips and to the position. The times belong to the app: the element fires `move` and `trim`, and the app sets them.
  Not there yet: a move to another track, a gesture with two fingers and large edges for a touch screen, and a measurement with hundreds of
  clips. These come with a later version.
- `bk-stage`: a frame with a fixed ratio, as large as the free space allows, with layers above it. It fills a `bk-panel` and a `bk-pane`.
- `bk-transport`: playback buttons and the time for a player that the app has.
- `formatTimecode()` writes a moment as "1:05.20" or, with frames, as "0:01:05:12".
- Ten icons of the core set: `arrows-outward`, `horizontal-align-center`, `vertical-align-top`, `vertical-align-bottom`, `dock-to-top`,
  `dock-to-bottom`, `dock-to-left`, `dock-to-right`, `splitscreen-landscape` and `splitscreen-portrait`.
- `bk-nav-toc`: `orientation="horizontal"` makes a row of links for a page without a sidebar, below the title of the page. The links
  wrap, so all of them stay visible. On a narrow page the name is above them. The token `--bk-nav-toc-horizontal-indicator` sets the
  underline of the current link.

### Changed

These changes are visible in each app that uses the elements. They need no line in the app.

- The menus with the steps that a drag does have an icon for each step: the handle of `bk-sortable` and `bk-table`, the divider of `bk-split`, and
  the edge of a panel in `bk-shell-app`.
- `bk-prose`: a table has one frame with round corners, and lines only between its rows.
- `bk-prose`: the default space above and below a heading grows with its size. A heading at the default size keeps its space.
- `bk-prose`: two blocks, such as a code block and a table, have more space between them.
- `bk-accordion`: the content of an item keeps a distance to its button. The token `--bk-accordion-content-pad-block-start` sets it.

### Fixed

- `bk-accordion` in a `bk-surface` or a `bk-card` with `padding="none"`: the lines above the first and below the last item are gone. Before,
  they crossed the round corners. An app that clips the surface for this reason can remove its rule.
- `bk-accordion` in such a surface: the hover tint has the same distance to the sides as to the top.
- `bk-prose`: code at the start of a table cell is on the line of the text of its column.
- `bk-chart-line`: two marks with a `short` label that are close together are in two rows when their click areas overlap.
- An app window whose title bar is the header of `bk-shell-app` (Electron's `titleBarOverlay`, a PWA with the window controls overlay):
  toasts, dialogs, drawers, the lightbox, popovers and menus above the title bar take the click. Before, the window took it as a drag. An
  app that puts its own element above the header sets `app-region: no-drag` on it.
- In such a window, a drawer, a dialog with `size="full"` and a toast in a top corner keep clear of the window controls. Before, the close
  button of a drawer at the end was below them. The tokens `--bk-window-controls-start` and `--bk-window-controls-end` give the height of
  the controls on each side, and are 0 in a browser tab.

## 0.7.47

### New

- `bk-message-list`: `scrollToMessage(id, { highlight: true })` marks the message after the jump with a soft tint for about two seconds.
  `highlight()` only marks a message or an element at any depth in the list, and does not scroll. The tokens
  `--bk-message-list-highlight-*` set the look.

### Changed

- `bk-message-rail` marks the message that the user jumps to in the same way.
- The flags use the drawings of `flag-icons` 7.10.0.

### Fixed

- `bk-item` with `align="start"`: a text beside a button, a button, a switch and an icon in `end` are on the first line of the title. Before,
  they were some pixels too low.

## 0.7.46

### Changed

- The text in the accent colour (`--bk-accent-text`, also of the second and the third accent) keeps the hue of a warm accent in the light
  theme. Before, orange and yellow turned to red. The contrast stays at 4.5:1 or more. An app that sets the token by hand for this reason can
  remove its line.
- `bk-image-tile`: if all buttons in `actions` have `data-reveal`, the marks in `end` are at the edge of the picture. Before, they kept a
  distance for the hidden buttons.

### Fixed

- `bk-message-rail`: when the list contains none of the messages in `items`, the strip shows the last messages. Before, it stayed at the
  oldest ones.
- `bk-message-rail`: a scroll of the conversation and a drag are smooth again. Before, the browser styled all dashes again many times in
  each frame when the list is inside flex or grid boxes.
- `bk-lightbox`, `bk-image-viewer`: on a phone, the counter stays on one line beside a chip and buttons in `actions`.
- `bk-image-tile`: the types for React contain `onload` and `onerror` of the picture.

## 0.7.45

### New

- `bk-message-rail` in the slot `rail` of `bk-message-list`: a strip with one dash for each message of the user. The pointer shows the message, a
  click goes to it, and a drag moves the conversation like a scrollbar. `items` contains all messages. For a message that is not in the
  list, `select` has `loaded: false`: the app loads the page, and the strip then goes to the message.
- `bk-message-list`: `scrollToMessage()` puts a message below the pinned bar.
- `bk-image-tile`: a picture in a grid that the user opens or selects, with places for marks, actions, a state and a caption.
  For one choice of several tiles, `selected` marks the link or the button of the tile as the current one.
  `bk-image-tile-add` is the tile with the same size that adds a picture.
- `bk-action-bar`: `sticky` floats at the bottom of the visible area, above a long gallery. Nothing moves when the bar appears or goes. BUILDING.md has
  the recipe for a gallery with a selection.
- `bk-lightbox`, `bk-image-viewer`: the slot `details` shows text, fields and buttons beside the picture, and below it in a narrow viewer. The area
  is dark in both themes, and its content needs no styles of the app. `openLightbox()` takes the details as an element.
- `bk-lightbox`: `load` fires for each image that shows, and `naturalWidth` and `naturalHeight` give its size.
- `bk-tasks-item`: a row for a running job, with a thumbnail, a progress bar and buttons. `clickable` makes a row a button that fires `open`.
  `overflow="ellipsis"` keeps the title and the description on one line each.
- `bk-composer`: `hide-send` leaves out the button, for a prompt in a form with its own button. Enter starts a new line, and Ctrl or Command
  with Enter submits the form.
- `bk-chip`: `variant="media"` for a chip on a picture, and `overflow="wrap"` for a long label on more than one line.

### Changed

- `bk-segmented`: with `block` or `wrap`, segments that do not fit in one row are in columns of equal width. Before, `block` let them
  overlap, and the rows of `wrap` did not line up. A control in one row does not change.
- `bk-model-viewer`: a black or a white part shows its faces and edges. The viewer limits the lightness of the colours that it draws, and the light
  makes a clearer difference between the top and the sides. So all models look a little different. `color` keeps its value.
- `bk-message-list`: a click on the pinned prompt puts the message 8 px below the bar and scrolls only the list, not the page. The messages have
  a `scroll-margin` of 8 px.
- `bk-lightbox`, `bk-image-viewer`: the content of the slot `actions` is in the top end corner of the whole viewer.
- `bk-prose`: the page goes to the element that the hash of the address names, also when the text comes late, and moves the focus there. An app that
  scrolls there with its own script can remove the script.
- `bk-dialog`, `bk-drawer`: a dialog that is built with `open` fires `open` after its content has rendered.

### Fixed

- `bk-dialog`, `bk-drawer`: a focus that the app sets in `open` stays. Before, a dialog that was built with `open` moved it to its default place.
- `bk-composer`: a composer that is not valid shows its message below the box. Before, a required composer in a form showed nothing.
- `bk-action-bar`: when the bar goes, the focus goes back to the element that had it before.
- `bk-card`, `bk-panel`, `bk-pane`, `bk-dialog`, `bk-drawer`: a `bk-progress` or a `bk-meter` fills the row of the footer.
- `bk-brand`: the mark stays complete in a narrow row. Only the name gets shorter.
- `bk-prose`: code without a space stays on one line in a table cell. A table that is too wide scrolls in its own area.
- `bk-lightbox`: a `change` or a `dismiss` event of the content no longer changes or closes the lightbox.
- `bk-chip`: the dot stays visible in forced colours.

## 0.7.44

### New

- `toast()` takes `actions`: several buttons, each with an optional `variant`. `update()` takes `silent: true` to change the text without an
  announcement, for example for a countdown. The timer, the buttons and the focus stay. `dismissible: false` leaves out the close button and
  the swipe, for an announcement that the user must answer.

### Fixed

- `bk-message-list`: with `pin-prompt`, the bar shows the right prompt after a jump over many messages. Before, it could show a much older one.
- `bk-toast-group`: the focus goes back to its element when a toast with the focus hides or loses its buttons. Before, the focus got lost.
- `bk-toast-group`: a press on a button of a toast does not take the focus or the caret from the field where the user types.
- `bk-toast-group`: toasts that show move into a native `<dialog>` that opens later. Before, they were inert behind it. `onModalChange()` of
  `modal.js` sees a native `<dialog>` too.
- `bk-toast-group`: an open dialog that the app removes does not take the toasts with it. Before, they disappeared, and the next toast showed at
  the default position.
- `bk-toast`: actions below a text have more room above them, and actions that wrap end at the end of the toast.
  Without a close button, the last action has the same distance from the side as from the bottom.

## 0.7.43

### Fixed

- `bk-message-list`: only the reader releases the end. Before, the list let go of the end when the user sent a message: the field below
  got smaller, the prompt appeared in the same frame, and the prompt stayed half hidden behind "Go to latest".
- `bk-message-list`: the view does not stay black when an app puts older messages above right after the list opens. Chromium did not paint the
  messages again on a screen with one pixel for each CSS pixel.
- `bk-input-text`: with `multiline`, a `bk-button` or `bk-button-copy` in the slot `end` is on the first line, with the size and the gaps of the
  buttons of the field. The `size` of the button has no effect there. Before, the button was too low and made the box higher.
- `bk-shell-app`: a page whose header has `data-header-priority` items stays smoother while the window changes its size, and so does a page while
  the user drags the edge of the aside or of the navigation panel. Before, each step calculated the styles of the full page again.
- `bk-toast`: an action goes below a text that does not fit on one line beside it. Before, a long text got a narrow column next to the button.
- `bk-table`: a small change in a page with an app frame and a table (`hidden`, a selected row, a new element) no longer makes Chromium calculate
  the styles of the full page again. An element in the slot `error` that is `hidden` no longer hides the rows.
- `bk-testimonial`: in a centred band, the name and the byline start at the same edge beside the avatar or the logo. Before, the shorter line was
  centred over the longer one.

## 0.7.42

### New

- `bk-meter`: `mark` draws a slim line at a second value of the range, for example the even pace of a limit today. `mark-text` says what the line means ("Day 5 of 7"). It shows below the line and describes the meter for assistive technology.
- `bk-item`: the slot `end-description` is a second line under `end`. The two lines are on the baselines of the title and of the description, and stay at the top with `align="start"`.

### Fixed

- `bk-meter`, `bk-progress`: the end of the fill is round at each value.
- `bk-composer`, `bk-input-text`: a recording that starts shows the end of the text. Before, a long text that was scrolled up stayed there, and the first dictated words came in out of view.
- USAGE.md: the recipe for an image behind a band sets `background` on the band. With `--bk-page-section-backdrop`, a relative `url()` in a stylesheet of the app can point to a wrong place, and the image is missing.

## 0.7.41

### New

- `bk-nav-group`: a picture in the slot `start` (a `bk-logo`, a `bk-avatar`) and a second line with `description`. The heading then looks like a
  `bk-nav-item` with two lines. In the rail, the group is one button with its picture, and `rail-count` shows the number of `count` there.
- `bk-nav-group`: `focus()` moves the focus to the heading.
- `bk-shell-app`: a sidebar that scrolls shows the current item on load and when another item becomes current.

### Fixed

- `bk-dialog`, `bk-drawer`: a dialog with a `start` slot no longer measures its header in each frame. Before, each such dialog on a page, also a closed
  one, kept the browser at work as long as something on the page moved.
- `bk-bar`, `bk-split`, `bk-split-grid`, `bk-columns`, `bk-shell-app`, `bk-message-list`: a page that shows many of them at once appears faster. The
  bars of a frame read the layout together, and elements with the same width scale share one measurement.
- `bk-nav-item`, `bk-segmented`, `bk-button-top`, `bk-shell-app`: the elements of a page measure themselves together, not one after the other.
- `bk-input-time-zone`: the fields of a page share the list of zones. Before, each field needed about 50 ms to make its own.

## 0.7.40

### Fixed

- `bk-split`, `bk-split-grid`, `bk-columns`, `bk-shell-app`: the page stays smooth while its size changes. Before, each of them forced the browser to
  calculate all styles again on each step of a resize.
- `bk-message-list`: the browser does not lay out messages that are far out of view, so a long conversation costs less. A scroll with the scrollbar
  or a script releases the end at once. Older messages that an app puts above the others do not count as new.
- `bk-spinner`: `variant="pulse"` animates without work on the main thread. The beat now has straight ends.

## 0.7.39

### New

- `bk-chip`: `inline` puts a chip in a line of text, for example after the title of a `bk-item` or in the label of a `bk-radio`. The line keeps its
  height, and the chip is on its middle.
- `bk-button`: `flush="start"` or `flush="end"` for a ghost or quiet button at the edge of a column. Its icon or text is in line with the content
  above it, and its padding is outside of the column.
- `bk-nav-item`: `rail-count` shows the number of `count` in the rail, not a dot. `--bk-nav-rail-count-bg` and `--bk-nav-rail-count-fg` set its
  colours.
- `bk-item`: `focus()` moves the focus to the row, to its link or to the row itself in a selectable group.
- `bk-shell-app`: `sidebar-fixed` for a sidebar that never collapses. The shell shows no collapse button, and `bk-nav` does not warn about items
  without an icon.
- `bk-command-menu`, `bk-command-palette`: an item can have an `image`, a small picture in the place of its icon.
  `--bk-command-menu-image-size`, `-ratio`, `-radius` and `-bg` set its look.
- `bk-shell-app`: `--bk-app-page-padding-inline-start` sets the padding of the page beside the sidebar, and `--bk-app-sidebar-border-width` the
  width of the line after the sidebar.
- `bk-nav`: `--bk-nav-rail-item-width` sets the width of an item in the rail, for example as wide as the rail (default: a square).
- `bk-shell-app`: a list longer than the sidebar fades out at the edge that hides more of it. `--bk-app-sidebar-fade-size` sets the length.
- `bk-split`: `--bk-split-back-padding-inline` sets the space before the icon of the back button.

### Fixed

- `bk-button`: the `dot` of a `ghost` or `quiet` icon button sits on the corner of the icon. Before, it was in the free space beside it.
- `bk-command-palette`: the parts `description` and `image` of a result are available for styles.
- `bk-page-header`: on a phone, the actions stay beside a heading without a description while both fit. Before, one small button had a row of its own.
- `bk-message`: small controls in the `end` slot do not make the header higher. Before, a message with a copy button had a larger gap between
  its header and its text.
- `bk-item`: with `align="start"`, a text at the end is on the line of the title. Before, it was 1px lower with large type.
- `bk-split`: the icon of the back button is in line with the content of the pane, not its padding.
- `bk-message-list`: the text of the pinned prompt starts where the names in the headers of the messages start.
- `bk-picture`: an image from the cache fires `load` once. Before, it could fire twice.
- `bk-message-list`: at the end of the conversation, the header of a message is not cut off at the top edge or below the pinned prompt.

## 0.7.38

### Changes that need a line in the app

- `bk-table`: a click on the free area of a `tr[data-expandable]` opens and closes the row, as its disclosure button does. An app with its own
  click handler that toggles such a row removes it. If a click on the row does something else in the app, set `data-row-action` on the `tr`.
- The texts `tableExpandRow` and `tableCollapseRow` have the parameter `{row}`. An app that registered its own text adds it.

### New

- `bk-table`: the disclosure button of an expandable row has the name of the row ("Expand INV-7", before "Expand row"). The checkbox and the
  handle of a row use the same name: the text of the `th scope="row"`, else of the first cell with text.
- `bk-item-group`: `hide-check` removes the check of a selected row and its room at the end of each row. The tint and the colour of the title show
  the selection, and `aria-selected` stays. Use it with `selection="single"` in a narrow list beside a detail.

### Fixed

- `bk-item`: in a narrow row, a group of controls in `end` moves to a line of its own below the text. Before, a wide visual in `start` took its
  width from the text, and the text beside the controls was about 80 px wide. Now `--bk-item-text-min` is the width of the text without
  the visual. Controls that are wider than the row wrap: before, they were cut off. A chip or an icon button stays beside the text on a phone. An
  app can remove its own media query for the end of a row.
- `bk-item`: a title or a description on several lines leaves no single word on its last line.
- `bk-item`: in a cell of a grid beside a taller neighbour, the row is in the middle of the cell. Before, it was at the top. `align="start"` keeps it there.
- `bk-item`: a `bk-spinner` in `start` is as large as an icon there. Before, the title of a running row started further left than the others.
- `bk-panel`: the header ends in line with the content. Before, a filled button at its end was 8 px closer to the border than the content, and so
  was the content of the `header` slot. A ghost button at the end keeps its place: its icon is in line with the content.
- `bk-table`: a detail row does not count a column that the CSS of the app hides (a container query). Before, an open row added an empty column
  at the end of a narrow table.

## 0.7.37

### Fixed

- `bk-dialog`, `confirmDialog()`, `chooseDialog()`, `promptDialog()`: in WebKit 26.0 (Safari, and an app window on macOS), the body has the height
  of its content. Before, it had only the height of its padding, and the message was cut off. The fault was in each form of the dialog:
  centred, bottom sheet, `floating` and `bare`. An app can remove its own rule for the body of the dialog.
- `bk-popover`: in WebKit 26.0, a `bk-pane`, a `bk-panel` or `bk-tabs` as the content has its height. Before, the popover was empty.
- `bk-panel`: beside content that fills the panel (`bk-pane`, `bk-split`, `bk-message-list`), the other elements keep their height.

## 0.7.36

### Fixed

- `bk-surface`: a surface in another surface has its own radius. Before, a surface with the default radius (`lg`) took the radius of the
  surface around it: in a surface with `radius="none"` it had square corners.

## 0.7.35

### Changes that need a line in the app

- The texts of the dictation have new keys, because `bk-composer` and `bk-input-text` use them: `composerDictate` is now `dictate`,
  `composerDictateStop` is `dictateStop`, and `composerRecording` is `dictationRecording`. An app that registered its own text for one of
  these keys renames the key. The attributes `dictate-label` and `dictate-stop-label` stay.
- `bk-model-viewer` needs `three` 0.188 or later. An app that uses the viewer raises `three` in the same step: npm stops with `ERESOLVE` when the
  version does not fit. An app without the viewer changes nothing.

### New

- `bk-input-text`: `dictation` (`ready`, `starting`, `recording`, `finishing`) makes a field that the user can speak into, as on `bk-composer`.
  A microphone button at the end of the box fires `dictate` with `{ active }`. The app records and writes the text to `value` and the loudness to
  `levels`. The field shows the text in italics, a waveform before the button and a stop button. The button shows a pulse line while the app
  waits for the microphone or for the last words. The caret stays where the user edits. With `multiline autogrow rows="1"`, the field has one
  line and grows, and the button stays on the first line. In a narrow field the waveform gives its room to the text. `dictate-label` and
  `dictate-stop-label` name the button. A field without `dictation` does not change. An app can remove its own button and level in the `end`
  slot, with the CSS that put them in the box.
- Flags: the icon `flag-<code>` draws the flag of a country (`<bk-icon name="flag-de">`, `<option data-icon="flag-gb">`,
  `<bk-chip icon="flag-fr">`), the same on every system. The 278 flags come from flag-icons (MIT). A page loads only the
  flags that it shows; `import "@bk2k/ui/icons/flags/de.js"` draws one in the first paint. `flagCodes` lists the codes.
- `bk-menu-item`: `disabled-reason` turns an item off and says why under the label, as on `bk-button`. The keyboard reaches the item, so a
  screen reader reads the reason. `bk-overflow` passes the reason of a button on to its entry in the menu. An app can remove a `title` on a
  disabled item.
- Icons: `macos` is the mark of the third desktop system, next to `windows` and `linux` (`<bk-icon name="macos">`). It is always registered and
  as large as the two other marks. An app can remove its fallback icon for a Mac.
- `bk-select multiple`: the closed field shows the icon of each chosen option before its label.
- `bk-filter-bar`: an item can have an `icon`.
- `bk-radio`, `bk-checkbox`: a card (`variant="card"`) has a `media` slot for a picture: an `<img>`, an SVG or an element of the app. The
  picture goes to the edges of the card, the control is in its corner, and the chosen card has a frame of two lines. A card can be only a
  picture, with `aria-label` or the `alt` of the image as its name. In a group with `orientation="horizontal"` the cards are a grid with columns of the
  same width (`--bk-radio-group-card-min-width`, `--bk-checkbox-group-card-min-width`), and the arrow keys move in two directions.
  `--bk-radio-media-ratio`, `-fit`, `-bg` and `-inset` (also `--bk-checkbox-media-*`) set the look. An app can remove its own choice of pictures that
  it made from cards. Cards without a picture do not change.
- `bk-radio-group`: Space on a radio fires `click`, as on a native radio, also on the checked one. A guide that moves on after the choice listens to
  `click` on the group; the arrow keys do not fire it.
- `bk-steps`: `variant="guide"` is for steps that the user does. The current step shows its number in the accent colour, not a spinner. A done step
  with `href` or `selectable` says "completed, can be changed" to a screen reader. An app can remove the number that it put in the `marker` slot.

### Fixes

- `bk-input-text multiline clearable`: the clear button is on the first line and adds no height to the box. Before, a field of one line was
  higher with the button than without it.
- `bk-input-tags`, `bk-input-duration`, `bk-select-cascade` and `bk-select-tree`: in a `bk-grid` of fields, the box and the hint are on the lines
  of the fields beside them. Before, such a field put its box at the top of the row and moved the boxes of the other fields down. An app can
  remove a `bk-grid` that it made only to keep these fields apart.
- `bk-columns`: a `bk-pane` as the only child of a column has the height of the column while the columns scroll on their own. Its footer stays
  in view, and its body scrolls. Before, the pane grew with its content. An app can remove its rule for `::part(content)`.
- `confirmDialog()`, `chooseDialog()`, `promptDialog()`: a word in the `message` that is longer than the line, for example a key, breaks. The
  heading and the description of a `bk-dialog` do the same. Before, the text ran out of the dialog, and the body scrolled sideways. An app can
  remove the line breaks that it put into such a word.
- `bk-menu-item`: a long word in the description, for example a path, breaks to the next line. Before, a narrow menu cut it off.

### Smaller things

- `BUILDING.md`, `USAGE.md`: a `bk-timeline` is for the events of one subject. Results that do not depend on each other are separate boxes.

## 0.7.34

### New

- `bk-progress`: `segments` shows the bar in parts of the same width, for a task with a known number of steps. The value fills the parts from
  the start: `value="1.5" max="3" segments="3"` fills the first part and half of the second one. `--bk-progress-segment-gap` is the space
  between the parts. An app can remove its own row of small bars for this.
- `audioPeaks()` (`@bk2k/ui/audio-peaks.js`): reads the `peaks` and the `duration` of a sound for `bk-audio-player` and `bk-audio-waveform`. The
  source is an address, a `Blob`, an `ArrayBuffer` or an `AudioBuffer`. An app can remove its own code that decodes a file to draw it.
- `bk-audio-recorder`: the state `recorded` is a take that the user decides about. It shows the length of the take and its `reason`, and the button
  records again. The app puts the button that keeps the take in the `actions` slot.
- `promptDialog()`: `action(value)` runs an async action with the answer when the user confirms. The dialog stays open with a busy button until the
  action fulfils, and it shows the error of a rejection. The user can change the answer and try again.
- Icons: `favorite-fill`, `graphic-eq`, `record-voice-over`, `settings-backup-restore` and `star-fill`. The filled star and the filled heart are
  the pressed state of a favourite toggle. An app can remove its own registration of them.

### Fixes

- `promptDialog()`: the type of its options accepted the `action` of `confirmDialog()`, and the dialog did not run it. Now the dialog runs it, with
  the answer as its argument.

## 0.7.33

### Fixes

- `bk-audio-recorder`: in a narrow box, the `actions` go on a line of their own below the button. Before, the box could cut them off. The recorder
  also keeps its height when it shows that the browser refused the microphone.
- `bk-chart-line`: a narrow chart with a linear x-axis (`x-type="linear"`) shows at least two labels that do not touch. Before, it could show
  too few to read the scale.

## 0.7.32

### New

- `bk-input-shortcut`: a form field that records a keyboard shortcut. The user presses the keys, and the field shows them as
  `bk-kbd` does. The value is a key string (`Ctrl+Shift+M`). `single-key` also accepts one key without a modifier. An app can remove
  its own `keydown` handler for this.
- `bk-combobox`: `layout="grid"` shows the options as tiles with the icon above the label. With `data-icon` on the options, it is
  a field to choose an icon: search, arrow keys in both directions, and the icon of the choice in the box.
- `bk-keypad` and `bk-keypad-key`: the display of a programmable keypad, with square keys on fixed places. It is a picture of the device, large or in its
  real size (`real-size`). With `editable` the user chooses, moves, adds and deletes keys on it, also with the keyboard. An app needs no CSS for it.
- `bk-audio-waveform`: the loudness of a sound over the time, with marked parts and a position that the user can move. With `live` the app adds
  values while it records (`push(level)`).
- `bk-audio-level`: the level of a microphone, with the peak and the text "Too quiet", "Good" or "Too loud". The app can set `level` in each frame.
- `bk-audio-player`: a button, the waveform and the time in one line, for a list of recordings. Only one player of the page plays.
- `bk-audio-recorder`: the steps of a recording, from the question for the microphone to the result of a check. It does not use the microphone:
  the app records and sets `state`.
- `bk-composer`: `dictation` shows a microphone button and the states of a dictation, and `levels` the loudness. The event `dictate` asks the app to start
  or to stop. While a dictation runs, the caret and the selection stay when the app adds text. The newest words stay in view unless the
  user scrolled up.
- `bk-sortable`: `swap` gives the items fixed places, as on a keypad. The moved item and the item at its new place change places, and no
  other item moves. An item with `data-sortable-empty` is an empty place.
- `shortcuts.js`: `keysOfEvent(event)` gives the key string of a `keydown` event, in the notation of `bk-kbd`.
- Icons: `air`, `backspace`, `deployed-code`, `foggy`, `lightbulb`, `music-note`, `newspaper`, `partly-cloudy-day`, `photo-camera`,
  `power`, `rainy`, `thermostat`, `thunderstorm`, `water-drop` and `weather-snowy`. An app can remove its own registration of them.
- `BUILDING.md`: the recipe "Small desktop app" (a guided setup, an overview that says whether all is well, an editor for the keys of a keypad).
  `Examples/Marblefinch` shows it.

### Changes

- `bk-sortable`: a drag is grey, not in the accent. This applies to the place where the item drops, its dashed border and the halo of the lifted item.
  For the old look, set `--bk-sortable-placeholder-bg: var(--bk-accent-soft)` and `--bk-sortable-placeholder-border: var(--bk-accent-solid)`.

### Fixes

- `bk-progress`: the ring (`variant="ring"`) shows its value. Before, its arc had no colour with every accent, because a stroke takes no gradient.
- `bk-composer`: the toolbar wraps in a narrow box. Before, the send button could stick out of the box.
- `bk-sortable`, `bk-item-group`: the lifted item leaves the list also when the app gives its items `position: relative`. Before, the other
  items moved by one place during the drag.
- `bk-sortable`: in the shadow root of a component, an item keeps the focus after a drop with the pointer. Before, the focus was lost.
- `shortcuts.js`: a shortcut with a letter matches the key that types the letter. Before, `Mod+Z` was the key with the label Y on
  a German keyboard.

## 0.7.31

### New

- `bk-logo`: `variant="tile"` gives the logo the sizes and the corners of `bk-icon-tile`. An app can remove its own values of
  `--bk-logo-size` and `--bk-logo-radius` for this case.
- `BUILDING.md`: the recipe "Sections and records" shows a settings page whose records are in the navigation panel.
- `typefaces.js`: the font `figtree` (Figtree) for the headings and for the text. The app loads it, for example with
  `@fontsource-variable/figtree`.

### Fixes

- `bk-text`: `variant="inherit"` also takes the font of the text around it. Before, a part of a heading in another font, for
  example a gradient text in a serif heading, showed the font of the body text.
- `bk-item`: the drag handle of an `editing` group stays beside the `end` content. In a narrow list, both move below the title
  together. Before, the handle could wrap alone to the start of the next line. The check of a selected row does the same.
- `bk-card`: a `bk-surface` in the `media` slot draws no border and no shadow of its own. Before, its square corners showed in the
  round corners of the card.
- `bk-shell-app`, `bk-split`: the line of a divider lies over a sticky header beside it in its whole height. Before, the
  header covered half of the line and half of the area that the pointer can grab.
- `settled()` (`@bk2k/ui/testing.js`): with an element as its argument, it also waits for that element and for its shadow root.
  Before, it waited only for the children in the light DOM, so a test could run before a part that loads late was there.

## 0.7.30

### Fixes

- `bk-alert`, `bk-toast`: content that cannot wrap, for example a `<pre>` with `overflow-x: auto`, scrolls in the
  box. Before, it made the text column wider than the box.
- `bk-grid`: a percentage in `--bk-grid-min` is a share of the grid for the spans and the shared rows too. Before, the grid counted
  its columns against a positioned ancestor, so an item with `data-span` could have the wrong width.

## 0.7.29

### Fixes

- `bk-grid`, `bk-lightbox`: the elements are in `custom-elements.json` and `jsx.d.ts` again. Without the entry, a React app with
  TypeScript failed with the error TS2339. The build now fails when an element has no entry in the manifest.
- `bk-stat-group`: a percentage in `--bk-stat-group-min` is a share of the row. Before, the group measured it against a
  positioned ancestor, so the stats could wrap although they had room. An app can remove its `position: relative` on the group.

## 0.7.28

### New

- `bk-input-tags`: `max` sets the highest number of values. More values are not valid (`validity.rangeOverflow`, a translated
  message). The field keeps them, so the user can select which tags to remove. To refuse a value at the limit, cancel `add`.
- `bk-input-tags`: `counter` shows the number of values below the box (`3 / 10` with `max`), as in `bk-input-text`.

### Fixes

- `bk-card`: the ring (`--bk-card-ring`, `--bk-card-ring-hover`) has the same width on all sides at a fractional device pixel
  ratio (1.25, 1.5, 1.75). Before, one side was 1 device pixel wide and another side 2, by the position of the card.
- `bk-card`: the lift on hover (`--bk-card-lift-hover`) is a whole number of device pixels. Before, 2 px were 2.5 device pixels
  at 1.25, and the ring and the text were blurred.
- `bk-page-cta`: `--bk-page-cta-ring` has the same width on all sides.
- `bk-card`, `bk-page-cta`: the ring is a surface behind the card, not a mask over it. So the card needs an opaque background:
  a ring shows through a translucent one. A card with `--bk-card-bg: transparent` and a `plain` call to action show no ring.
- `bk-card`: a badge over the media stays in place when an item with `data-reveal` shows on hover. The hidden
  item keeps its room, so it shows at the same place on each card. Before, it pushed the badge aside. Put the item last in
  `media-end`, so it is in the corner.
- `bk-checkbox`, `bk-switch`: without a label the element is as wide as its box or its track. Before, it kept the gap to a label.
- `bk-card`: the box of a `selectable` card is in the middle of its plate over the media.
- `bk-card`: no light line shows between the border and the media in the round corners.
- `bk-checkbox-group`, `bk-input-rich`, `bk-input-text`: there is no limit after the app removes the attribute `max` or
  `maxlength`. Before, the limit was 0.

## 0.7.27

### Fixes

- `bk-card`: the ring (`--bk-card-ring`, `--bk-card-ring-hover`) replaces the border of the card. Before, the border stayed
  below the ring and showed as a line beside it at a fractional device pixel ratio (1.25, 1.5, 1.75). The ring fades in as
  before, and the border fades out. A ring of `none` keeps the border. If a ring has transparent parts, the border does not
  show through them any more.
- `bk-page-cta`: `--bk-page-cta-ring` replaces the border of the box in the same way.
- `bk-card`: with reduced motion a card with `href` stays in place on hover. Before, it moved up.

## 0.7.26

### Fixes

- `bk-split-grid`: a layout that follows a new width of the element shows at once, also when the app answers `resize` with
  other `areas`. Before, the panes moved and scaled from their old places after a window got another size, and when the page loaded.
- `bk-lightbox`: the image in a link, button or figure child has the look of a thumbnail: the size of the gallery column or
  the height of the strip, `--bk-lightbox-thumb-aspect`, the radius and the hover. Before, the image kept its natural size,
  and a large screenshot in a `<a href>` broke the layout of the page. `--bk-lightbox-caption-gap` sets the gap above the
  `<figcaption>` of a figure.

## 0.7.25

### New

- `bk-code-diff`: lines on demand. A file without `lines` starts closed, and `loadfile` asks for them when the user opens it. Set
  `files` again with the `lines`, or with an `error` (a button asks again). A `note` is a remark below the lines,
  `kind: "rename"` names a moved file, and content with `slot="file-<index>"` shows in place of the lines (an image).
- `bk-dialog`: `closedby="closerequest"`, as on the native `<dialog>`: a click on the backdrop does not close it, Esc and the
  close button do.
- A plain `<a href>` has the look of `bk-link`: its colour, underline, hover and focus ring, from the `--bk-link-*` tokens.
  Before, it had the blue of the browser, which is hard to read in the dark theme. This applies to the page and to each
  shadow root with `base` from `@bk2k/ui/base.js`. The rule has no specificity and is in a cascade layer, so each link
  style of an app wins. Row links (`data-row-link`) and the links in `bk-breadcrumbs`, `bk-shell-sites` and
  `bk-page-footer-column` stay as they are. USAGE.md ("Plain links") says when to use `bk-link` and when a plain `<a>`.
- `bk-shell-app`: a `bk-text overflow="ellipsis"` in `header-end` gets shorter when the header has no room for it. Before, a
  long text there made the page wider than a phone.

### Fixes

- `bk-shell-app`: the header is a size container, so `bk-button collapse` works in it. An app can remove a `container-type`
  that it set on `body` for this.

### Smaller things

- `bk-alert`: the actions are at the end of the text while both fit on one line. Before, they were always below it.
- `bk-command-menu`, `bk-command-palette`: a description that is longer than its row ends with an ellipsis. Before, the row grew
  past the edge of a narrow palette.
- `bk-table`: with `responsive="cards"` an empty cell (`<td></td>`) does not show in its card. Before, its label was there without
  a value.
- `bk-code-diff`: a file that the user opened or closed stays so when the app sets `files` again. Before, all files opened.

## 0.7.24

### New

- `bk-time`: an absolute date, a time or both, in the zone of the browser. The server writes UTC, and each reader sees
  the local time. `date-style` and `time-style` select the format (one alone shows only the date or only the time,
  `time-style="medium"` has the seconds). `zoned` adds the name of the zone, `time-zone` sets another zone. A value
  without a time (`2026-12-16`) is the same day in every zone:
  `<bk-time datetime="2026-12-16T12:48:08Z" time-style="medium" zoned>12:48:08 UTC</bk-time>`.
- `bk-number`: a number, a share (`percent`), money (`currency="EUR"`) or a measure (`unit="kilometer"`) in the locale of
  the page. `digits` sets the number of decimals, `notation="compact"` shortens from 10,000:
  `<bk-number value="19.9" currency="EUR"></bk-number>`.
- `bk-json`: JSON as a tree, for example the answer of a tool. Each object and array opens and closes. A long text opens
  in full (Markdown formatted, JSON in a text as a tree), and a long array shows 100 items at a time. The content is the
  JSON text, `value` sets data. `path` selects a value by its JSON Pointer, and `select` reports it, so an app can keep
  it in the address: `<bk-json depth="3" copyable>{"result": …}</bk-json>`. The HTML of a value stays text.
- `bk-json-browser`: browses a large JSON document. The tree is beside the selected value, which shows in full: Markdown
  formatted, JSON in a text as a tree, an array of similar objects as a table. It has a search with "Show only matches",
  the raw text, and buttons that copy a value or its path: `<bk-json-browser path="/result">…</bk-json-browser>`.
- The icon `unfold-less`.
- `formatNumber` and `formatDateRange` in `@bk2k/ui/format.js`: "12,400", "46%", "€19.90" and "Dec 16 – 18, 2026".
- `bk-table`: copy, CSV and the editor of a cell take the raw `datetime` or `value` of a cell with only a `bk-time`, a
  `bk-time-relative` or a `bk-number`.
- `formatDateTime`: `timeZoneName` also works with `dateStyle` and `timeStyle`. Before, it threw.

### Fixes

- `bk-tree` in a shadow root: when a branch with the focused item closes, the focus moves to the branch. Before, the focus
  was lost.
- `formatDateTime`, `formatCompactNumber`, `formatDuration`, `formatBytes`: an invalid locale (`de_DE`) formats in
  English. Before, it threw, and an element with such a `lang` did not render.

### Smaller things

- `formatBytes`: sizes from 1000 GB show in terabytes ("5 TB"). Before, they showed as "5,000 GB".
- `bk-time-relative`: the tooltip always names the zone and shows the seconds ("… at 13:48:08 CET"). Before, it did so
  only with `time-zone`.
- USAGE.md and Storybook have a section "Format" with the elements and the functions that format a value. The stories of
  `bk-time-relative` and `bk-time-countdown` move there from "Display".
- Inter 5.3.2, JetBrains Mono 5.3.1 and Material Symbols 0.51.0. The icons of the core set look the same.

## 0.7.23

### Fixes

- `bk-split`: with `float-below`, `toggle(pane, true)` and `toggle(pane, false)` also count when the pane already has
  that state. The pane keeps the state when the split starts or stops floating, until `release(pane)`. Before, a closed
  pane opened by itself in a wide split, and an open pane closed by itself in a narrow one.

## 0.7.22

### New

- `bk-dialog`, `bk-drawer`: `autofocus` on the element puts the first focus on the dialog itself, as on the native
  `<dialog>`. No field takes the focus, also not a field with `autofocus`. Use it for a viewer with its own keyboard
  shortcuts that also contains fields: `<bk-dialog autofocus heading="…">`.
- `jsx.d.ts`: each element accepts `autofocus`, for example `bk-combobox` and `bk-dialog`.
- `bk-code-display`: a short code to read, for example a pairing code. It shows large monospace characters in groups
  (`group`), as text or in boxes (`variant="boxes"`). `copyable` adds a copy button. Screen readers read the code
  character by character.
- `bk-disclosure`: `persist-key` saves the open state in the app state. A region that the page replaces keeps the
  disclosures that the user opened.
- `bk-table`: `data-overflow="nowrap"` on a cell keeps a short value on one line, for example a time. A card wraps it.
- `dist/standalone/lit.js`: the Lit of the elements (`html`, `render`, `repeat` and more), so a page without a bundler
  renders its own regions with it. The recipe "Live data" in BUILDING.md shows how.

### Fixes

- `bk-button` and all form fields: the inner control is enabled again when the app sets the property `disabled` to `true`
  and then to `false`. Before, the element looked enabled to the app, but it took no click and no input.
- `bk-dialog`, `bk-drawer`, `bk-popover`, `bk-split`: the first focus goes to a field whose `autofocus` the app sets as a
  property, as React 19 does. Before, only the attribute worked.
- `bk-dialog`, `bk-drawer`: the focus that an app sets in the `open` event stays. Before, the dialog moved it to the first
  field one frame later.
- `bk-split`: a field with `autofocus` in the pane that shows stays in the tab order.
- `bk-table`: a cell with `data-type="number"` keeps its value on one line ("12 ms").

## 0.7.21

### Changes that need a line in the app

- The scroll cue of `bk-nav`, `bk-tabs`, `bk-table` and `bk-scroll` is a fade, not a shadow. The tokens
  `--bk-nav-scroll-shadow-size`, `--bk-tabs-scroll-shadow-size`, `--bk-table-scroll-shadow-size` and
  `--bk-scroll-shadow-size` are now `--bk-nav-scroll-fade-size`, `--bk-tabs-scroll-fade-size`,
  `--bk-table-scroll-fade-size` and `--bk-scroll-fade-size` (default `--bk-space-8`). The colour tokens
  `--bk-*-scroll-shadow-color` are gone: the fade has no colour. An app that set one of these tokens renames it.

### New

- `@bk2k/ui/icons.json` maps each name of the core icon set to its SVG string, with the source, the version of
  Material Symbols and the licence. A tool that draws the icons without the library (a native UI, a build step) reads
  it. Each SVG has only a `viewBox` and `<path d>` elements: no size, no colour, no style.
- New core icons: `wifi`, `wifi-off`, `wifi-0-bar` to `wifi-4-bar`, `battery-full`, `battery-0-bar` to
  `battery-6-bar`, `battery-charging`, `battery-alert`, `casino`, `timer`, `hourglass`, `qr-code`, `qr-code-scanner`,
  `shuffle`, `leaderboard`, `trophy`, `groups`, `person-add`, `smartphone` and `sd-card`.

### Fixes

- `bk-nav`, `bk-tabs`, `bk-table`, `bk-scroll`: the content fades out into its background on each side that hides
  more content. Before, a grey bar with a hard edge lay over the end of the row, taller than the items. The fade is a
  mask on the scroll area: it has no box, it is as tall as the row, and it ends at the edge of the scroll area. In a
  table, the pinned columns stay opaque. In forced colours a hairline marks the edge.
- `bk-nav`, `bk-tabs`: the current item or the selected tab scrolls into view outside the fade. A focused item does the
  same (`scroll-padding`).

## 0.7.20

### Fixes

- `bk-table`: a pinned column (`data-pin`) shows its pinned look only while the table scrolls sideways. A table that
  fits its width shows the pinned cells with the background of their row. Before, the pinned cells had the colour of
  the page, also in a card and when the table did not scroll.
- `bk-table`: while the table scrolls, a pinned cell has the colour below the table (`--bk-ground`: the card, the
  surface of the table, the page). A stripe and a selected row lie over that colour, so the scrolled cells do not show
  through a striped pinned cell. `--bk-table-pin-bg` still overrides the colour.

## 0.7.19

### New

- `bk-table`: `data-overflow="ellipsis"` on a cell keeps a long text (a URL, a user agent, an error) on one line with
  an ellipsis, at most `--bk-table-ellipsis-width` wide. The cell has the font of the row, so each row has the same
  height. A card shows the whole text. An app that made such a cell with its own CSS can remove the CSS.
- `bk-nav`: a horizontal row that is wider than its container scrolls sideways. A shadow shows the side that hides
  items, and the current item is in view on load. New tokens `--bk-nav-scroll-shadow-size` and
  `--bk-nav-scroll-shadow-color`. An app that put the nav in its own scrolling wrapper can remove the wrapper.
- `bk-table`: a wide table shows a shadow on the side that hides columns, beside the pinned columns. New tokens
  `--bk-table-scroll-shadow-size` and `--bk-table-scroll-shadow-color`.
- `bk-tabs`: `overflow="scroll"` shows a shadow on the side that hides tabs. New tokens `--bk-tabs-scroll-shadow-size`
  and `--bk-tabs-scroll-shadow-color`.

### Fixes

- `bk-stat-group` balances the rows when it wraps: each row has the same number of stats, for example two rows of four
  instead of seven and one. A shorter last row fills the width.
- `bk-timeline-item`: each item of a timeline puts its time in the same place. Before, a long title pushed its time
  under the title. In a narrow timeline, the time of each item goes under its title (`--bk-timeline-title-min`).
- `bk-table`: the line at the inner edge of a pinned column (`data-pin`) shows only while the table scrolls sideways.
  Before, a table that fit its width showed the line as a column rule that other tables do not have.
- `bk-chart-bar`: the category labels of a sequence (days, hours, numbers) thin out at the smallest even step that
  fits. Each shown label stays under the centre of its column. Before, the first label moved off its column, and the
  gaps between the labels were uneven.
- `bk-chart-bar`: category names never thin out. When they do not fit level, they tilt by 45°. A long name ends with
  an ellipsis, and the tooltip and the table show it in full. For many long names, use `orientation="horizontal"`.

### Smaller things

- BUILDING.md, Dashboard: the cards of one row are equally high. Set `align="start"` for a short card beside a long
  one, and use `variant="masonry"` for many cards of different length.
- The docs of `bk-timeline` say to put several blocks below the title of an item into one `bk-stack`.
- `bk-scroll`: the scroll shadows are a shared module. The look and the tokens of `bk-scroll` stay the same.

## 0.7.18

### Changes that need a line in the app

- The header of `bk-shell-app` has the page width by default (`--bk-width-page`) in a page without a sidebar. Its
  brand starts and its end content ends where the content of the page does. Before, the header was as wide as the
  window, and a site had to set `--bk-app-header-width: var(--bk-width-page)`. An app that set this can remove the
  line. An app that needs the header of a page as wide as the window sets `--bk-app-header-width: 100%`. The header
  of a workspace and of a shell with a sidebar does not change. A `bk-shell-sites` in the `banner` has the same width.
  A top `nav` now has the page width for its room: a long nav moves to the drawer in a wide window too. Set
  `--bk-app-header-width: 100%` to give it the width of the window.

### New

- `bk-form-row` is a row of form controls that fills its container: the fields of a filter, a checkbox or a switch,
  and the submit button. The fields share the free room, each at least `--bk-form-row-field-min` wide. A button and a
  toggle keep their width. The row wraps by itself: in a narrow container each field has a line of its own. The
  controls stand on one bottom line. An app that made such a row with its own flex CSS can remove the CSS.

### Fixes

- In a `bk-form-row`, a `bk-checkbox`, a `bk-switch` and a `bk-radio` are as high as a field of their size, and the
  control is on the middle line of the fields and the buttons. Before, in a row that aligned its controls at the
  bottom, a checkbox was about 4 px below that line. Give the toggle the `size` of the fields.
- The box of `<bk-checkbox size="sm">` stands on whole pixels. Before, it was half a pixel off the pixel grid.
- The track of `<bk-switch size="sm">` is on the middle of the first line of its label. Before, it was 2 px higher.

### Smaller things

- BUILDING.md has the recipe "Site frame": brand, top nav, the menu of the theme and the actions in `header-end`, and
  the footer. USAGE.md lists `--bk-app-header-width` and `--bk-app-nav-offset`.
- USAGE.md says where `setTheme()` is: in `theme.js` of the package, and in `appearance.js` only in the standalone
  build.

## 0.7.17

### Changes that need a line in the app

- A modal `bk-dialog`, a `bk-drawer` and `bk-command-palette` are one level above the page base. They have the colour
  of a card on the page: white in the light theme, one step lighter than the page in the dark theme. Before, they had
  the colour of the page, and in the dark theme a dialog was darker than the cards behind it. Their content steps up
  one level: a card in a dialog is one step lighter than the dialog in the dark theme. `--bk-layer-modal-bg` is now
  `var(--bk-surface)`, and `--bk-dialog-content-level` defaults to 1. This also changes the page panel of
  `bk-drop-target` and `bk-surface layer="modal"`. An app that set `--bk-dialog-content-level: 1` can remove it.

### Fixes

- `bk-pane` checks its content again when a custom element in it is defined. Before, an element whose module loaded
  after the pane rendered did not fill the pane with the `flex: 1` of its own styles (`:host`): it kept the height of
  its content, and the pane cut it off. An app that set `flex: 1` on such an element from outside can remove the rule.

## 0.7.16

### Fixes

- The pinned prompt of `bk-message-list` stays opaque on hover and press. Before, the hover tint replaced its
  background, and the messages below showed through its text. The shared `interactive` styles have the class `filled`
  for a part with a background of its own (`--_bk-interactive-bg`): hover and press put their tint over it.

## 0.7.15

### Changes that need a line in the app

- Size attributes take steps, never lengths. Widths are `2xs`, `xs`, `sm`, `md`, `lg`, `xl` (`--bk-width-2xs` … `--bk-width-xl`:
  8rem, 10rem, 12.5rem, 15rem, 20rem, 25rem). Breakpoints are `sm`, `md`, `lg`, `xl` (`--bk-breakpoint-sm` … `-xl`: 480, 640,
  960, 1200 px). A length in one of these attributes no longer has an effect. Replace it with the nearest step:
  - widths: `bk-grid min` (also `none`), `bk-facts min`, `bk-stat-group min`, `bk-split-grid min` and `min-row`,
    `bk-columns start-width` and `end-width`, `data-min`, `data-min-inline`, `data-min-block`, `data-max` and
    `data-size` of a `bk-split` pane (a percent still works);
  - breakpoints: `bk-split stack-below` and `float-below`, `bk-split-grid stack-below`, `bk-columns split-above` and
    `stack-above`, `bk-shell-app breakpoint` and `aside-breakpoint` (also `none`). The defaults stay: they are the tokens
    `--bk-columns-split-above` (1024px), `--bk-columns-stack-above` (768px), `--bk-app-breakpoint` (900px) and
    `--bk-app-aside-breakpoint` (1200px).
- `bk-preview viewport` is `phone`, `tablet` or `desktop` (default). The widths are `--bk-preview-viewport-phone|tablet|desktop`
  (390, 768, 1280 px).
- `bk-tooltip` has no `offset` attribute. Set `--bk-tooltip-offset` (default `--bk-space-1-5`).
- `bk-button-top` has no `threshold` attribute. Set `--bk-button-top-threshold` (default 600px).
- A collapsed `bk-panel` in a `bk-split` no longer writes `data-min`. It sets the property `splitMin`, which the split reads.

- `bk-surface padding` is a role, as on `bk-card`: `none`, `sm` (`--bk-surface-padding-sm`, default `--bk-space-3`),
  `md` (the default, `--bk-padding-container`), `lg` (`--bk-surface-padding-lg`, default `--bk-space-6`). Space steps
  and lengths are gone. Replace `0` with `none`, `1`–`3` with `sm`, remove `4`, and replace `5`–`8` with `lg`. Set a
  token in CSS for another inset. `bk-card` gets `padding="lg"` too (`--bk-card-padding-lg`).

- `bk-page-hero` without `align` selects the alignment from its content: with `media`, the text is at the start and
  the media beside it; without media, everything is centred. Remove `align="start"` from heroes with media. Add
  `align="center"` to a hero with media that must stay centred with the media below.

- Surfaces and panels start their own content alignment inside centred bands, as cards do. Their default
  inset now follows `--bk-padding-container`. Explicit surface `padding` and component padding tokens keep
  priority. The default `bk-surface.padding` is now an empty string (automatic inset); use `padding="4"`
  to keep the space-4 inset independently of the global container token.

- Equal relationships use equal spacing in either direction: a grid of text-box fields uses `--bk-space-flow`
  for rows and columns, like fields in a stack. A stack containing only cards uses `--bk-space-components`, like
  cards in a grid. Remove gap overrides that only aligned those rhythms.

- A `bk-grid` of text-box fields chooses the field minimum automatically (half `--bk-width-panel`) and aligns the
  labels, control boxes and messages per row with CSS subgrid. Remove `cols`, `min` and label-height corrections
  that only made neighbouring fields fit. `min` and `--bk-grid-min` still override the minimum; `--bk-grid-field-min`
  changes the automatic field minimum. Mixed content, horizontal labels, ratio rows and variants keep their own layout.
  A single column keeps natural field heights. The shared `fieldStyles` kit export adds the internal field-grid hooks.
- Tables in a card, panel, surface or ordinary dialog align their first and last cell text with the container content,
  also through layout wrappers. Remove `flush` and `--bk-table-edge` overrides used only for that alignment.
  A table with `surface` keeps its own inset. A card with `padding="none"` keeps the text at its region inset.
- `bk-grid` has no `fit` attribute. Without `cols`, the grid fills the row with the items it has. With `cols`, it
  reserves the empty columns. Remove `fit` from your grids.
- Layout primitives reset browser block margins on their direct native text children. Remove margin resets on headings and paragraphs
  that only corrected browser spacing inside `bk-stack`, `bk-lines`, `bk-cluster`, `bk-bar` or `bk-grid`.

### New

- `bk-folder-browser`:
  - The header is one row. The header is half as high, so more folders show. With `places`, the first step of the trail
    (the root icon or the drive) opens the "Go to" menu: the root, then the places.
  - The trail stays on one row. A path of more than four steps puts the steps between the root and the parent folder in
    a menu (…); below `--bk-breakpoint-sm` the menu contains the parent folder too. A tooltip shows the full path of each step.
  - The root step is an icon on the axis of the folder icons, with a hit area of full size.
  - `creatable` (optional, default off) adds a "New folder" button. It opens a name row above the list and fires
    `create` with `{ name, parent, path, done(error?) }`. The row is busy until the app calls `done()`; `done("message")`
    shows the message as the field error. The element rejects an empty name, `.`, `..` and names with `/` or `\`.
  - `filter` shows only the subfolders whose name contains it and marks the match. With `creatable`, a first row
    "Create folder" creates a folder with the filter as its name.
  - `pickable` adds a check to each row that picks the subfolder. It fires the cancelable `pick` with `{ path }`. For
    the current folder, the app reads `path` in its own button (the footer of a dialog).
  - The first row of the list opens the parent folder ("Up to …"), and Alt+↑ (⌘+↑ on a Mac) opens it too.
    Mod+Enter picks the focused row; Enter still opens it.
  - The new core icon `create-new-folder`.
- `bk-breadcrumbs` `nowrap` keeps the trail on one row. The crumbs before the current one shrink to an ellipsis. The
  current crumb keeps its full text up to `--bk-breadcrumbs-current-max` (60 %) of the row.

- `bk-grid` selects its minimum from its content: only cards use `--bk-grid-card-min` (18rem), only `bk-feature`
  items use `--bk-grid-feature-min` (14rem), only `bk-stat` items use `--bk-grid-stat-min` (12.5rem). A `ratio` row of one picture beside text is a media row: the narrowest
  column is at least `--bk-grid-media-min` (default `--bk-width-panel`) wide, and the text is centred on the picture.
  The examples drop the `min` and `align` attributes that only made these layouts.

- The `breadcrumbs` region of `bk-page-header` is a row: a control before the trail (a toggle of the navigation)
  keeps its width, and the trail fills the rest. Give each element `slot="breadcrumbs"`; no `bk-cluster` is needed.
  The examples put their elements directly into `header-end`, `breadcrumbs` and `actions`. A ghost button at the end
  of the header now aligns with the edge, as the shell intends.

- A `sticky` `bk-page-section` directly after a section or a hero on the same background is the toolbar of that
  content. It moves up to the space between a head and its content (`--bk-page-section-toolbar-space`, default
  `--bk-page-section-gap`), not the space below one band plus the space of the next. A sticky band with a layer
  of its own keeps both spaces.

- The `header` region of `bk-composer` puts its items (attachments, chips) at the cluster gap
  (`--bk-composer-header-gap`, default `--bk-space-cluster`). Before, it used the toolbar gap. Give each attachment
  `slot="header"`; no `bk-cluster` is needed. The examples and stories also drop the clusters in card footers,
  in the `end` slots of `bk-item` and `bk-bar` and in the `meta` slot of `bk-page-header`.

- Optional `--bk-page-space` composes the inner rhythm of heroes, section headings and content, grids and
  container stacks from one length unit. Text groups and form fields retain their semantic spacing.
  Marketing, Launch, Solution and Household replace repeated spacing overrides with this scoped knob.

### Fixes

- `bk-input-color` in a field row of `bk-grid` (fields that share their rows): the swatch keeps its width. Before,
  the swatch had no width and covered the start of the value.

- The Grid/Tokens story separates its demo action into a `bk-bar` after the content grid. An outer
  single-column grid supplies the component rhythm, so the gap to the button matches the grid gaps.

- `bk-grid` observes its resolved minimum probe and direct children. CSS token changes update span limits
  and shared rows without a host resize, and CSS-hidden neighbours no longer keep a lone item sticky.
  Reconnected grids refresh their content and observers.

- `bk-cluster nowrap` updates its shrink distribution when an existing child's `overflow` or `hidden`
  attribute changes. Hidden cut texts do not reserve sibling widths; nested clusters and reconnected
  clusters keep their own current state.

- Footer regions in cards, panels, panes and dialogs give native semantic blocks (`section`, `nav`, lists,
  and other block content) a full row, like `div` and the block layout components. Native text has no browser
  block margins in a footer; the region gap supplies its spacing.

- `bk-bar` refits dynamic text, nested content, changed priorities and resized children even when its own size
  stays fixed. Notifications share one scheduled fit, included in `updateComplete`. External `hidden` writes
  remain owned by the app, and removed children are no longer observed.

- Expanded `bk-panel` headings and descriptions wrap instead of truncating. Header actions wrap below the
  title column on narrow panels; collapse controls remain available with the action group.

- Comparable cards in a default `bk-grid` share header, body and footer tracks per row, so long headings
  do not displace neighbouring content. Single-column cards keep natural heights; media, eyebrow,
  full-bleed, spanned and explicitly arranged cards keep their ordinary layout.

- `bk-stack` uses the component rhythm for groups of cards, surfaces and panels, including mixed groups.
  Hidden children do not change the rhythm; dynamic text changes select the text rhythm again.

- Wrapped lines in `bk-code-diff` keep an end inset (`--bk-code-diff-line-padding-end`, default `--bk-space-3`),
  including in narrow containers and RTL. The Pages history example exposed text almost touching the file edge.
- `make spacing ARGS="--filter=examples- --widths=390,768,1280,1920 --screenshots"` measures all selected stories
  at those widths in both themes and saves the composition review in `.run/spacing/index.html`.

- Long unbroken descriptions in `bk-item` (such as email addresses) wrap instead of painting under trailing controls.
- The spacing check ignores unpainted content of closed, findable tab panels (`hidden="until-found"`).

- `bk-tabs orientation="auto"` adapts to its own width: vertical navigation above `--bk-tabs-vertical-min`
  (default `--bk-width-narrow`), a horizontal row below it. ARIA and arrow keys follow the layout; explicit
  orientations keep their behaviour. Studio Settings uses it so its form keeps the width on a phone.
- Studio project file and access lists use `bk-item-group surface divided` directly, without a card only for a frame.

- A panel without heading, description, header content, actions or collapse controls no longer reserves an empty header.

- `bk-lines` and `bk-grid` in a container footer fill the row, like `bk-stack` and `bk-bar`.
- `Foundations/Consistency` demonstrates a grid of cards, fields, native paragraphs and footer regions without visual
  properties or local token overrides.

## 0.7.14

### Changes that need a line in the app

- A modal `bk-dialog` and a `bk-drawer` start at the base again: the backdrop hides the page, so they have the colour
  of the page base (level 0), also in a layered container. Their content has the levels of content on the page: a card
  in a dialog has the colour of a card on the page. Before, a modal was lighter than a card in the dark theme, and its
  content stepped up 2.5 levels. `--bk-layer-modal-bg` is now `var(--bk-bg)`. This also changes `bk-command-palette`,
  the page panel of `bk-drop-target` and `bk-surface layer="modal"`. A floating dialog and `bk-popover` stay on the
  overlay layer. `--bk-dialog-content-level` defaults to 0.
- The tokens `--bk-surface-modal` and `--bk-dark-surface-modal` are removed. Use `--bk-layer-modal-bg`.

### New

- The Storybook page "Foundations/Layers" shows the layer model: base, sunken, raised, overlay and modal, each with
  its token and level, and the nested cases.

### Fixes

- `bk-dialog`: the body keeps room at its end for the shadows of its content. Before, the footer cut the shadow of a
  card at the end of the body. The distance from the content to the buttons stays the same.

## 0.7.13

### Changes that need a line in the app

- Content in `bk-dialog`, `bk-drawer` and `bk-popover` steps up from the colour of the overlay, as in a
  `bk-surface layered`. A card or a surface in a dialog is one step lighter than the dialog in the dark theme. Remove
  `layered` or `layer="overlay"` that an app set in a dialog only for this. `--bk-dialog-content-level` and
  `--bk-popover-content-level` set the level of the content, for example after a change of `--bk-dialog-bg`.
- Every box in the shadow tree of a component is border-box, also when the CSS of an app makes boxes content-box. With
  such a reset, fields, selects and buttons were 2 px higher than `bk-segmented`, and a card with a set height was
  2 px higher than its host. They now have the height of their size.

### New

- `bk-item-group surface`: a bordered list of rows in one element, with the tokens `--bk-item-group-bg`, `-border`,
  `-radius`, `-shadow`, `-padding-block` and `-padding-inline`. Use `<bk-item-group surface divided>` instead of a
  `bk-surface bordered` around a group.

### Fixes

- `bk-card` with `href`: a decorative icon in `actions` and the empty area of `actions` and `footer` let a click through
  to the link. Before, a click on a pencil icon in `actions` did nothing.
- `bk-nav-item`: a lead visual wider than an icon (an avatar, a logo) is centred on the icon column. It does not move
  when the rail opens or closes.
- `bk-nav-item` has list item semantics in its shadow DOM, also for audits that do not read `ElementInternals`. An
  item outside a `bk-nav` or `bk-nav-group` (the sidebar toggle of `bk-shell-app`) is no list item.
- `bk-shell-app` chooses its responsive frame before the first paint.
- `bk-grid` and `bk-page-section` measure their layout in one batch before the paint. A page has fewer forced layouts.
- In light mode, the base of a level above 1 is white (`min(1, …)`), so content in an overlay has the same light
  colours as content in a layered surface.

## 0.7.12

### New

- `bk-float`: a placement wrapper for normal buttons, toolbars and surfaces. Logical corners and edge centres, viewport safe areas
  and `contained` placement inside a positioned region. The website customizer now uses it.
- `bk-message`: the slot `end` puts content at the end of the header row, after the author and the meta. It shows on
  hover or focus, as `actions` does, and needs no row of its own: the actions of a dense thread.
- `bk-fieldset`: the slot `actions` puts content at the end of the legend row, for example a link button or a count.
  It is not part of the legend, so the name of the group stays the legend.

### Fixes

- `bk-message`: the avatar in `start` is centred on the header row. Before, it was at the top and up to 4.5 px off.
  The header row is now as high as the avatar, so the content of a message with an avatar and a header moves down by a
  few pixels.

## 0.7.11

### New

- `bk-combobox`: `autoselect` highlights the first suggestion while the user types, also with `allow-custom`, so Enter
  and Tab pick it (an address field that completes names). The "Add" row, and Enter on a text that no suggestion
  matches, still add the typed text. Without the attribute nothing changes.
- `bk-prose`: a code block in Markdown (`markdown`, `md`, `mdown`) has a Source/Preview switch when `parse` is set. The
  source shows first. The preview renders the text with `parse`. Copy copies the unchanged source in both views. A
  Markdown block in a preview shows only its source. Parts `markdown` and `preview`, tokens `--bk-prose-preview-*`.

### Fixes

- `bk-prose`: a closing code fence has no info string (CommonMark). Inside a ``` fence, a line "```js" does not close
  it, so a fence of four backticks with inner code blocks stays one block.

## 0.7.10

### Fixes

- `bk-dialog`: the first focus finds the field of a component of the app also when the dialog is in the shadow root
  of a component (a dialog of the app that renders `bk-dialog`). The second search, after the content rendered, asked
  `document.activeElement`, which is that component there, so it did not run.

## 0.7.9

### Changes that need a line in the app

- `bk-avatar`: the initials are no longer text in the shadow root. A test of the app that reads them from
  `textContent` reads `data-initials` of `::part(initials)` instead.
- `bk-dialog` is a bottom sheet below `--bk-sheet-below` (default 40rem), as `bk-popover` is: the full width on the
  bottom edge, round corners at the top only, and it rises from the bottom. The body scrolls, and the footer stays
  visible. This changes the look of every dialog on a phone, also of `confirmDialog()`. Remove an own sheet of the app.
  Set `sheet="never"` on a dialog that must stay centred, or set `--bk-sheet-below` to another width.
- `bk-dialog`: the first focus also finds a field in the open shadow root of a component of the app, and any
  form-associated field with `validity`. A dialog with such a field focuses it now, not the dialog. Remove code that
  moves the focus there after `open`.
- An app that builds its bridge file with Vite sets `build.cssTarget` to browsers that know `light-dark()` (USAGE.md,
  "Light/dark"). With the default target, the minifier replaces `light-dark()`, and a dark scope inside a light page
  gets the light colours.
- `bk-shell-app`: the event `resize` has `detail.region` (`"aside"` or `"nav-panel"`). Check it in a handler that
  stores the sizes of the aside.
- `bk-shell-app`: the content area has the app background (or `--bk-app-content-bg`). Before, it was transparent.
- `bk-pane`: the header and the footer are in the scroll area of the content and stay at its edges (sticky). Content
  that fills the pane keeps them outside. An own filling element needs `flex: 1`; `block-size: 100%` alone is not
  enough.
- `bk-input-color`: the box has no chevron, also without `editable`. The part `chevron` and the token
  `--bk-input-color-chevron-color` are removed. Remove CSS that styles them.
- `bk-brand`: a linked brand has no background under the pointer and when pressed. The pointer cursor and the focus
  ring stay. To get the fill back, set `--bk-brand-hover-bg: var(--bk-hover)` and
  `--bk-brand-active-bg: var(--bk-pressed)`.
- `bk-tree`: the token `--bk-tree-item-dragging-opacity` is removed. A dragged item has a dashed border and muted
  text: `--bk-tree-item-dragging-fg` and `--bk-tree-item-dragging-border` set them.
- `bk-radio-group variant="card"`: horizontal cards that wrap onto more rows are on a grid
  (`--bk-radio-group-card-min-width`). Before, the cards of the last row stretched.
- `bk-input-time` and `bk-input-duration`: each segment is at least as wide as `--bk-target-min`. A time field is a few
  pixels wider.
- `bk-scroll axis="inline"`: the content keeps its natural width. Before, it shrank to the width of the scroll area.
- `bk-combobox`: Tab on an open list with a highlighted option picks that option, then the focus moves on (WAI-ARIA
  APG). Before, Tab left the field and the blur kept only text that equals a label. With `multiple`, Tab adds the
  option and never removes a chosen one.
- `bk-combobox` with `allow-custom`: a typed text that is the value of an option picks that option. The field shows the
  label of the option, and the list shows no "Add" row for it. The value is the same as before.
- Copy elements (`bk-button-copy`, `bk-code copyable`, `bk-chip copy`, `bk-code-stack copyable`, `bk-button-share`):
  when the browser refuses the copy, a dialog shows the text for a copy by hand. `copyfailed` is cancelable now, and
  `bk-code-stack` and `bk-button-share` fire it too. An app that shows its own message in `copyfailed` calls
  `preventDefault()` there, or it removes its message. Only a cancelled `copyfailed` shows the error mark and announces
  "Cannot copy." `detail.text` is the text that the element did not copy.
- `toast()`: a toast with the message, the tone, the heading and the action label of a toast that shows does not stack
  a copy. It replaces that toast, whose timer starts again, and `toast()` returns its handle. Give
  `{ duplicate: true }` where each call must show a new toast.

### New

- `@bk2k/ui/clipboard.js`: `copyByHand(text, options)` shows the text in a dialog for a copy by hand: a read-only field
  with the focus and the selected text, the copy shortcut of the platform (Ctrl+C, ⌘C; touch and hold on a touch
  screen) and a Done button. `copyTextOrByHand(text, options)` tries the clipboard first. `copyByHandContent()` is the
  content inline. The texts are translatable (`copyByHandHeading`, `copyByHandLabel`, `copyByHandKeys`,
  `copyByHandTouch`, `copyByHandDone`). `CopyFailedDetail` is exported from it.
- `bk-toast-group`: the group announces a repeated toast again, at most once in each second, so a repeated error is
  news again and a quick series makes no flood of announcements.
- `modal.js` (new): `isModalOpen()` and `onModalChange(listener)` tell an app whether a modal is open: `bk-dialog`,
  `bk-drawer`, the drawers of `bk-shell-app`, `confirmDialog()` and the other modals of the library. For example, an
  app waits with a reload until the user closes the dialog.
- `bk-dialog`: the attribute `sheet` (`auto`, `never`, `always`) and the tokens `--bk-dialog-sheet-radius` and
  `--bk-dialog-sheet-max-height`.
- `bk-shell-app`: the slot `nav-panel` is a second navigation level between the sidebar and the content, for example
  a tree. `nav-panel-collapsed` and `data-nav-panel-toggle` hide it; it is independent of the rail. On a narrow screen
  it is a drawer. The user resizes it by drag, arrow keys or the edge menu (`nav-panel-width`,
  `--bk-app-nav-panel-min`/`-max`). `persist-key` keeps its state and width.
- The knob `--bk-app-frame-scheme: dark` gives the header and the sidebar of `bk-shell-app` their own colour scheme:
  a dark frame around a light content, in both themes.
- `bk-overflow`: the slot `menu` contains `bk-menu-item`s that are always in the "More" menu. A choice fires `select`
  on the overflow. So the actions and the menu of a page header are one row: on a phone the buttons move into the
  menu. `variant="outline"` gives the "More" button the look of the buttons beside it. The overflow measures again when
  a visible item changes its width.
- `looks.js`: two smaller presets that an app combines freely. `shapes` (square, sharp, default, round, pill) set the
  corners, the lines and the shadows; `densities` (dense, default, airy) set the spacing, the height of the controls
  and the space between the bands. `applyShape()` and `applyDensity()` apply them, after a look.
- `typefaces.js` (new): two fonts, chosen freely. `applyFonts({ heading, text })` sets a font for the headings (with
  the display text and the labels) and a font for the text. `fonts` lists them: Inter, IBM Plex Sans, Source Serif for
  both roles; Barlow Condensed, Bagel Fat One, JetBrains Mono and IBM Plex Mono for the headings. Each role sets a
  complete set of fonts, weights, case and tracking, so it replaces what an app or a look set. The app loads the fonts.
- The knob `--bk-canvas-vivid` (`0` to `1`) keeps the full colour of `--bk-canvas` on a dark page and its surfaces. With
  it, a page can have the brand colour (a brand-colour page, BUILDING.md "Look of an app").
- Tokens for the type of the frame: `--bk-brand-font` and `--bk-brand-transform` (`bk-brand`),
  `--bk-nav-item-font`, `--bk-nav-item-transform` and `--bk-nav-item-tracking` (`bk-nav-item`), `--bk-button-font`
  (`bk-button`). The heading of `bk-page-section` follows `--bk-style-heading`, `--bk-transform-heading` and
  `--bk-features-heading`, as the other headings do.
- Storybook: the toolbar has Shape, Density, Headings and Text beside Look and Palette. `Examples/Records` is a record
  label (Lemonwave) on a page in its own orange, with a shop, artists, a journal and a club. The examples have short
  invented names (Paylark, Driftdeck, Hearthfile, Tallyway, Lemonwave) and new logos.
- Storybook: `Examples/Pages` has a page layout screen with a page tree in the navigation panel, a dark frame, tools of
  the header in the drawer on a phone, and pages that all scroll in a `bk-pane` with a sticky page header.
- `bk-drop-target`: one state for each accepted type of the drag, for example `:state(receiving-application-x-card)`
  or `:state(receiving-files)` (`receivingState()` makes the name). `receivingTypes` lists the types. So one target
  shows an item and a group over it in two ways.
- `bk-drop-target scope="page"` receives an accepted drag anywhere on the page. While the drag is over the page, its
  content shows in an overlay (parts `overlay` and `panel`, tokens `--bk-drop-target-overlay-*` and
  `--bk-drop-target-panel-*`), and a drop anywhere fires `drop` on the target. Use it to drop files on a page.
- `bk-button`: a `bk-avatar-group` alone in the slot makes the faces one control (a link with `href`, or a button
  with `aria-expanded` or `pressed`). The avatars fill the height of the button, the button is round, and `label` is
  its name and tooltip.
- `bk-avatar-group`: in a button or a link (`bk-button`, `<a href>`, `<button>`) the "+N" is a plain count and opens
  no list of its own. A `--bk-avatar-size` on the group also sizes the "+N".
- `bk-chip`: the token `--bk-chip-font-family` sets the font of a chip, for example `var(--bk-font-mono)` for a
  revision number or a hash.
- `bk-calendar-month` (new): a month of events. An event over several days is a bar across the days. A full day
  shows "+N more" with a popup of the day. On a narrow container, the month shows dots and a list of the chosen day.
- `bk-calendar-week`: a day column is at least 3 × `--bk-space-8` wide (before 4 ×). A week fits in 736 px and scrolls
  sideways only below it.
- `bk-calendar-month` and `bk-calendar-week`: `movable` lets the user move events by drag, by a long press on touch
  and by keyboard (Ctrl+X, the arrow keys, Enter). The calendar fires a cancelable `move`
  (`{ event, start, end, oldStart, oldEnd }`), and the app sets the new times (`uncontrolled` lets the calendar set
  them). In the week, the lower edge of an event changes its end. `fixed` on a `bk-calendar-event` keeps it in place.
- `bk-calendar`: `selection="week"` and `selection="month"` select a whole week (with its week number) or a month.
  `bk-input-week` and `bk-input-month` (new) are the fields for them.
- `bk-input-duration` (new): a duration in hours and minutes. The value is ISO 8601 (`PT1H30M`).
- `bk-table`: detail rows that span all columns (`renderDetail`, `expandedKeys`, `expandAll()`, `collapseAll()`), also
  with virtual rows. Row groups (one `tbody` for each group) with subtotal rows. The user can collapse a group. In card
  mode a group shows its heading.
- `bk-tree`: `reorderable` lets the user move items by drag and drop and by keyboard (Ctrl+X, then Ctrl+V). The tree
  fires `move` (cancelable). `renamable` lets the user rename an item in place with F2 (`rename()`, event `rename`).
- `bk-chart-donut` (new): a ring, a thin progress ring or a pie. `bk-chart-funnel` (new): stages with the conversion
  of each step. `bk-chart-bar`: a series with `type: "line"` and `axis: "end"` is a line on a second axis.
- `bk-shell-app busy` shows a loading bar at the top of the content during a navigation.
- Icons for calls: `mic`, `mic-off`, `videocam`, `videocam-off`, `call-end`, `screen-share`, `front-hand`.
- Patterns with a recipe in BUILDING.md each: Board, Sign In, Error Pages, Invoice, Inbox, Files, Call, Permissions
  (a matrix of roles, an audit log, a system status) and Scheduling (time slots, opening hours, a 0 to 10 scale with
  `bk-segmented`).
- `bk-combobox`: before free text of `allow-custom` becomes a value, the combobox fires a cancelable `add`
  (`detail.value`). Cancel it to refuse the text, for example an address that is not valid. The text stays in the
  field, also on blur, and the app can set `error`.
- `bk-combobox` and `bk-input-tags`: `separators` sets the characters that end a value when the user types them and
  that split a pasted list, for example `separators=", ;"` for addresses. A space stands for any white space. Without
  the attribute nothing changes: a typed comma ends a value, and a paste splits at commas, semicolons, line breaks and
  tabs.
- `bk-composer`: `autofocus` focuses the field when the composer renders and when it connects again (a reply box that
  opens). `cancelable` adds a Cancel button (`cancel-label`, i18n `cancel`, part `cancel-button`), and Esc fires
  `cancel` when no suggestions show. `cancel` does not bubble, as on `<dialog>`, so a surrounding `bk-dialog` or form
  guard does not get it; Esc keeps a surrounding dialog open. `setRangeText()` inserts text as on a `<textarea>`, for
  example a quote at the end; tokens after the range move with their text.

### Fixes

- `bk-avatar`: the initials are generated content (part `initials`), not text. The name of the avatar says the
  person. Before, a `decorative` avatar gave its initials to assistive technology as text, and a button with a `label`
  around avatars failed the check that the visible text is part of the name.
- `bk-drop-target`: `accept` compares the types without case. A browser gives the types of `setData()` in lower
  case, so `accept="application/x-Card"` did not match before. The outline also goes away when the drag ends
  somewhere else, on Escape, and when no `dragover` comes for a second (a drag that left through a frame).
- `bk-brand`: a display font with tall glyphs keeps the tops and the bottoms of its letters. The name clips only on
  the inline axis, for its ellipsis.
- `bk-shell-app`: a `bk-toast-group`, `bk-dialog`, `bk-drawer`, `bk-command-palette` or `bk-lightbox` in the main slot
  does not stop a page of sections. Before, the content got the inset of an app view and did not align with the
  header and the footer.
- `bk-tabs`: in a parent that takes the size of its content (the `actions` of a `bk-card`), tabs in the More menu
  came back no more when the room was there again. The row now asks for the room of all its tabs.
- Server rendering: `bk-input-color` with a `value` and `bk-card` threw on the server (`CSS.supports` and a read of
  the light DOM). Both render now.
- `bk-button`, `bk-chip`, `bk-icon-tile`: a solid accent fill with a gradient (`--bk-gradient` above 0) starts at the
  outer edge of the transparent border. Before, the gradient repeated into the border, and a line of the end colour
  showed at the start edge.
- The standalone build loads faster. Each file imports all chunks that it needs, also the indirect ones, at its
  top. A browser loads them at once and not one level after the other (up to 9 levels for an element). On a page
  with `auto.js` and a latency of 400 ms, the elements are ready about 25 % sooner.
- `bk-page-header`: the actions are never wider than the header. Before, a wide row of actions made the header wider
  than its container.
- `bk-input-inline`: in a container that is as wide as its content (a heading in a flex row), the text is not cut
  off. The pencil keeps its room after the text.
- `bk-overflow`: the entries of the menu are not in a hidden slot. The menu has the role `menu`, and it updates when
  the text of an entry changes.
- `bk-chip copy`: the name of the copy button contains the visible text of the chip.
- `bk-pane`: the background of the header covers the gap below it. Scrolled content does not show directly at the
  text of the header.

- Storybook: the published build keeps `light-dark()` in the bridge files of the examples. The hero of
  `Examples/Harbour` on its photo has light text again. The dev server does not watch `.run/` and `dist/`.

## 0.7.8

### New

- `bk-nav-item`: `total` is how many things an item contains, for example the entries of a collection. It is a quiet
  number at the end, in tabular figures and the format of the locale. The rail does not show it and shows no dot for
  it. `count` stays something new that waits for the user: a badge, and a dot in the rail.
- `bk-shell-app`: with `header-placement="sidebar"` on a narrow screen, the search icon and the search shortcut open
  the navigation drawer. The drawer shows the header content at its top, and the focus moves into the field. So the
  user sees the filtered navigation while typing.
- Storybook: the example `Examples/Library` shows `header-placement="sidebar"`: the brand, the search and the
  notifications at the top of the sidebar, a navigation that the search filters, the rail, and the drawer search on a
  phone. BUILDING.md has its recipe, "Header in the sidebar".

### Fixes

- `bk-dialog` and `bk-drawer`: a dialog that opens again directly after a close stays open. Before, the late native
  `close` event closed it again, and the first keys went nowhere.
- Storybook: the stories of `bk-footnote`, `bk-footnotes` and `bk-footnotes-item` are in one entry, "Display/Footnotes".

## 0.7.7

### Changes that need a line in the app

- `slotHasContent()` (`@bk2k/ui/kit.js`) does not count an element with `hidden` as content. A control of the app
  that uses it hides an empty region also when its only element is hidden.
- `bk-model-viewer` reads 3MF files with its own parser. The `"3mf"` importer of `setThreeImporters()` is optional
  and unused. `@bk2k/ui/model-viewer-three.js` no longer loads the 3MF loader of three.

### New

- `bk-shell-app`: `header-placement="sidebar"` shows the `header` and `header-end` content at the top of the
  sidebar on a wide screen, without a top bar. On a narrow screen the shell shows the top bar as before. In the rail
  the search is an icon: a click or Mod+K expands the sidebar and focuses the field.

### Fixes

- `SlotController` does not count an element with `hidden` as content, and observes the attribute. An empty region
  takes no space: for example, the footer of `bk-pane` when its only element is hidden.
- `bk-model-viewer`:
  - A 3MF file no longer blocks the page while it loads. The viewer reads it in slices of at most 25 ms, about ten
    times faster.
  - The viewer draws at most two device pixels per CSS pixel.
  - After a drag, the view comes to rest after a few frames, not after more than a hundred.
  - A viewer that is outside the screen for one second frees its WebGL context. It keeps the model and the view.

- `isEditableEvent()` and the shortcuts of `onShortcut` also skip the navigation keys (the arrow keys, Home, End,
  PageUp, PageDown, Space, Enter) on a focusable separator (the divider of `bk-split`), a tab, a radio, a menu item, a
  tree item and a grid cell. Other keys, for example `/`, still run a shortcut there. A slider and a range now count
  for the navigation keys only.

### Smaller things

- The docs of `bk-grid`: `cols` is a maximum. In a narrow panel, set a smaller `min` (`cols="2" min="0px"`) to keep two
  columns.

## 0.7.6

### Changes that need a line in the app

- The `change` event of the elements does not cross a shadow root, as the native `change` of an `<input>`. A listener
  outside a shadow root of the app no longer gets the `change` of a field inside it. A control of the app that renders
  fields fires its own `change`. A listener on `document` for the `change` of a field inside a shadow root of the app
  moves into that shadow root. `input` and the other events still cross shadow roots.

### New

- `bk-input-text`: `shortcut` binds its keys. A press moves the focus into the field (not while the user types in
  another field).
- `bk-input-number`: `steppers="none"` hides the − and + buttons, for a dense panel. The keys and `scrub` stay.
- `@bk2k/ui/shortcuts.js`: `isEditableEvent(e)` tells a `keydown` listener of the app that the focus is in an element
  that uses the keys itself, also inside a shadow root. The shortcuts of `onShortcut` now also skip ranges and the
  roles listbox, option, slider, spinbutton, combobox, searchbox and textbox.
- The icons `skip-previous` and `skip-next` are in the core set.
- `@bk2k/ui/kit.js`: `resolveColor(el, token)` gives the resolved colour of a token for a canvas.
  `observeColors(el, callback)` calls back when the theme, the colour scheme or a scope changes.
- `bk-bar`: the slot `start` keeps its width, and the default content fills the space between `start` and `end`
  (a previous button, a field, a next button).
- The token `--bk-alpha-pattern` is the checkerboard behind a transparent colour or image.
- USAGE.md: units and decimals through `formatOptions` (`bk-input-slider`, `bk-input-number`), `three` as an optional
  peer, and `vite-plugin-singlefile` as a bundle without code splitting (`bk-static`).

### Fixes

- `bk-table` in card mode: the "Sort by" select shows no options as text while it loads. A caption on a
  `bk-table surface` has the inline padding of the cells.
- `bk-nav-toc` lists the headings of a `bk-prose` that the page defines after it (the loader of the standalone build).
- BUILDING.md shows a table as `bk-table surface`, not as a `bk-card padding="none"` around a table.
- A field with `label-position="start"` in a narrow cell keeps at least half of the width for its control. The label
  wraps first. Before, the label column took the width and left a few pixels for the control.
- `bk-tabs` without panels (a tab bar for views that the app shows itself) is as tall as its tabs. Before, it filled
  the height of a flex column.
- The docs of `bk-shell-app`: `sidebar-header` is one brand row. A search goes into `sidebar`, before the `bk-nav`.

## 0.7.5

### Changes that need a line in the app

- An app control that renders a text of the library with `LocalizeController` (`@bk2k/ui/kit.js`) gets the text only
  when an element that uses it is loaded. Add `import "@bk2k/ui/i18n/en.js"` if a text shows its key. The elements of
  the library need no change.

### New

- `@bk2k/ui/autoload.js` loads each element when the page first shows it, also in a shadow root of the app. With a
  bundler that splits code, the first load is about 9 KB after gzip (the loader and the tokens), and each element is a
  chunk of its own. The app then needs no import for each element (USAGE.md, "Load each element when the page shows
  it").
- Each element loads only the texts that it uses, not the whole catalog. English comes with its code. Each other
  language loads late, for each element of the page, when the first text in that language renders. A page in German
  then needs no `import "@bk2k/ui/i18n/de.js"` (without it, the first paint is English for a moment). The import still
  works and shows German from the first paint. `settled()` of `@bk2k/ui/testing.js` waits for the texts.
- The condition `bk-lang-de` makes each element bring its German texts with its code. With `bk-static,bk-lang-de`, the
  login page is 59.1 KB instead of 67.0 KB after gzip.

### Fixes

- `bk-drawer`, `bk-image-compare` and `bk-table` (the names of the select-all box and the expand buttons) follow a
  change of the language. Before, they kept the texts of the first language.
- `bk-chart-sparkline` with a fluid width gets narrower again when its container gets narrower. Before, the drawn width
  set its min-content width, so in a `bk-stat-group` (or any box with `min-width: min-content`) the cells grew and
  never shrank.

## 0.7.4

### New

- `bk-prose`: tokens for the headings. `--bk-prose-h1-size`, `--bk-prose-h2-size` and `--bk-prose-h3-size` set the sizes.
  `--bk-prose-heading-space-before` and `--bk-prose-heading-space-after` set the space around a heading.
  `--bk-prose-h2-space-before` sets a larger step before an `h2`, the start of a section of a document. The defaults
  are the values from before.
- `bk-page-header`: the tokens with the suffix `-page` set only the start of a page (level 1):
  `--bk-page-header-heading-size-page`, `--bk-page-header-heading-weight-page`, `--bk-page-header-description-size-page`,
  `--bk-page-header-title-gap-page` and `--bk-page-header-padding-page`. A header of level 2 over a part of the page keeps
  its own sizes. The plain tokens still apply to every level.
- Headings break a long word (12 letters or more, for example a German compound) with a hyphen in the language of the
  page. Before, it broke anywhere without a hyphen. This applies to the headings of `bk-page-header`, `bk-page-section`,
  `bk-page-hero`, `bk-card`, `bk-dialog`, `bk-panel` and the other headings of the library, and to display text. The knobs
  `--bk-hyphens-heading` and `--bk-hyphens-display` (`manual`) turn it off.
- BUILDING.md, "Texts on the screen": a soft hyphen (`&shy;`) at the joint of a German compound sets the only place where a
  heading breaks the word. A test checks it.
- BUILDING.md, recipe "Page start", and the story Patterns/Page Start, With sections: the sections inside a page are
  `bk-page-section` elements on the same background, the parts of a form are cards, and a legal text is one prose column.
- BUILDING.md, recipe "Page start": `--bk-page-header-padding-page: 0 0 var(--bk-space-2)` makes the step after the start
  of a page larger than the rhythm of the content.

## 0.7.3

### New

- `bk-page-hero`: the slot `background` puts a photo (an `<img>`) behind the band. The photo covers the band, and
  `--bk-page-hero-scrim` darkens it (default `--bk-scrim` of the dark theme). `--bk-page-hero-position` sets its
  `object-position`. The hero is then a dark scope in both themes. Give it a height with `--bk-page-hero-min-height`.
- `bk-page-section`: `--bk-page-section-backdrop` puts background layers over the band: a pattern, a gradient or an
  image. The colours `--bk-backdrop-line`, `--bk-backdrop-tint` and `--bk-backdrop-veil` follow the theme and the scope
  of the band. USAGE.md ("Backdrops") and the story Page/Section, Backdrops show recipes: dots, a grid, crosses, a fade,
  an angled tint, a glow and a veil over an image. A section with a backdrop does not join the section before it.
- `bk-image-viewer immersive` (and `bk-lightbox`): the bar, the caption, the filmstrip and the pan buttons float over the
  image, so the image uses the whole area. The pan buttons are a compact cross. `--bk-image-viewer-pan-size` sets the
  size of a pan button, `--bk-image-viewer-filmstrip-gap` the gap of the filmstrip.
- `Examples/Harbour`: a site with photos (a hotel by the sea). BUILDING.md has a rule for a page that opens on a photo.
- `bk-combobox type="search"` (without `multiple`) has no check column in its rows: a search goes to an option and shows
  no selection, so the `meta` text ends at the edge of the row. The suggestions of `bk-composer` have no check column too.
- `bk-combobox`, `bk-select`, `bk-listbox`: the part `check` is the check mark at the end of an option.
- `bk-page-header`: `--bk-page-header-eyebrow-color`, `--bk-page-header-eyebrow-size`, `--bk-page-header-description-size`,
  `--bk-page-header-description-color` and `--bk-page-header-title-gap` (the space between eyebrow, heading and
  description). The pattern `Patterns/Page Start` and the recipe "Page start" in BUILDING.md show the start of a page in
  the flow of an app, also a larger start from tokens only.

### Fixes

- `bk-shell-app`: frameless buttons at the edges of the header line up with the content of the page. On a narrow
  screen the icon of the menu button starts at the edge of the content, not its box. A `ghost` button at the end of
  `header-end` (also the trigger of a `bk-menu` or `bk-popover` there) ends with its text or icon at the edge. The
  Cancel button of the open search does the same.
- `bk-stat-group divided` hides the outer lines also when the app makes the group taller or centres its content
  (`align-content`, a grid). Before, the top line of the first row showed.
- `bk-tabs` in a panel of other tabs keeps its own look. Before, it inherited the layout of a vertical or `pills` outer
  list: for example, the line under the selected tab had no height. The docs say that `select` and `change` of the
  inner tabs bubble through the outer tabs.
- The warning for an element that no code defines skips a part that a component of the library loads late by itself.
  Before, a wide page with `bk-shell-app` warned about `bk-drawer`, which the shell loads only on a narrow screen.
- `bk-combobox`: the status dot of an option (`status`, `data-status`) is a small dot again. Before, the style of the
  loading and empty rows also matched the dot and made it a tall pill.
- Dark themes: a quiet base colour (a dark blue, a dark green, a warm grey) keeps its hue. Before, Chromium dropped the
  hue of a colour with a chroma below about 0.02 and painted it pink: the surfaces looked dirty.
- A sunken band of a page (`bk-page-section`, `bk-page-footer` with `layer="sunken"`) is darker than the page in the
  dark theme, so the cards on it stay the lighter layer. Before, it was lighter than the cards. The new token is
  `--bk-layer-sunken-band-bg`.
- `bk-image-viewer`: the thumbnails of the filmstrip have the same spacing on each side and concentric corners.

## 0.7.2

### New

- `bk-image-compare immersive` (with `zoomable`): the zoom keys work from anywhere in the surrounding dialog, the plain
  wheel zooms, and a click steps the zoom (2×, 4×, then the whole picture), as in `bk-image-viewer immersive`.
- `bk-image-viewer` and `bk-lightbox`: `position` and `total` fill the counter for a list of the page (`pageable`).
- `bk-input-file` fires the cancelable event `add` before it adds files. `detail.files` are the files of this action, and
  `detail.source` says where they come from: `drop`, `paste`, `browse` or `api`. `addFiles(files, source?)` takes a source.
  `input` and `change` stay as before.
- `bk-button`: `--bk-button-solid-lift-hover`, `--bk-button-solid-shadow-hover`, `--bk-button-outline-lift-hover` and
  `--bk-button-outline-shadow-hover` set the hover of one variant. They fall back to `--bk-button-lift-hover` and
  `--bk-button-shadow-hover`.
- `bk-chip`: `--bk-chip-transform-{sm|md|lg}` and `--bk-chip-tracking-{sm|md|lg}` set the case of one size. They fall back to
  `--bk-chip-transform` and `--bk-chip-tracking`.

### Fixes

- `bk-image-compare shaped` keeps the last shape while the next pair loads. Before, the box showed 4 / 3 until the load.
- `bk-image-viewer` and `bk-image-compare` leave a zoom key that changes nothing (`0` or `−` at the whole picture) to the
  page: no `preventDefault`.

## 0.7.1

### Changes that need a line in the app

- New kit exports `nameHue(name)` and `nameColors(name)` (`@bk2k/ui/kit.js`): the hue and the colours `{ bg, fg }` that
  `bk-avatar` and `bk-logo` give a name. An app paints a cover of the same person with them.

- `bk-card` with `href` moves up by 2 px and shows a gradient ring (from `--bk-accent-solid` to `--bk-info-solid`) on hover by
  default. Set `--bk-card-lift-hover: 0` and `--bk-card-ring-hover: none` to keep the 0.7.0 hover. A `selected` card does
  neither. With reduced motion the card stays in place, and forced colours show no ring.

- `bk-tabs` loads its "More" menu late, when the tabs do not fit in the row. A bundle with the condition `bk-static`
  imports `@bk2k/ui/bk-menu.js` and `@bk2k/ui/bk-menu-item.js` for it.

### New

- `bk-input-tags`: a field for a list of tags. Enter or a comma adds the typed text, Backspace in the empty field removes the
  last tag, and a pasted list adds one tag for each part. The value is a list (`values`, one form entry for each value).
  The field shows its own removable chips. For a diff, put `bk-chip` elements in its slot: the field fires the cancelable
  events `add` and `remove` (detail `{ value, chip }`), and the app marks the chips (`tone="success"`, `removed`).
- `bk-input-file`: the slot `preview` shows content of the app in the zone, for example a picture, a viewer or a crop tool. The
  element then shows no file list and no tiles. Drop, browse, `actions` and `paste="page"` stay. The app reads `files`
  in `change`. `--bk-input-file-preview-gap` sets the space between the preview and the row of buttons.
- `bk-chart-line`: `gaps="connect"`, or `gaps` in a series, draws a straight line from one real value to the next over missing
  values. The tooltip says "no value" at a missing value. `--bk-chart-line-gap-dash` gives the bridge a dash pattern.
- The library writes a console warning when an element of the library is in the page and no code defines it:
  `<bk-x> is in the page, but no code defines it. Add: import "@bk2k/ui/bk-x.js";`. It checks once when the browser is
  idle, and again after a later import.
- `bk-button`: `--bk-button-lift-hover` (default 0) moves the button up on hover. `--bk-button-shadow` and
  `--bk-button-shadow-hover` set its shadow (default: the shadow of the variant).
- `bk-button` has the custom state `:state(expanded)` while its popup is open, and the parts `icon-start` and `icon-end`. Turn a
  chevron with `bk-button:state(expanded)::part(icon-end) { rotate: 180deg; }`.
- Uppercase labels: `--bk-table-head-transform` and `--bk-table-head-tracking`, `--bk-stat-label-transform` and
  `--bk-stat-label-tracking`, `--bk-chip-transform` and `--bk-chip-tracking`. The defaults keep the current look.
- `bk-input-text` passes the `spellcheck` attribute of the host to its field. With `mono` spellcheck is off by default.
- `bk-image-viewer shaped` and `bk-image-compare shaped`: the box takes the shape of the picture. Under the height cap
  (`--bk-image-viewer-max-height`, the new `--bk-image-compare-max-height`) the width follows the ratio of the image. The
  box is never wider than its container or than the natural width.
- `bk-image-viewer` pages from outside: `pageable` shows the previous and next buttons also for one item, `first` and
  `last` turn them off at the ends of the list of the app, and the cancelable event `page` (detail `{ direction }`)
  says what the user asked for. `bk-lightbox` passes them through.
- `bk-image-compare`: `--bk-image-compare-label-transform` and `--bk-image-compare-label-tracking` set the case of the names of
  the sides. The names stay centred in their tags.
- `bk-image-compare` fires `load` for each picture (detail `{ side, naturalWidth, naturalHeight }`), and each name of a side
  has the part `label` in every variant.
- `--bk-card-ring` and `--bk-page-cta-ring`: an image, for example a gradient, as the ring of a card or of a call to action at
  rest, over the border, in its radius. The default is none.

### Fixes

- `bk-input-tags` and `bk-combobox multiple`: the chips have the same gap above, below and at the start of the box, the
  height of a button in a field and a concentric corner. One row of chips keeps the height of the field.
- `bk-image-compare variant="toggle"` loads `bk-segmented-item` itself.
- `bk-chip` with `--bk-chip-tracking` keeps its text centred: the chip takes the space after the last letter back.
- `bk-checkbox` and `bk-switch`: the native input is the pointer target. A test click on the element with the role
  (`getByRole("checkbox").click()`) no longer waits for a timeout.
- `bk-image-viewer` keeps the last image visible while the next one loads. Paging through large images no longer flashes a
  placeholder. The spinner shows over the old image after `--bk-loading-delay`.
- `bk-input-color editable` shows no chevron. The swatch is the only button that opens the panel.
- The shared live region reads every message of one short window, each as its own line. Before, two `live` alerts that
  connected in the same update dropped the first message.
- The ghost of a `bk-split-grid` pane stays inside the viewport during a drag. Before, a drag to the edge of the window cut it.

## 0.7.0

### Changes that need a line in the app

- `bk-shell-app` with a direct `bk-columns`: while the shell is narrow, the columns flow, and the shell is a page (the document scrolls, the header stays sticky). On a wide shell it stays a workspace. Remove app code that switched the columns by width.
- `bk-nav-item` and `bk-menu-item` links with `target="_blank"` show the `external` icon. Remove an `icon="external"` that you set for this.
- **`bk-tabs-item` does not reflect `selected`.** Replace the selector `bk-tabs-item[selected]` in app CSS with
  `bk-tabs-item:state(selected)`. The items and panels also do not get `role`, `aria-*`, generated `id`s,
  `data-bk-overflow` or `data-dots` any more: the role and the state are on an inner element of the item, so the
  server HTML of an app stays the same after the elements connect. A test that reads `role="tab"` on the item host
  reads the inner element or uses `getByRole("tab")`.
- **A backdrop click closes a dialog only when the press also starts on the backdrop.** This applies to `bk-dialog`,
  `bk-drawer`, `bk-lightbox` and `bk-command-palette`. A drag from the content to the backdrop no longer closes the
  dialog. An app test that closes a dialog with a dispatched `click` on the backdrop sends a `pointerdown` there first.

- **Elements write no attributes when they connect.** An app that renders on the server (for example React 19)
  gets no hydration mismatches from them. Roles and states are on ElementInternals, custom states or an inner element.
  BUILDING.md ("Server rendering and hydration") lists the few attributes that elements still write. Replace these
  selectors in app CSS:
  - `bk-segmented-item[checked]` → `bk-segmented-item:state(checked)`.
  - `[data-fills]` on `bk-pane`/`bk-panel` → `:state(fills)`; `bk-menu[data-described]` → `:state(described)`;
    `bk-carousel-controls[data-linked]` → `:state(linked)`; `bk-error-summary[data-keyboard]` → `:state(key-focus)`;
    `bk-message-feedback[data-reveal="false"]` → `:state(rated)`.
  - `[aria-busy]` on `bk-card`, `bk-panel`, `bk-pane`, `bk-table` → `[busy]`.
  - `bk-page-section band`, `bk-surface layered` and `bk-shell-sites` have no `data-bk-scope` attribute. Set the own
    tokens of the app on `:root, [data-bk-scope], :is(:state(bk-scope))`.
  - The avatars of `bk-avatar-group` get no `hidden` or `z-index`: use `:state(group-hidden)`.
- **`bk-button pressed="false"` is an unpressed toggle**, as with `aria-pressed`. Before, any value made it pressed.
  The pressed look follows `tone`.
- **Enter in a form clicks the default `bk-button type="submit"`**, as with a native default button: the first submit
  button of the form. A disabled one blocks Enter. Before, Enter in a native input did not submit a form with two or
  more fields.
- **`bk-input-inline` saves when the user leaves it.** Tab out of the element and a click outside fire `save`, as in a
  cell of a spreadsheet. Before, a click outside cancelled, and Tab kept the field open. Only Esc and the cancel button
  cancel. An app that relied on the cancel at a click outside listens for `save` there too.
- **`bk-image-crop variant="free"` (and `bk-image-editor`) move the frame only on a drag.** A plain click on the image
  no longer moves the centre of the frame to that point, so a stray click keeps the crop.
- **`bk-image-viewer` and `bk-lightbox` stop at the first and the last image.** Add `loop` to keep the wrap-around
  (`openLightbox(items, { loop })`).
- **An inline `bk-image-viewer` zooms with the plain wheel only after a zoom.** While the image fits, the wheel scrolls
  the page; Ctrl or ⌘ with the wheel and a pinch still zoom. Add `immersive` for a viewer that is the whole screen. In
  `bk-lightbox` (immersive) a mouse click steps the zoom (2×, 4×, fit); before, a double click switched to 2.5×.
- **The JSX types have no `prefix` prop.** `prefix` is a read-only member of every element, and React 19 throws an
  error when it sets it. Replace `prefix="€"` in JSX with `prefixText="€"`. HTML and Lit templates keep the attribute.
- **A `disabled` `bk-drop-target` refuses an accepted drag.** The browser does not open a dropped file in the tab. An
  app `onDragOver` handler that prevented the navigation is no longer necessary.
### New

- `bk-nav-item` `hint`: a tooltip on hover and keyboard focus, and the accessible description of the link (part `hint`). Put information that touch users need into `description`.
- `bk-nav-item` and `bk-menu-item` with `target="_blank"`: the part `new-tab`, the tokens `--bk-nav-item-new-tab-size` and `--bk-menu-item-new-tab-size`, and "(opens in a new tab)" for a screen reader.
- Condition `bk-static` for bundles without code splitting (esbuild `--conditions=bk-static`, Vite
  `resolve.conditions`): no icon loaders, no late loads, no built-in English, no brand icons. The app imports the icons,
  the elements of the features and the languages that it uses (`@bk2k/ui/i18n/en.js`, `@bk2k/ui/icons/brands.js`).
  A missing part logs a warning with the import line. USAGE.md describes it.
- `bk-button` in a `<fieldset disabled>` is disabled, as a native button.
- `bk-stat value-text` and `delta-text`, `bk-delta value-text`: a value that the app formatted shows as it is. The
  number still gives the direction and the tone.
- `bk-chip removed`: a struck-through chip with the hidden text "Removed". With `removable`, its button restores the
  chip and fires `restore`.
- `confirmDialog({ action })`: the dialog stays open while the async action runs. The confirm button shows `loading`,
  and Cancel, Escape and the backdrop do nothing. If the action fails, the dialog shows the error and the user can try
  again or cancel.
- `@bk2k/ui/reset.css`: an app with a global CSS reset (for example the preflight of Tailwind) imports it after the
  reset. The reset removes the margin, padding and border that elements set on their host, and this file gives them back.
- `bk-tabs overflow="scroll"`: the row of tabs scrolls sideways instead of moving tabs into the "More" menu. The
  selected tab scrolls into view.
- `bk-chip variant="text"`: a status label with only the colour of its tone (no fill, no border, no padding).
  `bk-chip` has an `end` slot for content after the text and the `count`.
- `tooltip-fields` on `bk-chart-bar`, `bk-chart-line` and `bk-chart-area`: more fields of a row in the tooltip, in the
  data table and in the names of the marks, without a series for them.
- `bk-split-grid`: a `data-split-grid-handle` in a pane (for example its header) moves the pane with a pointer. A drop
  on another pane fires the cancelable `reorder` (`{ pane, from, to, order }`), and the app renders the new order. A
  drag outside the grid fires `dragoutside` and `dropoutside`. Escape cancels. A focusable handle moves the pane with
  Space and the arrow keys.
- `bk-menu-item removable`: a remove button at the end of the row, for example for each entry of a history. A click on
  it or Delete fires `remove` with `{ value, item }` and does not choose the item. The app removes the item, and the
  list first moves the focus to the next item.
- `bk-card` with `href`: `--bk-card-lift-hover` moves the card up on hover (default 0, no move with reduced motion). `--bk-card-ring-hover` shows an image, for example a gradient, as a ring in the radius of the card on hover.
- `bk-link target="_blank"` shows the `external` icon after its text, and a screen reader hears "(opens in a new tab)".
  `bk-link::part(new-tab)` hides the icon. A `bk-button` link with `target="_blank"` has the same text as its
  description; give it `icon-end="external"` to show it.
- `bk-menu` has a `header` slot above the items, for example for the name and the email address of the signed-in user.
  It stays in view while the items scroll, and the keyboard skips it.
- Icon `save-as` in the core set.
- `bk-image-compare` has `before` and `after` slots: the slider compares any content, for example two cards of figures
  ("then" and "today"). Both sides share one box at the size of the larger side, and each side is a group with its label.
- `bk-footnote`, `bk-footnotes` and `bk-footnotes-item`: footnotes and source references. A marker
  (`<bk-footnote note="cpi">`) numbers itself in the order on the screen and links to its note. The note has the source
  text, an optional link and date ("As of Nov 2026"), and a back link to each marker. It works in text, in `bk-stat`,
  `bk-facts` and `bk-table` cells. Each list numbers on its own.
- `bk-stat` has `label` and `value` slots, for example for a footnote marker after the value.
- `bk-picture` fires `load` with `{ src, naturalWidth, naturalHeight }` and `error` with `{ src }`. Below
  `--bk-picture-error-min-width` the error state shows an icon-only retry button instead of no retry.
- `bk-image-viewer`: `immersive` (the plain wheel zooms, a click steps the zoom, the keys work in the whole dialog),
  `view` and `viewchange` (`{ zoom, x, y }` in fractions of the image, so two viewers mirror each other), `load` with
  `naturalWidth` and `naturalHeight`, and a height from the shape of the image (`--bk-image-viewer-max-height`).
- `bk-image-compare`: parts `before` and `after`, and `viewchange` for a zoom or pan of the user.
- `bk-input-text shortcut`: the id of a shortcut in the registry (or keys such as `Mod+K`). The field sets
  `aria-keyshortcuts` on its native control, so a screen reader says which keys lead to the field. The field follows a
  change of the registry. Bind the keys with `onShortcut`, and show them with `<bk-kbd slot="end" shortcut="…">`.

### Fixes
- `bk-bar` in a column that is taller than its content keeps the height of its content. It grew before. Remove a `flex: 0 0 auto` that you set for this.
- `bk-input-inline` leaves room for its pencil in its container. A text that fills the line no longer pushes the pencil out, so a narrow page does not scroll sideways.

- `toast()` finds a modal inside any shadow root (the drawer of `bk-shell-app`). Toasts and the live regions move into the open modal and back, so a toast stays operable.
- The scroll lock keeps the gutter only when the page showed a classic scroll bar, so a page without one does not get narrower. It turns off scroll anchoring while it locks and keeps the position at unlock.
- `bk-shell-app` renders again when a direct child changes its `slot` or `mode`.
- `bk-tooltip` leaves `aria-hidden` content out of the description.
- `bk-page-cta` centres every row of a `bk-stat` in it, also in a `bk-stat-group`. Before, the label and the note were
  centred, but the value stayed at the start.
- `bk-code copyable`: a long line no longer runs under the copy button, in the wrap and in the scroll mode.
- The retry button of `bk-picture` does not pass its click to a clickable parent (a tile).
- `bk-button` shows no built-in tooltip in a dialog, a drawer, a lightbox or a popover, also when the button is in the
  shadow root of another element there. Before, such a tooltip took the first Esc, and the dialog needed a second Esc.
- The popups of rows (`bk-menu` and its submenus, the lists of `bk-select`, `bk-combobox`, `bk-input-search`,
  `bk-select-tree`, `bk-select-cascade`, the flyout of `bk-nav`) are concentric with their rows: the radius is the row
  radius plus the padding and the border. Before, the frame had `--bk-radius-md`, and the corners looked uneven.
- `bk-shell-app` with a horizontal `bk-nav`: the line under the current item ends on the bottom edge of the header, in
  the header row and in the row of `nav-placement="below"`. Before, it was 1.5 px below the edge.
- Copy without the clipboard API (an address without HTTPS) works on iOS: the fallback selects the text with a range.
  This applies to `bk-button-copy`, `bk-code copyable` and `copyText()`.
- `bk-alert live` announces no marker comments of a template library. Before, an alert with content from Lit announced
  text such as "?lit$074186629$". The same fix applies to the text of `bk-menu-item`, `bk-menu-label`, `bk-item`,
  `bk-segmented-item` and the bottom navigation of `bk-shell-app`.
- `bk-tabs`: a link in the "More" menu keeps `target`, `rel` and `download`, so a middle click opens a new tab. One
  choice in the menu selects exactly the chosen tab. Before, the page could go to another tab.
- `bk-chart-bar variant="minimal"`: the value scale ends at the largest value. Before, a small chart rounded the scale
  up (for example to 40 for a largest value of 22), and the bars filled only a part of the plot.
- `bk-disclosure`: a long end text that the line cuts (`overflow="ellipsis"`) no longer cuts the label by a
  fraction of a pixel. Before, the label showed an ellipsis although it fitted.
- `bk-tabs` schedules no update after an update. Before, Lit in dev mode logged "scheduled an update after an update
  completed" when the "More" menu changed.
- The hidden data table of a chart takes no space in the layout. Before, a chart with long category names made a
  page on a phone wider than the screen.

## 0.6.8

### Changes that need a line in the app

- **`bk-table` in card mode sorts with one select.** Above the cards, a "Sort by" select and a direction button replace
  the row of sort buttons. The select contains every sortable column, also a hidden one. The element fires `sort` as
  before. An app test that clicks a sort button of the header in card mode uses the select instead
  (`chooseOption()` of `@bk2k/ui/testing.js`, in the part `card-sort`).
- **`bk-table` and `bk-shell-app` load the elements of optional features late.** A plain table no longer contains the
  checkbox, filter, menu, popover, skeleton and editor elements, and a wide shell no longer contains `bk-drawer` and
  `bk-dialog` (table, shell and button: 104 kB instead of 147 kB gzip). The element loads them when a page uses the
  feature, and `updateComplete` (and `settled()`) waits for the load. An app test that looks for the filter popover, the
  column menu, the selection checkboxes or the shell drawer awaits `el.updateComplete` or `settled()` first. A page that
  needs one of these elements earlier imports it itself.
- **`bk-facts layout="rows"` has one label column for all rows.** It is as wide as the widest label, up to
  `--bk-facts-label-width` (default 60%, before 30%). In a list narrower than 24rem the value is under its label. An app
  that set `--bk-facts-label-width` or `--bk-facts-rows-min` to work around the old layout removes them.

### New

- **New `bk-period-nav`:** the previous, next and current links of a period (a day, a week or a month), with the range
  text (default slot) and a note (slot `note`). The links go through the link resolver. Without `next-href` the next
  button is disabled, and the current button shows only with `current-href`.
- **`bk-model-viewer fill`:** the viewer takes the height of its container, for example the body of
  `<bk-dialog size="full">`. The view takes the height that the control row leaves, and the details scroll on their own.
  An app that set `--bk-model-viewer-height: calc(100dvh - …)` for a dialog removes it. New tokens
  `--bk-model-viewer-min-height` and `--bk-model-viewer-details-height`.
- **`bk-chart-bar` for a band of days:** `detail` shows a second label under each category (a date), a missing value
  draws an outline instead of a bar and has no link, `current` shows a mark under its label (not only a colour), and
  `href="{field}"` takes the address of each row as it is. New i18n keys `chartNoValue` and `chartCategoryDetail`.
- **Pattern "Data that the server computes":** the story "Patterns/Computing Data" and a recipe in BUILDING.md for a
  page that waits for data that the server computes (a placeholder, `aria-busy`, one announcement, polling with a limit).
- Before its module runs, a `bk-table` is never wider than its container (a rule in `tokens.css`). The table of the
  server scrolls in its own box and does not make the page scroll sideways on a phone.
- `data-type="number"` on a `bk-facts-item` aligns its value at the end, with tabular figures.
- `bk-button` passes `aria-expanded` and `aria-controls` of the host to its inner control (a disclosure button of the
  app). A popover, a menu or a tooltip that controls the button replaces them while it is attached.

### Fixes

- `bk-dialog`: an empty `start` slot takes no space. Before, the heading started 12px further in than the body.
- `bk-button collapse` with only `icon-end` keeps the end icon when it collapses. Before, an empty square was left.
- `bk-combobox` with `search`: `options` and `<option>` children give the label of the current value (a value from the
  server shows its label, not its key). The list shows only the results.
- `bk-combobox` with `search`: text that the user clears stays empty when the results arrive. Before, the label of the
  value came back, and the next key added to it.
- `bk-combobox` with `search`: the list is busy from the key until the search for the newest query ends. "No results"
  shows only after a search for the query ends, and the spinner row waits for `--bk-loading-delay`.
- `bk-select fit` in a table cell is as wide as its longest option. Before, the chevron covered the text, because the
  box took the min-content width of the cell.
- `bk-model-viewer` with `--bk-model-viewer-height` fills its column. Before, the view took its width from the height and
  the ratio: it was wider than its column and covered the details, or narrower after a resize.
- `bk-table` in card mode: a selected row and the row under the pointer (`hover-rows`) tint the whole card. Before, only
  the cells had the tint, and the padding of the card stayed white.
- `bk-table` with `th[data-card="meta"]`: the title of a card keeps the width of its longest word. A meta value that does
  not fit next to the title moves under it. Before, a long title and the meta value could overlap.

## 0.6.7

### Changes that need a line in the app

- **`@bk2k/ui` is on npm.** Change the dependency from `git+https://github.com/benjaminkott/bk2k-ui.git#v<version>` to
  `"@bk2k/ui": "^0.6.7"`. Then remove `allow-git=root` from the `.npmrc` of the app, unless another git package needs
  it. The tags stay installable from git.
- **Some English texts of the catalog changed.** A test of an app that finds an element by one of these texts needs
  the new text: `jumpToLatest` "Go to latest", `timerEnded` "Time has ended", `listSearchPlaceholder` "Search",
  `commandPlaceholder` "Search or run a command", `richTextRequired` "Enter some text.", `diagramZoom` "Enlarge the
  diagram: {title}", `attachmentFailed` "Cannot attach the file.", `filesLeftOut`, `chartSummaryFlat`,
  `compareZoomHelp`, `editorFocusHint` and `editorFocusHelp`. The German texts did not change.

### New

- **`@bk2k/ui/kit.js`:** the building blocks of the library for an app's own controls: `FormControl`, `fieldTemplate`,
  `SlotController`, `LocalizeController`, `Typeahead`, the event helpers, `anchorPopover`, `setTriggerAria` and the shared
  styles. BUILDING.md, "Own controls", shows a form field of an app.
- **`th[data-card="meta"]` in `bk-table`:** in card mode, a short value of this column (a position, a change) is in the
  head of the card, next to the title, without its label. Put it on the first column, and the disclosure button of an
  expandable row is in the head too. Tokens: `--bk-table-card-meta-gap`, `--bk-table-card-meta-fg`.
- **USAGE.md, "Frameworks with their own server rendering":** the markup of the disclosure button and of the detail
  row of an expandable row in `bk-table`. With this markup, the table adds no element when it connects.
  `suppressHydrationWarning` goes on `table`, `thead` and `tbody` too.

### Fixes

- Horizontal `bk-tabs` have the gap between the icon, the label, the dot and the count again. 0.6.6 removed it.
- `bk-table` in card mode: a closed detail row and the hidden rows of a closed tree do not show. An open row and its
  detail row form one card, and the text of the detail starts at the start edge.

### Smaller

- **A smaller package:** 3.1 MB instead of 4.0 MB to download, 11.4 MB instead of 17.2 MB installed. The JS modules in
  `dist/` have no comments (the `.d.ts` files contain the documentation), `custom-elements.json` has no indentation, and
  the package has no source maps.
- **`THIRD-PARTY-LICENSES.txt`** contains the licences of Lit and Material Symbols. The package and `dist/standalone/`
  ship it.

## 0.6.6

### Changes that need a line in the app

- **`@bk2k/ui/i18n/de-du.js` is removed**, and so is its standalone file. Import `de.js` and override the texts with
  `registerTranslations("de", { … })`. USAGE.md lists every key that addresses the user, in both forms.
- **`bk-page-header headingText`** returns the text of the `heading` slot when the slot has content, as the header shows
  it. Before, the attribute won.
- **`bk-grid cols` is the maximum** number of columns: `min` (default 240px) still applies, and the grid shows fewer
  columns where a column would be narrower. Give a grid of small items a smaller `min` (`cols="4" min="10rem"`).
- **Links in `bk-breadcrumbs` and the row links of `bk-table` go through the link resolver.** Write the raw path
  (`href="/models"`), not `resolveHref("/models")`: the element resolves it, and a resolved path gets the prefix twice.
- **Custom states instead of host attributes:** `bk-shell-app` shows `:state(sections)`, `:state(narrow)`,
  `:state(aside-overlay)`, `:state(workspace)` and `:state(nav-center)`; `bk-nav` shows `:state(drawer)` and
  `:state(collapsed)`; `bk-brand` shows `:state(collapsed)`; `bk-table` in card mode shows `:state(cards)`. The elements
  no longer write these attributes. CSS of an app that selected them (`bk-shell-app[narrow]`) selects the states.
- **The `--bk-app-*` tokens and `--bk-height-header` are optional:** a value in `:root` of the bridge file now reaches the
  shell also through a `data-theme` or `data-bk-scope` element. CSS of an app that reads `var(--bk-app-bg)` without a
  fallback gets nothing: give it a fallback.
- **Joined sections with a head keep their space:** a `bk-page-section` with a head after a section on the same
  background has its full space above the head.
- **`--bk-page-section-measure`** is an optional length for the whole head (default none). The heading keeps
  `--bk-page-section-heading-measure` (default `--bk-measure-heading`, 36ch in its own size), the description
  `--bk-page-section-description-measure`.

### New

- **`headingText`**: the plain text of the heading, also when the `heading` slot holds markup (a page title for
  `document.title`). On `bk-page-hero`, `bk-page-section`, `bk-page-header`, `bk-page-cta`, `bk-empty-state`,
  `bk-feature`, `bk-accordion-item` and `bk-timeline-item`.
- **A reading ramp for marketing bands:** the knob `--bk-type-fluid: 1` lets display, h1 and h2 grow with the width.
  With `data-bk-scope` and `--bk-text-scale: 1.143` on each band, every text in it (also cards, stats and steps) follows
  one ramp. See the recipe "Marketing page" in BUILDING.md.
- **`bk-grid variant="divided"`**: cells with shared hairlines in one frame (a band of features), at any column count.
- **New `bk-logo-wall`**: a row of muted logos that wraps and centres.
- **Centred bands:** the media of a centred `bk-page-hero` takes the content width (`--bk-page-hero-media-max-width`),
  and a `bk-stat` or a `bk-testimonial` in a centred section centres as a whole. A card keeps its own alignment.
- **Header search:** a `[data-header-search]` element can stand in `header-end` too, and still collapses on a narrow
  screen. `bk-combobox type="search"` has the look of a search field. The shell registers Mod+K for the header search
  (`search-shortcut`, `none` turns it off); `<bk-kbd shortcut="header-search">` shows the keys. A `bk-kbd` with a
  shortcut that is not registered shows nothing.
- **`--bk-height-header-nav`**: the height of the nav row with `nav-placement="below"`.
- **Fields:** a `hint` slot for a hint with markup (part of the description of the control, like the attribute);
  `label-position="start"` on the text fields and `bk-select` (`--bk-field-label-width`, `--bk-field-label-gap`);
  `data-value` on each option row; `chooseOption()` of `@bk2k/ui/testing.js` also finds an option by its value.
- **New `bk-rating`**: a rating to show (stars with the exact value, "Rated 4.8 out of 5"), for a proof row.
- **Weight tokens** `--bk-weight-thin` (200), `--bk-weight-light` (300) and `--bk-weight-extrabold` (800).
- **`bk-testimonial size="lg"`** is a quote for a band: the mark starts on the content edge, the quote takes the heading
  register. Numbered features form a list (`role="list"` on the grid, `role="listitem"` on each feature).
- **`bk-text` with a `start` icon:** the icon hangs, and wrapped lines keep the edge of the text.
- **`bk-page-section divider`**: a line below the band (`--bk-page-section-divider`), also on a sticky band.
- **`th[data-card="hidden"]`** in `bk-table`: the column does not show in card mode, so a long table stays short on a phone.
- **Vertical `bk-tabs`:** the dot stands in a column of its own before the label, so all labels start at one edge, and
  the counts line up at the end of the row.
- **Three new marketing examples:** "Examples/Launch" (a centred showcase), "Examples/Household" (a bold page for a
  consumer app) and "Examples/Solution" (a quiet use-case page), and the recipe "Use-case page" in BUILDING.md.
- **`bk-steps orientation="horizontal"`** shows its steps in a column in a container narrower than 32rem.
- **The rhythm of a marketing page:** a `--bk-section-scale` above 1 grows with the width, and a phone keeps the base
  step. New `--bk-page-section-titles-gap` (eyebrow, heading, description) and `--bk-grid-ratio-gap` (a picture beside its
  text). The recipe "Marketing page" lists the values of a reading band.
- A `bk-page-section` of only a head (a closing call to action) ends at its head: the same space above and below.
- **Features in a column** have space between them: `--bk-feature-spacing` (default `--bk-space-4`).
  The text of a feature keeps a line length for reading: `--bk-feature-measure` defaults to `--bk-measure-prose`.

- **Rows under the visual of a card:** in a `bk-card` with a `start` visual, the rows of a `bk-item-group` line up
  their text with the header text, and their icons centre under the visual. A `bk-item` row directly in a `bk-stack`
  warns in the console: rows go in a `bk-item-group`.

### Fixes

- The header items with a lower priority give way before the brand name gets an ellipsis.
- A `bk-grid` in a centred `bk-stack` keeps the whole width (it shrank to one column).
- `bk-checkbox` and `bk-switch`: the native input sits on the indicator, so a press on the label never scrolls the page
  and always toggles (`label-position="start"`, `variant="card"`). The `label` attribute shows also with whitespace in
  the light DOM (also the initials of `bk-avatar` and the icon of `bk-icon-tile`). The name comes from the label only;
  the description and the `end` slot describe the control. In a test, click the host or use `toggle()`, not `check()`
  on the inner input.
- `bk-table` changes less server HTML before a framework hydrates it: card marks only while the cards show, `aria-sort`
  only on the sorted column and only when the markup has another value. USAGE.md lists what the table still writes.
- A small joined `bk-page-section` (`size="sm"`, a group) keeps the space of a group above its head.
- The text sizes of the ramp are whole pixels, also with a `--bk-text-scale`.
- `bk-stat size="xl"` no longer grows with a fluid display size, and has more space between the number and its label.
- A ratio `bk-grid` keeps its ratio when its items are grids.
- `bk-breadcrumbs` and `bk-table` resolve their links again when the resolver changes. `navigate` also fires for a link to
  another origin: the router of the app filters the addresses it handles.

## 0.6.5

### Changes that need a line in the app

- **`@bk2k/ui/i18n/de-du.js` is deprecated** and goes in the next release. The tone ("du" or "Sie") is the voice of the
  app: import `de.js` and override the texts with `registerTranslations("de", { … })`, which merges into the catalog.
  USAGE.md lists every key that addresses the user, in both forms.
- **Peers at the newest tested versions:** `lit ^3.3.3`, `three >=0.187.0` (the 3D view only).
- **`bk-brand`** no longer writes `translate="no"` on its host: write it in your markup.
- **Fewer host attributes:** roles and ARIA states of `bk-nav-item`, `bk-nav-group`, `bk-nav-divider`, `bk-tree`,
  `bk-tree-item`, `bk-toast-group` and others are set through ElementInternals, `horizontal`, `collapsed` and `nested`
  are custom states (`:state(horizontal)`), and no element writes a `style` attribute on its host or on `<html>`. CSS of
  an app that selected `bk-nav-item[horizontal]` or `[role=…]` on these hosts selects `:state(…)` instead.

### New

- **`bk-page-section align="center"`**: a centred band centres its head, its text and the rows of the clusters in it.
- **`width="prose"`** on `bk-page-section` and `bk-page-hero`: a reading column in the measure of `bk-prose`, shared by
  the head, notices and text.
- **Links of the app:** `resolveHref()` and `installLinkDelegation()` in `@bk2k/ui/links.js`; the links of
  `bk-breadcrumbs` and the row links of `bk-table` fire `navigate`.
- **`bk-table surface`**: a table carries its own surface; in card mode it falls away.
- **`bk-select renderValue`** and **`open`** on `bk-select` and `bk-combobox`.
- **One scheme only**: an app with only light or only dark declares it with `<meta name="color-scheme" content="light">`
  and the matching `data-theme`. `initTheme()`, `initAppearance()` and `setTheme()` respect it, and `supportedThemes()`
  tells a theme switch to hide itself.
- **Marketing pages from kit parts:** `bk-feature` (an icon, a real heading, a text, a link); `bk-page-section
  layout="split"` (the head in a start column); the `proof` slot of `bk-page-hero`; `bk-stat size="xl"`;
  `bk-icon-tile variant="outline"`; comparison tables in `bk-table` (`data-type="check"` cells, `th[data-highlight]`);
  `bk-carousel-controls` for the arrows of a carousel in the head of a section; the example "Examples/Marketing" and the
  recipes "Marketing page" and "Media and text rows" in BUILDING.md.
- **`bk-grid reversed`**: a ratio row in reverse order while its items stand side by side (media and text rows that
  alternate); the reading order stays the markup order.
- **Reading pages:** `dl`, `dt` and `dd` in `bk-prose`; `bk-nav-toc history="push|replace|none"` (scroll without
  touching the URL).
- **The pattern "Source and rendering"** (tabs over the rendering, the source and a view of the app) with its recipe.

### Fixes

- The chart tokens come as an adopted stylesheet: a strict CSP blocks nothing.
- `bk-zoom`: one level in the field and the slider; text without a number shows an error. `bk-input-color` takes a hex
  without `#`, and Escape restores the last valid colour.
- The sort button of `bk-table` fills its header cell; no update after an update when the table hydrates.
- `bk-facts`: a long label breaks (hyphens), and does not run into the value.
- `bk-nav-item` with a description centres a visual in `start` or `end` (a logo, a badge) over both lines; an icon
  stays on the first line.
- `bk-nav-toc` marks the heading in view: at the top the first entry, not the last.
- `bk-table` in card mode puts a long text under its label; numbers and checks stay at the end.
- `bk-swatch-palette` and `bk-grid` write no `style` attribute on their host (a strict CSP, hydration).

## 0.6.4

### Changes that need a line in the app

- **Install with `git+https`.** The repository is public. Write
  `"@bk2k/ui": "git+https://github.com/benjaminkott/bk2k-ui.git#v<version>"`: the lockfile then resolves over HTTPS,
  and a CI or Docker build installs without a key. The `github:` shorthand writes `git+ssh` into the lockfile.
- **An element no longer writes its defaults as attributes.** A fresh `bk-stat` has no `size="md"`, a
  `bk-page-header` no `level="1"`: an element has only the attributes that it was given, so the hydration of React (and
  of other frameworks with their own server rendering) finds no extra attributes. A set value is still reflected. CSS of
  an app that selects a default through its attribute (`bk-stat[size="md"]`) selects the element without it instead.
- **Escape**: an overlay that closes on Escape marks the key with `preventDefault()` and no longer stops it. An app with
  its own Escape handler checks `event.defaultPrevented`.
- **`bk-input-number`** fires its own `input` only when the value changes, and groups the thousands of a long number.
- **`bk-select`** with a value that no option has reads `""`, like a native select. The option is chosen when it
  arrives later.

### New

- **Elements:** `bk-page-footer` with `bk-page-footer-column` (the footer of a site: brand, link columns, a legal row);
  `bk-delta` (a change inline in text and cells, also a rank); `bk-chart-bullet` (a value against a reference);
  `bk-model-viewer` (an STL, 3MF or OBJ model; `three` is an optional peer that the element loads only when it is used).
- **Routers and localised links**: `setLinkResolver()` (`@bk2k/ui/links.js`) resolves the `href` of every element, and
  each element with `href` fires a cancelable `navigate` on a plain click.
- **The German catalog in the "du" form**: `import "@bk2k/ui/i18n/de-du.js"` instead of `de.js`.
- **Charts:** `bk-chart-line` `y-direction="down"` (ranks), `toggleable` series in the legend with `persist-key`, and
  linked marks (`short`, `active`, the `mark` event); `bk-chart-bar` clickable categories (`href` template or
  `clickable` with `select`) and `current`.
- **Tables and lists:** `<a data-row-link>` makes a whole `bk-table` row a link; `renderOption` draws the rows of
  `bk-listbox`, `bk-select` and `bk-combobox`; `bk-chip-group` `max` with "+N more".
- **Fields:** `bk-input-color` `editable` (type a hex in the field); `bk-input-rich` `maxlength` and `counter`; the
  counter of a text field warns from 90 %; `bk-zoom` `editable`, `toLevel`/`fromLevel`; `bk-input-slider`
  `valueFormatter`; `promptDialog()` trims and takes `validate`.
- **Small:** `bk-tabs` fires a cancelable `select` before a switch; `bk-tabs-item` `dot`; `bk-alert variant="inline"`;
  `bk-chip` `copy`, `count` and `variant="dashed"`; `bk-icon` `spin`, sizes `xs` and `xl`, and six icons (layers,
  orbit, printer, save, sparkle, grid); `bk-toast-group` `max` (default 5); `copyText()` (`@bk2k/ui/clipboard.js`) and
  a `copyfailed` event with a visible failed state; `cloak` from `@bk2k/ui/base.js` for shadow roots.
- **`bind()`** (`@bk2k/ui/bind.js`, also in `dist/standalone/`): sets properties and adds event listeners through a
  ref, with cleanup. React 19 sets neither properties nor `on<event>` handlers on a custom element when it hydrates a
  page from the server; USAGE.md, "Frameworks with their own server rendering", shows the way.
- **`--bk-app-nav-align: center`**: `bk-shell-app` centres a top nav on the page, between the brand and the end of the
  header. When it does not fit centred, the nav follows the brand; when it does not fit there, it goes to the drawer.
- **`nav-placement="below"`**: the nav of `bk-shell-app` as a second row of the header, across its full width.
- **`bk-page-hero` `width`**: `narrow`, `default`, `wide`, `full`, the widths of `bk-page-section`, so a hero and the
  bands under it share their edges.
- **`--bk-page-section-aside-outset`**: how far the aside of `bk-page-section` reaches past the width of the section.
  With `0px` the aside and the content share the width and stay centred like every other band.

### Fixes

- **A strict CSP** (`style-src 'self'` without `unsafe-inline`) blocks no value any more: the elements set their styles
  through the CSSOM, also on the first render (the slider, the toasts, the charts, the image tools).
- Field validation texts come from the catalog in the language of the element, also after a change of the language.
- `<form method="dialog">` in a `bk-dialog` closes it with the value of the submit button.
- `bk-input-number`: a drag on the label fires `change` at the end. `bk-switch`, `bk-checkbox`: `checked` is right in
  `input`. `bk-image-crop`: no `change` without a change. `bk-image-viewer`: no warning when it opens.
- `bk-icon` keeps `fill="none"` and the stroke of an icon of the app. `adoptTokens()` adds no second copy of the tokens
  when a bundle holds them. `bk-pagination` `change` has `detail.page`.
- A nav group with `href` in a horizontal nav is a link with a chevron of its own; a click after a hover-open keeps the
  panel open.
- The line under a heading (`--bk-heading-rule`) has the same room below as above.
- A horizontal `bk-nav` has its own spacing: items and group buttons are `--bk-nav-horizontal-item-height` high
  (default `--bk-control-md`) with `--bk-nav-horizontal-item-padding` (default `--bk-space-3`), and
  `--bk-nav-horizontal-gap` is `--bk-space-2`. The tokens of the vertical nav (in the drawer) no longer change it.
- `bk-shell-app`: before the nav moves to the drawer, the `data-header-search` field gives way down to
  `--bk-measure-min` and `data-header-priority` items give way. The fit is computed again when the content of the
  header, the nav or the header end changes, or an item is hidden.

## 0.6.3

### Changes that need a line in the app

- **A nested group of `bk-nav` is a plain menu group.** A nested collapsible `bk-nav-group` has no surface, no shadow,
  no padding and no inset: its semibold name with the chevron in front, its items under the first letter of the name.
  Hover, current, drop and editing stay. The tokens `--bk-nav-group-bg`, `--bk-nav-group-shadow`,
  `--bk-nav-group-padding`, `--bk-nav-group-inset` and `--bk-nav-group-spacing` give it a surface. These lines in the
  bridge file of an app bring the card look of 0.6.2 back:

  ```css
  --bk-nav-group-bg: var(--bk-surface);
  --bk-nav-group-shadow: var(--bk-layer-raised-shadow);
  --bk-nav-group-padding: var(--bk-row-spacing);
  --bk-nav-group-inset: var(--bk-nav-item-icon-size, var(--bk-icon-sm));
  --bk-nav-group-spacing: var(--bk-space-2);
  ```

### New

- **The colour under a nav row**: `bk-nav-item` sets `--bk-ground-tint` to the colour of hover or current. `bk-badge`
  draws its plate and its ring in the colour under it (`--bk-ground-tint` over `--bk-ground`), so a status dot over a
  logo cuts cleanly into it in each state of the row, on a card and on a toned card. An app needs no `--bk-badge-bg`
  or `--bk-badge-ring` for this.
- `--bk-ring-separator-width`: the width of the separating ring (2px).

## 0.6.2

### Changes that need a line in the app

- **The fonts come with the package.** `--bk-font` names Inter Variable, `--bk-font-mono` JetBrains Mono Variable, and
  until now nothing loaded them. Add `import "@bk2k/ui/fonts.css"` (or link `fonts.css` in the `<head>`; a page
  without a bundler finds it in `dist/standalone/`). The browser loads a file only when the page needs it.

### New

- **JSX types for React 19**: `@bk2k/ui/jsx.d.ts`, generated from the manifest in the build. Bind them with
  `/// <reference types="@bk2k/ui/jsx.d.ts" />` in a global `.d.ts`. They type the attributes, the properties without
  an attribute (`rows`, `data`), `ref`, and the events as lowercase handlers (`onsort`, `onselect`, `onchange`): React
  19 passes those to the element as they are. Every event has its exact type: `CustomEvent<Detail>` with the detail
  type of the element, `ToggleEvent` or `Event`. USAGE.md, "React / JSX", says more.
- **`bk-nav-item` in a rail without an icon** shows the first letter of its label (in the locale of the item), with
  the full label as its tooltip. Before, it was an empty button. `bk-nav` warns once in the console when a nav that
  can collapse has items without an icon.
- **`bk-item` with an image** (`<img>` or `<bk-picture ratio>`) in `start`: the image takes a box of
  `--bk-item-media-size` (default `--bk-control-md`), with `--bk-item-media-ratio`, `--bk-item-media-radius` and
  `--bk-item-media-bg`, and covers it.
- **`bk-picture` without `src`** shows its frame as a quiet placeholder: the ground, the corners, the ratio (4/3 without
  one) and an image icon; the slot `empty` replaces the icon. `--bk-picture-loaded-bg` keeps a ground behind a
  transparent image after it loads. A small picture that fails to load shows only the error icon, with the message as
  its name and tooltip, below `--bk-picture-error-min-width`.

- **`bk-chart-stacked-bar`** as a segmented progress bar: a part takes `tone` and `caption`. The caption shows in the
  legend, the tooltip and the table. `bk-chart-legend` shows a caption under an entry.
- **`bk-picture` as a link**: `href`, `target`, `rel`, `download`. The link covers the frame; `alt` names it.
- **Pages without a bundler** load `toast.js`, `confirm.js` and `appearance.js` from `dist/standalone/` instead of the
  whole library.
- **Frameworks with their own server rendering**: `tokens.css` hides an element until its script defines it, now for
  `--bk-cloak-timeout` at most (default 3s), so a page never stays blank. `data-bk-cloak="off"` on `<html>` switches
  the cloak off. USAGE.md has a section for such frameworks (React and others).

### Fixes

- `bk-diagram` `flow`: two connectors that leave one node share a trunk up to their split. Each label now stands on a
  part of its own connector. A label never stands on a line, on the edge of a boundary or on another label. Where it
  has no room, the flow widens the gap: once for a straight connector, twice for an elbow.
- `bk-diagram` on a card with `tone`: the halos of the labels and the plain nodes take the tint of the card
  (`--bk-ground-tint`).
- `bk-diagram` measures its text in the fonts and the semibold weight that draw it (`--bk-font`, `--bk-font-mono`,
  `--bk-weight-semibold`). Before, it measured in the font of the page around it, and a label could run under a bar
  or out of a box where the page had another font.
- `bk-diagram` `bars`: a line marks the end of the last band, so a full bar ends at a line.
- `bk-nav`: a `bk-menu` among the items (an appearance menu in the footer row of `bk-shell-app`) fills the row. Its
  `bk-nav-item` trigger has the width, the hover area and the alignment of the other items.
- `bk-diagram` fits its column: a drawing lays itself out at the width of its element (up to 1200 units), so its type
  keeps its size. Before, a column of 760px drew a flow at 9px. A layout that needs more room lays out wider and
  scales down to the column; one that needs more still scrolls.
- `bk-diagram` `flow`: each gap between two columns grows only for the labels in it, not every gap for the longest.
- `bk-item-group selection="single"`: activating the selected row fires `select` again (the selection stays), so an app
  can show the detail again, for example after Back on a phone. A click on a row also makes it the Tab stop.
- The pattern "List and detail" follows its recipe in BUILDING.md.
- `bk-shell-app` workspace: one flat surface. `main` has no page padding, also without a sidebar or an aside. The panels
  of its split lie on the content ground (`--bk-app-content-bg`, unset the app background), divided by the lines of the
  split, not on `--bk-layer-raised-bg`.
- `bk-split` on a compact width with `show`: the shown pane fills the height of the split and scrolls inside, so on a
  phone the list fills the screen.
- `bk-panel`: a field in the toolbar (a search) fills the free width of the row; buttons keep their size.
- `bk-picture` covers its box also when its ratio comes from `--bk-picture-ratio` (for example in a `bk-item`).
- `bk-popover-help` fires `open` and `close` on itself, as its documentation says.
- `bk-stat-group`: a stat is never narrower than its value. A large value (`size="lg"`) moves to the next row
  instead of running over the line into the next stat.

### Smaller

- Storybook 11.0.2, Material Symbols 0.50.0.

## 0.6.1

### New

- **Icons load when a page shows them.** `<bk-button icon="home">` needs no import: `bk-icon` loads an icon of the
  core set when the page first names it, and a bundler puts each icon in a chunk of its own. Import an icon (or
  `icons/core.js`) only to draw it in the first paint and on the server.
- **The footer row of `bk-shell-app`**: the collapse toggle of the shell is one more row of the `sidebar-footer` nav,
  with the gap of the items. A `bk-nav-item` opens a `bk-menu` (an appearance menu: system, light, dark) in a line
  with the other items; in the rail it shows its icon and a tooltip. USAGE.md has the recipe.

### Fixes

- A bundler (Vite, Rollup, webpack) no longer drops the icons that the elements draw, `@bk2k/ui/icons/*.js`,
  `@bk2k/ui/icons/core.js` and `@bk2k/ui/i18n/de.js`: `sideEffects` in `package.json` lists them. In 0.6.0 an app
  without `import "@bk2k/ui"` showed no chevrons, no close buttons and English texts.
- `bk-diagram` `bars`: a long `axis` text wraps in the column of the labels and no longer runs into the first band.
- USAGE.md: the lines `title` and `description` of a diagram are required; how to install a tag when npm refuses it
  with `EALLOWGIT`.

### Smaller

- `make size` counts what loads at the start: an icon that `bk-icon` loads later does not count. The loaders of the
  icons cost an app 3.8 kB gzip.

## 0.6.0

### Changes that need a line in the app

- **Icons load where an app names them.** Each element brings the icons that it draws itself. An icon that your
  markup names (`<bk-button icon="home">`) needs its import: `import "@bk2k/ui/icons/home.js"`, or the whole set with
  `import "@bk2k/ui/icons/core.js"`. A missing icon logs a warning with the line to add.
- **German loads where an app needs it.** English is built in. An app in German adds
  `import "@bk2k/ui/i18n/de.js"`. A page in German without it logs a warning with the line to add.
- `import "@bk2k/ui"` (the whole library) still holds every icon and German. Pages without a bundler load
  `icons.js` and `i18n-de.js` from `dist/standalone/`.

### New

- **`bk-diagram`**: a diagram from the text that describes it, with the engine of the Soul design system: flow,
  sequence, matrix, tiles, columns, bars, units, cells, chips, sketch, compose with notes. It draws in the styles of the
  package (token colours, the fonts of the app, corners after `--bk-radius-scale`, pads after `--bk-space-scale`),
  node colours with `slot` and `tone`, `zoomable`, drawn on the server too (with the measures of Inter and JetBrains
  Mono, so the browser keeps the layout). `npx bk-diagram` writes SVG files, with `--theme light|dark|auto` for a file
  that draws alone in a theme. The files carry the fonts (`--no-fonts` leaves them out). Fonts of your own:
  the browser measures the fonts of the page; the CLI takes `--font` and `--mono-font`, and `--metrics` writes their
  measures for `registerDiagramFonts()` on a server.
- **`bk-chart-bridge`**: a start, steps up and down, subtotals and an end (in finance often called a waterfall). A
  colour per step, neutral totals, names at the columns, `min` with level lines and a break mark, `bk-chart-mark`
  reference lines, `variant="change"`.
- **`bk-chart-stacked-bar`**: `rest-label` names the rest up to `max`; `show-total` prints the sum; a part too small
  for its number gives it to the legend.
- **`bk-grid`**: `data-sticky` keeps an item in view beside a long neighbour.
- **`promptDialog()`** asks for one line of text.
- **`bk-select fit`**, **`bk-button-copy tone`**, a tooltip for a cut `bk-nav-item` label.
- **Print**: `bk-shell-app` prints the page only; `data-print="hide"` keeps any element on screen only.
- **Page base**: a page with a `bk-shell-*` frame gets no body margin and the background of the app.
- **`tokens.css`** hides the elements of the library until they are defined: link it in the `<head>`.
- **`--bk-ground`**: the background under the content. Cards, panels, surfaces, dialogs and bands set it; charts and
  diagrams read it, so their rings and halos fit the surface they stand on.
- **`make size`** prints what each element costs an app.

### Fixes

- A chart with a `value-format` that has `minimumFractionDigits` no longer throws.
- `bk-input-slider` and `bk-input-slider-range` take a number as text.
- `bk-input-number` groups the thousands of an amount (a currency, a unit, a `prefix` or `suffix`).
- `bk-page-section` does not join a hidden section before it; its aside fits beside the content at every width.
- `bk-card padding="none"` keeps the padding of its heading and footer; a `bk-table` in it lines up with them.
- `bk-panel`: a `bk-message-list` keeps the padding of the body.
- Labels in the navigation are cut at the end only: an accent over a capital stays whole.
- The German summaries of charts read without a verb that depends on the number of the series name.
- A long list of `bk-combobox`, `bk-select` and `bk-listbox` renders once, without a second update in the first.

### Smaller

- The token modules carry no comments: `tokens.js` is 30 kB instead of 51 kB minified.
- `bk-table` with all it imports: 92 kB instead of 131 kB gzip.
