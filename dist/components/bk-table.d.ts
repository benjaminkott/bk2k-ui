import { type PropertyValues, type TemplateResult } from "lit";
import { BkElement } from "../internal/element.js";
import { LoadMoreController } from "../internal/virtual.js";
import "./bk-button.js";
import "./bk-icon.js";
import "#bk/i18n/parts/en/components/bk-table.js";
import "#bk/i18n/parts/de/components/bk-table.js";
import "../icons/set/add.js";
import "../icons/set/arrow-back.js";
import "../icons/set/arrow-down.js";
import "../icons/set/arrow-forward.js";
import "../icons/set/arrow-up.js";
import "../icons/set/check.js";
import "../icons/set/chevron-right.js";
import "../icons/set/drag-indicator.js";
import "../icons/set/filter.js";
import "../icons/set/keyboard.js";
import "../icons/set/more-vert.js";
import "../icons/set/refresh.js";
import "../icons/set/remove.js";
import "../icons/set/unfold-more.js";
import "../icons/set/vertical-align-bottom.js";
import "../icons/set/vertical-align-top.js";
import "../icons/set/visibility-off.js";
export type { LoadMoreDetail } from "../internal/virtual.js";
export type TableSortDir = "asc" | "desc";
/** Detail of the `select` event: the keys (`data-key` of the rows) that are selected after the change. */
export type TableSelectDetail = {
    keys: string[];
};
/** Detail of the `sort` event: the column key and the direction the user asks for. */
export type TableSortDetail = {
    key: string;
    dir: TableSortDir;
};
/** The filter values by column key (`data-filter` of the header cell). A missing or empty value is no filter. */
export type TableFilters = Record<string, unknown>;
/** Detail of the `filter` event: all filters after the change. */
export type TableFilterDetail = {
    filters: TableFilters;
};
/** Detail of the `columns` event after the change: the hidden column keys, the pinned columns and the widths in px of the columns that have one (by key). */
export type TableColumnsDetail = {
    hidden: string[];
    pinned: Record<string, "start" | "end">;
    widths: Record<string, number>;
};
/** Detail of the `reorder` event. `from` and `to` are positions (0-based) among the rows or columns; `order` (columns only) is the new key order. */
export type TableReorderDetail = {
    type: "row" | "column";
    key: string | undefined;
    from: number;
    to: number;
    order?: string[];
};
/** Detail of the `edit` event: the row key, the column key, the new and the old value of a cell. */
export type TableEditDetail = {
    key: string | undefined;
    column: string;
    value: string;
    oldValue: string;
};
/** Options of `toCSV()`. */
export type TableCSVOptions = {
    /** Only the selected rows (default false: all rows). */
    selectedOnly?: boolean;
    /** Field separator (default `,`). */
    delimiter?: string;
    /** Start with the header row (default true). */
    header?: boolean;
};
/**
 * A data table. It wraps a native `<table>` and styles it. The semantics, the markup and the
 * accessibility of the platform do not change (`<caption>`, `<th scope>`, `<thead>`/`<tbody>`/`<tfoot>`).
 *
 * ```html
 * <bk-table>
 *   <table>
 *     <caption>Endpoints</caption>
 *     <thead><tr><th scope="col">Endpoint</th><th scope="col" data-type="number">p95</th></tr></thead>
 *     <tbody><tr><td>/v1/deployments</td><td data-type="number">48 ms</td></tr></tbody>
 *   </table>
 * </bk-table>
 * ```
 *
 * - `data-type="number"` on a cell aligns it to the end with tabular figures. The value stays on one line ("12 ms").
 * - `data-type="check"` on a header cell (the whole column) or on one cell shows a yes/no value as a mark. The
 *   value is `data-value`, else the text of the cell: `true` and `yes` show a check mark. `false`, `no` and
 *   an empty cell show a quiet dash. The case does not matter, and the words of the catalog count too. A number such as `1` or `0` stays text. A hidden text "Yes" or "No" (i18n `tableYes`, `tableNo`) names the mark, and the
 *   element hides the value of the app. Other values of the column ("Unlimited", a price) stay text, centred like the marks.
 * - `data-overflow="ellipsis"` on a cell keeps a long text (a URL, a user agent, an error) on one line with an ellipsis.
 *   The cell is at most `--bk-table-ellipsis-width` wide and has the font of the row, so each row has the same height.
 *   Screen readers read the whole text, and a card (`responsive="cards"`) shows it whole. For the pointer, put the
 *   whole text in `title` or link to a page with it.
 * - `data-overflow="nowrap"` on a cell keeps a short value on one line: a time, a relative time ("3 s ago"), a status.
 *   The column grows for it. Do not use it for a long text: use `ellipsis`. A card (`responsive="cards"`) wraps the value again.
 * - `data-highlight` on a header cell marks its column, for example the recommended plan of a comparison: a tint
 *   and a frame from the header to the last row. A hidden note in the header cell names it: the value of
 *   `data-highlight`, else "Recommended" (i18n `tableRecommended`).
 * - `data-pin="start"` on the first header cell keeps the row names in view while a wide table scrolls sideways
 *   (a comparison on a phone).
 * - `data-selected` on a body row shows it as selected. `aria-selected` is not valid on the rows of
 *   a table, but the look still follows it for older markup.
 * - `variant`: `line` (default, a hairline under each row), `striped` (alternating rows), `grid`
 *   (hairlines between columns too).
 * - A wide table scrolls sideways inside the element. While it overflows, the element is a
 *   focusable, named region (from `label`, else the caption), so the keyboard can scroll it.
 *   The cells fade out on each side that hides columns, beside the pinned columns. The fade disappears at the end of the scroll.
 * - `sticky-header` keeps the header row in view while the table scrolls vertically. `sticky-footer`
 *   does the same for the footer row (a total). Set a height on the element (`max-block-size`, or fill a `<bk-pane>`).
 *   The scroller has a scroll padding as high as the header and the footer, so a focused cell never
 *   hides under them.
 * - `flush` removes the edge padding of the first and last cell, so the text is in line with a heading above (a card). Tints still span the full row.
 * - `surface` sets a surface of its own on the table (background, border, radius, clipped corners): a table as a card.
 *   In card mode (`responsive="cards"`) the table has no surface, and each row card has its own.
 *   Do not put a `bk-card padding="none"` around the table: in card mode the row cards are then inside a card.
 * - `hover-rows` shows the row under the pointer (for rows that open or select something).
 *
 * **Row links.** A link with `data-row-link` in a cell makes its whole row a link (the stretched-link pattern). Its hit
 * area covers the row, so a click, a middle click and Ctrl or ⌘ + click anywhere in the row activate the real `<a>`.
 * Buttons, other links and form controls in the row stay on top and keep their own click. To keep another control of the
 * row on top too, set `data-row-action` on it. The keyboard can focus the row
 * through the link (one tab stop per row), and the focus ring goes around the row. The text of the link names the row:
 * put the link on the name (the title of the row), not on "Open". Add `hover-rows` to show the row under the pointer.
 * A plain click on the row (or Enter on the link) fires `navigate` on the link, with the same rule as the elements
 * with `href`. `preventDefault()` stops the browser. A modified or a middle click stays with the browser. The app
 * writes the raw path. The element resolves the `href` with the link resolver (`setLinkResolver()` in
 * `@bk2k/ui/links.js`), also for rows of `renderRow`. The raw value stays in `data-bk-href`.
 *
 * ```html
 * <tr><td><a data-row-link href="/models/42">Desk organiser</a></td><td>Draft</td><td><bk-button-copy …></bk-button-copy></td></tr>
 * ```
 *
 * The app controls the data: the element never sorts, filters, moves or edits rows itself. It fires an
 * event (`sort`, `filter`, `reorder`, `edit`), and the app changes its data and renders the rows again.
 *
 * **Sorting.** With `sortable`, every header cell with `data-sort="<key>"` becomes a sort button
 * (the WAI-ARIA APG sortable table): the element puts the cell content into a native `<button>`
 * (or uses a `<button>` the cell already has) and adds an arrow icon. `sort-key` and `sort-dir`
 * (`asc`, `desc`) store the state. Only the sorted column has `aria-sort`. An app with its own server rendering
 * renders the button, the icon and `aria-sort` in its markup: then the element changes nothing when it connects
 * (see USAGE.md, "Frameworks with their own server rendering"). A click (or Enter, Space)
 * fires a cancelable `sort` event with `detail` `{ key, dir }`: the same key reverses the direction.
 * A new key starts with `data-sort-dir` of the cell (default `asc`). Unless cancelled, the element sets `sort-key`
 * and `sort-dir` to the new values.
 *
 * ```html
 * <bk-table sortable sort-key="name">
 *   <table>
 *     <thead><tr><th scope="col" data-sort="name">Name</th><th scope="col" data-sort="size" data-sort-dir="desc" data-type="number">Size</th></tr></thead>
 *     ...
 *   </table>
 * </bk-table>
 * ```
 *
 * **Filters.** `th[data-filter="<key>"]` has a filter button after its label. The button opens a popover
 * with the fields of the child of the element with `slot="filter-<key>"` (a `bk-listbox`, a
 * `bk-input-text`, a `bk-chip-group selection`), and the buttons Apply and Clear filter. Apply reads the
 * value of the field (`values` of a `multiple` field, else `value`) and fires a cancelable `filter`
 * event with `detail` `{ filters }` (all filters after the change). Unless cancelled, the element
 * sets `filters` to it. Active filters show as removable chips in a `bk-filter-bar` above the table. Removing one
 * fires `filter` too. The chip text is the column name and the text of the chosen options. The button of
 * an active filter has the accent colour. Esc closes the popover, and the focus returns to the button.
 *
 * ```html
 * <bk-table @filter=${(e) => load(e.detail.filters)}>
 *   <table><thead><tr><th scope="col" data-filter="status">Status</th>…</tr></thead>…</table>
 *   <bk-listbox slot="filter-status" label="Status" multiple>…</bk-listbox>
 * </bk-table>
 * ```
 *
 * **Column menu.** `column-menu` adds a menu button to every header cell (on a device with a pointer it
 * shows on hover and focus). The menu has the actions that apply to the column: Sort ascending and
 * descending (`data-sort`), Pin to start, Pin to end, Unpin, Move left and Move right
 * (`th[data-reorderable]`), Hide column (`th[data-hideable]`), a checkbox item for every hideable column,
 * and Reset columns. The last visible column cannot be hidden. A change fires a cancelable `columns`
 * event with `detail` `{ hidden, pinned, widths }` (`widths`: px by column key); `hiddenColumns` contains the keys of the hidden columns.
 * The key of a column is its `data-key`, else `data-sort`, else `data-filter`, else its position.
 *
 * **Selection.** With `selection="multiple"` (or `single`) every body row with `data-key="<key>"` gets a
 * checkbox cell, and the header gets a select-all checkbox (indeterminate while some rows are selected).
 * A click on a checkbox (or Space on it), or Shift+click (a range from the last choice) asks for a
 * change. The cancelable `select` event has `detail` `{ keys }` (the keys after the change). Unless
 * cancelled, the element sets `selectedKeys` to the keys, sets `data-selected` on the rows and shows the selected look. Arrow Up
 * and Down move between the checkboxes of the rows.
 *
 * The table stays a native table (role `table`, with its row and column headers): the checkbox of a
 * row is its only state and its only focus stop. A table row has no `aria-selected` state. A
 * `grid` role would turn every cell into a widget and replace the reading keys of a screen reader. Set `selectedKeys` (an array of keys) from the app, for example after it
 * loads another page. The app controls the rows: it acts on the keys, as it does for `sort`.
 *
 * **Copy and export.** Ctrl+C (⌘C) with the focus in the table copies the selected rows as tab
 * separated text, for a spreadsheet (without a selection: the focused cell in cell navigation), and
 * announces it. The browser copies a text that the user selected as usual. `toCSV({ selectedOnly, delimiter })`
 * returns the rows as CSV (RFC 4180): the header row first, without the checkbox, handle and hidden
 * columns. Each field is the text of the cell, or its `data-value`. Put the raw number there, so the file is not
 * formatted for one locale. A cell with only a `bk-time` or a `bk-number` needs no `data-value`: the field is the
 * `datetime` or the `value` of the element.
 *
 * **Columns.** `th[data-resizable]` has a drag handle: a focusable separator with the width as its
 * value (`aria-valuenow`, `aria-valuemin`, `aria-valuemax`, `aria-valuetext` "240 pixels"). Arrow Left and
 * Right change the width, with Shift in larger steps. Home resets it. A click on the handle (no drag) opens a
 * menu with Wider, Narrower and Reset width, so a pointer user can resize without a drag. With `persist-key` the element stores the widths in the app state
 * (entry `table:<persist-key>:widths`, by the column key). `th[data-pin="start"]` keeps that column at the inline start
 * while the table scrolls sideways, `th[data-pin="end"]` at the inline end (an actions column).
 *
 * **Reordering.** `reorderable` adds a handle cell to every body row (the WAI-ARIA pattern of `bk-sortable`):
 * Space or Enter lifts the row. Arrow Up and Down (Home, End) move it. Space or Enter drops it. Esc cancels.
 * The table announces each step. A drag with the pointer does the same, and a click on the handle (no drag) opens a menu
 * with Move up, Move down, Move to top and Move to bottom. A drop fires a cancelable `reorder` event with
 * `detail` `{ type: "row", key, from, to }`; the app moves the row. Columns with `th[data-reorderable]`
 * move with Move left and Move right in the column menu: `reorder` has `{ type: "column", key, from, to, order }`
 * (the keys in the new order, also in `columnOrder`); the app renders the columns in that order. A column
 * does not move past a pinned one.
 *
 * **Expandable rows.** A `tr[data-expandable]` followed by a `tr[data-detail]` gets a disclosure button in
 * its first cell (a native button with `aria-expanded` and `aria-controls`). The row names the button: "Expand INV-7", from
 * the text of its `th scope="row"`, else of its first cell with text. A click on the free area of the row opens and closes it
 * too. Links, buttons, fields, editable cells and `data-row-action` elements in the row keep their own click, and a click
 * that ends a text selection does nothing. A row with a row link (`a[data-row-link]`) follows the link: only its button opens
 * it. `data-row-action` on the `tr`, or `preventDefault()` on the click, leaves the click on the row to the app. The detail row contains the content of the
 * app, for example the lines of an invoice. The state is the `data-expanded` attribute of the row. The element hides
 * the detail row while the row is closed. A detail row with one cell spans all columns: the element sets its `colspan`,
 * also over the checkbox and handle columns. A detail row does not count as a row: it has no checkbox, no handle and
 * no stripe. The app renders it directly after its row, also after a sort. In a card (`responsive="cards"`) the detail shows in the card
 * of its row.
 *
 * A row that opens or closes fires `toggle` on itself (a `ToggleEvent`, no bubbling, like `<details>`). Listen on the
 * table with `capture: true`. `expandedKeys` contains the `data-key`s of the open rows and groups; set it from the app.
 * `expandAll()` and `collapseAll()` open and close all rows and groups: put them on buttons of the app, for example in
 * a toolbar above the table. With `persist-key` the element stores the open keys (`table:<persist-key>:expanded`).
 *
 * ```html
 * <tr data-key="inv-7" data-expandable><th scope="row">INV-7</th><td data-type="number">1,240.00</td></tr>
 * <tr data-detail><td><bk-table flush><table>…the lines of the invoice…</table></bk-table></td></tr>
 * ```
 *
 * **Row groups.** Each group is a `<tbody>` whose first row has a `th scope="rowgroup"` (the head row of the group,
 * the platform way to group rows). The head row is a tinted band; a `tr[data-subtotal]` row shows the subtotal of
 * the group in the weight of the footer, and the `<tfoot>` shows the total. The app computes the subtotals and the
 * total: the element never sums values, as it never sorts them. `tbody[data-expandable]` (with a `data-key`) gets a
 * disclosure button in the head cell, named by the group ("Collapse March"). While the group is closed (no
 * `data-expanded`), only its head row and its subtotal rows show. The `tbody` fires `toggle`. `expandedKeys`,
 * `expandAll()`, `collapseAll()` and `persist-key` include the groups. In card mode the head row is a heading above the
 * cards of its group. Row groups do not combine with `virtual` or with tree rows.
 *
 * ```html
 * <tbody data-key="march" data-expandable data-expanded>
 *   <tr><th scope="rowgroup" colspan="2">March</th></tr>
 *   <tr><th scope="row">INV-7</th><td data-type="number">1,240.00</td></tr>
 *   <tr data-subtotal><th scope="row">Subtotal</th><td data-type="number">1,240.00</td></tr>
 * </tbody>
 * ```
 *
 * **Groups and tree rows.** `tr[data-level="<n>"]` nests a row (0 is the top level, the default) and
 * `tr[data-group]` marks a group row (a sum, a month). A row followed by rows of a higher level is a parent:
 * it opens and closes them (state `data-expanded`, a `toggle` event). Then the table is a WAI-ARIA
 * `treegrid`: the rows receive focus (one Tab stop), with `aria-level`, `aria-setsize`, `aria-posinset` and
 * `aria-expanded`. Arrow Down and Up move between the visible rows. Arrow Right opens a closed row (or goes to
 * the first cell in cell navigation). Arrow Left closes an open row or goes to the parent. Home and End go to
 * the first and the last row. Enter opens and closes. Space selects. The first cell moves in by
 * `--bk-table-indent` for each level.
 *
 * **Cell navigation and editing.** `navigation="cell"` makes the table a WAI-ARIA `grid` with one Tab stop. The
 * arrow keys move between the cells. Home and End go to the first and the last cell of the row. Ctrl+Home and
 * Ctrl+End go to the first and the last cell of the table. Page Up and Page Down move by the rows in view. A cell with one
 * control (a checkbox, a button) moves the focus to that control. In a cell with more controls, Enter or F2 moves
 * the focus into them and Esc moves it back to the cell. A `td[data-editable]` (with `data-field="number"` for a number) opens a field
 * on Enter, F2 or a double click: Enter or leaving the cell saves, Esc cancels and the focus returns to the cell.
 * Saving fires a cancelable `edit` event with `detail` `{ key, column, value, oldValue }` (`key`: `data-key` of the
 * row, `column`: the column key); the app stores the value and renders the row again. Cancel it to keep the old
 * value. The value of a cell is its `data-value`, else its text.
 *
 * **Fields in the cells.** `navigation="field"` is for a table whose cells always show fields (`<td><bk-input-text aria-label="…">`).
 * As in a spreadsheet, Enter goes to the same column of the next row and Shift+Enter to the previous one, and the text there is selected.
 * The table keeps its roles, and Tab goes through all fields. The key passes over a row without a usable field in this column: a hidden row, a group row, a
 * subtotal, a detail row, a disabled field. At the last (or the first) row, the focus stays. The field fires its `change` in each case, and
 * Enter submits no form. A field that uses Enter itself keeps it: a field of more than one line, a select, an open list
 * of a combobox, a button. So does a key that the app cancelled with `preventDefault()`. The rows are those on the screen when the user
 * presses the key, also in a sorted table. A field is a native one or a form-associated custom element.
 *
 * **Loading, empty and error.** `busy` marks a table that loads: `aria-busy`, the table announces the shared loading text
 * once. On the first load (no rows yet) the body shows skeleton rows (`skeleton-rows`, default 5); on a reload a veil
 * with a spinner covers the old rows (as `busy` on `bk-card`). A child with `slot="empty"` (a `bk-empty-state`) shows
 * under the header when the body has no rows. A child with `slot="error"` (a `bk-alert` with a retry button) shows
 * in place of the rows while it is there (`role="alert"`); remove it when the app loads again.
 *
 * **Cards.** `responsive="cards"` shows every row as a card of label and value pairs when the element is
 * narrower than `--bk-table-cards-below` (default 1.5 × --bk-width-panel). The label of a value is the text of
 * its header cell. `th[data-card="title"]` marks the column that is the title of a card (default: the row headers,
 * `th` in the body), `th[data-card="hidden"]` leaves a column out. `th[data-card="meta"]` shows a short value (a
 * position, a change, the disclosure button of an expandable row) in the head of the card, next to the title, without
 * its label. A meta value that does not fit next to the title moves under it. A text value is at the end beside its label while it fits. A longer text wraps under its label, starts at
 * the start edge and uses the full width of the card. An empty cell (`<td></td>`) does not show. A
 * number (`data-type="number"` on the header cell or the cell) and a yes/no mark always stay at the end beside their label.
 * `th[data-card="block"]` puts the value of a column under its label in every card. A cell in a card is one flex row:
 * the label is at the start, and the children of the cell spread over the row with space between them. Put several elements of a cell (a chip
 * and a text, two lines) into one element, for example a `bk-cluster` or a `bk-lines`. The header row stays as a row of its
 * controls (select-all, filters). In a `sortable` table, one select ("Sort by") above the table sorts the cards, and a
 * button next to it changes the direction. The select contains every sortable column, also a hidden one. The sort
 * buttons of the header cells do not show. The table keeps its roles (set explicitly while it shows cards).
 * The element has the custom state `cards` while it shows cards (`bk-table:state(cards)`). It sets the labels, the
 * marks and the roles on the cells only while it shows cards, so a wide table keeps the markup of the server.
 *
 * **Virtual rows.** For long lists, `virtual` with the properties `rows` (the data) and `renderRow` (a function
 * that returns the `<tr>` template of one item) renders only the rows in view into the first `<tbody>` (leave it
 * empty). All rows have one height, `--bk-table-row-height` (default --bk-control-lg); the cells do not wrap. The
 * table has `aria-rowcount`, the rows `aria-rowindex`. The keyboard can reach every row (cell navigation,
 * selection). Selection keys stay valid for rows out of the DOM (`rowKey` returns the keys of all
 * rows for select-all). Near the end, the element fires `loadmore` (as `bk-listbox`). Set `busy` while the app fetches. Set a
 * height on the element. The search of the browser finds only the rows in the DOM. For detail rows, mark the rows with
 * `data-expandable` in `renderRow`, and set `rowKey` and `renderDetail` (a function that returns the content of the
 * detail cell of an item). The element renders the detail row below each open row. A detail row has the height of its
 * content: the element measures it and keeps the space of the rows correct.
 *
 * **Announcements.** After a sort, a selection change, a filter, a column change or a move the user chose, a polite
 * live region announces the new state ("Sorted by Name, ascending", "3 selected").
 *
 * i18n keys: `tableSortedAscending`, `tableSortedDescending`, `tableSelectRow`, `tableSelectAll`, `tableSelection`,
 * `tableExpandRow`, `tableCollapseRow`, `tableExpandGroup`, `tableCollapseGroup`, `tableResizeColumn`, `tableColumnWidth`, `tableColumnWider`,
 * `tableColumnNarrower`, `tableColumnReset`, `selectedCount`, `tableFilterColumn`, `tableFilterColumnActive`,
 * `tableFilterApply`, `tableFilterClear`, `filtersActive`, `tableColumnMenu`, `tableSortAscending`,
 * `tableSortDescending`, `tablePinStart`, `tablePinEnd`, `tableUnpin`, `tableMoveLeft`, `tableMoveRight`,
 * `tableHideColumn`, `tableColumns`, `tableResetColumns`, `tableColumnHidden`, `tableColumnShown`,
 * `tableColumnPinned`, `tableColumnUnpinned`, `tableColumnsReset`, `tableOrder`, `tableCopiedRows`, `copied`,
 * `tableCellChanged`, `loading`, the `sortable*` keys (moving rows).
 *
 * By default it is content without a surface. In a card, panel, surface or dialog, its outer cell text
 * lines up with the container content without `flush`, also through layout wrappers. A table with `surface`
 * keeps its own cell inset. For a standalone frame, use `surface`.
 *
 * @slot - The native `<table>`.
 * @slot empty - Shown under the header when the body has no rows, for example a `bk-empty-state`.
 * @slot error - Shown in place of the rows while it has content (`role="alert"`), for example a `bk-alert` with a retry button.
 * @slot filter-{key} - The field of the filter of the column with `data-filter="{key}"`, shown in its popover.
 * @csspart scroller - The scroll container around the table.
 * @csspart state - The box of the empty and the error slot.
 * @csspart filter-bar - The `bk-filter-bar` with the active filters.
 * @csspart card-sort - In card mode: the box of the "Sort by" select and the direction button above the table.
 * @csspart filter-popover - The `bk-popover` of a filter.
 * @csspart column-menu - The menu of a column (column menu button, or a click on a resize handle).
 * @csspart busy - The veil over the rows while `busy` reloads them.
 * @cssprop --bk-table-font-size - Font size (default --bk-type-small).
 * @cssprop --bk-table-fg - Text colour (default --bk-text).
 * @cssprop --bk-table-cell-pad-block - Block padding of the cells (default --bk-row-pad).
 * @cssprop --bk-table-cell-pad-inline - Inline padding of the cells (default --bk-space-3).
 * @cssprop --bk-table-edge - Inline padding at the start of the first cell and at the end of the last cell (default: the container inset, else --bk-table-cell-pad-inline; 0 with `flush`).
 * @cssprop --bk-table-border - Row (and in `grid` column) hairlines (default --bk-line).
 * @cssprop --bk-table-border-strong - Line above the footer (default --bk-line-strong).
 * @cssprop --bk-table-head-fg - Header text colour (default --bk-text-muted).
 * @cssprop --bk-table-head-weight - Header font weight (default --bk-weight-medium).
 * @cssprop --bk-table-head-size - Header font size (default: --bk-group-label-size, else the table size).
 * @cssprop --bk-table-head-transform - Header text transform (default --bk-group-label-transform, else --bk-label-transform, else none).
 * @cssprop --bk-table-head-tracking - Header letter spacing (default --bk-group-label-tracking, else --bk-label-tracking, else normal; for uppercase use --bk-tracking-label).
 * @cssprop --bk-table-head-leading - Header line height (default --bk-line-height-heading).
 * @cssprop --bk-table-head-bg - Header background (default transparent; --bk-layer-sticky-bg with `sticky-header`).
 * @cssprop --bk-table-foot-bg - Footer background (default transparent; --bk-layer-sticky-bg with `sticky-footer`).
 * @cssprop --bk-table-ellipsis-width - Maximum width of a cell with `data-overflow="ellipsis"` (default --bk-width-lg).
 * @cssprop --bk-table-row-head-weight - Weight of `<th>` in body rows (default --bk-weight-medium).
 * @cssprop --bk-table-caption-fg - Caption colour (default --bk-text-muted).
 * @cssprop --bk-table-caption-gap - Space under the caption (default --bk-space-2).
 * @cssprop --bk-table-caption-size - Caption font size (default --bk-type-small).
 * @cssprop --bk-table-foot-weight - Font weight of the footer cells (default --bk-weight-medium).
 * @cssprop --bk-table-stripe - Background of every other row in `striped` (default --bk-hover).
 * @cssprop --bk-table-selected - Background of selected rows (default --bk-selected).
 * @cssprop --bk-table-row-hover - Overlay of the row under the pointer with `hover-rows` (default --bk-hover).
 * @cssprop --bk-table-row-link-fg - Colour of a row link, `a[data-row-link]` (default: the colour of the cell).
 * @cssprop --bk-table-row-link-weight - Weight of a row link (default: the weight of the cell).
 * @cssprop --bk-table-sort-gap - Space between a sort label and its icon (default --bk-space-1).
 * @cssprop --bk-table-sort-pad - Inline padding of a sort button, offset by a negative margin (default --bk-space-1).
 * @cssprop --bk-table-sort-radius - Corner radius of a sort button (default --bk-radius-xs).
 * @cssprop --bk-table-sort-hover - Sort button background on hover (default --bk-hover).
 * @cssprop --bk-table-sort-active-fg - Text colour of the sorted column and of a hovered sort button (default --bk-text).
 * @cssprop --bk-table-sort-icon-fg - Icon colour of unsorted columns (default --bk-text-faint; the sorted column: its text colour).
 * @cssprop --bk-table-sort-icon-size - Size of the sort icon (default --bk-icon-sm).
 * @cssprop --bk-table-tool-size - Size of the filter, column menu and row handle buttons (default --bk-space-6; the target is at least --bk-target-min).
 * @cssprop --bk-table-tool-gap - Space before a header button (default --bk-space-1).
 * @cssprop --bk-table-tool-radius - Corner radius of the header and handle buttons (default --bk-radius-xs).
 * @cssprop --bk-table-tool-fg - Icon colour of the header and handle buttons (default --bk-text-muted).
 * @cssprop --bk-table-tool-hover - Background of a header or handle button on hover (default --bk-hover).
 * @cssprop --bk-table-tool-icon-size - Icon size of the header and handle buttons (default --bk-icon-sm).
 * @cssprop --bk-table-filter-active-fg - Icon colour of the filter button of an active filter (default --bk-accent-text).
 * @cssprop --bk-table-filter-bar-gap - Space between the filter bar and the table (default --bk-space-2).
 * @cssprop --bk-table-filter-gap - Space between the field and the buttons in a filter popover (default --bk-space-3).
 * @cssprop --bk-table-disclosure-fg - Colour of the disclosure button of expandable rows (default --bk-text-muted).
 * @cssprop --bk-table-disclosure-radius - Corner radius of the disclosure button (default --bk-radius-xs).
 * @cssprop --bk-table-disclosure-hover - Disclosure button background on hover (default --bk-hover).
 * @cssprop --bk-table-disclosure-icon-size - Size of the disclosure icon (default --bk-icon-sm).
 * @cssprop --bk-table-detail-bg - Background of a detail row (default transparent).
 * @cssprop --bk-table-indent - Indent of the first cell for each level of a tree row (default --bk-space-4).
 * @cssprop --bk-table-group-bg - Background of a group row, `tr[data-group]`, and of the head row of a row group (default --bk-layer-sunken-bg).
 * @cssprop --bk-table-group-weight - Font weight of a group row and of the head row of a row group (default --bk-weight-medium).
 * @cssprop --bk-table-subtotal-weight - Font weight of a subtotal row, `tr[data-subtotal]` (default --bk-table-foot-weight).
 * @cssprop --bk-table-subtotal-bg - Background of a subtotal row (default transparent).
 * @cssprop --bk-table-card-group-gap - In card mode: the space above the heading of a row group after the cards of the group before it (default --bk-space-4).
 * @cssprop --bk-table-resize-fg - Colour of the resize handle line (default --bk-line-strong).
 * @cssprop --bk-table-resize-active-fg - Colour of the resize handle on hover, focus and drag (default --bk-accent-solid).
 * @cssprop --bk-table-resize-active-size - Width of the handle line on hover (default twice --bk-border-width).
 * @cssprop --bk-table-check-yes-fg - Colour of the check mark of a yes cell (default --bk-success-text; `var(--bk-accent-text)` for the accent tone).
 * @cssprop --bk-table-check-no-fg - Colour of the dash of a no cell (default --bk-text-faint).
 * @cssprop --bk-table-check-size - Size of the mark of a yes/no cell (default --bk-icon-sm).
 * @cssprop --bk-table-highlight-bg - Background of the highlighted column, `th[data-highlight]` (default --bk-accent-soft).
 * @cssprop --bk-table-highlight-border - Colour of the frame of the highlighted column (default --bk-accent-solid).
 * @cssprop --bk-table-highlight-border-width - Width of the frame of the highlighted column (default --bk-border-width).
 * @cssprop --bk-table-highlight-head-fg - Text colour of the header cell of the highlighted column (default --bk-accent-text).
 * @cssprop --bk-table-pin-bg - Background of pinned columns while the table scrolls sideways (default --bk-ground, the colour below the table, for example the card; a sticky header or footer --bk-layer-sticky-bg). A table that fits its width shows the background of the row.
 * @cssprop --bk-table-pin-border - Line at the inner edge of the pinned columns while the table scrolls sideways (default --bk-line-strong). A table that fits its width shows no line.
 * @cssprop --bk-table-lifted-bg - Background of a row that the user moves (default --bk-layer-raised-bg).
 * @cssprop --bk-table-drop-line - Colour of the line where a moved row is dropped (default --bk-accent-solid).
 * @cssprop --bk-table-edit-bg - Background of the field of a cell in edit mode (default --bk-layer-base-bg).
 * @cssprop --bk-table-edit-pad - Inline padding around the field of a cell in edit mode (default --bk-space-1).
 * @cssprop --bk-table-state-padding - Padding of the empty and the error slot (default --bk-space-4).
 * @cssprop --bk-table-busy-opacity - Opacity of the old rows under the veil of `busy` (default 1).
 * @cssprop --bk-table-skeleton-width - Width of a skeleton line in a cell (default 70%).
 * @cssprop --bk-table-row-height - Height of every row with `virtual` (default --bk-control-lg).
 * @cssprop --bk-table-cards-below - With `responsive="cards"`: the width below which the rows are cards (default 1.5 × --bk-width-panel).
 * @cssprop --bk-table-card-bg - Background of a card (default --bk-layer-raised-bg).
 * @cssprop --bk-table-surface-bg - With `surface`: background (default --bk-layer-raised-bg).
 * @cssprop --bk-table-surface-border - With `surface`: border colour (default --bk-layer-raised-border).
 * @cssprop --bk-table-surface-radius - With `surface`: corner radius (default --bk-radius-container, else --bk-radius-md).
 * @cssprop --bk-table-scroll-fade-size - Width of the fade on a side that hides columns (default --bk-space-8).
 * @cssprop --bk-table-surface-shadow - With `surface`: shadow (default --bk-layer-raised-shadow).
 * @cssprop --bk-table-card-border - Border of a card (default --bk-layer-raised-border).
 * @cssprop --bk-table-card-radius - Corner radius of a card (default --bk-radius-container, else --bk-radius-md).
 * @cssprop --bk-table-card-padding - Padding of a card (default --bk-space-3).
 * @cssprop --bk-table-card-gap - Space between the cards (default --bk-space-2).
 * @cssprop --bk-table-card-row-pad - Block padding of a label and value pair (default --bk-space-1).
 * @cssprop --bk-table-card-label-gap - Space between a label and its value (default --bk-space-3).
 * @cssprop --bk-table-card-block-gap - Space between a label and a value under it (default --bk-space-1).
 * @cssprop --bk-table-card-title-size - Font size of the title of a card (default --bk-type-body).
 * @cssprop --bk-table-card-title-weight - Font weight of the title of a card (default --bk-weight-semibold).
 * @cssprop --bk-table-card-meta-gap - Gap between the parts of the head of a card with `th[data-card="meta"]` (default --bk-space-2).
 * @cssprop --bk-table-card-meta-fg - Colour of a `th[data-card="meta"]` value in a card (default --bk-text-muted).
 * @cssprop --bk-busy-bg - Veil of a `busy` table (default --bk-layer-base-bg at 60 %).
 * @cssprop --bk-busy-fg - Spinner colour of the veil (default --bk-text-muted).
 * @fires navigate - Fires on a plain click on a row link (`detail.href`). Bubbles, composed, cancelable. `preventDefault()` stops the browser.
 * @fires {CustomEvent<TableSelectDetail>} select - Fires when the user changes the selection. `detail` is `{ keys }`. Bubbles, composed, cancelable. `preventDefault()` leaves `selectedKeys` unchanged.
 * @fires {CustomEvent<TableSortDetail>} sort - Fires when the user activates a sortable header. `detail` is `{ key, dir }`. Bubbles, composed, cancelable. `preventDefault()` leaves `sort-key` and `sort-dir` unchanged.
 * @fires {CustomEvent<TableFilterDetail>} filter - Fires when the user applies or removes a filter. `detail` is `{ filters }`. Bubbles, composed, cancelable. `preventDefault()` leaves `filters` unchanged.
 * @fires {CustomEvent<TableColumnsDetail>} columns - Fires when the user hides, shows, pins or unpins a column, or resizes one (a resize is final, so not cancelable). `detail` is `{ hidden, pinned, widths }`, `widths` in px by column key. Bubbles, composed.
 * @fires {CustomEvent<TableReorderDetail>} reorder - Fires when the user moves a row or a column. `detail` is `{ type, key, from, to, order }`. Bubbles, composed, cancelable.
 * @fires {CustomEvent<TableEditDetail>} edit - Fires when the user saves a cell. `detail` is `{ key, column, value, oldValue }`. Bubbles, composed, cancelable.
 * @fires {CustomEvent<LoadMoreDetail>} loadmore - With `virtual`: fires when the end of the rows comes into view. `detail` is `{ count }`. Bubbles, composed, cancelable.
 *
 * @tag bk-table
 * @keyboard Space - On a row checkbox: select the row (with Shift: a range from the last choice).
 * @keyboard Ctrl + C - Copy the selected rows (⌘ + C on a Mac).
 * @keyboard ←, → - On a column divider: change the width (with Shift: larger steps); the arrows follow the writing direction.
 * @keyboard Home - On a column divider: reset the width.
 * @keyboard Space, Enter - On a row handle: lift the row, then drop it. ↑, ↓, Home and End move a lifted row, Escape cancels.
 * @keyboard ↓, ↑, Home, End - On a tree row: move between the visible rows.
 * @keyboard →, ← - On a tree row: expand or collapse it; ← on a collapsed row goes to the parent. The arrows follow the writing direction.
 * @keyboard ←, →, ↑, ↓ - With `navigation="cell"`: move between the cells.
 * @keyboard Home, End - With `navigation="cell"`: the first or last cell of the row (with Ctrl: of the table).
 * @keyboard PageUp, PageDown - With `navigation="cell"`: move by the rows in view.
 * @keyboard Enter, F2 - With `navigation="cell"`: edit the cell, or move into its controls. Enter saves, Escape cancels.
 * @keyboard Enter, Shift + Enter - With `navigation="field"`: from a field to the field of the same column in the next or the previous row.
 * @a11y A native `<table>`: the element adds behaviour and keeps the roles of the table. A sortable header contains a native button and the sorted column has `aria-sort`. A table that scrolls is a focusable `region` with a name. `navigation="cell"` makes it a `grid` with one stop in the tab order.
 */
export declare class BkTable extends BkElement {
    static properties: {
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        stickyHeader: {
            type: BooleanConstructor;
            reflect: boolean;
            useDefault: boolean;
            attribute: string;
        };
        stickyFooter: {
            type: BooleanConstructor;
            reflect: boolean;
            useDefault: boolean;
            attribute: string;
        };
        hoverRows: {
            type: BooleanConstructor;
            reflect: boolean;
            useDefault: boolean;
            attribute: string;
        };
        surface: {
            type: BooleanConstructor;
            reflect: boolean;
            useDefault: boolean;
        };
        flush: {
            type: BooleanConstructor;
            reflect: boolean;
            useDefault: boolean;
        };
        sortable: {
            type: BooleanConstructor;
            reflect: boolean;
            useDefault: boolean;
        };
        sortKey: {
            reflect: boolean;
            attribute: string;
        };
        sortDir: {
            reflect: boolean;
            useDefault: boolean;
            attribute: string;
        };
        selection: {
            reflect: boolean;
        };
        navigation: {
            reflect: boolean;
        };
        columnMenu: {
            type: BooleanConstructor;
            reflect: boolean;
            useDefault: boolean;
            attribute: string;
        };
        reorderable: {
            type: BooleanConstructor;
            reflect: boolean;
            useDefault: boolean;
        };
        responsive: {
            reflect: boolean;
        };
        busy: {
            type: BooleanConstructor;
            reflect: boolean;
            useDefault: boolean;
        };
        busyLabel: {
            attribute: string;
        };
        skeletonRows: {
            type: NumberConstructor;
            attribute: string;
        };
        virtual: {
            type: BooleanConstructor;
            reflect: boolean;
            useDefault: boolean;
        };
        rows: {
            attribute: boolean;
        };
        renderRow: {
            attribute: boolean;
        };
        rowKey: {
            attribute: boolean;
        };
        renderDetail: {
            attribute: boolean;
        };
        filters: {
            attribute: boolean;
        };
        hiddenColumns: {
            attribute: boolean;
        };
        persistKey: {
            attribute: string;
        };
        label: {};
        scrolling: {
            state: boolean;
        };
        resizable: {
            state: boolean;
        };
        empty: {
            state: boolean;
        };
        filterKey: {
            state: boolean;
        };
    };
    /** `line` (default), `striped` or `grid`. */
    variant: "line" | "striped" | "grid";
    /** Keeps the header row in view while the table scrolls vertically (needs a height on the element). */
    stickyHeader: boolean;
    /** Keeps the footer row (a total) in view while the table scrolls vertically (needs a height on the element). */
    stickyFooter: boolean;
    /** Shows a hover background on body rows. */
    hoverRows: boolean;
    /** The table has a surface: background, border, radius and clipping. In card mode the surface falls away. */
    surface: boolean;
    /** Removes the edge padding of the first and last cell: their text lines up with the content edge of the container. Row tints still span the full row. */
    flush: boolean;
    /** Turns header cells with `data-sort` into sort buttons. */
    sortable: boolean;
    /** The `data-sort` key of the sorted column (none: unsorted). */
    sortKey: string | undefined;
    /** Direction of the sorted column: `asc` (default) or `desc`. */
    sortDir: TableSortDir;
    /** `single` or `multiple`: adds a checkbox column for the rows with `data-key`. Unset: no selection. */
    selection: "single" | "multiple" | undefined;
    /** `cell`: the arrow keys move between the cells (a WAI-ARIA grid) and `td[data-editable]` cells can be edited. `field`: Enter and Shift+Enter move between the fields of a column. Unset: a native table. */
    navigation: "cell" | "field" | undefined;
    /** Gives every header cell a menu button: sort, pin, move, hide and show columns. */
    columnMenu: boolean;
    /** Adds a handle to every body row to move it (keyboard, pointer, or the menu of the handle). */
    reorderable: boolean;
    /** `cards`: below `--bk-table-cards-below` every row shows as a card of label and value pairs. */
    responsive: "cards" | undefined;
    /** The table loads: `aria-busy`, skeleton rows on the first load, a veil over the old rows on a reload. */
    busy: boolean;
    /** Text announced while `busy` (default: i18n `loading`). */
    busyLabel: string | undefined;
    /** Number of skeleton rows while `busy` and the body has no rows (default 5). */
    skeletonRows: number;
    /** Renders only the rows in view from `rows` and `renderRow` (all rows have the height `--bk-table-row-height`). */
    virtual: boolean;
    /** With `virtual`: the data of all rows. */
    rows: unknown[] | undefined;
    /** With `virtual`: returns the `<tr>` template of one item. */
    renderRow: ((row: any, index: number) => TemplateResult) | undefined;
    /** With `virtual`: returns the key (`data-key`) of one item, so select-all and ranges work for rows out of the DOM. */
    rowKey: ((row: any, index: number) => string) | undefined;
    /** With `virtual` and `rowKey`: returns the content of the detail row of an open item (`nothing`: the item has no detail row). */
    renderDetail: ((row: any, index: number) => unknown) | undefined;
    /** The active filters by column key (`data-filter`). Set it from the app; the user changes it through the `filter` event. */
    filters: TableFilters;
    /** The keys of the hidden columns. Set it from the app; the user changes it through the column menu (`columns` event). */
    hiddenColumns: string[];
    /** Stores the column widths (`table:<persist-key>:widths`), the hidden and pinned columns and the column order (`table:<persist-key>:columns`), and the open rows and groups (`table:<persist-key>:expanded`) in the app state. */
    persistKey: string | undefined;
    /** Name of the scroll region while the table overflows (default: the caption, else i18n `table`). */
    label: string | undefined;
    private scrolling;
    /** A header cell has `data-resizable` or `column-menu` is on: the table renders the column menu. */
    private resizable;
    /** The body has no rows. */
    private empty;
    /** The key of the filter whose popover is open (or opens). */
    private filterKey;
    /** The header cell the column menu is open for, and what it shows. */
    private menuColumn;
    private menuKind;
    private i18n;
    /** Custom states (cards). */
    private internals;
    private busyState;
    private slots;
    private keys;
    private anchor;
    private shift;
    private shiftDown;
    private widths;
    private columnState;
    private openRows;
    private sizes;
    private layout;
    private pins;
    private observedTable;
    /** Re-applies the sort buttons, checkboxes and handles when the app renders the rows again. */
    private heads;
    /** Resolves the `href` of the row links when rows come or the app writes a new `href`. */
    private rowLinks;
    private vc;
    protected readonly loadMore: LoadMoreController;
    /** The table is a treegrid: a body row has `data-level` or `data-group`. */
    private tree;
    /** The element with the Tab stop in cell navigation or in a treegrid. */
    private stop;
    private lift;
    /** The row whose handle menu is open. */
    private handleRow;
    private editing;
    private filterButton;
    /** A header cell has `data-filter`: the table renders the filter popover. */
    private filterable;
    private syncing;
    /** The open keys that the app set (`expandedKeys`), and the open rows of `virtual` with `renderDetail`. */
    private openKeys;
    /** The app set `expandedKeys`: the next sync applies it to the rows and groups. */
    private openPending;
    /** With `virtual` and `renderDetail`: the measured height of each open detail row (px, by key). */
    private detailHeights;
    private extrasDirty;
    /** Measures the detail rows of `virtual`: the window leaves space for them. */
    private detailSizes;
    constructor();
    /** The `data-key`s of the selected rows. Set it from the app; the user changes it through the `select` event. */
    get selectedKeys(): string[];
    set selectedKeys(value: string[] | undefined);
    /**
     * The `data-key`s of the open rows and groups: expandable rows, parent rows of a tree and `tbody[data-expandable]` groups.
     * Set it from the app; the user changes it with the disclosure buttons (`toggle` event). A set fires no `toggle`.
     */
    get expandedKeys(): string[];
    set expandedKeys(value: string[] | undefined);
    /** Opens every expandable row, every parent row of a tree and every expandable group. Fires `toggle` on each of them in the DOM that opens. */
    expandAll(): void;
    /** Closes every expandable row, every parent row of a tree and every expandable group. Fires `toggle` on each of them in the DOM that closes. */
    collapseAll(): void;
    /** The column keys in the order the user chose (`reorder`), else in the order of the header. Stored with `persist-key`. */
    get columnOrder(): string[];
    static styles: import("lit").CSSResult[];
    connectedCallback(): void;
    disconnectedCallback(): void;
    /**
     * The update waits for the elements of the features in use: the selection, the filters and the column menu
     * render with defined elements, and `updateComplete` includes their load. Skeletons and the editors of a cell
     * do not hold the update: the busy state starts at once, and an edit waits for its field itself.
     */
    protected renderParts(): Promise<unknown> | undefined;
    /** `updateComplete` includes the load of the select of the card sort while a sortable table shows cards. */
    protected settling(): Promise<void>;
    private lateParts;
    /** The `error` slot has content. */
    private get hasError();
    protected willUpdate(changed: PropertyValues): void;
    /** The table has no data rows. */
    private get isEmpty();
    protected updated(changed: PropertyValues): void;
    /** Sets the resolved `href` on the row links (`a[data-row-link]`). */
    private resolveRowLinks;
    private observe;
    private syncAll;
    private get scroller();
    private get table();
    /** The body the app renders into (the first `<tbody>`, not the one the element adds). */
    private get body();
    private get headRow();
    private get headRows();
    private get footRows();
    /** Body rows of the app (with detail rows, without the spacer rows of `virtual`). */
    private get bodyRows();
    /** Body rows with data (no detail rows). */
    private get dataRows();
    /** Body rows with a key (only the own table). */
    private get keyedRows();
    /** Header, body and footer rows that have one cell per column (no detail rows). */
    private get columnRows();
    /** The cells of the app in a row (not the checkbox and handle cells). */
    private appCells;
    private get number();
    /** The visible text of a cell or a header, without the parts the element adds. */
    private text;
    /**
     * The value of a cell to edit, copy and export: `data-value`, else the raw value of an element that formats it (the text
     * of `bk-time` and `bk-number` is in their shadow root), else the text.
     */
    private cellValue;
    /** The name of a row for its controls: the text of the row header, else of the first cell with text, else the key. */
    private rowName;
    private columnKey;
    /** The header cell above a cell. */
    private headOf;
    /** Adds (once) the cell that the element controls at the start of a row: the handle first, then the checkbox. */
    private leadCell;
    /** A hidden text that names an empty header cell. */
    private srText;
    /** Header cells that sort (only in the own table's head, never in a nested table). */
    private get sortHeaders();
    /** Puts a sort button with its icon into each sortable header cell and sets `aria-sort` (light DOM: after updates only). */
    private syncSort;
    /** Card mode: the select chose a column. The column sorts in its first direction. */
    private onCardSort;
    /** Card mode: the button changes the direction of the sorted column. */
    private onCardSortDir;
    /** Asks for a sort of the column of `th`: the given direction, else the next one. */
    private requestSort;
    /**
     * A click in a row with a row link that misses the hit area of the link (a pinned cell paints over it): the element
     * passes the click to the link, with the same button and modifier keys. A click on a control of the row stays there.
     */
    private onRowLink;
    /** A plain click on a row link (direct, or passed to it by `onRowLink`) fires `navigate` on the link. */
    private onRowLinkNavigate;
    /**
     * A plain click on the free area of an expandable row opens or closes it, as its disclosure button does. Controls and
     * editable cells keep their own click. A row with a row link follows the link.
     */
    private onRowToggle;
    private onClick;
    private box;
    /** All keys, also of rows out of the DOM with `virtual` and `rowKey`. */
    private get allKeys();
    /** Light DOM: the checkbox cells, `data-selected` and the select-all box (after updates only). */
    private syncSelection;
    /** Shows the chosen keys in the cells that `syncSelection()` made: a selection does not touch the other rows. */
    private showSelection;
    /** Asks for a new selection; applies it unless the app cancels. */
    private choose;
    private toggleRow;
    private onChange;
    /** The rows as text: one line per row, the fields quoted by RFC 4180. */
    private serialize;
    /** The data rows to export: all of them, or the selected ones. With `virtual` the table renders them for this. */
    private exportRows;
    /** The table as CSV (RFC 4180): the header row and the rows, without the checkbox, handle and hidden columns. */
    toCSV(options?: TableCSVOptions): string;
    /** Copies the selected rows (or the focused cell in cell navigation) to the clipboard and announces it. */
    private copySelection;
    /** `virtual` with `renderDetail`: the element renders the detail rows of the open items. */
    private get virtualDetails();
    /** The open keys of the app state (with `persist-key`), else the keys that the app or the user set. */
    private get openSet();
    private setOpenKeys;
    /** The row groups: a `tbody` whose first row has a `th scope="rowgroup"`. */
    private get groupBodies();
    /** The head row of a row group (null: the body is no group). */
    private groupHead;
    /** The head row of a group and its subtotal rows: they have no handle and do not move. */
    private isGroupRow;
    /** The detail row after an expandable row (null: none). */
    private detailOf;
    /** Everything that opens and closes: the expandable groups, the expandable rows and the parent rows of a tree. */
    private get expandables();
    /** Applies the keys of `expandedKeys` to the rows and groups (once after each set). */
    private applyOpen;
    private setAllOpen;
    /** Restores the open rows and groups from the app state (by `data-key`). */
    private restoreOpen;
    private saveOpen;
    /** A disclosure button at the start of a cell (the first cell of a row, the head cell of a group). */
    private disclosure;
    private syncExpand;
    /**
     * Row groups (`tbody` with a `th scope="rowgroup"` in its first row). A `tbody[data-expandable]` gets a disclosure
     * button in that cell; while it is closed, only its head row and its subtotal rows (`tr[data-subtotal]`) show.
     */
    private syncGroups;
    /**
     * A detail row with one cell spans all columns, also the columns of the checkboxes and the handles. A column that the
     * CSS of the app hides (a container query) does not count: a larger `colspan` adds an empty column to the table.
     */
    private syncDetailSpans;
    /** With `virtual` and `renderDetail`: the space of the measured open detail rows, by row index. */
    private detailExtras;
    private level;
    /** Tree rows: levels, parents, the hidden children of closed rows and the ARIA tree attributes. */
    private syncTree;
    /** Opens or closes an expandable row, a tree row or a row group. */
    private toggleOpen;
    private onDisclosure;
    private tool;
    private syncTools;
    /** The field of a filter: the slotted element, or the first field inside it. */
    private filterField;
    private readField;
    private clearField;
    /** The text of a filter value: the labels of the chosen options of its field, else the value. */
    private filterText;
    private get filterItems();
    /** Asks for new filters; applies them unless the app cancels. */
    private applyFilters;
    private get filterPopover();
    /** Opens the filter popover of a column below its header cell. */
    private openFilter;
    private onFilterClose;
    private onFilterApply;
    private onFilterRemove;
    private onFilterClear;
    /** The keys of the hidden columns (the stored ones with `persist-key`). */
    private get hiddenSet();
    private get pinned();
    /** Asks for a new column state (hidden, pinned); applies and stores it unless the app cancels. */
    private changeColumns;
    private setPin;
    private toggleColumn;
    private resetColumns;
    /** Moves a column by `delta` places (the app renders the new order); never past a pinned column. */
    private moveColumn;
    private canMove;
    /** The maximum width of a column: the visible width of the table (read on a key, a click or a drag start). */
    private maxWidth;
    private clampWidth;
    /** Sets the value of the separator: now, min, max and a spoken text in pixels. */
    private setValue;
    private setWidth;
    /** The widths in px of the columns the user sized (or the app set), by column key. */
    private columnWidths;
    /** Tells the app the column state after a resize (the new width is already in place, so it is not cancelable). */
    private emitColumns;
    private saveWidth;
    /** Sets a width the user chose (keys, menu) and stores it. */
    private resizeTo;
    /** Restores the natural width of the column and removes the stored width. */
    private resetWidth;
    /** Resize handles, stored widths and pins, hidden columns and pinned columns. */
    private syncColumns;
    /** Column heads with a new handle: `readPins()` writes the width as the value of the handle. */
    private unread;
    /** Marks the cells of the pinned columns. `readPins()` sets the offset of each from its edge. */
    private syncPins;
    /** Reads the widths of the pinned columns together, and returns what sets the offsets and the scroll fades. */
    private readPins;
    private onHandleDown;
    private onHandleKey;
    private get columnMenuEl();
    /** Opens the column menu for the column of `th`: at the pointer (resize handle), or below its menu button. */
    private openColumnMenu;
    private onColumnMenuClose;
    private onColumnMenu;
    /** The items of the column menu for the column of `th`. */
    private columnItems;
    private resizeItems;
    private syncHandles;
    /** The hidden instructions of the handles (in the handle header cell). */
    private instructions;
    /** Rows that move: the visible data rows (not the head rows and the subtotals of groups). */
    private get movableRows();
    private startLift;
    private moveLift;
    private endLift;
    /** Fires `reorder` for a row; the app moves it. The focus follows the row by its key. */
    private requestMove;
    private onLiftKey;
    private onPointerDown;
    private openRowMenu;
    private get rowActions();
    /** The rows lay out as cards: the custom state `cards`, not an attribute, so the host keeps the attributes of the app. */
    private get cards();
    /** Sets a role that the element controls (and removes it again). Roles of the app stay. */
    private setRole;
    /** Roles: `grid` (cell navigation), `treegrid` (tree rows), or explicit table roles for the cards. */
    private syncRoles;
    /** Sets a tabindex that the element controls. The first call stores the own value of the app, to restore it. */
    private setTab;
    /** The controls in a cell that can receive focus. */
    private widgets;
    /** Where the focus goes in a cell: its only control, else the cell. */
    private target;
    /** The rows the keyboard moves through in cell navigation: header, visible body rows, footer. */
    private get gridRows();
    private visibleCells;
    /** One Tab stop: in cell navigation a cell (or its control), in a treegrid a row. */
    private syncFocus;
    /** Moves the Tab stop to `el` and focuses it. */
    private focusStop;
    private onFocusIn;
    private onFocusOut;
    /** Row `i` of the logical grid (header rows, all body rows, footer rows); with `virtual` it renders it first. */
    private rowAt;
    /** The position of a row in the logical grid and the number of rows. */
    private rowIndex;
    private pageRows;
    /** Arrow keys, Home, End, Page Up and Down in cell navigation. */
    private onGridKey;
    /** Keys on a focused tree row (the WAI-ARIA treegrid). */
    private onTreeKey;
    private startEdit;
    /** Ends the edit: saves (unless `cancel`), then the focus returns to the cell. */
    private commitEdit;
    private onDoubleClick;
    /** The fields in a cell that the user can focus now, without a field that contains others (`bk-input-group`). */
    private cellFields;
    /** The column where a cell starts: a cell before it can span more than one. */
    private columnAt;
    /** The field in a column of a row. `nth`: its place in a cell with more than one field. */
    private fieldAt;
    /** Enter in a field of a cell: to the field above or below. True when the table took the key. */
    private onFieldEnter;
    private moveField;
    private onKeydown;
    /** Arrow Up and Down between the checkboxes of the rows (with `virtual` also into rows out of the DOM). */
    private moveSelectionFocus;
    /**
     * While the rows lay out as cards: the labels of the values and the marks of the columns with `data-card`. The
     * element sets them only in card mode, so a table keeps the markup of the server. CSS selects a row header (the
     * title of a card) and a cell with its own `data-type="number"` without a mark.
     */
    private syncCards;
    /** Marks of `data-type="check"` cells and of the column of `th[data-highlight]`, with their hidden texts. */
    private syncMarks;
    /**
     * Shows the value of a yes/no cell as a mark with a hidden text; puts the content of the app in a hidden wrapper.
     * A value that is not yes or no (a text such as "5 GB") stays as it is.
     */
    private syncCheck;
    private get columnCount();
    /** The skeleton rows of a first load, in a body the element owns. */
    private syncState;
    /** Renders the rows of the window into the body, between two spacer rows of the height of the rows out of view. */
    private renderWindow;
    /** A field that has the focus loses it before its row leaves the window: it fires its `change`. */
    private leaveWindow;
    private clearWindow;
    private measure;
    private applyMeasure;
    private get regionName();
    render(): TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-table": BkTable;
    }
}
//# sourceMappingURL=bk-table.d.ts.map